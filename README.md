# MuLearn CUCEK

Website for the μLearn chapter at Cochin University College of Engineering Kuttanad. Students use the site to find events and meet the chapter, then onboard at [MuLearn](https://app.mulearn.org). The official platform continues to handle member accounts, tasks, karma and leaderboards. Chapter staff use Google sign-in at `/admin`.

## Run locally

Requires Node.js 22 or later and npm.

```sh
npm install
cp .env.example .env.local
npm run dev
```

On PowerShell, use `Copy-Item .env.example .env.local` in place of `cp`. Open [http://localhost:3000](http://localhost:3000). The homepage, events, event details, and team pages use labelled sample data when the Supabase variables are absent or when `NEXT_PUBLIC_USE_MOCK=true`. The admin uses real Supabase whenever it is configured. Use a development Supabase project for sandbox edits.

Run `npm run lint` and `npm run build` before deploying. Use `npm start` to serve the production build locally.

## Environment variables

| Variable | Example or purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL, such as `https://your-project.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Project publishable key from the Supabase Connect dialog |
| `NEXT_PUBLIC_USE_MOCK` | Set to `true` for samples, or `false` for public Supabase data |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin, such as `https://chapter.example.org`. Falls back to the Vercel host or localhost |
| `RESEND_API_KEY` | Server-only Resend API key with send access |
| `CONTACT_TO_EMAIL` | Server-only chapter recipient address |
| `CONTACT_FROM_EMAIL` | Server-only sender address on a verified Resend domain. A display name may be included |

## Set up Supabase

1. Create a project in the [Supabase dashboard](https://supabase.com/dashboard). Open **SQL Editor**, paste the contents of `supabase/schema.sql` and run it once against the new project. The script creates the four tables, indexes, row-level security policies and the public `media` bucket.
2. In the SQL Editor, add the first super admin using the lower-case email of their Google account.

   ```sql
   insert into public.admins (email, name, role)
   values ('replace-with-google-email@example.com', 'Replace with name', 'super_admin');
   ```

3. Fill in the project URL and publishable key in `.env.local`, then restart Next.js. Set mock mode to `false` once the chapter is ready to populate the public site.

### Google sign-in

1. In Google Cloud Console, configure your consent screen and create an OAuth client of type **Web application**. Copy the callback URL shown by the Google provider settings in Supabase into Google's **Authorized redirect URIs**. It is normally `https://<project-ref>.supabase.co/auth/v1/callback`. Add the team's accounts as Google test users if the consent screen is in testing mode.
2. In **Supabase → Authentication → Sign In / Providers**, enable Google and enter the Google client ID and client secret there. Enable Google only for this chapter project and keep email confirmations enabled.
3. In **Supabase → Authentication → URL Configuration**, set **Site URL** to the production origin and allow `http://localhost:3000/admin` and `https://your-domain/admin` under **Redirect URLs**. Add the exact preview URL if admin sign-in is needed in a preview.
4. Open `/admin` and use the Google account added in SQL. The middleware handles the OAuth code at `/admin`. A Google account absent from the admins table is signed out and receives **Not authorised**. Use **Admin members** to grant further access.

See the official guides for [Google sign-in](https://supabase.com/docs/guides/auth/social-sign-in/auth-google), [redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls), and [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client).

### Content operations

- Create an event in **Draft**, add its gallery through **Edit → Event photos**, then set the status to **Published** when ready. Schedule times and event dates are entered in IST. Smaller sort-order values appear first.
- The public media bucket serves uploads by direct URL, including media attached to drafts. Upload images only after getting permission to make them publicly accessible. Remove unused objects through the Supabase Storage dashboard after checking that event covers, speakers, galleries and team profiles no longer reference them.
- An editor can manage content and media. A super admin can also manage the admin list. Use the SQL Editor to recover super admin access if all super-admin accounts become unavailable.
- After configuring Resend, submit the contact form and confirm delivery and reply handling from the chapter inbox. The form returns an explicit configuration error until all three Resend variables are set.

## Deploy on Vercel

1. Push the Git repository to a compatible remote and import it into Vercel. Pick Next.js, Node.js 22 or later, and the directory containing `package.json` as the root. Set the listed environment variables for production and any intended preview environments.
2. Set `NEXT_PUBLIC_USE_MOCK=false` in production and configure the canonical URL with the actual production origin. Add the domain and the exact `/admin` URL in Supabase Auth as described above.
3. In Resend, [verify the sender domain](https://resend.com/docs/dashboard/domains/introduction), then add the key, sender and recipient in Vercel. Enable Web Analytics in the Vercel project.
4. Deploy, sign in at `/admin`, and verify that a draft stays hidden, a published event appears after ISR, and the contact inbox receives a test message. Check the public pages with real photos on mobile and desktop.

## TODO placeholders

- Review the chapter styling and social preview with the team. The shared wordmark uses the original blue μLearn logo asset.
- Confirm the Hero tagline and descriptions, publish the chapter email and social links, and confirm the college address and map destination in `content/site.ts`.
- Supply verified member, hosted-event and active-group totals in `content/impact.ts`.
- Confirm availability of Web Development, AI, DSA, Cybersecurity and UI/UX in `content/interest-groups.ts`.
- Review the About and FAQ copy in `content/about.ts` and `content/faq.ts`. Replace the example milestone with verified dates and milestones.
- Replace the five sample events, abstract sample illustrations and eight sample team profiles with approved event details, photography and profiles in Supabase. Supply descriptive gallery alt text.
- Confirm contact-message retention, the college privacy contact, and the policy itself in `app/privacy/page.tsx`.
- Supply the Supabase settings, a verified Google account for the first super admin, and the Resend key and addresses.

## Assumptions

- The site uses one admin workspace, with tabs for events, team members and admins. Photos are managed inside the event editor. A super admin's own account can be renamed from the workspace. Changes to its email or role can be made by another super admin.
- Ongoing events stay in the Upcoming listing until they end. Event registration closes from this site at the scheduled start. Past events are sorted by end time.
- Revalidation is 60 seconds. The next request can trigger regeneration, so updates may arrive after that interval. The canonical URL and Supabase image host are build-time configuration.
- Rate limiting is five attempts per ten minutes per Vercel-forwarded client identifier per running instance. Local requests without that header share a bucket. The in-memory limit resets on restart and each serverless instance has its own counter.
- Contact messages are delivered to the chapter inbox. The college or chapter sets the inbox retention period.
- The college address is used as a text query in Google Maps until a verified map link is supplied. Sample dates are generated relative to the current day and do not describe scheduled chapter activities.
- Storage access follows the public bucket model. Replaced and deleted records can leave unused objects for manual cleanup. The admin UI rolls back new image uploads after a confirmed database rejection where possible.
- Next.js Image optimizes media from the configured project. The 2.5 s LCP target depends on deployment, representative imagery and network conditions.

## Gamification

The Kuttanad experience is enabled by default. Set `NEXT_PUBLIC_ENABLE_GAMES=false` and restart the dev server or rebuild the deployment to disable the games. This makes the backwater scene static, hides Play links, the Passport and the game motion toggle, and redirects `/play` and `/play/quiz` home. The Join links always open the official μLearn platform.

### Vallam Points (VP)

Just for fun, not real μLearn Karma. Earn that at app.mulearn.org.

| Activity | VP |
| --- | ---: |
| First visit to Home, About, Events, Team, Contact or Play | 10 per page |
| First view of a valid event detail | 5 per distinct event |
| First race finish of the day | 20 |
| Finish in the top two on that first race | 10 extra |
| First completed quiz of the day | 5 per correct answer |
| Collect all six page stamps | 50 once |

The levels are Seedling (0), Paddy Sprout (30), Farmer (80), Rower (150) and Captain (250). First Row unlocks on the first race finish, Perfect Rhythm on eight consecutive on-beat strokes, Quiz Whiz on a perfect five-question round, and Backwater Explorer on all six stamps.

### Editing

- Edit `content/kuttanad.ts` for theme copy and draft Kuttanad facts. The factual entries are marked `TODO: verify`. Use the official [Kuttanad farming reference](https://www.keralatourism.org/faq/does-kerala-have-places-below-the-sea-level) and [Punnamada race venue reference](https://www.keralatourism.org/champions-boat-league/venues/punnamada) during chapter review.
- Edit `content/quiz.ts` for prompts, options, zero-based correct answer indexes and explanations. Give each question a stable unique ID. Each round samples five questions without repeats, including at least one from each topic when all three topics are present.
- Edit `content/crew-labels.ts` to rename role groups on the public team page. An unmapped group displays its existing label and the database retains the original role group.
- Edit `content/journey.ts` for stamps, badge rules text, level names, thresholds, points and game copy. The Course checkpoints use the existing four steps in `content/about.ts`.

### Assumptions

- Daily rewards use midnight in Asia/Kolkata. The first completed race and first completed quiz each day fix their own VP award. Retries can improve local best times and unlock badges. The quiz route also counts toward the Play stamp.
- The race targets roughly 30 seconds with active rowing. Standard and relaxed modes save separate best times. Press Escape or leave the tab to pause. Sound starts off and can be enabled to hear a beat cue.
- The illustrations are original SVG representations, so landmarks and campus photography can be supplied as optional visual references. The Race Calendar uses the existing chapter event feed and labels events as heats or finished races.
- Progress and game preferences use the versioned `cucek-journey-v1` key on this device. If browser storage is unavailable, the site uses in-memory progress for the current tab. Reset clears the saved game and motion preferences. The device-wide reduced-motion preference is always honoured.
- A shared leaderboard is deliberately excluded. Adding one would require a backend and privacy consent.

Run `npm test` for the Vitest progression, scoring and content checks.
# Mulearn_cucek

## Visual identity

The shared header and footer use the unmodified blue μLearn wordmark from the existing μLearn site assets. The chapter palette lives in `tailwind.config.ts`. The homepage artwork is an original SVG interpretation, with paddy rows, a houseboat and coconut palms. `app/identity.css` holds the chapter styling and mascot motion.

Edit Buddy's route-specific messages and links in `content/buddy.ts`. The illustration is in `components/buddy/mascot.tsx`. Buddy answers with built-in guidance and links, and is available on public pages independently of the games switch. The helper keeps no conversation history and respects the device's reduced-motion setting.
