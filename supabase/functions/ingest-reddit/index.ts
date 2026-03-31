import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface RedditPost {
  title: string;
  selftext: string;
  author: string;
  score: number;
  num_comments: number;
  permalink: string;
  created_utc: number;
}

function parseRedditPostsFromMarkdown(markdown: string): RedditPost[] {
  const posts: RedditPost[] = [];
  // Split by horizontal rules or post patterns
  const lines = markdown.split("\n");
  
  let currentTitle = "";
  let currentAuthor = "unknown";
  let currentScore = 0;
  let currentComments = 0;
  let currentPermalink = "";
  let currentSelftext = "";
  let inPost = false;

  for (const line of lines) {
    // Match post titles - usually markdown headers or links
    const titleMatch = line.match(/\[([^\]]+)\]\((\/r\/[^\)]+)\)/);
    if (titleMatch) {
      // Save previous post
      if (inPost && currentTitle.length > 5) {
        posts.push({
          title: currentTitle,
          selftext: currentSelftext.trim(),
          author: currentAuthor,
          score: currentScore,
          num_comments: currentComments,
          permalink: currentPermalink.startsWith("http") ? currentPermalink : `https://reddit.com${currentPermalink}`,
          created_utc: Math.floor(Date.now() / 1000),
        });
      }
      currentTitle = titleMatch[1];
      currentPermalink = titleMatch[2];
      currentSelftext = "";
      currentAuthor = "unknown";
      currentScore = 0;
      currentComments = 0;
      inPost = true;
      continue;
    }

    // Match author
    const authorMatch = line.match(/(?:u\/|by\s+)(\w+)/i);
    if (authorMatch && inPost) {
      currentAuthor = authorMatch[1];
    }

    // Match score/upvotes
    const scoreMatch = line.match(/(\d+)\s*(?:upvote|point|score)/i);
    if (scoreMatch && inPost) {
      currentScore = parseInt(scoreMatch[1], 10);
    }

    // Match comments count
    const commentsMatch = line.match(/(\d+)\s*comment/i);
    if (commentsMatch && inPost) {
      currentComments = parseInt(commentsMatch[1], 10);
    }

    // Collect body text
    if (inPost && !titleMatch && line.trim().length > 0) {
      currentSelftext += line + "\n";
    }
  }

  // Push last post
  if (inPost && currentTitle.length > 5) {
    posts.push({
      title: currentTitle,
      selftext: currentSelftext.trim(),
      author: currentAuthor,
      score: currentScore,
      num_comments: currentComments,
      permalink: currentPermalink.startsWith("http") ? currentPermalink : `https://reddit.com${currentPermalink}`,
      created_utc: Math.floor(Date.now() / 1000),
    });
  }

  return posts;
}

