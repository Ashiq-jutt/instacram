/**
 * Supabase connection settings.
 *
 * 1. Create a project at https://supabase.com
 * 2. Project Settings → API → copy the Project URL and the `anon` public key.
 * 3. Paste them below (the anon key is safe to ship in a client app — row-level
 *    security protects your data), OR set them via a `.env` and react-native-config.
 *
 * See SUPABASE_SETUP.md for the full schema + step-by-step setup.
 */

// Optionally read from react-native-config if the native env is set up.
let cfg: {SUPABASE_URL?: string; SUPABASE_ANON_KEY?: string} = {};
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  cfg = require('react-native-config').default ?? {};
} catch {
  cfg = {};
}

export const SUPABASE_URL =
  cfg.SUPABASE_URL || 'https://YOUR_PROJECT_REF.supabase.co';

export const SUPABASE_ANON_KEY =
  cfg.SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

export const isSupabaseConfigured =
  !SUPABASE_URL.includes('YOUR_PROJECT_REF') &&
  !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY');

// Storage buckets (create these in the Supabase dashboard or via SQL).
export const BUCKETS = {
  avatars: 'avatars',
  posts: 'posts',
  stories: 'stories',
} as const;
