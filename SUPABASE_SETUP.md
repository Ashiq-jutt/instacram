# Supabase Backend Setup

Instacram uses [Supabase](https://supabase.com) for **auth, Postgres, storage and
realtime**. Follow these steps to connect the app to your own project.

## 1. Create a project

1. Go to https://supabase.com → **New project**.
2. Pick a name, database password and region. Wait for it to provision.

## 2. Run the schema

1. In the dashboard open **SQL Editor → New query**.
2. Paste the entire contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.

This creates every table (`profiles`, `posts`, `stories`, `comments`, `likes`,
`saves`, `follows`, `messages`), the counter triggers, an auto-profile trigger
on signup, all **Row Level Security** policies, the realtime publication, and the
three public **Storage buckets** (`avatars`, `posts`, `stories`).

## 3. Add your keys to the app

1. **Project Settings → API** and copy:
   - **Project URL** (e.g. `https://abcd1234.supabase.co`)
   - **anon public** key (safe to ship in a client — RLS protects your data)
2. Open [`src/config/env.ts`](src/config/env.ts) and paste them:

```ts
export const SUPABASE_URL = 'https://YOUR_PROJECT_REF.supabase.co';
export const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';
```

> Prefer env files? Install is already done — set `SUPABASE_URL` /
> `SUPABASE_ANON_KEY` in a `.env` and they'll be read via `react-native-config`
> (needs a native rebuild).

The app is **Supabase-only** — every screen reads/writes live data. Until real
keys are present, `isSupabaseConfigured` is `false`: the app stays on the Login
screen and prompts you to add your keys (no demo fallback in `main`; mock data
lives on the `dev` branch for testing).

## 4. Auth settings

- **Authentication → Providers → Email** is on by default.
- For instant login during development, **Authentication → Sign In / Providers →
  Email → turn OFF "Confirm email"** so new signups get a session immediately.
  (Leave it on for production and handle the confirmation email.)

## 5. Rebuild the app

New native modules were added (async-storage, image-picker), so do a full rebuild:

```sh
cd ios && pod install && cd ..
npm run ios      # or npm run android
```

## What's wired

| Feature | Table(s) / bucket | Realtime |
| --- | --- | --- |
| Sign up / Log in / session persist | `auth.users` + `profiles` (auto-created) | — |
| Feed | `posts` (+ `likes`, `saves`) | new posts push to the feed |
| Like / Save | `likes`, `saves` (counter triggers) | — |
| Comments | `comments` (counter trigger) | — |
| Stories (photo/video) | `stories` + `stories` bucket | — |
| Create post/story w/ real media | `posts`/`stories` bucket upload | — |
| Direct messages | `messages` | live 1:1 chat |
| Conversation list | `messages` via `get_conversations()` RPC | — |
| Notifications | `notifications` (auto-created by triggers on like/comment/follow) | live |
| Profile (stats, grid) | `profiles`, `posts`, `follows` | — |

## Media uploads

The Composer uses `react-native-image-picker` to choose a real photo/video, then
uploads the bytes to the matching Storage bucket under `‹your-uid›/‹file›` (an RLS
policy enforces the folder = your uid) and stores the returned **public URL** in
the row. Photos upload via base64; for large videos wire `react-native-fs` to
stream the file (the `type: 'video'` plumbing is already in place).

## Security notes

- RLS is enabled on every table — users can only write their own rows.
- The `messages` policy scopes reads/writes to conversations whose id contains
  your uid (`uidA__uidB`), so only participants see a thread.
- Storage policies allow public read (so images render) but writes only into the
  uploader's own folder.
