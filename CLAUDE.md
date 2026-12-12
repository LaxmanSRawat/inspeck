# EEG/HACK rental finder (working name, app name TBD)

NYC rental finder for the EEG/HACK hackathon at NYU. Devpost deadline is **Sunday 2026-12-13, 8:00 AM ET**, with a 3-minute demo video. The full build plan is in [PLAN.md](PLAN.md); read it before starting work.

## What the app does

1. Sign in with Bilt (Member MCP) to get member context (rent, points).
2. Paste a listing link (Craigslist first). String scrapes it.
3. The "listing lie detector" checks each claim against NYC Open Data (HPD violations and complaints, 311, DOB permits and complaints) and marks it green or red with the source record.
4. A 3D building view (Mapbox GL) shows complaints by floor, with the listing's floor highlighted.
5. The user picks the apartment and buys a move-in bundle through Bilt Checkout (staging).
6. The camera pulls back to the block: Block Passport with Bilt Dining partners, String-scraped menus and quests.
7. Whop "Block Pass" premium tier (alerts, full reports), unlocked by a Whop webhook.

**Area search (Airbnb-style map and cards, S2c) is the primary path** (Laxman's decision, 2026-12-12). Pasting a StreetEasy link (S2) is secondary, for users who already have a listing. StreetEasy is the source for both. Demo neighborhoods (East Village first) are pre-scraped and cached in Netlify Blobs; searches are never live on page load.

## Tracks

Grand Prize, Bilt, String, Vert (Best UI/UX), Whop, Netlify. Skip Peri.
- Bilt judges on a real member problem, how much works end to end, and whether Bilt would build it. Bonus for naming Member MCP and Checkout gaps: keep `docs/GAPS.md` updated as we hit them.
- Netlify wants real platform use: Functions, Scheduled Functions, Blobs.
- Whop scores payments, memberships and webhooks above a single API call.

## Stack

Next.js 16 (App Router, TypeScript) + Tailwind + shadcn/ui + Mapbox GL JS, deployed on Netlify. Server-side calls (String, Open Data, Bilt, Whop) go through Next route handlers, which Netlify runs as Functions.

## Design rules (from Laxman)

- Dark background with a light NYC line-art skyline. NYC imagery and icons, not loud text.
- Mascot Pidge the pigeon in different poses (final art comes later from image generation; use the SVG placeholder until then).
- Notion-esque calm home screen. One job per screen.
- Subtle pulsing or futuristic loading effects.
- Must not look "AI-generic" (the Vert rep's warning). No default shadcn look, no purple gradients, no emoji icons.
- The current bluish background (#0F1226) and the font (Instrument Serif/Sans) are placeholders Laxman dislikes; keep every color and font in design tokens (`app/globals.css` theme) so they can be swapped in one place.
- Reference mockups: `design/mockups/` (Draft 2 · NYC night, screens S1 to S9 and S2c). Canvas: https://claude.ai/artifact/GfY3teS2TRp72CUQZhr434

## Secrets

All keys live in `.env.local` (git-ignored). `.env.example` lists the names. Never commit a secret, never put the Bilt Checkout client secret or Whop/String keys in a `NEXT_PUBLIC_` variable. Only the Mapbox public token is client-side.

## Source docs

- Combined plan and demo script: https://claude.ai/artifact/DNgqVG8bqVbkJYdEwRE8i1
- Personas and feature list: https://claude.ai/artifact/KoiRubHYBhi8hvUG36ptpW
- Mockups: https://claude.ai/artifact/GfY3teS2TRp72CUQZhr434

## Compute

No GPU needed for this project.

@AGENTS.md
