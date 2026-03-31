import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface ScrapedPost {
  title: string;
  body: string;
  author: string;
  score: number;
  comments: number;
  permalink: string;
  created: string;
}

async function scrapeSubreddit(subreddit: string, apiKey: string, limit: number): Promise<ScrapedPost[]> {
  const url = `https://old.reddit.com/r/${encodeURIComponent(subreddit)}/hot`;
  console.log(`Scraping ${url} via Firecrawl...`);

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
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error(`Firecrawl error for r/${subreddit}: ${response.status} ${errText}`);
    throw new Error(`Firecrawl returned ${response.status}`);
  }

  const data = await response.json();
  const markdown = data?.data?.markdown || data?.markdown || "";

  if (!markdown) {
    console.log(`No markdown content for r/${subreddit}`);
    return [];
  }

  // Parse posts from the scraped markdown
  return parseRedditMarkdown(markdown, subreddit, limit);
}

function parseRedditMarkdown(markdown: string, subreddit: string, limit: number): ScrapedPost[] {
  const posts: ScrapedPost[] = [];

  // Reddit markdown typically has posts separated by horizontal rules or headers
  // Look for post patterns: title links, vote counts, comment counts, author
  const lines = markdown.split("\n");

  let currentPost: Partial<ScrapedPost> = {};
  let bodyLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();

    // Match Reddit post title patterns (markdown links to reddit)
    const titleMatch = trimmed.match(/^\[(.+?)\]\((\/r\/|https?:\/\/(old\.)?reddit\.com\/r\/).+?\)/);
    if (titleMatch && titleMatch[1].length > 10) {
      // Save previous post if valid
      if (currentPost.title && currentPost.title.length > 10) {
        currentPost.body = bodyLines.join("\n").trim();
        posts.push(currentPost as ScrapedPost);
        if (posts.length >= limit) break;
      }

      // Extract permalink from the link
      const linkMatch = trimmed.match(/\]\(([^)]+)\)/);
      let permalink = linkMatch?.[1] || "";
      if (permalink.startsWith("/r/")) {
        permalink = `https://reddit.com${permalink}`;
      }

      currentPost = {
        title: titleMatch[1],
        body: "",
        author: "unknown",
        score: 0,
        comments: 0,
        permalink,
        created: new Date().toISOString(),
      };
      bodyLines = [];
      continue;
    }

    // Match author patterns
    const authorMatch = trimmed.match(/(?:submitted|posted)\s+by\s+\/?u\/(\w+)/i) ||
      trimmed.match(/\/?u\/(\w+)/);
    if (authorMatch && currentPost.title) {
      currentPost.author = authorMatch[1];
      continue;
    }

    // Match score/upvote patterns
    const scoreMatch = trimmed.match(/(\d+)\s*(?:points?|upvotes?|score)/i);
    if (scoreMatch && currentPost.title) {
      currentPost.score = parseInt(scoreMatch[1], 10);
      continue;
    }

    // Match comment count
    const commentMatch = trimmed.match(/(\d+)\s*comments?/i);
    if (commentMatch && currentPost.title) {
      currentPost.comments = parseInt(commentMatch[1], 10);
      continue;
    }

    // Accumulate body text
    if (currentPost.title && trimmed && !trimmed.startsWith("---") && !trimmed.startsWith("***")) {
      bodyLines.push(trimmed);
    }
  }

  // Don't forget the last post
  if (currentPost.title && currentPost.title.length > 10 && posts.length < limit) {
    currentPost.body = bodyLines.join("\n").trim();
    posts.push(currentPost as ScrapedPost);
  }

  // If structured parsing found nothing, fall back to splitting by headings
  if (posts.length === 0) {
    return parseByChunks(markdown, subreddit, limit);
  }

  return posts;
}

function parseByChunks(markdown: string, subreddit: string, limit: number): ScrapedPost[] {
  const posts: ScrapedPost[] = [];
  // Split by ## or ### headers which often denote posts
  const sections = markdown.split(/(?=^#{1,3}\s)/m);

  for (const section of sections) {
    if (posts.length >= limit) break;
    const trimmed = section.trim();
    if (trimmed.length < 50) continue;

    const firstLine = trimmed.split("\n")[0].replace(/^#+\s*/, "").trim();
    if (!firstLine || firstLine.length < 10) continue;

    const body = trimmed.split("\n").slice(1).join("\n").trim();
    if (body.length < 30) continue;

    const authorMatch = trimmed.match(/\/?u\/(\w+)/);
    const scoreMatch = trimmed.match(/(\d+)\s*(?:points?|upvotes?)/i);
    const commentMatch = trimmed.match(/(\d+)\s*comments?/i);

    posts.push({
      title: firstLine.slice(0, 300),
      body: body.slice(0, 3000),
      author: authorMatch?.[1] || "unknown",
      score: scoreMatch ? parseInt(scoreMatch[1], 10) : 0,
      comments: commentMatch ? parseInt(commentMatch[1], 10) : 0,
      permalink: `https://reddit.com/r/${subreddit}`,
      created: new Date().toISOString(),
    });
  }

  return posts;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const FIRECRAWL_API_KEY = Deno.env.get("FIRECRAWL_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }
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

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabaseAuth.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      console.error("Auth error:", claimsError);
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = claimsData.claims.sub as string;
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
        const posts = await scrapeSubreddit(sub, FIRECRAWL_API_KEY, limit);

        if (posts.length === 0) {
          errors.push(`r/${sub}: No posts found from scraping`);
          continue;
        }

        console.log(`r/${sub}: Found ${posts.length} posts`);

        // Deduplicate by checking content similarity (use title hash as URL may not be unique)
        const postUrls = posts.map((p) =>
          p.permalink.startsWith("https://") ? p.permalink : `https://reddit.com/r/${sub}`
        );
        const { data: existing } = await supabaseAdmin
          .from("signals")
          .select("url, content")
          .eq("user_id", userId)
          .eq("platform", "reddit");

        const existingContents = new Set((existing ?? []).map((r: any) => r.content?.slice(0, 100)));

        const newPosts = posts.filter(
          (p) => !existingContents.has((p.title + "\n\n" + p.body).slice(0, 100))
        );
        totalSkipped += posts.length - newPosts.length;

        for (const post of newPosts) {
          const content = post.title + (post.body ? `\n\n${post.body}` : "");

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
                engagement: { likes: post.score, comments: post.comments, shares: 0 },
              }),
            });

            if (classifyRes.ok) {
              const classifyData = await classifyRes.json();
              analysis = classifyData.analysis;
            } else {
              const errText = await classifyRes.text();
              console.error(`Classification failed: ${classifyRes.status} ${errText}`);
            }
          } catch (e) {
            console.error("Classification error:", e);
          }

          // Delay between AI calls
          await new Promise((r) => setTimeout(r, 500));

          const row = {
            user_id: userId,
            platform: "reddit" as const,
            author_username: `u/${post.author}`,
            content: content.slice(0, 5000),
            url: post.permalink,
            timestamp: post.created,
            engagement_likes: post.score,
            engagement_comments: post.comments,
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
