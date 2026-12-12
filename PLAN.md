# Development plan

Deadline: **Sunday 2026-12-13, 8:00 AM ET** (Devpost + 3-minute video). All times below are ET.

## 1. Goal for the demo

One unbroken path, recorded on Dev's journey (relocating professional, already a Bilt member):

S1 sign in with Bilt → S2c search a neighborhood (map with price pins + listing cards, each with a building score badge) → tap a listing → S2b "checking the record" loader → S3 claims light up green/red → S4 3D building with complaints by floor → S5 before you sign (if built) → S6 move-in bundle via Bilt Checkout → S7 camera pulls back to the block (Block Passport) → S8 first quest → S9 unlock Block Pass with Whop, premium opens when the webhook lands.

Every step must work live on the deployed Netlify site, except where noted under Risks.

**Decision 2026-12-12 (Laxman): area search is the primary path; pasting a link (S2) is secondary, for users who already have a listing.** StreetEasy is the source for both, because its pages carry the exact address and unit (see docs/PROBES.md). Craigslist becomes a Could.

## 2. Architecture

```
Browser (Next.js 16 App Router, Tailwind, shadcn/ui, Mapbox GL JS)
   │
   ├── /api/search       → String fetch of a StreetEasy area search → JSON-LD listings (address, unit, lat/lng, beds, price) → cached per neighborhood + filters in Blobs
   ├── /api/listing      → String fetch of one StreetEasy listing → parse (price, address, unit, floor, description, photos)
   ├── /api/building     → NYC GeoSearch (address → BBL, BIN, lat/lng)
   │                        → Socrata: HPD violations + complaints, 311, DOB permits + complaints, PLUTO (floors, year built)
   │                        → cached per BBL in Netlify Blobs
   ├── /api/claims       → rule-based claim extractor + checker (claims → evidence records → verdict)
   ├── /api/bilt/*       → Member MCP over OAuth PKCE (server keeps tokens, refreshes every 15 min)
   ├── /api/checkout     → Bilt Checkout staging session (client secret server-side only)
   ├── /api/block        → Bilt Dining partners near the building + String-scraped menus (cached in Blobs)
   ├── /api/whop/checkout→ Whop checkout link for the Block Pass plan
   ├── /api/whop/webhook → verify signature, mark member premium in Blobs
   └── netlify/functions/alerts (Scheduled Function, Could) → re-check saved buildings nightly
```

Route handlers run as Netlify Functions in production. Blobs stores four things: area search results by neighborhood, parsed listings by URL, building records by BBL, and member state (premium flag, saved buildings).

Area search budget: a StreetEasy search page took about 20 s through String in the probe, so searches are never live on page load. Demo neighborhoods (East Village first, then 2 or 3 more) are pre-scraped into Blobs and refreshed by a Scheduled Function; an uncached neighborhood shows the loader while the scrape runs once. Building score badges come from a light query (open HPD violations + 311 heat/noise counts per BBL), computed when the search is cached, not per card view.

### Data sources (NYC Open Data, free, no key needed; an app token raises rate limits)

| Data | Used for | Key field |
|---|---|---|
| NYC GeoSearch (geosearch.planninglabs.nyc) | address → BBL, BIN, coordinates | address |
| HPD Housing Maintenance Code Violations | heat, pests, leaks, mold; has a `story` field for floor bands | BBL / BIN |
| HPD complaints and problems | heat/hot water complaints by apartment | BBL |
| 311 Service Requests | noise, heat, pests near the address | BBL / address |
| DOB permit issuance + DOB NOW job filings | "newly renovated" check | BIN |
| DOB complaints | illegal conversions, elevator, construction | BIN |
| PLUTO | number of floors, year built, units | BBL |
| Building footprints | polygon for the 3D extrusion | BIN |

Dataset IDs get confirmed in the first probe (step F3) and pinned in `lib/opendata/datasets.ts`.

### Claim checker

Deterministic, not an LLM, so it never invents a verdict. A keyword/regex table maps listing phrases to checks:

| Listing says | Check | Red if |
|---|---|---|
| "heat included", "heat and hot water" | HPD heat/hot water violations + 311 HEAT/HOT WATER, last 2 winters | any open, or ≥ 3 in a winter |
| "newly renovated", "gut renovated" | DOB permits / job filings, last 5 years | none |
| "no pests", "clean building" | HPD pest violations, 311 rodent | any in last 2 years |
| "quiet" | 311 noise within the building | ≥ N in last year |
| "elevator" | DOB elevator complaints / PLUTO | complaints or none on record |
| "well maintained", "great landlord" | open HPD class B/C violations | ≥ 5 open |

Each verdict carries its source records (date, type, floor, link), and the building score is a weighted sum shown on S3. A plain-words "what this means" note sits under each red claim.

### 3D building (S4)