async function fetchSubredditViaFirecrawl(subreddit: string, apiKey: string): Promise<RedditPost[]> {
  const url = `https://www.reddit.com/r/${encodeURIComponent(subreddit)}/hot`;
  console.log(`Scraping ${url} via Firecrawl`);

  const response = await fetch("https://api.firecrawl.dev/v1/scrape", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      url,
      formats: ["markdown"],
      onlyMainContent: true,
      waitFor: 3000,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error(`Firecrawl error for r/${subreddit}: ${response.status} ${errText.slice(0, 300)}`);
    throw new Error(`Firecrawl returned ${response.status}`);
  }

  const data = await response.json();
  const markdown = data?.data?.markdown || data?.markdown || "";

  if (!markdown) {
    console.error("No markdown content returned from Firecrawl");
    return [];
  }

  console.log(`Got ${markdown.length} chars of markdown for r/${subreddit}`);
  return parseRedditPostsFromMarkdown(markdown);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const FIRECRAWL_API_KEY = Deno.env.get("FIRECRAWL_API_KEY");

    if (!FIRECRAWL_API_KEY) {
      throw new Error("FIRECRAWL_API_KEY is not configured. Please connect Firecrawl in Settings.");
    }

    // Auth
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const supabaseAuth = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: userError } = await supabaseAuth.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = user.id;
    const { subreddits, limit = 10 } = await req.json();

    if (!subreddits || !Array.isArray(subreddits) || subreddits.length === 0) {
      return new Response(JSON.stringify({ error: "subreddits array is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let totalIngested = 0;
    let totalSkipped = 0;
    const errors: string[] = [];

    for (const sub of subreddits.slice(0, 5)) {
      try {
        const posts = await fetchSubredditViaFirecrawl(sub, FIRECRAWL_API_KEY);

        if (posts.length === 0) {
          errors.push(`r/${sub}: No posts parsed from scraped content`);
          continue;
        }

        console.log(`r/${sub}: Parsed ${posts.length} posts`);

        // Deduplicate by content similarity (first 100 chars of title)
        const { data: existing } = await supabaseAdmin
          .from("signals")
          .select("content")
          .eq("user_id", userId)
          .eq("platform", "reddit");

        const existingContentPrefixes = new Set(
          (existing ?? []).map((r: any) => r.content?.slice(0, 100))
        );

        const newPosts = posts
          .slice(0, limit)
          .filter((p) => !existingContentPrefixes.has(p.title.slice(0, 100)));
        totalSkipped += posts.length - newPosts.length;

        for (const post of newPosts) {
          const content = post.title + (post.selftext ? `\n\n${post.selftext}` : "");

          // Classify intent via AI
          let analysis: any = null;
          try {
            const classifyRes = await fetch(`${SUPABASE_URL}/functions/v1/classify-intent`, {
              method: "POST",
              headers: {
                Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                content,
                author_username: post.author,
                platform: "reddit",
                engagement: { likes: post.score, comments: post.num_comments, shares: 0 },
              }),
            });

            if (classifyRes.ok) {
              analysis = (await classifyRes.json()).analysis;
            } else {
              console.error(`Classification failed: ${classifyRes.status}`);
            }
          } catch (e) {
            console.error("Classification error:", e);
          }

          await new Promise((r) => setTimeout(r, 500));

          const row = {
            user_id: userId,
            platform: "reddit" as const,
            author_username: `u/${post.author}`,
            content: content.slice(0, 5000),
            url: post.permalink,
            timestamp: new Date(post.created_utc * 1000).toISOString(),
            engagement_likes: post.score,
            engagement_comments: post.num_comments,
            engagement_shares: 0,
            intent_score: analysis?.intent_score ?? 0,
            intent_type: analysis?.intent_type ?? null,
            urgency: analysis?.urgency ?? "low",
            buying_stage: analysis?.buying_stage ?? "awareness",
            pain_points: analysis?.pain_points ?? [],
            timeline_indicators: analysis?.timeline_indicators ?? [],
            budget_signals: analysis?.budget_signals ?? null,
            company_context: analysis?.company_context ?? null,
            icp_match_score: analysis?.icp_match_score ?? 0,
            key_quotes: analysis?.key_quotes ?? [],
            recommended_action: analysis?.recommended_action ?? "monitor",
            engagement_angle: analysis?.engagement_angle ?? null,
            sentiment: analysis?.sentiment ?? "neutral",
            starred: false,
            archived: false,
          };

          const { error: insertError } = await supabaseAdmin.from("signals").insert(row);
          if (insertError) {
            console.error("Insert error:", insertError);
            errors.push(`Insert failed: ${insertError.message}`);
          } else {
            totalIngested++;
          }
        }
      } catch (subError) {
        console.error(`Error processing r/${sub}:`, subError);
        errors.push(`r/${sub}: ${subError instanceof Error ? subError.message : "Unknown error"}`);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        ingested: totalIngested,
        skipped: totalSkipped,
        errors: errors.length > 0 ? errors : undefined,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("ingest-reddit error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
