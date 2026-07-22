# Instacram 📸

A React Native (CLI) social app built to pixel-match a provided design — soft
lavender / periwinkle UI with a purple gradient tab bar and a floating create
button. Backed by **Supabase** (auth, Postgres, storage, realtime).

## Backend

Full Supabase integration — see **[SUPABASE_SETUP.md](SUPABASE_SETUP.md)**.
Run [`supabase/schema.sql`](supabase/schema.sql) in your project, paste your
URL + anon key into [`src/config/env.ts`](src/config/env.ts), and every screen
switches from demo data to live data. Without keys, the app runs against built-in
demo data so you can develop offline.

## Screens

| Screen | Route | What's in it |
| --- | --- | --- |
| **Login** | `Login` | Brand header wash, email/password fields, social login, gradient CTA |
| **Sign Up** | `Signup` | Full name / username / email / password, terms checkbox |
| **Explore (Feed)** | `Explore` tab | Story rings row + post cards with like/comment/share/save |
| **Messages** | `Messages` tab | Conversation list with search, online dots, unread badges |
| **Create** | `Create` tab (center +) | Photo / Video / Story / Reel picker |
| **Profile** | `ProfileTab` tab | Header wash, overlapping avatar, stats, bio, Follow/Message, masonry grid |
| **Notifications** | `NotificationsTab` tab + `Notifications` stack | Grouped likes / follows / comments / mentions |
| **Chat** | `Chat` stack | Received (white) & sent (blue) bubbles, live send, camera + send input bar |

## Design system

All colors, spacing, radii, typography and shadows live in [`src/theme`](src/theme).
The palette was sampled directly from the reference screenshot:

- Primary periwinkle `#6C8FD9` (Follow button, sent bubbles, send button)
- App background `#E7EEF9`
- Tab bar gradient `#7C80B4 → #8E8CC6`

## Project structure

```
src/
  components/    GradientButton, StoryRing, PostCard, TextField, RoundButton, HeaderWash, Icon
  screens/       Login, Signup, Explore, Messages, Create, Profile, Notifications, Chat
  navigation/    RootNavigator (stack), MainTabs (bottom tabs), TabBar (custom gradient bar)
  theme/         colors, spacing, radius, typography, shadow
  data/          mock.ts (users, posts, stories, messages, notifications)
```

## Getting started

```sh
# 1. Install JS deps
npm install

# 2. iOS pods (first run only)
cd ios && pod install && cd ..

# 3. Start Metro
npm start

# 4a. Run iOS
npm run ios

# 4b. Run Android
npm run android
```

## Instagram-style functionality

- **Stories** — tap any story ring to open a full-screen story viewer with
  segmented progress bars, tap-left/right to move between stories, and
  auto-advance. Rings show a gradient when unseen and go grey once viewed.
- **Add your story** — tap the **You +** ring (or the header camera / the +
  button → Story) to pick an image and add it to your story.
- **Create** — the floating **+** opens a Create sheet (Photo / Video / Story /
  Reel / Go Live). Pick media in the Composer, add a caption, and **Share** —
  the new post appears at the top of the feed immediately.
- **Like** — tap the heart, or **double-tap the photo** for the burst animation.
- **Save** — bookmark toggles and persists in the shared store.
- **Share** — opens the native OS share sheet.
- **Comments** — tap the comment pill or "View all N comments" to open an
  Instagram-style comments sheet; add comments and like individual comments.

All of this is backed by a single app store ([`src/store/AppStore.tsx`](src/store/AppStore.tsx))
so likes, saves, comments, new posts and new stories stay in sync everywhere.

The custom bottom tab bar renders identically on every device — a fixed 62pt
content height with only the safe-area inset varying — so notch phones,
Dynamic-Island phones, no-notch phones and Android all get the same bar.

## Notes

- Imagery uses remote placeholders (`picsum.photos`, `pravatar.cc`) so nothing
  large is bundled. Swap the helpers in [`src/data/mock.ts`](src/data/mock.ts)
  for real assets/API data.
- Icons: `react-native-vector-icons` (Ionicons). Fonts are registered in
  `ios/instacram/Info.plist` and via `fonts.gradle` on Android.
- The app opens on **Login**; both Log In and Sign Up navigate into the tab app.
