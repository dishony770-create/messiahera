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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      admin_audit_log: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          changes: NonNullable<Json>
          created_at: string
          entity_id: string | null
          entity_label: string | null
          entity_type: string
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          entity_id?: string | null
          entity_label?: string | null
          entity_type: string
          id?: string
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          entity_id?: string | null
          entity_label?: string | null
          entity_type?: string
          id?: string
        }
        Relationships: []
      }
      admin_invites: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string | null
          permissions: string[]
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          permissions?: string[]
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          permissions?: string[]
        }
        Relationships: []
      }
      admin_permissions: {
        Row: {
          created_at: string
          id: string
          permission_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          permission_key: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          permission_key?: string
          user_id?: string
        }
        Relationships: []
      }
      analytics_config: {
        Row: {
          counting_since: string
          id: number
          public_counts_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          counting_since?: string
          id?: number
          public_counts_enabled?: boolean
        }
        Update: {
          counting_since?: string
          id?: number
          public_counts_enabled?: boolean
        }
        Relationships: []
      }
      analytics_conversions: {
        Row: {
          conversion_key: string
          created_at: string
          id: string
          kind: string
          page_view_id: string
          path: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          conversion_key: string
          created_at?: string
          id?: string
          kind: string
          page_view_id: string
          path: string
          session_id: string
        }
        Update: {
          conversion_key?: string
          created_at?: string
          id?: string
          kind?: string
          page_view_id?: string
          path?: string
          session_id?: string
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          country: string | null
          created_at: string
          device: string
          id: string
          lang: string
          meta: NonNullable<Json>
          page_view_id: string
          path: string
          referrer: string | null
          session_id: string
          type: string
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          device?: string
          id?: string
          lang?: string
          meta?: NonNullable<Json>
          page_view_id: string
          path: string
          referrer?: string | null
          session_id: string
          type: string
        }
        Update: {
          country?: string | null
          created_at?: string
          device?: string
          id?: string
          lang?: string
          meta?: NonNullable<Json>
          page_view_id?: string
          path?: string
          referrer?: string | null
          session_id?: string
          type?: string
        }
        Relationships: []
      }
      analytics_quality_daily: {
        Row: {
          admins_excluded: number
          bots_filtered: number
          date: string
          duplicates_removed: number
          early_rejected: number
          previews_excluded: number
        }
        ComputedFields: never
        Insert: {
          admins_excluded?: number
          bots_filtered?: number
          date: string
          duplicates_removed?: number
          early_rejected?: number
          previews_excluded?: number
        }
        Update: {
          admins_excluded?: number
          bots_filtered?: number
          date?: string
          duplicates_removed?: number
          early_rejected?: number
          previews_excluded?: number
        }
        Relationships: []
      }
      article_likes: {
        Row: {
          article_id: string
          likes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          likes?: number
          updated_at?: string
        }
        Update: {
          article_id?: string
          likes?: number
          updated_at?: string
        }
        Relationships: []
      }
      article_views: {
        Row: {
          article_id: string
          updated_at: string
          views: number
        }
        ComputedFields: never
        Insert: {
          article_id: string
          updated_at?: string
          views?: number
        }
        Update: {
          article_id?: string
          updated_at?: string
          views?: number
        }
        Relationships: []
      }
      cms_articles: {
        Row: {
          additional_images: string[]
          analytics_format: string | null
          analytics_tone: string | null
          analytics_topic: string | null
          author_id: string | null
          body: string
          category: string
          content_type: string
          created_at: string
          display_date: string | null
          editor_name: string | null
          excerpt: string
          id: string
          image_caption: string | null
          image_url: string | null
          length_band: string
          meta_description: string | null
          og_image: string | null
          published_at: string | null
          seo_title: string | null
          short_title: string | null
          slug: string
          status: string
          title: string
          topic_slug: string | null
          updated_at: string
          word_count: number
        }
        ComputedFields: never
        Insert: {
          additional_images?: string[]
          analytics_format?: string | null
          analytics_tone?: string | null
          analytics_topic?: string | null
          author_id?: string | null
          body?: string
          category?: string
          content_type?: string
          created_at?: string
          display_date?: string | null
          editor_name?: string | null
          excerpt?: string
          id?: string
          image_caption?: string | null
          image_url?: string | null
          length_band?: string
          meta_description?: string | null
          og_image?: string | null
          published_at?: string | null
          seo_title?: string | null
          short_title?: string | null
          slug: string
          status?: string
          title: string
          topic_slug?: string | null
          updated_at?: string
          word_count?: number
        }
        Update: {
          additional_images?: string[]
          analytics_format?: string | null
          analytics_tone?: string | null
          analytics_topic?: string | null
          author_id?: string | null
          body?: string
          category?: string
          content_type?: string
          created_at?: string
          display_date?: string | null
          editor_name?: string | null
          excerpt?: string
          id?: string
          image_caption?: string | null
          image_url?: string | null
          length_band?: string
          meta_description?: string | null
          og_image?: string | null
          published_at?: string | null
          seo_title?: string | null
          short_title?: string | null
          slug?: string
          status?: string
          title?: string
          topic_slug?: string | null
          updated_at?: string
          word_count?: number
        }
        Relationships: []
      }
      community_members: {
        Row: {
          accepted_at: string
          accepted_commandments: boolean[] | null
          certificate_number: string
          city: string | null
          country: string | null
          created_at: string
          declaration_version: string | null
          download_token: string
          email: string
          father_name: string
          full_name: string
          id: string
          ip_address: string | null
          phone: string | null
          signature_data_url: string
          updated_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          accepted_commandments?: boolean[] | null
          certificate_number?: string
          city?: string | null
          country?: string | null
          created_at?: string
          declaration_version?: string | null
          download_token?: string
          email: string
          father_name: string
          full_name: string
          id?: string
          ip_address?: string | null
          phone?: string | null
          signature_data_url: string
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          accepted_at?: string
          accepted_commandments?: boolean[] | null
          certificate_number?: string
          city?: string | null
          country?: string | null
          created_at?: string
          declaration_version?: string | null
          download_token?: string
          email?: string
          father_name?: string
          full_name?: string
          id?: string
          ip_address?: string | null
          phone?: string | null
          signature_data_url?: string
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          subject: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          subject?: string
        }
        Relationships: []
      }
      daily_stats: {
        Row: {
          completions: number
          date: string
          dimensions: NonNullable<Json>
          engaged_seconds: number
          format: string
          length_band: string
          path: string
          questions: number
          read_50: number
          signups: number
          topic: string
          unique_sessions: number
          unique_views: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completions?: number
          date: string
          dimensions?: NonNullable<Json>
          engaged_seconds?: number
          format?: string
          length_band?: string
          path: string
          questions?: number
          read_50?: number
          signups?: number
          topic?: string
          unique_sessions?: number
          unique_views?: number
          updated_at?: string
        }
        Update: {
          completions?: number
          date?: string
          dimensions?: NonNullable<Json>
          engaged_seconds?: number
          format?: string
          length_band?: string
          path?: string
          questions?: number
          read_50?: number
          signups?: number
          topic?: string
          unique_sessions?: number
          unique_views?: number
          updated_at?: string
        }
        Relationships: []
      }
      donations: {
        Row: {
          amount: number
          created_at: string
          currency: string
          donor_email: string | null
          donor_name: string | null
          environment: string
          id: string
          metadata: NonNullable<Json>
          mode: string
          status: string
          stripe_customer_id: string | null
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency: string
          donor_email?: string | null
          donor_name?: string | null
          environment?: string
          id?: string
          metadata?: NonNullable<Json>
          mode: string
          status?: string
          stripe_customer_id?: string | null
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          donor_email?: string | null
          donor_name?: string | null
          environment?: string
          id?: string
          metadata?: NonNullable<Json>
          mode?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      insights_content_catalog: {
        Row: {
          format: string | null
          length_band: string
          path: string
          title: string
          tone: string | null
          topic: string | null
          word_count: number
        }
        ComputedFields: never
        Insert: {
          format?: string | null
          length_band?: string
          path: string
          title: string
          tone?: string | null
          topic?: string | null
          word_count?: number
        }
        Update: {
          format?: string | null
          length_band?: string
          path?: string
          title?: string
          tone?: string | null
          topic?: string | null
          word_count?: number
        }
        Relationships: []
      }
      insights_questions_daily: {
        Row: {
          date: string
          questions: number
          topic: string
        }
        ComputedFields: never
        Insert: {
          date: string
          questions?: number
          topic: string
        }
        Update: {
          date?: string
          questions?: number
          topic?: string
        }
        Relationships: []
      }
      insights_settings: {
        Row: {
          id: number
          updated_at: string
          weights: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          id?: number
          updated_at?: string
          weights?: NonNullable<Json>
        }
        Update: {
          id?: number
          updated_at?: string
          weights?: NonNullable<Json>
        }
        Relationships: []
      }
      newsletter_campaigns: {
        Row: {
          article_ids: string[]
          body_html: string
          body_markdown: string
          created_at: string
          created_by: string | null
          id: string
          kind: string
          recipient_count: number
          scheduled_at: string | null
          sent_at: string | null
          status: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          article_ids?: string[]
          body_html?: string
          body_markdown?: string
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          recipient_count?: number
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          article_ids?: string[]
          body_html?: string
          body_markdown?: string
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          recipient_count?: number
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          last_sent_at: string | null
          source_url: string | null
          subscribed_at: string
          unsubscribed_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          last_sent_at?: string | null
          source_url?: string | null
          subscribed_at?: string
          unsubscribed_at?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          last_sent_at?: string | null
          source_url?: string | null
          subscribed_at?: string
          unsubscribed_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      page_views: {
        Row: {
          created_at: string
          device: string | null
          id: string
          language: string | null
          path: string
          referrer_host: string | null
          session_id: string
          timezone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device?: string | null
          id?: string
          language?: string | null
          path: string
          referrer_host?: string | null
          session_id: string
          timezone?: string | null
        }
        Update: {
          created_at?: string
          device?: string | null
          id?: string
          language?: string | null
          path?: string
          referrer_host?: string | null
          session_id?: string
          timezone?: string | null
        }
        Relationships: []
      }
      pages_seo: {
        Row: {
          lang: string
          meta_description: string | null
          og_image: string | null
          path: string
          seo_title: string | null
          short_title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          lang?: string
          meta_description?: string | null
          og_image?: string | null
          path: string
          seo_title?: string | null
          short_title?: string | null
          updated_at?: string
        }
        Update: {
          lang?: string
          meta_description?: string | null
          og_image?: string | null
          path?: string
          seo_title?: string | null
          short_title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      qa_comments: {
        Row: {
          body: string
          created_at: string
          id: string
          item_id: string
          name: string
          parent_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          item_id: string
          name: string
          parent_id?: string | null
          status?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          item_id?: string
          name?: string
          parent_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "qa_comments_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "qa_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qa_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "qa_comments"
            referencedColumns: ["id"]
          },
        ]
      }
      qa_items: {
        Row: {
          analytics_format: string | null
          analytics_tone: string | null
          analytics_topic: string | null
          answer: string
          created_at: string
          embedding: number[] | null
          id: string
          length_band: string
          meta_description: string | null
          og_image: string | null
          published: boolean
          question: string
          search_count: number
          seo_title: string | null
          short_title: string | null
          slug: string | null
          source: string
          source_path: string | null
          updated_at: string
          word_count: number
        }
        ComputedFields: never
        Insert: {
          analytics_format?: string | null
          analytics_tone?: string | null
          analytics_topic?: string | null
          answer: string
          created_at?: string
          embedding?: number[] | null
          id?: string
          length_band?: string
          meta_description?: string | null
          og_image?: string | null
          published?: boolean
          question: string
          search_count?: number
          seo_title?: string | null
          short_title?: string | null
          slug?: string | null
          source?: string
          source_path?: string | null
          updated_at?: string
          word_count?: number
        }
        Update: {
          analytics_format?: string | null
          analytics_tone?: string | null
          analytics_topic?: string | null
          answer?: string
          created_at?: string
          embedding?: number[] | null
          id?: string
          length_band?: string
          meta_description?: string | null
          og_image?: string | null
          published?: boolean
          question?: string
          search_count?: number
          seo_title?: string | null
          short_title?: string | null
          slug?: string | null
          source?: string
          source_path?: string | null
          updated_at?: string
          word_count?: number
        }
        Relationships: []
      }
      qa_rate_limits: {
        Row: {
          hits: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          hits?: number
          key: string
          window_start?: string
        }
        Update: {
          hits?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      qa_searches: {
        Row: {
          created_at: string
          id: string
          lang: string
          matched_id: string | null
          question: string
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lang?: string
          matched_id?: string | null
          question: string
          source?: string
        }
        Update: {
          created_at?: string
          id?: string
          lang?: string
          matched_id?: string | null
          question?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "qa_searches_matched_id_fkey"
            columns: ["matched_id"]
            isOneToOne: false
            referencedRelation: "qa_items"
            referencedColumns: ["id"]
          },
        ]
      }
      qa_submissions: {
        Row: {
          access_token: string
          answer: string | null
          created_at: string
          email: string
          id: string
          item_id: string | null
          lang: string
          name: string
          question: string
          status: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string
          answer?: string | null
          created_at?: string
          email: string
          id?: string
          item_id?: string | null
          lang?: string
          name: string
          question: string
          status?: string
        }
        Update: {
          access_token?: string
          answer?: string | null
          created_at?: string
          email?: string
          id?: string
          item_id?: string | null
          lang?: string
          name?: string
          question?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "qa_submissions_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "qa_items"
            referencedColumns: ["id"]
          },
        ]
      }
      question_groups: {
        Row: {
          created_at: string
          id: string
          lang: string
          qa_item_id: string | null
          text: string
          text_normalized: string
          topic_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lang?: string
          qa_item_id?: string | null
          text: string
          text_normalized: string
          topic_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          lang?: string
          qa_item_id?: string | null
          text?: string
          text_normalized?: string
          topic_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_groups_qa_item_id_fkey"
            columns: ["qa_item_id"]
            isOneToOne: false
            referencedRelation: "qa_items"
            referencedColumns: ["id"]
          },
        ]
      }
      questions_log: {
        Row: {
          answered_at: string | null
          created_at: string
          deleted_at: string | null
          group_id: string
          id: string
          lang: string
          qa_item_id: string | null
          search_id: string | null
          source: string
          status: string
          submission_id: string | null
          text: string
          text_normalized: string
          topic_id: string
        }
        ComputedFields: never
        Insert: {
          answered_at?: string | null
          created_at?: string
          deleted_at?: string | null
          group_id: string
          id?: string
          lang?: string
          qa_item_id?: string | null
          search_id?: string | null
          source?: string
          status?: string
          submission_id?: string | null
          text: string
          text_normalized: string
          topic_id?: string
        }
        Update: {
          answered_at?: string | null
          created_at?: string
          deleted_at?: string | null
          group_id?: string
          id?: string
          lang?: string
          qa_item_id?: string | null
          search_id?: string | null
          source?: string
          status?: string
          submission_id?: string | null
          text?: string
          text_normalized?: string
          topic_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "questions_log_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "question_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_log_qa_item_id_fkey"
            columns: ["qa_item_id"]
            isOneToOne: false
            referencedRelation: "qa_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_log_search_id_fkey"
            columns: ["search_id"]
            isOneToOne: true
            referencedRelation: "qa_searches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_log_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: true
            referencedRelation: "qa_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      questions_log_settings: {
        Row: {
          id: number
          retention_days: number
        }
        ComputedFields: never
        Insert: {
          id?: number
          retention_days?: number
        }
        Update: {
          id?: number
          retention_days?: number
        }
        Relationships: []
      }
      share_events: {
        Row: {
          channel: string
          created_at: string
          id: string
          referrer: string | null
          title: string | null
          url: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          channel: string
          created_at?: string
          id?: string
          referrer?: string | null
          title?: string | null
          url: string
          user_agent?: string | null
        }
        Update: {
          channel?: string
          created_at?: string
          id?: string
          referrer?: string | null
          title?: string | null
          url?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          id: string
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          id?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wa_conversations: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          last_message_at: string
          status: string
          unread_count: number
          updated_at: string
          wa_phone: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          id?: string
          last_message_at?: string
          status?: string
          unread_count?: number
          updated_at?: string
          wa_phone: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          last_message_at?: string
          status?: string
          unread_count?: number
          updated_at?: string
          wa_phone?: string
        }
        Relationships: []
      }
      wa_messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          direction: string
          id: string
          sender: string
          twilio_sid: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          conversation_id: string
          created_at?: string
          direction: string
          id?: string
          sender: string
          twilio_sid?: string | null
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          direction?: string
          id?: string
          sender?: string
          twilio_sid?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wa_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "wa_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _jsonb_diff: { Args: { _new: Json; _old: Json }; Returns: Json }
      decrement_article_like: { Args: { _article_id: string }; Returns: number }
      get_community_members_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_cron_job_runs: {
        Args: { _limit?: number }
        Returns: {
          duration_ms: number
          end_time: string
          jobid: number
          jobname: string
          return_message: string
          schedule: string
          start_time: string
          status: string
        }[]
      }
      has_permission: {
        Args: { _key: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_article_like: { Args: { _article_id: string }; Returns: number }
      increment_article_view: { Args: { _article_id: string }; Returns: number }
      insights_length_band: { Args: { _words: number }; Returns: string }
      insights_path_metadata: { Args: { _path: string }; Returns: Json }
      insights_report: { Args: { _days?: number }; Returns: Json }
      insights_word_count: { Args: { _text: string }; Returns: number }
      qa_allow_request: {
        Args: { _key: string; _limit: number }
        Returns: boolean
      }
      qa_count_search: { Args: { _id: string }; Returns: undefined }
      qa_match: {
        Args: { _vector: number[] }
        Returns: {
          id: string
          score: number
        }[]
      }
      qa_record_answer: {
        Args: {
          _answer: string
          _embedding: number[]
          _id: string
          _publish: boolean
          _source: string
        }
        Returns: undefined
      }
      qa_slugify: { Args: { _text: string }; Returns: string }
      question_log_create_draft: { Args: { _group: string }; Returns: string }
      question_log_link_draft: {
        Args: { _group: string; _item: string }
        Returns: undefined
      }
      question_log_normalize: { Args: { _text: string }; Returns: string }
      question_log_record: {
        Args: {
          _created: string
          _item: string
          _lang: string
          _search: string
          _source: string
          _status: string
          _submission: string
          _text: string
        }
        Returns: undefined
      }
      question_log_text: { Args: { _text: string }; Returns: string }
      question_log_topic: { Args: { _text: string }; Returns: string }
      questions_log_list: {
        Args: {
          _days?: number
          _grouped?: boolean
          _limit?: number
          _offset?: number
          _search?: string
          _sort?: string
          _source?: string
          _status?: string
          _topic?: string
          _trash?: boolean
        }
        Returns: Json
      }
      questions_log_manage: {
        Args: {
          _action: string
          _ids?: string[]
          _retention?: number
          _target?: string
          _topic?: string
        }
        Returns: undefined
      }
      questions_log_retention: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      record_analytics_quality: {
        Args: { _reason: string }
        Returns: undefined
      }
      record_qualified_event: {
        Args: {
          _device: string
          _lang: string
          _page_view_id: string
          _path: string
          _referrer: string
          _seconds: number
          _session_id: string
          _type: string
        }
        Returns: boolean
      }
      refresh_analytics_daily: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      set_article_views: {
        Args: { _article_id: string; _views: number }
        Returns: number
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user" | "super_admin"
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
    Enums: {
      app_role: ["admin", "moderator", "user", "super_admin"],
    },
  },
} as const
