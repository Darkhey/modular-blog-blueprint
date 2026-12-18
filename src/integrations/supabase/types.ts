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
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      blog_authors: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          id: string
          name: string
          short_bio: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          id?: string
          name: string
          short_bio?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          id?: string
          name?: string
          short_bio?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      blog_categories: {
        Row: {
          color: string | null
          created_at: string | null
          description: string | null
          id: string
          name: string
          slug: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          slug: string
          updated_at?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      blog_generation_runs: {
        Row: {
          category: string | null
          created_at: string
          error_message: string | null
          focus_keyword: string | null
          id: string
          mode: string
          model: string | null
          post_slug: string | null
          post_title: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          error_message?: string | null
          focus_keyword?: string | null
          id?: string
          mode?: string
          model?: string | null
          post_slug?: string | null
          post_title?: string | null
          status: string
        }
        Update: {
          category?: string | null
          created_at?: string
          error_message?: string | null
          focus_keyword?: string | null
          id?: string
          mode?: string
          model?: string | null
          post_slug?: string | null
          post_title?: string | null
          status?: string
        }
        Relationships: []
      }
      blog_post_ratings: {
        Row: {
          created_at: string | null
          id: string
          post_id: string
          rating: number
          user_fingerprint: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          post_id: string
          rating: number
          user_fingerprint?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          post_id?: string
          rating?: number
          user_fingerprint?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_post_ratings_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_post_tags: {
        Row: {
          post_id: string
          tag_id: string
        }
        ComputedFields: never
        Insert: {
          post_id: string
          tag_id: string
        }
        Update: {
          post_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_post_tags_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_post_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "blog_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          author_id: string | null
          category_id: string | null
          comment_count: number | null
          content: string
          costs: Json | null
          cover_url: string | null
          created_at: string | null
          difficulty: number | null
          effort_level: string | null
          excerpt: string
          faq: Json | null
          focus_keyword: string | null
          funding_available: string | null
          gallery_urls: string[] | null
          hero_image_url: string | null
          id: string
          image_alt: string | null
          image_credit: string | null
          important_notice: string | null
          interactive_elements: Json | null
          is_featured: boolean | null
          key_benefits: string[] | null
          keywords: string[] | null
          last_refreshed_at: string | null
          like_count: number | null
          payback_time: string | null
          published_at: string | null
          read_time: number
          savings_potential: string | null
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          status: string
          table_of_contents: Json | null
          title: string
          topic: string
          topic_color: string
          updated_at: string | null
          video_url: string | null
          view_count: number | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          category_id?: string | null
          comment_count?: number | null
          content: string
          costs?: Json | null
          cover_url?: string | null
          created_at?: string | null
          difficulty?: number | null
          effort_level?: string | null
          excerpt: string
          faq?: Json | null
          focus_keyword?: string | null
          funding_available?: string | null
          gallery_urls?: string[] | null
          hero_image_url?: string | null
          id?: string
          image_alt?: string | null
          image_credit?: string | null
          important_notice?: string | null
          interactive_elements?: Json | null
          is_featured?: boolean | null
          key_benefits?: string[] | null
          keywords?: string[] | null
          last_refreshed_at?: string | null
          like_count?: number | null
          payback_time?: string | null
          published_at?: string | null
          read_time: number
          savings_potential?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          status?: string
          table_of_contents?: Json | null
          title: string
          topic: string
          topic_color: string
          updated_at?: string | null
          video_url?: string | null
          view_count?: number | null
        }
        Update: {
          author_id?: string | null
          category_id?: string | null
          comment_count?: number | null
          content?: string
          costs?: Json | null
          cover_url?: string | null
          created_at?: string | null
          difficulty?: number | null
          effort_level?: string | null
          excerpt?: string
          faq?: Json | null
          focus_keyword?: string | null
          funding_available?: string | null
          gallery_urls?: string[] | null
          hero_image_url?: string | null
          id?: string
          image_alt?: string | null
          image_credit?: string | null
          important_notice?: string | null
          interactive_elements?: Json | null
          is_featured?: boolean | null
          key_benefits?: string[] | null
          keywords?: string[] | null
          last_refreshed_at?: string | null
          like_count?: number | null
          payback_time?: string | null
          published_at?: string | null
          read_time?: number
          savings_potential?: string | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          status?: string
          table_of_contents?: Json | null
          title?: string
          topic?: string
          topic_color?: string
          updated_at?: string | null
          video_url?: string | null
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "blog_authors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_posts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "blog_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_tags: {
        Row: {
          created_at: string | null
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      newsletter_subscriptions: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          id: string
          role: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          id: string
          role?: string | null
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          id?: string
          role?: string | null
          username?: string | null
        }
        Relationships: []
      }
      search_console_stats: {
        Row: {
          clicks: number
          ctr: number
          dimension: string
          id: string
          impressions: number
          page: string | null
          period_end: string | null
          period_start: string | null
          position: number
          query: string | null
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          clicks?: number
          ctr?: number
          dimension: string
          id?: string
          impressions?: number
          page?: string | null
          period_end?: string | null
          period_start?: string | null
          position?: number
          query?: string | null
          synced_at?: string
        }
        Update: {
          clicks?: number
          ctr?: number
          dimension?: string
          id?: string
          impressions?: number
          page?: string | null
          period_end?: string | null
          period_start?: string | null
          position?: number
          query?: string | null
          synced_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      increment_post_view: { Args: { post_slug: string }; Returns: undefined }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
