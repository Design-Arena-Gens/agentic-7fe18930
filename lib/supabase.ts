import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          full_name: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email?: string | null
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      pages: {
        Row: {
          id: string
          user_id: string
          parent_id: string | null
          title: string
          icon: string | null
          cover_image: string | null
          is_archived: boolean
          is_favorite: boolean
          position: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          parent_id?: string | null
          title?: string
          icon?: string | null
          cover_image?: string | null
          is_archived?: boolean
          is_favorite?: boolean
          position?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          parent_id?: string | null
          title?: string
          icon?: string | null
          cover_image?: string | null
          is_archived?: boolean
          is_favorite?: boolean
          position?: number
          created_at?: string
          updated_at?: string
        }
      }
      blocks: {
        Row: {
          id: string
          page_id: string
          user_id: string
          type: string
          content: any
          position: number
          parent_block_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          page_id: string
          user_id: string
          type?: string
          content?: any
          position?: number
          parent_block_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          page_id?: string
          user_id?: string
          type?: string
          content?: any
          position?: number
          parent_block_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
