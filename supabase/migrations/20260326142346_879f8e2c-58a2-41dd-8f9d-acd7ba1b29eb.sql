
-- Create enum types
CREATE TYPE public.platform_type AS ENUM ('twitter', 'reddit', 'linkedin', 'hackernews', 'producthunt', 'github', 'stackoverflow', 'discord', 'slack', 'youtube', 'indiehackers', 'devto');
CREATE TYPE public.urgency_level AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE public.intent_type AS ENUM ('research', 'comparison', 'pain_point', 'ready_to_buy', 'question', 'recommendation_request');
CREATE TYPE public.buying_stage AS ENUM ('awareness', 'consideration', 'decision');

-- Signals table
CREATE TABLE public.signals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  platform platform_type NOT NULL,
  author_username TEXT NOT NULL,
  author_avatar TEXT,
  author_bio TEXT,
  author_followers INTEGER DEFAULT 0,
  content TEXT NOT NULL,
  url TEXT,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
  engagement_likes INTEGER DEFAULT 0,
  engagement_comments INTEGER DEFAULT 0,
  engagement_shares INTEGER DEFAULT 0,
  intent_score INTEGER DEFAULT 0 CHECK (intent_score >= 0 AND intent_score <= 100),
  intent_type intent_type,
  urgency urgency_level DEFAULT 'low',
  buying_stage buying_stage DEFAULT 'awareness',
  pain_points TEXT[] DEFAULT '{}',
  budget_signals TEXT,
  timeline_indicators TEXT[] DEFAULT '{}',
  company_context TEXT,
  icp_match_score INTEGER DEFAULT 0 CHECK (icp_match_score >= 0 AND icp_match_score <= 100),
  key_quotes TEXT[] DEFAULT '{}',
  engagement_angle TEXT,
  sentiment TEXT DEFAULT 'neutral',
  recommended_action TEXT DEFAULT 'monitor',
  starred BOOLEAN DEFAULT false,
  archived BOOLEAN DEFAULT false,
  assigned_to UUID,
  internal_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Saved queries table
CREATE TABLE public.saved_queries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  query TEXT NOT NULL,
  platforms platform_type[] DEFAULT '{}',
  active BOOLEAN DEFAULT true,
  signals_found INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ICP configuration table
CREATE TABLE public.icp_config (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  industries TEXT[] DEFAULT '{}',
  company_sizes TEXT[] DEFAULT '{}',
  job_titles TEXT[] DEFAULT '{}',
  regions TEXT[] DEFAULT '{}',
  pain_vocabulary TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_queries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.icp_config ENABLE ROW LEVEL SECURITY;

-- RLS policies for signals
CREATE POLICY "Users can view their own signals" ON public.signals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own signals" ON public.signals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own signals" ON public.signals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own signals" ON public.signals FOR DELETE USING (auth.uid() = user_id);

-- RLS policies for saved_queries
CREATE POLICY "Users can view their own queries" ON public.saved_queries FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own queries" ON public.saved_queries FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own queries" ON public.saved_queries FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own queries" ON public.saved_queries FOR DELETE USING (auth.uid() = user_id);

-- RLS policies for icp_config
CREATE POLICY "Users can view their own ICP" ON public.icp_config FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own ICP" ON public.icp_config FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own ICP" ON public.icp_config FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own ICP" ON public.icp_config FOR DELETE USING (auth.uid() = user_id);

-- Timestamps trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_signals_updated_at BEFORE UPDATE ON public.signals FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_saved_queries_updated_at BEFORE UPDATE ON public.saved_queries FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_icp_config_updated_at BEFORE UPDATE ON public.icp_config FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Indexes
CREATE INDEX idx_signals_user_id ON public.signals(user_id);
CREATE INDEX idx_signals_intent_score ON public.signals(intent_score DESC);
CREATE INDEX idx_signals_platform ON public.signals(platform);
CREATE INDEX idx_signals_urgency ON public.signals(urgency);
CREATE INDEX idx_signals_timestamp ON public.signals(timestamp DESC);
CREATE INDEX idx_saved_queries_user_id ON public.saved_queries(user_id);
CREATE INDEX idx_icp_config_user_id ON public.icp_config(user_id);
