# InsPeck

**A listing lie detector for New York City renters.** Built for the EEG/HACK hackathon at NYU, December 2026.

- **Demo video:** https://youtu.be/vWyFa0HN07Y
- **Live site:** https://eeg-rental-finder.netlify.app

## What it does

Apartment listings in NYC say "quiet", "newly renovated" and "well maintained". The city's own records often say otherwise. InsPeck reads a listing and checks each claim against public data, so a renter knows what they're walking into before they sign.

1. **Search an area** (East Village, Lower East Side, Williamsburg, Astoria) on a map with listing cards, or paste a StreetEasy or Zillow link you already have.
2. **Check the listing.** Each claim gets a green or red mark, backed by the source record: HPD violations and complaints, 311 calls, DOB permits and complaints, and PLUTO building data from NYC Open Data.
3. **See the building in 3D.** A Mapbox view shows where in the building the complaints come from, with the listing's floor highlighted.
4. **Sign in with Bilt** to see your tier, points and what moving in would earn you.
5. **Buy a move-in bundle** (lock change, internet setup and so on) through Bilt Checkout.
6. **Meet the block.** The Block Passport shows Bilt Dining partners nearby, with small quests to explore the neighborhood.
7. **Upgrade to Block Pass** through Whop for alerts and full building reports. A Whop webhook unlocks it.

Pecky, the pigeon mascot, inspects everything along the way.

## Built with

| Tool | What it does here |
|---|---|
| **NYC Open Data** (Socrata) | HPD violations and complaints, 311 service requests, DOB permits and complaints, PLUTO building data |
| **String** | Scrapes StreetEasy and Zillow listings and area searches |
| **Bilt Member MCP** | Member sign-in (OAuth 2.1 PKCE), tier, points and Bilt Dining partners |
| **Bilt Checkout** | The move-in bundle purchase (staging) |
| **Whop** | Block Pass membership: checkout, plans and webhooks |
| **Netlify** | Hosting, Functions (Next.js route handlers) and Blobs (cached neighborhood results) |
| **Mapbox GL JS** | The area map and the 3D building view |
| **Next.js 16** | App Router, TypeScript, Tailwind |
| **Claude** | The app was built with Claude Code |

Gaps we hit in the Bilt Member MCP and Checkout are written up in [docs/GAPS.md](docs/GAPS.md).

## Demo notes

A few things work differently on the hosted site than on a local run:

- **Bilt sign-in on the hosted site is a mock.** Bilt's hackathon OAuth client only redirects to `http://localhost:45454/callback`, so a real sign-in can only finish on a local run. On the hosted site, "Sign in with Bilt" shows a read-only snapshot of one member account (tier, points, Bilt Dining nearby), taken on a local run. No Bilt token leaves the local machine.
- **Bilt points after move-in are estimated** from the rent and the member's tier, not returned by Bilt.
- **Whop runs in sandbox**, so Block Pass checkout takes test payments only.
- **Searches are pre-scraped.** The demo neighborhoods are scraped ahead of time and cached in Netlify Blobs, so pages never wait on a live scrape.

## Running it locally

You need Node.js 20 or newer.

```bash
git clone https://github.com/LaxmanSRawat/inspeck.git
cd inspeck
npm install
cp .env.example .env.local
```

Fill in `.env.local`. The comments in [.env.example](.env.example) say where each key comes from. Only the Mapbox token is public; every other key stays on the server.

Then start the app on port 45454, the only port Bilt's hackathon sign-in returns to:

```bash
npx next dev -p 45454
```

Open http://localhost:45454. To sign in with Bilt from the command line instead (it saves a git-ignored token file and lists the MCP tools), run `node scripts/bilt-login.mjs`.

Other scripts:

- `scripts/refresh-areas.sh` re-scrapes the demo neighborhoods on a local run and pushes the results to Netlify Blobs.
- `scripts/whop-sandbox-setup.mjs` creates the Whop sandbox product and plan and prints the env values to set.

## Author

Laxman Singh Rawat, Graduate Student at NYU.
