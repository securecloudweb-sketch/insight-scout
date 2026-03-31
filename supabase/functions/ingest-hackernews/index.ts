import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const HN_API = "https://hacker-news.firebaseio.com/v0";
const HN_SEARCH_API = "https://hn.algolia.com/api/v1";

interface HNStory {
  title: string;
  text: string;
  by: string;
  score: number;
  descendants: number;
  url: string;
  id: number;
  time: number;
}

async function fetchTopStories(limit: number): Promise<HNStory[]> {
  const res = await fetch(`${HN_API}/topstories.json`);
  if (!res.ok) throw new Error(`HN API error: ${res.status}`);
  const ids: number[] = await res.json();

  const stories: HNStory[] = [];
  for (const id of ids.slice(0, limit)) {
    try {
      const storyRes = await fetch(`${HN_API}/item/${id}.json`);
      if (!storyRes.ok) continue;
      const story = await storyRes.json();
      if (story && story.type === "story" && story.title) {
        stories.push({
          title: story.title || "",
          text: story.text || "",
          by: story.by || "unknown",
          score: story.score || 0,
          descendants: story.descendants || 0,
          url: story.url || `https://news.ycombinator.com/item?id=${story.id}`,
          id: story.id,
          time: story.time || 0,
        });
      }
    } catch (e) {
      console.error(`Failed to fetch HN item ${id}:`, e);
    }
  }
  return stories;
}

async function searchHN(query: string, limit: number): Promise<HNStory[]> {
  const res = await fetch(
    `${HN_SEARCH_API}/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=${limit}`
  );
  if (!res.ok) throw new Error(`HN Search API error: ${res.status}`);
  const data = await res.json();

  return (data.hits || []).map((hit: any) => ({
    title: hit.title || "",
    text: hit.story_text || "",
    by: hit.author || "unknown",
    score: hit.points || 0,
    descendants: hit.num_comments || 0,
    url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
    id: parseInt(hit.objectID, 10),
    time: hit.created_at_i || 0,
  }));
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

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
    const { query, limit = 15, mode = "top" } = await req.json();

    let stories: HNStory[];
    if (mode === "search" && query) {
      stories = await searchHN(query, limit);
    } else {
      stories = await fetchTopStories(limit);
    }

    if (stories.length === 0) {
      return new Response(
        JSON.stringify({ success: true, ingested: 0, skipped: 0, message: "No stories found" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`HN: Fetched ${stories.length} stories`);

    // Deduplicate by URL
    const { data: existing } = await supabaseAdmin
      .from("signals")
      .select("url")
      .eq("user_id", userId)
      .eq("platform", "hackernews");

    const existingUrls = new Set((existing ?? []).map((r: any) => r.url));
    const newStories = stories.filter((s) => !existingUrls.has(s.url));
    const skipped = stories.length - newStories.length;

    let ingested = 0;
    const errors: string[] = [];

    for (const story of newStories) {
      const content = story.title + (story.text ? `\n\n${story.text}` : "");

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
            author_username: story.by,
            platform: "hackernews",
            engagement: { likes: story.score, comments: story.descendants, shares: 0 },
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

      await new Promise((r) => setTimeout(r, 300));

      const row = {
        user_id: userId,
        platform: "hackernews" as const,
        author_username: story.by,
        content: content.slice(0, 5000),
        url: story.url,
        timestamp: new Date(story.time * 1000).toISOString(),
        engagement_likes: story.score,
        engagement_comments: story.descendants,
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
        ingested++;
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        ingested,
        skipped,
        errors: errors.length > 0 ? errors : undefined,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("ingest-hackernews error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