Mapbox GL `fill-extrusion` with the real footprint. The building is drawn as one extrusion per floor band (`base` and `height` per floor from PLUTO's floor count), each colored by complaint count on that floor from HPD's `story` field. The listing's floor gets an outline and a pulse. Tapping a floor opens its complaints. The camera then flies out (pitch and zoom) to the block for S7, which is the signature transition for Vert. Fallback if this runs long (over about 4 hours): a 2D floor stack drawn in SVG, same data.

### Bilt

- **Member MCP** (https://mcp.bilt.com/mcp): OAuth 2.1 PKCE, public client id `hackathon-connector`, redirect fixed to `http://localhost:45454/callback`, tokens last 15 minutes, 60 calls/min. The server does the token exchange and calls MCP tools (list from mcp.bilt.com/docs at probe time) for rent, points and anything dining-related, then shows them in the context bar.
- **The redirect is localhost-only**, so the deployed site cannot finish the sign-in itself. Plan: run the demo recording from `next dev -p 45454` (the callback route lives at `/callback`), and on Netlify show the same flow in guest mode with a "member context" cached from the last real sign-in. This is also gap #1 for the Bilt bonus.
- **Checkout** (staging, one merchant, guest only, client id `partner-bilt-hackathon`): `/api/checkout` creates the session with the client secret from `.env.local`; the move-in bundle (movers, cleaning, renters insurance) is line items. Guest-only and single-merchant become gaps #2 and #3.
- Running gap list: `docs/GAPS.md`.

### Whop

One product "Block Pass" with a monthly plan. `/api/whop/checkout` returns the checkout URL with our user id in metadata. `/api/whop/webhook` verifies the signature, and on `membership.went_valid` (or the current equivalent) sets `premium=true` in Blobs. S9 polls its status and unlocks on change, so the demo shows the webhook landing. Gated: full complaint history, all quests, saved-building alerts.

### String

`POST https://request.usestring.ai/v1/fetch` with the bearer key, from server code only. Craigslist NYC is the primary site. StreetEasy and Zillow are tested in the first probe; they are added only if String gets through reliably. Every scrape is cached by URL in Blobs, so the demo never depends on a live scrape. Second use: restaurant menus and hours for S7.

## 3. Repo layout (target)

```
app/                 routes: / (S1), /check (S2), /report/[id] (S3–S5), /move-in (S6), /block/[id] (S7–S8), /pass (S9), /search (S2c), /callback
app/api/...          route handlers listed above
components/          ui (shadcn, restyled), Skyline, Pidge, AppHeader, BuildingMap, ClaimList, ...
lib/string.ts  lib/opendata/  lib/claims/  lib/bilt/  lib/whop.ts  lib/blobs.ts
netlify/functions/   scheduled alerts (Could)
design/mockups/      Draft 2 mockups for reference
docs/GAPS.md         Bilt MCP / Checkout gaps as we hit them
data/fixtures/       cached demo listing + building JSON (offline fallback)
```

## 4. Schedule

### Friday night (now to about 2 AM): scaffold and probes, no features yet
- F1. `git init`, Next.js 16 + Tailwind + shadcn scaffold, design tokens from the mockup palette, fonts as placeholders, deploy an empty shell to Netlify.
- F2. Probe String on 3 Craigslist links, 1 StreetEasy, 1 Zillow. Record what fields come back and whether the floor is present.
- F3. Probe Open Data for 2 or 3 candidate demo buildings; pick the demo building (a real Craigslist listing whose claims the record contradicts, ideally in the East Village).
- F4. Probe Bilt Member MCP: sign in once, list its tools, note what member data exists. Start `docs/GAPS.md`.
- F5. Probe Bilt Checkout staging: create one session from the CLI.

### Saturday until 6 PM: Must tier
- S2c area search: `/api/search` + Blobs cache, East Village pre-scraped, Mapbox map with price pins next to listing cards, score badge per card, filters for price and beds. Tapping a card opens S3.
- S2 paste a StreetEasy link: same parser and report as a tapped card, so it adds about an hour, not a separate pipeline.
- `/api/listing` → S2b loader → S3 report with claims and score.
- Open Data adapters + Blobs cache + claim checker.
- S4 3D building (or 2D fallback by 3 PM if 3D is not converging).
- S1 Bilt sign-in + context bar; S6 Bilt Checkout bundle.
- Deployed on Netlify and tested end to end. **Cut line: everything above works at 6 PM.**

### Saturday 6 PM to midnight: Should tier
- Whop Block Pass + webhook first (Whop has nothing in Must).
- S7 Block Passport: building-to-block camera move, Bilt Dining partners pinned, String menus.
- S8 three quests with self check-in.
- Two or three more cached neighborhoods, move-in date filter.
- "What this means" notes on red claims.

### Sunday midnight to 4 AM: Could tier and polish
- S5 broker questions (template-based from the record, or Claude if a key is available), rent vs. comparables.
- Scheduled Function alerts for saved buildings.
- Mascot art and final font/background once Laxman picks them; loading animations; empty and error states.

### Sunday 4 AM to 8 AM: ship
- Freeze features. Record the 3-minute video (script in the combined plan doc). Write the Devpost page, list the gaps, submit by 7:30 AM with buffer.

### Scope change from making area search primary

Area search moves from Should to Must, which adds about 3 to 4 hours on Saturday (map with pins and cards, search parsing, badge scoring, caching). To keep the 6 PM cut line, these move down:
- S8 quests: from three to one quest with self check-in (Should).
- S5 broker questions and rent comparables stay Could; comparables now come free from the cached area search.
- Craigslist as a second site drops to Could (it was a Should source for search).
If Saturday runs late, the order of cuts is: extra neighborhoods, then the building-to-block camera move (replace with a plain map transition), then S8.

## 5. Risks and fallbacks

| Risk | Fallback |
|---|---|
| String blocked on StreetEasy later | cached East Village search + listings in Blobs and `data/fixtures`; Craigslist as backup source |
| Live scrape slow or failing during demo (search took ~20 s) | demo only uses pre-cached neighborhoods and listings |
| Listing has no floor | ask the user to pick the floor on S4 |
| Bilt redirect is localhost-only | record the demo on localhost:45454; guest mode on Netlify; name it as a gap |
| Member MCP lacks rent or dining data | show what exists, label the rest as "not exposed by MCP", add to gaps |
| 3D floor bands take too long | 2D SVG floor stack by 3 PM Saturday |
| Open Data throttling | app token + per-BBL cache |

## 6. Open decisions for Laxman

1. App name (the mockups say "[App name]").
2. Background color and font replacements (tokens are ready to swap).
3. Whether you have an Anthropic API key for broker questions (otherwise they are template-based).
4. GitHub repo: private now, public before submission? (Devpost usually wants a public repo link.)

## 7. Status (Saturday 2026-12-12, about 2 AM ET)

Live at https://eeg-rental-finder.netlify.app.

| Screen | Status |
|---|---|
| S1 home + Bilt member context | done (member data works on a local run; tokens stay local by Laxman's choice) |
| S2 paste a StreetEasy link | done |
| S2c area search (East Village, LES, Williamsburg, Astoria cached) | done |
| S2b loader, S3 report, S4 3D building | done |
| S5 broker questions + rent comparables | done |
| S6 move-in bundle, Bilt Checkout staging | done; staging checkout page is password-protected (gap 5) |
| S7 block guide with Bilt Dining, S8 quests | done |
| S9 Block Pass via Whop (live $4.99 plan, signed webhook) | done; needs one real end-to-end purchase |

Left: app name, final font/background and mascot art, nightly alert Scheduled Function (Could), demo recording and Devpost page.

## 8. Phase 2 plan (requested by Laxman, Saturday about 2:30 AM ET)

**Data**
1. StreetEasy: scrape pages 1 to 3 per neighborhood (about 40 listings each, up from 14).
2. Zillow: its search page carries structured results (address, zip, coordinates, price, beds, photos), checked through String. Many results are whole buildings with a "from $X" price and no unit.
3. Craigslist: has coordinates but no street address, so its building match would be approximate.
4. A source tag on every pin, card and report ("StreetEasy", "Zillow", "Craigslist"); duplicates merged by address and unit, showing every source.

**Search and report redesign (one page)**
1. Themed dropdowns, replacing the native macOS select.
2. Full-screen map, no listing images on the left. Price pins sit on their buildings; clicking a pin opens a small building card; "View report" on the card starts the transition.
3. Transition: the map flies to the building and switches to the 3D floor view, shrinks to the left half, and the report slides in on the right. The checking loader plays inside that right panel only.
4. 3D panel: the listing's floor border blinks; hovering a floor shows that floor's issues in a card.
5. Report panel, top to bottom: photo carousel; address and rent with a bookmark icon; an info icon on the rent that shows the comparison with nearby listings on hover; a color-coded score with good and bad tags; a condensed table of claims and records; an "Ask the broker" button with Pidge pointing at it (Pidge says "all good" or "not much on record" when there's nothing to flag).
6. Report, Building and Before-you-sign merge into this one view; Move in and The block stay as their own steps.

**Order and time** (estimates): data sources and tags 2 h → themed controls and full map with pin cards 1.5 h → split view, transition and in-panel loader 2 h → 3D hover cards and blinking floor 1 h → condensed report panel 2 h → deploy and test 0.5 h. About 9 hours, done by early Saturday afternoon, before the 6 PM cut line.

**Risks:** Zillow and Craigslist give building-level or approximate locations, which weakens the floor highlight; the map-to-3D transition is the trickiest piece (fallback: a fade between the two map views).
