# GAMEEXORA

The public storefront reads published content from Supabase. Open the administration panel at `/admin`; it requires an authenticated user with a row in `public.admin_roles`. Database row-level security is the authorization boundary; the service-role key is used only by the deployed Edge Function and must never be added to browser configuration.

## Local setup

1. Create a Supabase project and copy `.env.example` to `.env.local`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the project API settings. The anon key is public; do not put a service-role key in either variable.
3. Run `supabase/schema.sql` once in the Supabase SQL Editor. It creates the tables, indexes, seed categories/platforms, storage bucket, audit triggers and RLS policies.
   - If the project already uses the original schema, run the unapplied files in `supabase/migrations/` in filename order in the PostgreSQL SQL Editor, not the Logs/ClickHouse query editor. The migrations are safe to rerun. The settings migration restricts website-settings writes to administrators, matching the admin UI and protecting advertising settings.
   - Apply `20261214_catalog_authorization_and_favorites.sql` before using favorites or public profile editing. It also adds a source-authorization gate: existing download rows are retained but are hidden publicly until an administrator verifies each link is official or authorized and game-specific.
   - Apply `20261215_premium_platform.sql` to enable premium game ratings, features, upcoming status, download counts, SEO metadata and signed-in browsing history. Existing game records are preserved with safe defaults.
   - Apply `20261215_player_profile_system.sql` to enable public player profiles, profile banners/bios/preferences and secure profile history. Existing profiles receive a unique fallback URL and remain public by default.
   - The admin content editor provides English, Russian and Azerbaijani text fields; untranslated content falls back to its existing Turkish text.
   - To localize visitor-facing website settings such as the footer, set their JSON value to a locale map, for example `{"tr":"...","en":"...","ru":"...","az":"..."}`. A missing locale falls back to `tr`.
   - Signed-in visitors can submit game reviews. New reviews remain pending until an administrator or moderator publishes them. Administrators can set their display name and profile photo from **Profilim** in the admin panel; their name and photo appear with review replies.
4. Create an administrator account using the public sign-up form (or Supabase Auth). Then run this as the project database owner, replacing the email:

   ```sql
   insert into public.admin_roles(user_id, role)
   select id, 'admin' from auth.users where email = 'admin@example.com';
   ```

5. Install dependencies and start the app:

   ```powershell
   npm install
   npm run dev
   ```

   For production SEO output, set `VITE_SITE_URL` in the build environment to the exact public origin (for example `https://games.example`) before running `npm run build`. The build then creates `robots.txt`, a sitemap from published Supabase games/news, and static HTML entry points with per-page metadata for public routes. Game-level SEO titles/descriptions and valid rating metadata are included when the premium migration is applied. Without a verified site origin, the build deliberately does not publish a sitemap with a guessed domain.
   To verify ownership in Google Search Console using its HTML meta-tag method, set `VITE_GOOGLE_SITE_VERIFICATION` to the exact token supplied by Google before building; DNS verification can instead be completed at your domain provider. Search Console rankings are not guaranteed. Google Analytics is not activated until you supply a real measurement ID and configure the required consent handling; no demo ID or tracking script is included.

6. Deploy the protected account-management function. Set `ALLOWED_ORIGIN` to the exact local or production site origin:

   ```powershell
   supabase secrets set ALLOWED_ORIGIN=https://your-domain.example
   supabase functions deploy admin-user-action
   ```

   Supabase supplies `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to the Edge Function runtime. Never copy those values into frontend files.

## Authorization roles

- `admin`: full access, account administration, admin-role management and activity history.
- `editor`: game catalogue, categories, platforms, media, download sources, banners, news and homepage sections.
- `moderator`: review and report moderation.

To grant another role, create or update its `admin_roles` record as the database owner. All browser data access is additionally constrained by RLS.

## Production checks

Run `npm run build` before deployment. Configure Supabase Auth email confirmation, allowed redirect URLs, password policy and production site origin in the Supabase dashboard. Enter the public contact address in the `contact.email` website setting. Game prices are numeric catalogue filters only; no currency is assumed or charged. The SQL schema is intended to be applied once to a new project; manage subsequent changes as reviewed migrations.

## Google AdSense setup

Ad placements are disabled until an administrator saves real Google account configuration in **Reklam yönetimi** inside the admin panel (`/admin`). Enter the publisher ID and each real ad unit ID from AdSense, confirm site approval only after checking the AdSense account, and configure a Google-certified CMP that integrates with the IAB TCF API. The CMP script URL must come from the CMP's own setup instructions. The site waits for a TCF consent state before loading the official AdSense script; it does not create its own consent dialog or report unverified earnings.

Manual responsive ad units are used so placements can stay away from download links and navigation. Automatic ads are intentionally not activated by this SPA integration because hash-based navigation cannot reliably enforce page exclusions after Google's page-level script has loaded. Before enabling manual placements, disable Auto ads for the site in AdSense and confirm that setting in the admin panel. Keep placements disabled on content that does not comply with AdSense policies. Detail-page placements are suppressed whenever the game has active download links.

The admin panel can download an `ads.txt` file after you provide the exact Google entry from your AdSense account. Publish the resulting file at the domain root (for example, `https://your-domain.example/ads.txt`). For Vite deployments, the verified entry can instead be supplied to the build as `VITE_ADSENSE_ADS_TXT`; the build emits `/ads.txt` only when a valid entry is provided. Changes to admin settings do not automatically alter a static deployment, so publish the downloaded file or rebuild with the environment value, then verify the root URL in a browser and in AdSense.

The dashboard reports “Ads Active” only after a filled unit is observed in the current browser session. Revenue, impressions, clicks, RPM and CTR are omitted until a legitimate AdSense reporting integration is configured.
