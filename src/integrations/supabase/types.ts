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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      appointment_services: {
        Row: {
          appointment_id: string
          duration_minutes: number
          id: string
          position: number
          price: number
          service_id: string | null
          service_name: string
        }
        ComputedFields: never
        Insert: {
          appointment_id: string
          duration_minutes: number
          id?: string
          position?: number
          price: number
          service_id?: string | null
          service_name: string
        }
        Update: {
          appointment_id?: string
          duration_minutes?: number
          id?: string
          position?: number
          price?: number
          service_id?: string | null
          service_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointment_services_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      appointments: {
        Row: {
          client_id: string
          created_at: string
          end_at: string
          id: string
          start_at: string
          status: Database["public"]["Enums"]["appointment_status"]
          total_duration: number
          total_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          created_at?: string
          end_at: string
          id?: string
          start_at: string
          status?: Database["public"]["Enums"]["appointment_status"]
          total_duration: number
          total_price: number
          updated_at?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          end_at?: string
          id?: string
          start_at?: string
          status?: Database["public"]["Enums"]["appointment_status"]
          total_duration?: number
          total_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery_images: {
        Row: {
          caption: string
          created_at: string
          id: string
          image_url: string
          sort_order: number
          storage_path: string | null
        }
        ComputedFields: never
        Insert: {
          caption?: string
          created_at?: string
          id?: string
          image_url: string
          sort_order?: number
          storage_path?: string | null
        }
        Update: {
          caption?: string
          created_at?: string
          id?: string
          image_url?: string
          sort_order?: number
          storage_path?: string | null
        }
        Relationships: []
      }
      loyalty_reward_usages: {
        Row: {
          amount: number
          appointment_id: string
          id: string
          reward_id: string
          used_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          appointment_id: string
          id?: string
          reward_id: string
          used_at?: string
        }
        Update: {
          amount?: number
          appointment_id?: string
          id?: string
          reward_id?: string
          used_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_reward_usages_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_reward_usages_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: true
            referencedRelation: "loyalty_rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      loyalty_rewards: {
        Row: {
          amount: number
          client_id: string
          earned_at: string
          id: string
          milestone: number
          status: Database["public"]["Enums"]["reward_status"]
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          client_id: string
          earned_at?: string
          id?: string
          milestone: number
          status?: Database["public"]["Enums"]["reward_status"]
          used_at?: string | null
        }
        Update: {
          amount?: number
          client_id?: string
          earned_at?: string
          id?: string
          milestone?: number
          status?: Database["public"]["Enums"]["reward_status"]
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_rewards_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_received: number
          appointment_id: string
          created_at: string
          discount_amount: number
          id: string
          method: Database["public"]["Enums"]["payment_method"]
          received_at: string
          reward_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_received: number
          appointment_id: string
          created_at?: string
          discount_amount?: number
          id?: string
          method: Database["public"]["Enums"]["payment_method"]
          received_at: string
          reward_id?: string | null
        }
        Update: {
          amount_received?: number
          appointment_id?: string
          created_at?: string
          discount_amount?: number
          id?: string
          method?: Database["public"]["Enums"]["payment_method"]
          received_at?: string
          reward_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: true
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "loyalty_rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          age: number
          created_at: string
          email: string
          full_name: string
          id: string
          updated_at: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          age: number
          created_at?: string
          email: string
          full_name: string
          id: string
          updated_at?: string
          whatsapp: string
        }
        Update: {
          age?: number
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          updated_at?: string
          whatsapp?: string
        }
        Relationships: []
      }
      schedule_blocks: {
        Row: {
          created_at: string
          end_at: string
          id: string
          kind: Database["public"]["Enums"]["block_kind"]
          reason: string
          start_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_at: string
          id?: string
          kind?: Database["public"]["Enums"]["block_kind"]
          reason?: string
          start_at: string
        }
        Update: {
          created_at?: string
          end_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["block_kind"]
          reason?: string
          start_at?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          active: boolean
          archived: boolean
          created_at: string
          description: string
          duration_minutes: number
          id: string
          name: string
          price: number
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          archived?: boolean
          created_at?: string
          description?: string
          duration_minutes: number
          id?: string
          name: string
          price: number
          sort_order?: number
        }
        Update: {
          active?: boolean
          archived?: boolean
          created_at?: string
          description?: string
          duration_minutes?: number
          id?: string
          name?: string
          price?: number
          sort_order?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_clients: {
        Args: Record<PropertyKey, never>
        Returns: {
          age: number
          completed_count: number
          created_at: string
          email: string
          full_name: string
          id: string
          last_visit: string
          rewards_available: number
          rewards_used: number
          whatsapp: string
        }[]
      }
      admin_complete_appointment: {
        Args: {
          p_amount: number
          p_appointment_id: string
          p_method: Database["public"]["Enums"]["payment_method"]
          p_received_at: string
          p_reward_id?: string
        }
        Returns: undefined
      }
      admin_create_block: {
        Args: {
          p_end: string
          p_kind: Database["public"]["Enums"]["block_kind"]
          p_reason: string
          p_start: string
        }
        Returns: string
      }
      admin_set_status: {
        Args: {
          p_appointment_id: string
          p_status: Database["public"]["Enums"]["appointment_status"]
        }
        Returns: undefined
      }
      book_appointment: {
        Args: { p_service_ids: string[]; p_start: string }
        Returns: string
      }
      get_available_slots: {
        Args: { p_date: string; p_duration: number }
        Returns: {
          slot_start: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      slot_problem: {
        Args: { p_end: string; p_start: string }
        Returns: string
      }
      sync_loyalty: { Args: { p_client: string }; Returns: undefined }
      work_periods: {
        Args: { p_date: string }
        Returns: {
          period_end: string
          period_start: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "client"
      appointment_status: "confirmed" | "completed" | "cancelled" | "no_show"
      block_kind: "slot" | "day" | "vacation" | "holiday" | "other"
      payment_method: "pix" | "cash" | "credit_card" | "debit_card"
      reward_status: "available" | "used"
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
      app_role: ["admin", "client"],
      appointment_status: ["confirmed", "completed", "cancelled", "no_show"],
      block_kind: ["slot", "day", "vacation", "holiday", "other"],
      payment_method: ["pix", "cash", "credit_card", "debit_card"],
      reward_status: ["available", "used"],
    },
  },
} as const
