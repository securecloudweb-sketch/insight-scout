export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      alert_rules: {
        Row: {
          active: boolean
          created_at: string
          id: string
          intent_types: Database["public"]["Enums"]["intent_type"][] | null
          min_intent_score: number
          name: string
          notify_browser: boolean
          notify_email: boolean
          platforms: Database["public"]["Enums"]["platform_type"][] | null
          updated_at: string
          urgencies: Database["public"]["Enums"]["urgency_level"][] | null
          user_id: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          intent_types?: Database["public"]["Enums"]["intent_type"][] | null
          min_intent_score?: number
          name?: string
          notify_browser?: boolean
          notify_email?: boolean
          platforms?: Database["public"]["Enums"]["platform_type"][] | null
          updated_at?: string
          urgencies?: Database["public"]["Enums"]["urgency_level"][] | null
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          intent_types?: Database["public"]["Enums"]["intent_type"][] | null
          min_intent_score?: number
          name?: string
          notify_browser?: boolean
          notify_email?: boolean
          platforms?: Database["public"]["Enums"]["platform_type"][] | null
          updated_at?: string
          urgencies?: Database["public"]["Enums"]["urgency_level"][] | null
          user_id?: string
        }
        Relationships: []
      }
      icp_config: {
        Row: {
          company_sizes: string[] | null
          created_at: string
          id: string
          industries: string[] | null
          job_titles: string[] | null
          pain_vocabulary: string[] | null
          regions: string[] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          company_sizes?: string[] | null
          created_at?: string
          id?: string
          industries?: string[] | null
          job_titles?: string[] | null
          pain_vocabulary?: string[] | null
          regions?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          company_sizes?: string[] | null
          created_at?: string
          id?: string
          industries?: string[] | null
          job_titles?: string[] | null
          pain_vocabulary?: string[] | null
          regions?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      platform_connections: {
        Row: {
          connected: boolean
          created_at: string
          handle: string | null
          id: string
          platform: string
          updated_at: string
          user_id: string
        }
        Insert: {
          connected?: boolean
          created_at?: string
          handle?: string | null
          id?: string
          platform: string
          updated_at?: string
          user_id: string
        }
        Update: {
          connected?: boolean
          created_at?: string
          handle?: string | null
          id?: string
          platform?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      saved_queries: {
        Row: {
          active: boolean | null
          created_at: string
          id: string
          name: string
          platforms: Database["public"]["Enums"]["platform_type"][] | null
          query: string
          signals_found: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          active?: boolean | null
          created_at?: string
          id?: string
          name: string
          platforms?: Database["public"]["Enums"]["platform_type"][] | null
          query: string
          signals_found?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean | null
          created_at?: string
          id?: string
          name?: string
          platforms?: Database["public"]["Enums"]["platform_type"][] | null
          query?: string
          signals_found?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      signals: {
        Row: {
          archived: boolean | null
          assigned_to: string | null
          author_avatar: string | null
          author_bio: string | null
          author_followers: number | null
          author_username: string
          budget_signals: string | null
          buying_stage: Database["public"]["Enums"]["buying_stage"] | null
          company_context: string | null
          content: string
          created_at: string
          engagement_angle: string | null
          engagement_comments: number | null
          engagement_likes: number | null
          engagement_shares: number | null
          icp_match_score: number | null
          id: string
          intent_score: number | null
          intent_type: Database["public"]["Enums"]["intent_type"] | null
          internal_notes: string | null
          key_quotes: string[] | null
          pain_points: string[] | null
          platform: Database["public"]["Enums"]["platform_type"]
          recommended_action: string | null
          sentiment: string | null
          starred: boolean | null
          timeline_indicators: string[] | null
          timestamp: string
          updated_at: string
          urgency: Database["public"]["Enums"]["urgency_level"] | null
          url: string | null
          user_id: string
        }
        Insert: {
          archived?: boolean | null
          assigned_to?: string | null
          author_avatar?: string | null
          author_bio?: string | null
          author_followers?: number | null
          author_username: string
          budget_signals?: string | null
          buying_stage?: Database["public"]["Enums"]["buying_stage"] | null
          company_context?: string | null
          content: string
          created_at?: string
          engagement_angle?: string | null
          engagement_comments?: number | null
          engagement_likes?: number | null
          engagement_shares?: number | null
          icp_match_score?: number | null
          id?: string
          intent_score?: number | null
          intent_type?: Database["public"]["Enums"]["intent_type"] | null
          internal_notes?: string | null
          key_quotes?: string[] | null
          pain_points?: string[] | null
          platform: Database["public"]["Enums"]["platform_type"]
          recommended_action?: string | null
          sentiment?: string | null
          starred?: boolean | null
          timeline_indicators?: string[] | null
          timestamp?: string
          updated_at?: string
          urgency?: Database["public"]["Enums"]["urgency_level"] | null
          url?: string | null
          user_id: string
        }
        Update: {
          archived?: boolean | null
          assigned_to?: string | null
          author_avatar?: string | null
          author_bio?: string | null
          author_followers?: number | null
          author_username?: string
          budget_signals?: string | null
          buying_stage?: Database["public"]["Enums"]["buying_stage"] | null
          company_context?: string | null
          content?: string
          created_at?: string
          engagement_angle?: string | null
          engagement_comments?: number | null
          engagement_likes?: number | null
          engagement_shares?: number | null
          icp_match_score?: number | null
          id?: string
          intent_score?: number | null
          intent_type?: Database["public"]["Enums"]["intent_type"] | null
          internal_notes?: string | null
          key_quotes?: string[] | null
          pain_points?: string[] | null
          platform?: Database["public"]["Enums"]["platform_type"]
          recommended_action?: string | null
          sentiment?: string | null
          starred?: boolean | null
          timeline_indicators?: string[] | null
          timestamp?: string
          updated_at?: string
          urgency?: Database["public"]["Enums"]["urgency_level"] | null
          url?: string | null
          user_id?: string
        }
        Relationships: []
      }
      team_members: {
        Row: {
          created_at: string
          email: string | null
          id: string
          name: string
          role: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          name: string
          role?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      buying_stage: "awareness" | "consideration" | "decision"
      intent_type:
        | "research"
        | "comparison"
        | "pain_point"
        | "ready_to_buy"
        | "question"
        | "recommendation_request"
      platform_type:
        | "twitter"
        | "reddit"
        | "linkedin"
        | "hackernews"
        | "producthunt"
        | "github"
        | "stackoverflow"
        | "discord"
        | "slack"
        | "youtube"
        | "indiehackers"
        | "devto"
      urgency_level: "low" | "medium" | "high" | "critical"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      buying_stage: ["awareness", "consideration", "decision"],
      intent_type: [
        "research",
        "comparison",
        "pain_point",
        "ready_to_buy",
        "question",
        "recommendation_request",
      ],
      platform_type: [
        "twitter",
        "reddit",
        "linkedin",
        "hackernews",
        "producthunt",
        "github",
        "stackoverflow",
        "discord",
        "slack",
        "youtube",
        "indiehackers",
        "devto",
      ],
      urgency_level: ["low", "medium", "high", "critical"],
    },
  },
} as const
