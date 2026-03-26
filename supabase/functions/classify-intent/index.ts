import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const { content, author_username, author_bio, author_followers, platform, engagement } = await req.json();

    if (!content) {
      return new Response(JSON.stringify({ error: "content is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const systemPrompt = `You are an expert B2B sales intelligence analyst. Analyze social media posts for buyer intent signals. You must call the classify_intent function with your analysis.`;

    const userPrompt = `Analyze this social media post for buyer intent signals.

POST: ${content}
AUTHOR: ${author_username || "unknown"}${author_bio ? ` | Bio: ${author_bio}` : ""}${author_followers ? ` | Followers: ${author_followers}` : ""}
PLATFORM: ${platform || "unknown"}
ENGAGEMENT: ${engagement ? `Likes: ${engagement.likes}, Comments: ${engagement.comments}, Shares: ${engagement.shares}` : "N/A"}

Provide a thorough analysis of buyer intent, pain points, urgency, and recommended engagement strategy.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "classify_intent",
              description: "Classify the buyer intent of a social media post",
              parameters: {
                type: "object",
                properties: {
                  intent_score: {
                    type: "integer",
                    description: "0-100 likelihood they are seeking a solution",
                  },
                  intent_type: {
                    type: "string",
                    enum: ["research", "comparison", "pain_point", "ready_to_buy", "question", "recommendation_request"],
                  },
                  urgency: {
                    type: "string",
                    enum: ["low", "medium", "high", "critical"],
                  },
                  buying_stage: {
                    type: "string",
                    enum: ["awareness", "consideration", "decision"],
                  },
                  pain_points: {
                    type: "array",
                    items: { type: "string" },
                    description: "Specific problems mentioned",
                  },
                  timeline_indicators: {
                    type: "array",
                    items: { type: "string" },
                    description: "Urgency signals like deadlines or timeframes",
                  },
                  budget_signals: {
                    type: "string",
                    description: "Any mentions of budget, pricing, or cost concerns",
                  },
                  company_context: {
                    type: "string",
                    description: "Inferred company size, industry, role",
                  },
                  icp_match_score: {
                    type: "integer",
                    description: "0-100 how well they match a typical B2B SaaS ICP",
                  },
                  key_quotes: {
                    type: "array",
                    items: { type: "string" },
                    description: "Most relevant quotes from the post",
                  },
                  sentiment: {
                    type: "string",
                    enum: ["positive", "neutral", "negative", "frustrated"],
                  },
                  recommended_action: {
                    type: "string",
                    description: "What to do: engage now, monitor, or archive",
                  },
                  engagement_angle: {
                    type: "string",
                    description: "How to respond effectively to this post",
                  },
                },
                required: [
                  "intent_score", "intent_type", "urgency", "buying_stage",
                  "pain_points", "key_quotes", "sentiment", "recommended_action",
                  "engagement_angle", "icp_match_score",
                ],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "classify_intent" } },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", response.status, errorText);

      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add funds in Settings > Workspace > Usage." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall?.function?.arguments) {
      throw new Error("No structured output from AI");
    }

    const analysis = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify({ analysis }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("classify-intent error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
