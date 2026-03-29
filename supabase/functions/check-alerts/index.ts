import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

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
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { signal_id, user_id } = await req.json();

    if (!signal_id || !user_id) {
      return new Response(JSON.stringify({ error: "signal_id and user_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch the signal
    const { data: signal, error: sigError } = await supabase
      .from("signals")
      .select("*")
      .eq("id", signal_id)
      .single();

    if (sigError || !signal) {
      return new Response(JSON.stringify({ error: "Signal not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch active alert rules for this user
    const { data: rules, error: rulesError } = await supabase
      .from("alert_rules")
      .select("*")
      .eq("user_id", user_id)
      .eq("active", true);

    if (rulesError || !rules || rules.length === 0) {
      return new Response(JSON.stringify({ matched: 0, notifications: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const notifications: { rule_name: string; channel: string }[] = [];

    for (const rule of rules) {
      // Check score threshold
      if ((signal.intent_score ?? 0) < rule.min_intent_score) continue;

      // Check platform filter
      if (rule.platforms && rule.platforms.length > 0 && !rule.platforms.includes(signal.platform)) continue;

      // Check urgency filter
      if (rule.urgencies && rule.urgencies.length > 0 && !rule.urgencies.includes(signal.urgency)) continue;

      // Check intent type filter
      if (rule.intent_types && rule.intent_types.length > 0 && !rule.intent_types.includes(signal.intent_type)) continue;

      // Rule matches — record notification
      if (rule.notify_email) {
        notifications.push({ rule_name: rule.name, channel: "email" });
      }
      if (rule.notify_browser) {
        notifications.push({ rule_name: rule.name, channel: "browser" });
      }
    }

    return new Response(
      JSON.stringify({ matched: notifications.length, notifications }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("check-alerts error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
