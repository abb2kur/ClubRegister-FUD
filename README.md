# ClubConnect FUD

A web platform for registering, approving, and running university clubs and
associations — built for Federal University Dutse Student Affairs, by
Sabilab Technologies.

## What's built (MVP)

**Public**
- Landing page with live directory of approved clubs
- Public club profile pages (`/club/[id]`) showing description, approved
  events, and any open election

**Students** (`/dashboard`)
- Browse all active clubs, join/leave with one click
- See personal membership count

**Club administrators** (`/club-admin`)
- Register a new club/association (goes to "pending" until approved)
- Edit club profile (description, contact email, meeting schedule)
- Submit events for Student Affairs approval, track status
- Upload documents (constitution, executive list, receipts) to Firebase
  Storage
- **Elections module** (see below)

**Student Affairs staff** (`/admin`)
- Approve/reject club registrations
- Approve/reject event submissions
- Issue manual election access codes for offline payments

## Elections module

This is payment-gated per club, per election cycle:

1. Club admin pays a flat fee (default ₦5,000, edit `ACCESS_FEE_NAIRA` in
   `components/ElectionsTab.js`) via Paystack Inline, **or** Student Affairs
   issues a code manually for bank transfer/in-person payments (`/admin` →
   Election Access tab).
2. Either path generates an 8-character code like `EL-7K2QXTM9`
   (`lib/codeGen.js`).
3. The club admin enters that code in their dashboard to activate the
   module for their club.
4. Once active, the club admin can create an election: title, one or more
   positions, candidates per position, and a voting window.
5. Club members vote once per position at `/vote/[electionId]`. A vote's
   document ID is deterministic (`electionId_positionId_voterUid`) and
   Firestore rules block any update or delete — this is what makes a
   second vote for the same position impossible, not just discouraged.
6. Club admins can open/close voting and view live tallies at any time.

**Before going live, note:** the Paystack callback in this MVP writes the
"paid" record directly from the browser after the popup reports success.
That's fine for a pilot, but for real money you should verify the payment
server-side (a small Cloud Function or API route that calls Paystack's
`/transaction/verify/:reference` endpoint with your **secret** key) before
trusting `paymentStatus: "paid"`. Happy to build that verification step
next — it's a well-scoped addition once you're ready to accept real
payments.

## Tech stack

- Next.js 14 (App Router), Tailwind CSS
- Firebase Auth (email/password), Firestore, Storage
- Paystack Inline JS for payment collection

## Setup

1. **Firebase project**
   - Create a project at console.firebase.google.com
   - Enable Authentication → Email/Password
   - Create a Firestore database (start in test mode, then apply
     `firestore.rules` below)
   - Enable Storage
   - Copy your web app config into `.env.local` (see `.env.local.example`)

2. **Apply Firestore rules**
   - Firebase Console → Firestore Database → Rules → paste the contents of
     `firestore.rules` → Publish

3. **Create your first staff account**
   - Register normally through `/register` as a student, then in the
     Firebase Console → Firestore → `users/{uid}` document, change
     `role` from `"student"` to `"staff"`. That account can now approve
     clubs and events at `/admin`.

4. **(Optional) Paystack**
   - Get your public key from your Paystack dashboard
   - Add it as `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` in `.env.local`
   - Without it, the "Pay to unlock" button will tell the club admin to
     get a code from Student Affairs instead — the module still works.

5. **Install and run**
   ```bash
   npm install
   npm run dev
   ```

6. **Deploy to Cloudflare Pages** (see step-by-step below — this is now
   the primary recommended path)

## Deploying to Cloudflare Pages

The app builds as a fully static export (`output: "export"` in
`next.config.js`) — no server-side rendering, so it deploys cleanly to
any static host with zero adapter complexity. This also means the two
pages that used to be dynamic routes (`/club/[id]`, `/vote/[electionId]`)
now read their ID from a query string instead (`/club?id=...`,
`/vote?id=...`) — same functionality, just compatible with static export.

1. cloudflare.com → sign up free (no card required)
2. Dashboard → **Workers & Pages → Create → Pages → Connect to Git**
3. Select your GitHub repo
4. Framework preset: **Next.js (Static HTML Export)**
5. Build command: `npm run build` — Output directory: `out`
6. Before deploying, add your environment variables (**Settings →
   Environment variables**): the six `NEXT_PUBLIC_FIREBASE_*` values, and
   `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` once you have it
7. Deploy — you'll get a `*.pages.dev` URL, unlimited bandwidth, free
   forever

## Free hosting options, compared

| Platform | Free tier | Commercial use | Notes |
|---|---|---|---|
| **Cloudflare Pages** (current default) | Unlimited bandwidth, 500 builds/mo | Allowed | Genuinely unlimited egress, free forever, no per-account quota shared across unrelated projects. Deploys this app's static export with zero adapter setup. |
| Netlify | 100GB bandwidth/mo, 300 build minutes — **shared across your whole account, not per-site** | Allowed | We hit this project's Netlify account already being over its shared quota (likely from AttendEase), which blocked creating any new site until the next billing cycle or an upgrade. Switched to Cloudflare Pages as a result. |
| Vercel | 100GB bandwidth/mo | **Hobby tier is officially non-commercial/personal use only** per Vercel's terms | Not recommended — a club-registration platform with payments is arguably commercial, which would require the paid Pro plan ($20/mo) to be compliant. |
| Firebase Hosting | 10GB storage, 360MB/day transfer | Allowed | Keeps everything under one Firebase project. Free tier is tighter on bandwidth than Cloudflare; fine for a small pilot. |

The static export this app now uses (see "Deploying to Cloudflare Pages"
above) also means it can be redeployed to any of these — or to plain
GitHub Pages, or even Firebase Hosting alongside the database — without
further code changes, since it's just a folder of static files (`out/`).

## Paystack: ask about the education-sector discount

Paystack offers a discounted rate for Nigerian educational institutions —
**0.7% capped at ₦1,500** per local card transaction, instead of the
standard 1.5% capped at ₦2,000. Request it after creating your Paystack
account by filling out their education-sector form (linked from Paystack's
pricing page under "Transaction fee discount for Nigeria-based educational
institutions"). Worth doing before go-live since it roughly halves the fee
on every election-access payment.


## Data model

```
users/{uid}            fullName, studentId, email, role (student|club_admin|staff)
clubs/{id}              name, category, description, ownerUid, status
                         (pending|active|rejected), memberCount,
                         contactEmail, meetingSchedule
memberships/{studentUid_clubId}   studentUid, clubId, joinedAt
events/{id}              clubId, clubName, title, date, venue, description,
                         status (pending|approved|rejected)
documents/{id}           clubId, name, url, uploadedAt
electionAccess/{clubId}  paymentStatus, method (paystack|manual),
                         accessCode, redeemed, reference, amount, paidAt
elections/{id}           clubId, clubName, title, positions[] (id, title,
                         candidates[{id, name}]), startAt, endAt,
                         status (draft|active|closed)
votes/{electionId_positionId_voterUid}  electionId, positionId,
                         candidateId, voterUid, castAt
```

## Not yet built — natural next steps

- Server-side Paystack verification (see note above)
- Email/SMS delivery of election access codes instead of on-screen only
- Renewal reminders and expiry automation for club registration
- CSV export of election results and audit logs
- Push/email notifications for approval status changes
- Admin analytics dashboard (registrations over time, most active clubs)
