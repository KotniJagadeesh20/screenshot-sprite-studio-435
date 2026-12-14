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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      availability_rules: {
        Row: {
          created_at: string
          end_time: string
          ground_id: string
          id: string
          start_time: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_time: string
          ground_id: string
          id?: string
          start_time: string
          weekday: number
        }
        Update: {
          created_at?: string
          end_time?: string
          ground_id?: string
          id?: string
          start_time?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "availability_rules_ground_id_fkey"
            columns: ["ground_id"]
            isOneToOne: false
            referencedRelation: "grounds"
            referencedColumns: ["id"]
          },
        ]
      }
      blocked_dates: {
        Row: {
          created_at: string
          date: string
          ground_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          ground_id: string
          id?: string
        }
        Update: {
          created_at?: string
          date?: string
          ground_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blocked_dates_ground_id_fkey"
            columns: ["ground_id"]
            isOneToOne: false
            referencedRelation: "grounds"
            referencedColumns: ["id"]
          },
        ]
      }
      grounds: {
        Row: {
          address: string
          area: string
          created_at: string
          description: string
          id: string
          is_active: boolean
          name: string
          owner_id: string
          photo_urls: string[]
          price_per_slot: number
          slug: string
          whatsapp_phone: string
        }
        ComputedFields: never
        Insert: {
          address: string
          area: string
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          name: string
          owner_id: string
          photo_urls?: string[]
          price_per_slot: number
          slug: string
          whatsapp_phone?: string
        }
        Update: {
          address?: string
          area?: string
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          name?: string
          owner_id?: string
          photo_urls?: string[]
          price_per_slot?: number
          slug?: string
          whatsapp_phone?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          phone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      slot_teams: {
        Row: {
          booking_token: string
          created_at: string
          id: string
          open_to_opponents: boolean
          phone: string
          players_count: number
          role: string
          slot_id: string
          status: string
          team_name: string
        }
        ComputedFields: never
        Insert: {
          booking_token?: string
          created_at?: string
          id?: string
          open_to_opponents?: boolean
          phone: string
          players_count: number
          role: string
          slot_id: string
          status?: string
          team_name: string
        }
        Update: {
          booking_token?: string
          created_at?: string
          id?: string
          open_to_opponents?: boolean
          phone?: string
          players_count?: number
          role?: string
          slot_id?: string
          status?: string
          team_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "slot_teams_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "slots"
            referencedColumns: ["id"]
          },
        ]
      }
      slots: {
        Row: {
          created_at: string
          date: string
          end_time: string
          ground_id: string
          id: string
          start_time: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          end_time: string
          ground_id: string
          id?: string
          start_time: string
          status: string
        }
        Update: {
          created_at?: string
          date?: string
          end_time?: string
          ground_id?: string
          id?: string
          start_time?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "slots_ground_id_fkey"
            columns: ["ground_id"]
            isOneToOne: false
            referencedRelation: "grounds"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      book_ground_slot: {
        Args: {
          p_date: string
          p_end_time: string
          p_ground_id: string
          p_open_to_opponents: boolean
          p_phone: string
          p_players_count: number
          p_start_time: string
          p_team_name: string
        }
        Returns: {
          booking_token: string
          slot_id: string
        }[]
      }
      get_host_booking: {
        Args: { p_booking_token: string }
        Returns: {
          address: string
          area: string
          booking_date: string
          end_time: string
          ground_name: string
          host_phone: string
          host_players_count: number
          host_team_name: string
          open_to_opponents: boolean
          opponent_phone: string
          opponent_players_count: number
          opponent_status: string
          opponent_team_name: string
          price_per_slot: number
          slot_id: string
          slot_status: string
          start_time: string
          whatsapp_phone: string
        }[]
      }
      list_open_matches: {
        Args: { p_area?: string; p_date?: string }
        Returns: {
          area: string
          date: string
          end_time: string
          ground_name: string
          host_team_name: string
          price_per_slot: number
          slot_id: string
          start_time: string
        }[]
      }
      request_ground_opponent: {
        Args: {
          p_phone: string
          p_players_count: number
          p_slot_id: string
          p_team_name: string
        }
        Returns: string
      }
      respond_to_opponent: {
        Args: { p_booking_token: string; p_decision: string }
        Returns: boolean
      }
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
