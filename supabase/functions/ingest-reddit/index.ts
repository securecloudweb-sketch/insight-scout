import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface RedditPost {
  id: string;
  title: string;
  selftext: string;
  author: string;
  subreddit: string;
  score: number;
  num_comments: number;
  permalink: string;
  created_utc: number;
}

async function fetchRedditPosts(subreddit: string, limit: number): Promise<RedditPost[]> {
  // Use old.reddit.com which is more lenient with server-side requests
  const urls = [
    `https://old.reddit.com/r/${encodeURIComponent(subreddit)}/hot.json?limit=${Math.min(limit, 25)}`,
    `https://www.reddit.com/r/${encodeURIComponent(subreddit)}/hot.json?limit=${Math.min(limit, 25)}`,
  ];

  for (const url of urls) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; IntentRadar/1.0; +https://intentradar.app)",
          "Accept": "application/json",
        },
      });

      if (res.ok) {
        const data = await res.json();
        return (data?.data?.children ?? [])
          .map((c: any) => c.data)
          .filter((p: RedditPost) => p.selftext && p.selftext.length > 30 && !p.selftext.startsWith("[removed]"));
      }

      console.log(`Reddit fetch from ${url} returned ${res.status}, trying next...`);
      await res.text(); // consume body
    } catch (e) {
      console.log(`Reddit fetch from ${url} failed:`, e);
    }
  }

  return [];
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Get auth user from JWT using getClaims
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
        const posts = await fetchRedditPosts(sub, limit);

        if (posts.length === 0) {
          errors.push(`r/${sub}: No posts found (subreddit may not exist or Reddit blocked the request)`);
          continue;
        }

        // Deduplicate: check which URLs already exist
        const urls = posts.map((p) => `https://reddit.com${p.permalink}`);
        const { data: existing } = await supabaseAdmin
          .from("signals")
          .select("url")
          .eq("user_id", user.id)
          .in("url", urls);

        const existingUrls = new Set((existing ?? []).map((r: any) => r.url));
        const newPosts = posts.filter((p) => !existingUrls.has(`https://reddit.com${p.permalink}`));
        totalSkipped += posts.length - newPosts.length;

        // Classify and insert each new post
        for (const post of newPosts) {
          const content = post.title + (post.selftext ? `\n\n${post.selftext}` : "");

          // Call classify-intent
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
              const classifyData = await classifyRes.json();
              analysis = classifyData.analysis;
            } else {
              const errText = await classifyRes.text();
              console.error(`Classification failed for post ${post.id}: ${classifyRes.status} ${errText}`);
            }
          } catch (e) {
            console.error("Classification failed for post:", post.id, e);
          }

          // Add a small delay between AI calls to avoid rate limiting
          await new Promise((r) => setTimeout(r, 500));

          const row = {
            user_id: user.id,
            platform: "reddit" as const,
            author_username: `u/${post.author}`,
            content: content.slice(0, 5000),
            url: `https://reddit.com${post.permalink}`,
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
            errors.push(`Insert failed for ${post.id}: ${insertError.message}`);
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
