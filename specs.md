# Musie — Essential Specs

## Product & Vision
- **What Musie is:** A social network for musicians ("LinkedIn for musicians" with a music-publication feel).
- **Rollout phases:** Phase 1 — student/teacher & solo practice network. Phase 2 — creating bands and connecting bands to musicians.
- **No fake data:** Feed, profiles, notifications, practice logs, and Library/Explore never display seeded sample posts, fake counts, or fake progress.

## Branding & Visual System
- **Name & wordmark:** `MUSIE` (all caps, centered at the top of every page including Record).
- **Logo & favicon (v0.0.0):** Chartreuse satin glass "M" on warm charcoal (`src/assets/musie-logo.jpeg.asset.json`, favicon at `public/favicon.png`), shown in the top bar, landing page, and sign-in header.
- **Typography:** Plus Jakarta Sans across the app; restrained Helvetica-style sans on landing/sign-in. Rubik and Times New Roman are rejected.
- **Palette:** Warm off-black background, chartreuse primary accent, muted sage secondary/Home accent, and warm brass highlight.
- **Landing & Sign-In:** Full-width realistic black-and-white piano keyboard banner, centered `MUSIE` wordmark, minimal copy (no tagline).

## Navigation & Routes
- **Bottom navigation (5 tabs):** Home (`/`), Explore (`/explore`), Record (`/record`), Library (`/library`), Profile (`/profile`).
- **Profile sidebar:** Profile, Notifications, About (`/about`, with `/about/privacy` and `/about/terms`), Settings (`/settings`), Log Out. (Library, Saved Posts, Log Practice, and Journal are not in the sidebar.)
- **Redirects:** `/dashboard` → `/library`; `/journal` → `/log-practice`.
- **Other routes:** `/piece/:id`, `/post/:id`, `/score/:id`, `/saved`, `/landing`, `/sign-in`, `/sign-up`, `/onboarding`.
- **Router:** Data router (`createBrowserRouter`) required for `useBlocker` on unposted recordings.

## Accounts, Onboarding & Profiles
- **Auth:** Owner's external Supabase project (never Lovable Cloud). Supports Google OAuth and email/password sign-up & sign-in.
- **Account gate:** Signed-out visitors go to `/landing`; incomplete accounts go to `/onboarding` before entering the app.
- **Onboarding:** Blank starting fields; `@username` (TikTok rules: letters, numbers, underscores, periods, no profanity — enforced in both `src/lib/username.ts` and `public.username_problem`); instruments ("Singer" instead of "Vocals", custom drum and violin icons); searchable "Pick 3 pieces" with no skill levels.
- **Profiles:** Uploaded JPEG avatars (stored in private Supabase `avatars` bucket via signed URLs) with emoji fallback; join-order member number (`member_number`); real followers/following counts starting at 0 with scrollable lists via the `connections` edge function; daily streak incremented by posting a video/audio or logging practice.

## Recording, Feed & Social
- **Recording & uploads:** Separate video and audio recording modes (audio encodes to MP3), plus MP4/WebM/MP3 file uploads. Length: **5–30 seconds**; no post-count cap for now.
- **Song linking:** Every post links to a shared `pieces` row (title + artist), gathering all videos for that song on `/piece/:id`. Users can add missing song titles/artists.
- **For You & Following feeds:** Vertical Instagram-style feed with captions, real author avatars, and in-focus autoplay (starts unmuted with silent fallback if the browser blocks audible autoplay).
- **Interactions:** Like, comment (1–500 chars), save (private Saved Posts), share (`/post/:id`), and Follow. Likes, saves, and comments are handled exclusively by the `posts` edge function; notifications are computed live by the `notifications` edge function so undoing an action removes its notification.

## Library, Practice Book & Sheet Music
- **Covers:** Pixory-inspired 2:3 book covers with 12 alternating soft pastel backgrounds, large tone-on-tone titles in varied display fonts, no text below covers, and a subtle play triangle beside the artist for 8-second audio previews.
- **Practice Book:** Always the first, top-left book in Library (`/log-practice`). Integrates the daily journal as a two-page cream book spread (`Month D 'YY` headings), Older/Newer 3D page-flip animations, and today's logging form on the right-hand page.
- **Sheet music rendering:** PDFs render inside Musie via `pdf.js` (`/score/:id`); never link out to external score sites, and never show "No score attached yet" or local PDF upload prompts.
- **Current sheet music storage:**
  - **Bundled public-domain assets (`src/lib/scores.ts`):** 5 PDFs (*Für Elise*, *Prelude in C Major*, *Gymnopédie No. 1*, *Fantaisie-Impromptu*, *Rêverie*) and 4 eight-second public-domain MP3 clips (all except *Rêverie*).
  - **Database (`public.pieces`):** 127 shared song titles (`id`, `title`, `artist`, `search_text`, `score_key`, `score_source`, `score_source_url`, `preview_key`, `preview_source`, `preview_uploaded_by`). Currently `0` rows have an R2 `score_key` or `preview_key` attached.
  - **Cloudflare R2 (`musie-scores` & `musie-preview`):** Private buckets already wired to the `scores` edge function via short-lived signed URLs (1-hour GET, 10-minute PUT). Preview MP3s are capped at 2 MB and 1–8.5 seconds.
- **Score access & seeding notes:**
  - All signed-in onboarded members can read any bundled or R2-backed score and play previews; signed-out visitors are currently blocked by `AccountGate`.
  - Only the owner (`admin` role in `public.user_roles`) can upload or delete preview clips.
  - Explore's default (empty-search) shelf currently lists only `publicDomainScores`; seeding more R2 scores requires updating Explore to query `pieces` with `score_key` (or extending the default list).
  - Only public-domain sheet music and public-domain or owner-performed clips may be hosted; copyrighted songs (e.g., *Experience* by Ludovico Einaudi) are listed by title/artist only.

## Storage & Edge Functions
- **Cloudflare R2 (private buckets, no browser keys):**
  - `musie-videos` — profile video/audio posts (MP4/WebM/MP3, via `posts` edge function).
  - `musie-scores` — sheet music PDFs (via `scores` edge function).
  - `musie-preview` — 8-second MP3 clips (via `scores` edge function).
- **Supabase Storage:** private `avatars` bucket (512px JPEG profile photos).
- **Edge functions:** `posts`, `scores`, `connections`, `notifications`.

## Legal & Open Setup Items
- **Approved legal pages (`/about/privacy`, `/about/terms`):** Effective/Last Updated December 30, 2026; contact `michaelalouisenunn@gmail.com`; age 13+ (or local consent age); 30-day deletion; Virginia governing law; $50 liability cap; no data selling; Lovable analytics & hosting cookie disclosed.
- **Pending owner actions:**
  - Paste Cloudflare R2 CORS policies for `musie-scores` and `musie-preview` (and add the published origin when live).
  - Optionally disable "Confirm email" in Supabase Auth if passwordless-confirmation email sign-up is still desired.
  - Publish the app so shared `/post/:id` links work for other people.