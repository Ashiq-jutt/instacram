/**
 * Typed shape of the Supabase Postgres schema used by the app.
 * Keep in sync with supabase/schema.sql. You can regenerate this with:
 *   supabase gen types typescript --project-id <ref> > src/types/database.ts
 */

export type Json = string | number | boolean | null | {[key: string]: Json} | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          full_name: string | null;
          avatar_url: string | null;
          bio: string | null;
          followers_count: number;
          following_count: number;
          created_at: string;
        };
        Insert: {
          id: string;
          username: string;
          full_name?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      posts: {
        Row: {
          id: string;
          user_id: string;
          image_url: string;
          kind: 'photo' | 'video' | 'reel';
          caption: string | null;
          likes_count: number;
          comments_count: number;
          created_at: string;
        };
        Insert: {
          user_id: string;
          image_url: string;
          kind?: 'photo' | 'video' | 'reel';
          caption?: string | null;
        };
        Update: Partial<Database['public']['Tables']['posts']['Insert']>;
        Relationships: [];
      };
      stories: {
        Row: {
          id: string;
          user_id: string;
          media_url: string;
          media_type: 'photo' | 'video';
          created_at: string;
          expires_at: string;
        };
        Insert: {
          user_id: string;
          media_url: string;
          media_type?: 'photo' | 'video';
        };
        Update: Partial<Database['public']['Tables']['stories']['Insert']>;
        Relationships: [];
      };
      comments: {
        Row: {
          id: string;
          post_id: string;
          user_id: string;
          text: string;
          likes_count: number;
          created_at: string;
        };
        Insert: {post_id: string; user_id: string; text: string};
        Update: Partial<{post_id: string; user_id: string; text: string}>;
        Relationships: [];
      };
      likes: {
        Row: {id: string; post_id: string; user_id: string; created_at: string};
        Insert: {post_id: string; user_id: string};
        Update: {post_id?: string; user_id?: string};
        Relationships: [];
      };
      saves: {
        Row: {id: string; post_id: string; user_id: string; created_at: string};
        Insert: {post_id: string; user_id: string};
        Update: {post_id?: string; user_id?: string};
        Relationships: [];
      };
      follows: {
        Row: {follower_id: string; following_id: string; created_at: string};
        Insert: {follower_id: string; following_id: string};
        Update: {follower_id?: string; following_id?: string};
        Relationships: [];
      };
      messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender_id: string;
          text: string;
          created_at: string;
        };
        Insert: {conversation_id: string; sender_id: string; text: string};
        Update: {conversation_id?: string; sender_id?: string; text?: string};
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          actor_id: string;
          type: 'like' | 'follow' | 'comment' | 'mention';
          post_id: string | null;
          read: boolean;
          created_at: string;
        };
        Insert: {
          user_id: string;
          actor_id: string;
          type: 'like' | 'follow' | 'comment' | 'mention';
          post_id?: string | null;
        };
        Update: {read?: boolean};
        Relationships: [];
      };
    };
    Views: {[_ in never]: never};
    Functions: {
      get_conversations: {
        Args: Record<string, never>;
        Returns: {
          conversation_id: string;
          other_id: string;
          other_username: string;
          other_name: string | null;
          other_avatar: string | null;
          last_text: string;
          last_at: string;
        }[];
      };
    };
    Enums: {[_ in never]: never};
    CompositeTypes: {[_ in never]: never};
  };
}
