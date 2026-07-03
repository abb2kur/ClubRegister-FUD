# ClubConnect FUD — Progress Tracker

Last updated: 1 July 2026

## Status: MVP complete, untested against a real Firebase project

## What exists (all files present and build-verified)

- `app/page.js` — landing page, live club directory
- `app/login/page.js`, `app/register/page.js` — auth (student / club_admin roles)
- `app/dashboard/page.js` — student: browse/join clubs
- `app/club-admin/page.js` — club registration, profile, events, documents,
  elections tabs
- `app/admin/page.js` — staff: approve clubs/events, election access panel
- `app/club/[id]/page.js` — public club profile with active election banner
- `app/vote/[electionId]/page.js` — member voting page
- `components/` — Navbar, ClubCard, StatusBadge, ElectionsTab,
  ElectionAccessPanel
- `lib/firebase.js`, `lib/auth-context.js`, `lib/codeGen.js`
- `firestore.rules` — full security rules incl. one-vote-per-position
  enforcement
- `.env.local.example`, `README.md`

Verified: `npm install` succeeds, `npm run build` compiles all routes with
no syntax/import errors (only failure was Firebase rejecting an empty
placeholder API key during static prerender — expected without real
credentials, resolves once real env vars are set).

# ClubConnect FUD — Progress Tracker

Last updated: 2 July 2026 (session 3)

## Status: MVP complete, static-export-ready, deploy blocked on Netlify → switched to Cloudflare Pages, not yet deployed

## What exists (all files present and build-verified)

- `app/page.js` — landing page, live club directory
- `app/login/page.js`, `app/register/page.js` — auth (student / club_admin roles)
- `app/dashboard/page.js` — student: browse/join clubs
- `app/club-admin/page.js` — club registration, profile, events, documents,
  elections tabs
- `app/admin/page.js` — staff: approve clubs/events, election access panel
- `app/club/page.js` — public club profile, reads `?id=` query param
  (converted from a dynamic route segment for static-export compatibility)
- `app/vote/page.js` — member voting page, reads `?id=` query param
  (same conversion, same reason)
- `components/` — Navbar, ClubCard, StatusBadge, ElectionsTab,
  ElectionAccessPanel, RegisterSW
- `lib/firebase.js`, `lib/auth-context.js`, `lib/codeGen.js`
- `firestore.rules` — full security rules incl. one-vote-per-position
  enforcement
- `public/manifest.json`, `public/sw.js`, `public/icons/` — PWA support
- `next.config.js` — `output: "export"` (static export, no SSR adapter
  needed anywhere it's deployed)
- `.env.local.example`, `README.md`, `ANDROID_SETUP.md`

Verified: `npm install` succeeds. `npm run build` produces a clean static
export — all 11 routes generate with no errors except the expected
Firebase placeholder-API-key rejection (resolves with real credentials).
Re-verified after: (1) adding PWA files, (2) converting to static export
+ query-param routing. Both times: clean build.

## What happened this session

1. Abdussalam started the Netlify deploy from the earlier walkthrough and
   hit: **"Cannot create more sites because account has exceeded usage
   limit."** This is Netlify's free-tier bandwidth/build-minute quota
   being shared across the *whole account*, not per site — very likely
   already used up by AttendEase.
2. Decision: switch default hosting to **Cloudflare Pages** (unlimited
   bandwidth, separate from the maxed-out Netlify account, free forever).
3. To deploy there cleanly with zero SSR-adapter complexity, converted
   the app to a full static export:
   - `next.config.js`: added `output: "export"`, `images: { unoptimized: true }`
   - `/app/club/[id]/page.js` → `/app/club/page.js`, now reads the club
     ID via `useSearchParams()` wrapped in `<Suspense>`, instead of a
     dynamic route segment (static export can't pre-render unknown
     dynamic paths without `generateStaticParams`, which isn't possible
     here since club IDs only exist at runtime in Firestore)
   - `/app/vote/[electionId]/page.js` → `/app/vote/page.js`, same
     conversion, same reason
   - Updated the two places that linked to the old paths (`ClubCard.js`,
     the election banner inside the club profile page) to the new
     `?id=` query-string URLs
4. README and ANDROID_SETUP.md updated to match: Cloudflare Pages
   deployment steps added, hosting comparison table revised, Netlify
   demoted from "recommended" to "here's what happened and why we moved
   on."

## What's NOT done yet (next session picks up here)

1. **Not actually deployed to Cloudflare Pages yet** — Abdussalam has the
   updated zip; next step is walking through the Cloudflare Pages
   deploy steps in the README together.
2. **No real Firebase project connected yet.**
3. **Server-side Paystack verification not built** — flagged as
   pre-production gap.
4. **Capacitor/Android Studio path not yet executed** — see
   `ANDROID_SETUP.md`; simpler now since the static export it needs is
   already configured project-wide.
5. **Not tested end-to-end with live data.**
6. **Proposal document** (`ClubConnect_Proposal.docx`) — done, separate
   deliverable from session 1.

## Natural next steps, in likely order

1. Firebase project setup (console.firebase.google.com — Auth, Firestore,
   Storage, copy config values)
2. Push the updated zip contents to the same GitHub repo (overwrite the
   old files) — or a fresh repo if easier
3. Deploy on Cloudflare Pages following the README's new steps
4. Publish `firestore.rules`, promote one account to `role: "staff"`
5. Live walkthrough: register → approve club → submit event → approve →
   join club → run an election end to end
6. Try the PWA install on the itel A70
7. Server-side Paystack verification once ready for real money

## How to resume

Say "continue ClubConnect FUD" — this tracker, the memory summary, and
the project files in the zip have everything needed to pick the build
back up without re-explaining context.


