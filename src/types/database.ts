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
      brands: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          logo_url: string | null
          name_en: string
          name_fa: string
          slug: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name_en: string
          name_fa: string
          slug: string
          website_url?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name_en?: string
          name_fa?: string
          slug?: string
          website_url?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          description_en: string | null
          description_fa: string | null
          id: string
          is_active: boolean
          name_en: string
          name_fa: string
          parent_id: string | null
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description_en?: string | null
          description_fa?: string | null
          id?: string
          is_active?: boolean
          name_en: string
          name_fa: string
          parent_id?: string | null
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description_en?: string | null
          description_fa?: string | null
          id?: string
          is_active?: boolean
          name_en?: string
          name_fa?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      demo_order_items: {
        Row: {
          created_at: string
          currency: string
          id: string
          order_id: string
          product_id: string | null
          product_name_snapshot: string
          quantity: number
          unit_price: number
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency: string
          id?: string
          order_id: string
          product_id?: string | null
          product_name_snapshot: string
          quantity: number
          unit_price: number
          variant_id?: string | null
        }
        Update: {
          created_at?: string
          currency?: string
          id?: string
          order_id?: string
          product_id?: string | null
          product_name_snapshot?: string
          quantity?: number
          unit_price?: number
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "demo_order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "demo_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demo_order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demo_order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      demo_orders: {
        Row: {
          cart_snapshot: NonNullable<Json>
          created_at: string
          currency: string
          id: string
          order_number: string
          status: string
          subtotal: number
        }
        ComputedFields: never
        Insert: {
          cart_snapshot?: NonNullable<Json>
          created_at?: string
          currency: string
          id?: string
          order_number: string
          status?: string
          subtotal?: number
        }
        Update: {
          cart_snapshot?: NonNullable<Json>
          created_at?: string
          currency?: string
          id?: string
          order_number?: string
          status?: string
          subtotal?: number
        }
        Relationships: []
      }
      exchange_rates: {
        Row: {
          base_currency: string
          id: number
          is_public: boolean
          observed_at: string
          quote_currency: string
          rate: number
          source_name: string
        }
        ComputedFields: never
        Insert: {
          base_currency: string
          id?: never
          is_public?: boolean
          observed_at: string
          quote_currency: string
          rate: number
          source_name: string
        }
        Update: {
          base_currency?: string
          id?: never
          is_public?: boolean
          observed_at?: string
          quote_currency?: string
          rate?: number
          source_name?: string
        }
        Relationships: []
      }
      offers: {
        Row: {
          availability: string
          created_at: string
          currency: string
          expires_at: string | null
          id: string
          observed_at: string
          offer_status: string
          price: number
          product_id: string
          seller_name: string | null
          source_id: string
          source_product_url: string
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          availability?: string
          created_at?: string
          currency: string
          expires_at?: string | null
          id?: string
          observed_at: string
          offer_status?: string
          price: number
          product_id: string
          seller_name?: string | null
          source_id: string
          source_product_url: string
          variant_id?: string | null
        }
        Update: {
          availability?: string
          created_at?: string
          currency?: string
          expires_at?: string | null
          id?: string
          observed_at?: string
          offer_status?: string
          price?: number
          product_id?: string
          seller_name?: string | null
          source_id?: string
          source_product_url?: string
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "offers_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offers_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "price_sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offers_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      price_snapshots: {
        Row: {
          availability: string
          currency: string
          id: number
          observed_at: string
          offer_id: string
          price: number
          raw_payload: Json | null
        }
        ComputedFields: never
        Insert: {
          availability?: string
          currency: string
          id?: never
          observed_at: string
          offer_id: string
          price: number
          raw_payload?: Json | null
        }
        Update: {
          availability?: string
          currency?: string
          id?: never
          observed_at?: string
          offer_id?: string
          price?: number
          raw_payload?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "price_snapshots_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "offers"
            referencedColumns: ["id"]
          },
        ]
      }
      price_sources: {
        Row: {
          access_type: string
          api_docs_url: string | null
          base_url: string
          consecutive_failures: number
          created_at: string
          free_tier_notes: string | null
          id: string
          is_active: boolean
          last_checked_at: string | null
          last_success_at: string | null
          market: string
          name: string
          slug: string
          terms_reviewed_at: string | null
          terms_url: string | null
        }
        ComputedFields: never
        Insert: {
          access_type?: string
          api_docs_url?: string | null
          base_url: string
          consecutive_failures?: number
          created_at?: string
          free_tier_notes?: string | null
          id?: string
          is_active?: boolean
          last_checked_at?: string | null
          last_success_at?: string | null
          market: string
          name: string
          slug: string
          terms_reviewed_at?: string | null
          terms_url?: string | null
        }
        Update: {
          access_type?: string
          api_docs_url?: string | null
          base_url?: string
          consecutive_failures?: number
          created_at?: string
          free_tier_notes?: string | null
          id?: string
          is_active?: boolean
          last_checked_at?: string | null
          last_success_at?: string | null
          market?: string
          name?: string
          slug?: string
          terms_reviewed_at?: string | null
          terms_url?: string | null
        }
        Relationships: []
      }
      product_media: {
        Row: {
          alt_en: string | null
          alt_fa: string | null
          attribution: string | null
          created_at: string
          id: string
          license_status: string
          license_url: string | null
          media_type: string
          media_url: string
          product_id: string
          sort_order: number
          source_name: string | null
          source_url: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          alt_en?: string | null
          alt_fa?: string | null
          attribution?: string | null
          created_at?: string
          id?: string
          license_status?: string
          license_url?: string | null
          media_type: string
          media_url: string
          product_id: string
          sort_order?: number
          source_name?: string | null
          source_url?: string | null
          variant_id?: string | null
        }
        Update: {
          alt_en?: string | null
          alt_fa?: string | null
          attribution?: string | null
          created_at?: string
          id?: string
          license_status?: string
          license_url?: string | null
          media_type?: string
          media_url?: string
          product_id?: string
          sort_order?: number
          source_name?: string | null
          source_url?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_media_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_media_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          attributes: NonNullable<Json>
          color_en: string | null
          color_fa: string | null
          created_at: string
          id: string
          is_active: boolean
          model_number: string | null
          product_id: string
          sku: string | null
          storage_gb: number | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          color_en?: string | null
          color_fa?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          model_number?: string | null
          product_id: string
          sku?: string | null
          storage_gb?: number | null
        }
        Update: {
          attributes?: NonNullable<Json>
          color_en?: string | null
          color_fa?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          model_number?: string | null
          product_id?: string
          sku?: string | null
          storage_gb?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand_id: string | null
          category_id: string | null
          created_at: string
          description_en: string | null
          description_fa: string | null
          id: string
          model_code: string | null
          name_en: string
          name_fa: string
          publication_status: string
          release_date: string | null
          slug: string
          specifications: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand_id?: string | null
          category_id?: string | null
          created_at?: string
          description_en?: string | null
          description_fa?: string | null
          id?: string
          model_code?: string | null
          name_en: string
          name_fa: string
          publication_status?: string
          release_date?: string | null
          slug: string
          specifications?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          brand_id?: string | null
          category_id?: string | null
          created_at?: string
          description_en?: string | null
          description_fa?: string | null
          id?: string
          model_code?: string | null
          name_en?: string
          name_fa?: string
          publication_status?: string
          release_date?: string | null
          slug?: string
          specifications?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_demo_order_rate_limit: {
        Args: { p_client_ip: string }
        Returns: boolean
      }
      create_demo_order: {
        Args: { p_currency: string; p_items: Json }
        Returns: Json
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
