export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      app_users: {
        Row: {
          age_group: string;
          city: string;
          created_at: string;
          date_of_birth: string;
          email: string;
          first_name: string;
          id: string;
          last_name: string;
          phone: string;
          postal_code: string;
          school_city: string;
          school_id: string;
          school_kind: string;
          school_name: string;
          school_state: string;
          state: string;
          status: string;
          street_address: string;
        };
        Insert: {
          age_group: string;
          city?: string;
          created_at?: string;
          date_of_birth: string;
          email: string;
          first_name: string;
          id?: string;
          last_name?: string;
          phone?: string;
          postal_code?: string;
          school_city?: string;
          school_id?: string;
          school_kind?: string;
          school_name?: string;
          school_state?: string;
          state?: string;
          status: string;
          street_address?: string;
        };
        Update: {
          age_group?: string;
          city?: string;
          created_at?: string;
          date_of_birth?: string;
          email?: string;
          first_name?: string;
          id?: string;
          last_name?: string;
          phone?: string;
          postal_code?: string;
          school_city?: string;
          school_id?: string;
          school_kind?: string;
          school_name?: string;
          school_state?: string;
          state?: string;
          status?: string;
          street_address?: string;
        };
        Relationships: [];
      };
      consents: {
        Row: {
          created_at: string;
          decided_at: string | null;
          decision: string;
          expires_at: string | null;
          guardian_email: string;
          id: string;
          sent_at: string | null;
          token: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          decided_at?: string | null;
          decision: string;
          expires_at?: string | null;
          guardian_email: string;
          id?: string;
          sent_at?: string | null;
          token: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          decided_at?: string | null;
          decision?: string;
          expires_at?: string | null;
          guardian_email?: string;
          id?: string;
          sent_at?: string | null;
          token?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "consents_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "app_users";
            referencedColumns: ["id"];
          },
        ];
      };
      goals: {
        Row: {
          created_at: string;
          current_amount_cents: number;
          id: string;
          linked_account_id: string | null;
          name: string;
          plan_stale: boolean;
          saved_plan: Record<string, unknown> | null;
          saved_plan_at: string | null;
          target_amount_cents: number;
          target_date: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          current_amount_cents?: number;
          id?: string;
          linked_account_id?: string | null;
          name: string;
          plan_stale?: boolean;
          saved_plan?: Record<string, unknown> | null;
          saved_plan_at?: string | null;
          target_amount_cents: number;
          target_date: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          current_amount_cents?: number;
          id?: string;
          linked_account_id?: string | null;
          name?: string;
          plan_stale?: boolean;
          saved_plan?: Record<string, unknown> | null;
          saved_plan_at?: string | null;
          target_amount_cents?: number;
          target_date?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "goals_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "app_users";
            referencedColumns: ["id"];
          },
        ];
      };
      bank_connections: {
        Row: {
          id: string;
          user_id: string;
          bank_id: string;
          bank_name: string;
          bank_city: string;
          bank_state: string;
          domain: string | null;
          item_id: string | null;
          access_token: string | null;
          institution_id: string | null;
          connected_at: string;
          last_refreshed_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          bank_id: string;
          bank_name: string;
          bank_city?: string;
          bank_state?: string;
          domain?: string | null;
          item_id?: string | null;
          access_token?: string | null;
          institution_id?: string | null;
          connected_at?: string;
          last_refreshed_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          bank_id?: string;
          bank_name?: string;
          bank_city?: string;
          bank_state?: string;
          domain?: string | null;
          item_id?: string | null;
          access_token?: string | null;
          institution_id?: string | null;
          connected_at?: string;
          last_refreshed_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bank_connections_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "app_users";
            referencedColumns: ["id"];
          },
        ];
      };
      bank_accounts: {
        Row: {
          id: string;
          connection_id: string;
          user_id: string;
          external_id: string;
          name: string;
          account_type: string;
          balance_cents: number;
          currency: string;
          last_updated_at: string;
        };
        Insert: {
          id?: string;
          connection_id: string;
          user_id: string;
          external_id: string;
          name: string;
          account_type: string;
          balance_cents?: number;
          currency?: string;
          last_updated_at?: string;
        };
        Update: {
          id?: string;
          connection_id?: string;
          user_id?: string;
          external_id?: string;
          name?: string;
          account_type?: string;
          balance_cents?: number;
          currency?: string;
          last_updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bank_accounts_connection_id_fkey";
            columns: ["connection_id"];
            isOneToOne: false;
            referencedRelation: "bank_connections";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bank_accounts_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "app_users";
            referencedColumns: ["id"];
          },
        ];
      };
      expenses: {
        Row: {
          id: string;
          user_id: string;
          merchant: string;
          purchase_date: string;
          amount_cents: number;
          category: string;
          receipt_path: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          merchant: string;
          purchase_date: string;
          amount_cents: number;
          category: string;
          receipt_path: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          merchant?: string;
          purchase_date?: string;
          amount_cents?: number;
          category?: string;
          receipt_path?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "expenses_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "app_users";
            referencedColumns: ["id"];
          },
        ];
      };
      statement_transactions: {
        Row: {
          id: string;
          user_id: string;
          merchant: string;
          purchase_date: string;
          amount_cents: number;
          category: string;
          created_at: string;
        };
        Insert: {
          id: string;
          user_id: string;
          merchant: string;
          purchase_date: string;
          amount_cents: number;
          category: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          merchant?: string;
          purchase_date?: string;
          amount_cents?: number;
          category?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      balance_snapshots: {
        Row: {
          id: string;
          user_id: string;
          assets_cents: number | null;
          captured_at: string;
          debts_cents: number | null;
          net_worth_cents: number | null;
          savings_cents: number;
        };
        Insert: {
          id: string;
          user_id: string;
          assets_cents?: number | null;
          captured_at: string;
          debts_cents?: number | null;
          net_worth_cents?: number | null;
          savings_cents: number;
        };
        Update: {
          id?: string;
          user_id?: string;
          assets_cents?: number | null;
          captured_at?: string;
          debts_cents?: number | null;
          net_worth_cents?: number | null;
          savings_cents?: number;
        };
        Relationships: [];
      };
      streak_weeks: {
        Row: {
          user_id: string;
          week_start: string;
          increased: boolean;
          start_cents: number;
          end_cents: number;
        };
        Insert: {
          user_id: string;
          week_start: string;
          increased: boolean;
          start_cents: number;
          end_cents: number;
        };
        Update: {
          user_id?: string;
          week_start?: string;
          increased?: boolean;
          start_cents?: number;
          end_cents?: number;
        };
        Relationships: [];
      };
      savings_streaks: {
        Row: {
          user_id: string;
          current_streak: number;
          longest_streak: number;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          current_streak: number;
          longest_streak: number;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          current_streak?: number;
          longest_streak?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      lessons: {
        Row: {
          id: string;
          title: string;
          body: string;
          takeaway: string;
          topics: string[];
          minutes: number;
          youtube_url: string;
          youtube_label: string;
          context_key: string;
        };
        Insert: {
          id: string;
          title: string;
          body: string;
          takeaway: string;
          topics: string[];
          minutes: number;
          youtube_url?: string;
          youtube_label?: string;
          context_key?: string;
        };
        Update: {
          id?: string;
          title?: string;
          body?: string;
          takeaway?: string;
          topics?: string[];
          minutes?: number;
          youtube_url?: string;
          youtube_label?: string;
          context_key?: string;
        };
        Relationships: [];
      };
      consent_resends: {
        Row: {
          id: string;
          user_id: string;
          consent_id: string;
          guardian_email: string;
          sent_at: string;
        };
        Insert: {
          id: string;
          user_id: string;
          consent_id: string;
          guardian_email: string;
          sent_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          consent_id?: string;
          guardian_email?: string;
          sent_at?: string;
        };
        Relationships: [];
      };
      goal_changes: {
        Row: {
          id: string;
          goal_id: string;
          user_id: string;
          old_target_amount_cents: number;
          new_target_amount_cents: number;
          old_target_date: string;
          new_target_date: string;
          note: string | null;
          changed_at: string;
        };
        Insert: {
          id: string;
          goal_id: string;
          user_id: string;
          old_target_amount_cents: number;
          new_target_amount_cents: number;
          old_target_date: string;
          new_target_date: string;
          note?: string | null;
          changed_at?: string;
        };
        Update: {
          id?: string;
          goal_id?: string;
          user_id?: string;
          old_target_amount_cents?: number;
          new_target_amount_cents?: number;
          old_target_date?: string;
          new_target_date?: string;
          note?: string | null;
          changed_at?: string;
        };
        Relationships: [];
      };
      goal_suggestions: {
        Row: {
          id: string;
          user_id: string;
          goal_id: string;
          kind: string;
          title: string;
          detail: string;
          effect: string;
          weekly_cents: number;
          target_amount_cents: number | null;
          target_date: string | null;
          status: string;
          basis: string;
          created_at: string;
        };
        Insert: {
          id: string;
          user_id: string;
          goal_id: string;
          kind: string;
          title: string;
          detail: string;
          effect: string;
          weekly_cents: number;
          target_amount_cents?: number | null;
          target_date?: string | null;
          status?: string;
          basis: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          goal_id?: string;
          kind?: string;
          title?: string;
          detail?: string;
          effect?: string;
          weekly_cents?: number;
          target_amount_cents?: number | null;
          target_date?: string | null;
          status?: string;
          basis?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      challenge_participations: {
        Row: {
          id: string;
          user_id: string;
          week_start: string;
          challenge_id: string;
          joined_at: string;
          status: string;
          progress_cents: number;
          measured: boolean;
          closed_at: string | null;
        };
        Insert: {
          id: string;
          user_id: string;
          week_start: string;
          challenge_id: string;
          joined_at?: string;
          status?: string;
          progress_cents?: number;
          measured?: boolean;
          closed_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          week_start?: string;
          challenge_id?: string;
          joined_at?: string;
          status?: string;
          progress_cents?: number;
          measured?: boolean;
          closed_at?: string | null;
        };
        Relationships: [];
      };
      lesson_quizzes: {
        Row: {
          id: string;
          lesson_id: string;
          topics: string[];
          pass_percent: number;
        };
        Insert: {
          id: string;
          lesson_id: string;
          topics?: string[];
          pass_percent?: number;
        };
        Update: {
          id?: string;
          lesson_id?: string;
          topics?: string[];
          pass_percent?: number;
        };
        Relationships: [];
      };
      lesson_quiz_questions: {
        Row: {
          id: string;
          quiz_id: string;
          position: number;
          prompt: string;
          choices: Json;
          correct_index: number;
          explanation: string;
        };
        Insert: {
          id: string;
          quiz_id: string;
          position: number;
          prompt: string;
          choices: Json;
          correct_index: number;
          explanation: string;
        };
        Update: {
          id?: string;
          quiz_id?: string;
          position?: number;
          prompt?: string;
          choices?: Json;
          correct_index?: number;
          explanation?: string;
        };
        Relationships: [];
      };
      lesson_quiz_attempts: {
        Row: {
          id: string;
          user_id: string;
          lesson_id: string;
          quiz_id: string;
          score: number;
          total: number;
          passed: boolean;
          answers: Json;
          created_at: string;
        };
        Insert: {
          id: string;
          user_id: string;
          lesson_id: string;
          quiz_id: string;
          score: number;
          total: number;
          passed: boolean;
          answers: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          lesson_id?: string;
          quiz_id?: string;
          score?: number;
          total?: number;
          passed?: boolean;
          answers?: Json;
          created_at?: string;
        };
        Relationships: [];
      };
      community_profiles: {
        Row: {
          user_id: string;
          username: string;
          country: string;
          show_on_friend_leaderboard: boolean;
          regional_opt_in: boolean;
        };
        Insert: {
          user_id: string;
          username: string;
          country?: string;
          show_on_friend_leaderboard?: boolean;
          regional_opt_in?: boolean;
        };
        Update: {
          user_id?: string;
          username?: string;
          country?: string;
          show_on_friend_leaderboard?: boolean;
          regional_opt_in?: boolean;
        };
        Relationships: [];
      };
      partnerships: {
        Row: {
          id: string;
          requester_id: string;
          addressee_id: string;
          status: string;
          created_at: string;
          responded_at: string | null;
          ended_at: string | null;
        };
        Insert: {
          id: string;
          requester_id: string;
          addressee_id: string;
          status: string;
          created_at?: string;
          responded_at?: string | null;
          ended_at?: string | null;
        };
        Update: {
          id?: string;
          requester_id?: string;
          addressee_id?: string;
          status?: string;
          created_at?: string;
          responded_at?: string | null;
          ended_at?: string | null;
        };
        Relationships: [];
      };
      encouragements: {
        Row: {
          id: string;
          partnership_id: string;
          from_user_id: string;
          to_user_id: string;
          preset: string;
          created_at: string;
        };
        Insert: {
          id: string;
          partnership_id: string;
          from_user_id: string;
          to_user_id: string;
          preset: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          partnership_id?: string;
          from_user_id?: string;
          to_user_id?: string;
          preset?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      leaderboard_snapshots: {
        Row: {
          scope: string;
          scope_key: string;
          week_start: string;
          computed_at: string;
          entries: Json;
        };
        Insert: {
          scope: string;
          scope_key: string;
          week_start: string;
          computed_at?: string;
          entries: Json;
        };
        Update: {
          scope?: string;
          scope_key?: string;
          week_start?: string;
          computed_at?: string;
          entries?: Json;
        };
        Relationships: [];
      };
      reminder_preferences: {
        Row: {
          user_id: string;
          streak_in_app: boolean;
          streak_email: boolean;
          goal_in_app: boolean;
          goal_email: boolean;
          challenge_in_app: boolean;
          challenge_email: boolean;
        };
        Insert: {
          user_id: string;
          streak_in_app?: boolean;
          streak_email?: boolean;
          goal_in_app?: boolean;
          goal_email?: boolean;
          challenge_in_app?: boolean;
          challenge_email?: boolean;
        };
        Update: {
          user_id?: string;
          streak_in_app?: boolean;
          streak_email?: boolean;
          goal_in_app?: boolean;
          goal_email?: boolean;
          challenge_in_app?: boolean;
          challenge_email?: boolean;
        };
        Relationships: [];
      };
      reminders: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          day: string;
          channels: string[];
          title: string;
          body: string;
          created_at: string;
          read_at: string | null;
        };
        Insert: {
          id: string;
          user_id: string;
          type: string;
          day: string;
          channels: string[];
          title: string;
          body: string;
          created_at?: string;
          read_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: string;
          day?: string;
          channels?: string[];
          title?: string;
          body?: string;
          created_at?: string;
          read_at?: string | null;
        };
        Relationships: [];
      };
      password_resets: {
        Row: {
          id: string;
          user_id: string;
          token_hash: string;
          expires_at: string;
          used_at: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          user_id: string;
          token_hash: string;
          expires_at: string;
          used_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          token_hash?: string;
          expires_at?: string;
          used_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      lesson_saves: {
        Row: {
          user_id: string;
          lesson_id: string;
          saved_at: string;
        };
        Insert: {
          user_id: string;
          lesson_id: string;
          saved_at?: string;
        };
        Update: {
          user_id?: string;
          lesson_id?: string;
          saved_at?: string;
        };
        Relationships: [];
      };
      lesson_reads: {
        Row: {
          user_id: string;
          lesson_id: string;
          read_at: string;
        };
        Insert: {
          user_id: string;
          lesson_id: string;
          read_at?: string;
        };
        Update: {
          user_id?: string;
          lesson_id?: string;
          read_at?: string;
        };
        Relationships: [];
      };
      user_badges: {
        Row: {
          user_id: string;
          badge_id: string;
          earned_at: string;
        };
        Insert: {
          user_id: string;
          badge_id: string;
          earned_at?: string;
        };
        Update: {
          user_id?: string;
          badge_id?: string;
          earned_at?: string;
        };
        Relationships: [];
      };
      weekly_summaries: {
        Row: {
          id: string;
          user_id: string;
          week_start: string;
          spending_cents: number;
          previous_spending_cents: number | null;
          top_categories: Json;
          goal_note: string;
          streak_note: string;
          tip: string;
          body: string;
          had_activity: boolean;
          source: string;
          created_at: string;
        };
        Insert: {
          id: string;
          user_id: string;
          week_start: string;
          spending_cents: number;
          previous_spending_cents?: number | null;
          top_categories: Json;
          goal_note: string;
          streak_note: string;
          tip: string;
          body: string;
          had_activity: boolean;
          source: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          week_start?: string;
          spending_cents?: number;
          previous_spending_cents?: number | null;
          top_categories?: Json;
          goal_note?: string;
          streak_note?: string;
          tip?: string;
          body?: string;
          had_activity?: boolean;
          source?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
