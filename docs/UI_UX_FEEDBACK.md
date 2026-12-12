# UI/UX Review & Page-by-Page Feedback

**Target reviewed:** `https://eeg-rental-finder.netlify.app/`  
**Viewports tested:** Desktop (`1280×800`) & Mobile (`375×812`)  
**Review date:** 2026-12-12

---

## Executive Summary

The app has a distinctive, cohesive visual identity—dark canvas, editorial serif + italic mint contrast, water-tower brand mark, and the Pidge mascot give a stressful NYC apartment search real warmth and personality. The 6-step top journey (`Search` → `Report` → `Building` → `Before you sign` → `Move in` → `The block`) also frames the user's workflow clearly.

The biggest UX blockers right now are **mobile navigation disappearing completely at `375px`**, **placeholder brand copy (`[App name]`)**, **data/geo mismatches** (wrong borough/floor count on `229 Wythe Avenue #515` in `/building`, unit numbers parsed as `608th floor` / `141st floor`), **contradictory generated copy** between `/search`, `/report`, and `/before-sign`, and **element collisions** (hero Bilt text vs. skyline spires, mascot speech bubbles vs. `Powered by Netlify` badge).

---

## Top 5 Highest-Impact Fixes

1. **Replace `[App name]`** in the header logo and `<title>` (`[App name] · Every NYC listing, fact-checked`).
2. **Add mobile navigation (`< 768px`) and a `List / Map` toggle on `/search`** — currently the entire 6-step nav, `Block Pass` link, and Mapbox map disappear on mobile with no drawer, bottom bar, or toggle.
3. **Fix listing/building data accuracy**:
   - Floor parser turning unit numbers into floor ordinals (`280 Meeker Ave #608S` → `608th floor`, `482 Kent Ave #14100` → `141st floor`).
   - `229 Wythe Avenue #515` metadata showing `5th floor · 1-story building, built 1930` on `/report`, and `/building` centering on Jamaica Ave & Pennsylvania Ave (East New York) with only `F1`.
4. **Fix contradictory copy & grammar**:
   - `/search` cards showing red `4 claims flagged` even on high-scoring buildings (`84`) when categories are simply unmentioned.
   - `/report` reading `0 of 1 claim don't hold up` (singular/plural agreement: `doesn't`).
   - `/before-sign` generating *"The listing says it's quiet, but 311 logged N noise complaints..."* even when `/report` explicitly marked Noise as `Not mentioned in the listing`.
5. **Prevent collisions & silent form failures**:
   - Add inline URL validation on `/check` (empty or non-StreetEasy URLs currently fail silently).
   - Add breathing room above the landing skyline SVG and above the bottom-right `Powered by Netlify` badge so hero copy and mascot speech bubbles never overlap them.

---

## Global / Cross-Page Feedback

- **Placeholder Brand Name:** `[App name]` is still visible in the header and page title across all routes.
- **Mobile Navigation (`375×812`):** Below desktop breakpoints, the `"Your move"` 6-step stepper and `Block Pass` link vanish completely with no menu button or fallback navigation, leaving only the home logo and `B` badge.
- **Stepper Affordances & `"The block"` Route:**
  - Inactive steps in the header have low contrast against the dark background, making it hard to tell which steps are clickable vs. locked until a listing is chosen.
  - `The block` is permanently disabled/greyed out in the header; visiting `/block` renders `/search` (`200`), while `/the-block` hits `404`. Add a `"Soon"` indicator or omit until live.
- **Header Auth Hydration Flash:** During loading transitions, the top-right pill briefly flashes `Sign in with Bilt` (`/api/bilt/login`) before flipping to `Blue Tier · 0 pts`. Keep a consistent skeleton or resolved state to prevent flicker.
- **Bottom-Right Netlify Badge Overlap:** The fixed `Powered by Netlify` badge repeatedly overlaps Pidge speech bubbles (landing/building/pass) and Mapbox attribution controls (`/search`). Increase bottom offset on floating mascot callouts or adjust placement.

---

## Page-by-Page Breakdown

### 1. Landing Page (`/`)
- **What works well:** Clear value proposition (`Moving to New York? We've got your back.`), credible open-data pill (`Live from NYC Open Data · HPD · 311 · DOB`), strong primary/secondary CTA pairing (`Find an apartment ->` and `Paste a listing link`), and skyline + Pidge personality.
- **Issues & Recommendations:**
  - **Text-over-skyline collision:** At `1280×800`, the Bilt points explainer line (`"Blue Tier · 0 points. A $4,000 rent paid with Bilt..."`) intersects the Empire State Building and One WTC spires. On narrower/mobile viewports (`375×812`), `"Paste a listing link"` also overlaps the skyline buildings. Increase vertical spacing above the skyline SVG, add a subtle dark gradient backdrop behind text, or tuck the Bilt callout into a clean pill.
  - **Slow entrance animation:** Immediately after initial load, the H1/badge fade in at low opacity and CTAs remain invisible until the animation finishes, delaying interaction. Speed up or remove the fade delay on primary CTAs.
  - **Mobile mascot loss:** Both the `"Your move"` nav and Pidge disappear on mobile; consider keeping a compact inline mascot callout on mobile so the brand charm carries over.

---

### 2. Search & Map Discovery (`/search`)
- **What works well:** Clean desktop split-pane (2-column photo card grid + dark Mapbox map), crisp card hierarchy (photo, `via StreetEasy` badge, score ring, violation count, rent), helpful 4-step neighborhood loader (`Fact-checking the neighborhood`), and clear empty state (`Nothing matches. Try a wider budget or size.`).
- **Issues & Recommendations:**
  - **Bright white scrollbar track:** An unstyled white vertical scrollbar separates the dark card list and dark map, clashing with the dark theme. Style scrollbars to match the dark surface tokens.
  - **Mapbox pin overlap & no preview on click:** Price pins collide (`$3.0k` sitting directly on `$7.3k` in East Village) and clip at map edges (`$5.7k`, `$9.0k`). Clicking a pin immediately navigates to `/report` with no hover or popup preview card—add a mini listing preview card on pin click/hover and cluster or offset overlapping pins.
  - **Hidden map & cramped filters on mobile (`375×812`):** The map disappears completely on mobile with no `List / Map` toggle, and the filter bar stacks unevenly with `Have a link? Paste it` floating right. Add a sticky `List | Map` toggle on mobile and collapse filters into a horizontally scrollable chip row or `Filters` sheet.
  - **Floor-parsing bug:** Unit strings are parsed into impossible floors (`280 Meeker Ave #608S` → `608th floor`, `482 Kent Ave #14100` → `141st floor`).
  - **Misleading red flag copy:** High-scoring buildings (e.g., `644 East 14th St`, score `84`) show red `4 claims flagged` text because unmentioned categories are counted alongside contradictions. Separate **contradicted claims** (red) from **unmentioned items to verify** (neutral/amber).
  - **DOM & transition polish:** Remove the duplicate `<h1>` present during loading transitions and fix cards briefly lingering at dimmed opacity after resetting filters.

---

### 3. Paste a Listing Link (`/check`)
- **What works well:** Focused single-input layout, clear URL placeholder (`https://streeteasy.com/building/...`), and transparent scope note (`StreetEasy links work today. Zillow and Craigslist are next.`).
- **Issues & Recommendations:**
  - **Silent validation failures:** Submitting an empty field or a non-StreetEasy URL (e.g., Zillow) gives zero error text, border highlight, or toast feedback. Add clear inline validation (e.g., *"Please paste a valid StreetEasy listing URL (Zillow & Craigslist coming soon)."*).
  - **Header active-state bug:** The `"Your move"` bar highlights `Search` as the active non-clickable pill on `/check`, blocking users from clicking `Search` in the header to return to `/search`. Give `/check` its own state or keep `Search` clickable.

---

### 4. Building Fact-Check Report (`/report?url=...`)
- **What works well:** Strong two-column layout—photo, external StreetEasy link, address, metadata, Bilt annual points, and building score card (`7 · Bad` / `6 · Bad`) on the left; takeaway headline, expandable NYC Open Data category accordions (`Noise`, `Heat`, `Elevator`, `Upkeep`, `Pests`, `Mold and leaks`, `Renovation`) with clickable `source` links, and bottom CTAs (`See it floor by floor`, `Before you sign`, `Save building`) on the right.
- **Issues & Recommendations:**
  - **Contradictory metadata & grammar:**
    - `229 Wythe Avenue #515` displays `5th floor · 1-story building, built 1930` (contradicts both the 5th-floor unit and `Elevator` category).
    - `114 East 1st St` reads `0 of 1 claim don't hold up` (should be `doesn't` for singular `1 claim`).
  - **Accessibility landmark:** Page contains duplicate `<main>` elements; consolidate to a single `<main>` landmark.
  - **Consistent terminology with `/search`:** Align `Not mentioned` chips on `/report` with card copy on `/search` so users don't see `4 claims flagged` in red on the card and `0 claims don't hold up` on the report.

---

### 5. Floor-by-Floor 3D Building View (`/building?url=...`)
- **What works well:** Signature 3D Mapbox extrusion paired with interactive floor bars (`F6`–`F1`), heat-scale complaint coloring, clear selected-floor lavender highlight, category breakdown (`Repairs`, `Pests`, `Safety`), and smooth mobile stacking.
- **Issues & Recommendations:**
  - **Severe geocoding/footprint mismatch (`229 Wythe Avenue #515`):** Renders a 1-story footprint centered on Jamaica Ave & Pennsylvania Ave (East New York) with only `F1` instead of Williamsburg / 5+ floors. Add a coordinate/BBL sanity check or fallback banner when building geometry doesn't match the borough/floor.
  - **Bottom-right overlap:** When a tall floor detail card (like `F5`) is open on `114 East 1st St`, Pidge's speech bubble overlaps both the building-wide disclaimer text and the `Powered by Netlify` badge.
  - **Mid-word violation truncation:** Latest violation snippets cut off mid-word (`"...in the 1st room from north at west loc"`). Truncate cleanly at word boundaries with a `Show full` toggle.
  - **Empty `<h2>` in DOM:** Remove the extra empty `<h2>` element for clean screen-reader heading hierarchy.

---

### 6. Negotiation Prep & Rent Check (`/before-sign?url=...`)
- **What works well:** Practical source-badged broker questions (`311 · HPD`), instant `Copy all questions` → `Copied` button feedback, `Email to the broker` `mailto:` shortcut, and a clean `Is $X fair?` rent range comparison bar (`this one` vs. `median`).
- **Issues & Recommendations:**
  - **Template-copy contradiction:** Even when `/report` explicitly states Noise was `Not mentioned in the listing`, `/before-sign` generates *"The listing says it's quiet, but 311 logged N noise complaints here in two years."* Branch the prompt template on whether the listing actually made the claim so the copy remains accurate and trustworthy.

---

### 7. Move-In Bundle (`/move-in?url=...`)
- **What works well:** Responsive toggleable service cards (`Movers`, `Move-in deep clean`, `Renters insurance`, `Lock change`, `Internet setup`) with crisp mint selected borders, live line-item total updates (`$883` → `$1,131` → `$0`), clear empty state (`Nothing picked yet · Total $0`), properly disabled `Check out with Bilt` CTA at `$0`, and clean mobile layout.
- **Issues & Recommendations:**
  - **Checkout clarity:** Add a quick `Reset` / `Clear all` link above the line items when pre-selected items are active, and format the staging notice as a compact `Staging mode` badge/note so the summary card stays scannable.

---

### 8. Block Pass & Saved Buildings (`/pass`)
- **What works well:** Clear pricing (`$4.99 a month · cancel anytime`), scannable 4-bullet value list, mint `Join with Whop` CTA, and persistence of buildings saved from `/report`.
- **Issues & Recommendations:**
  - **Developer jargon in user-facing copy:** Replace *"Premium opens the moment Whop's webhook lands."* with renter-friendly copy (e.g., *"Unlocks immediately after checkout."*).
  - **No way to unsave buildings:** Users can save buildings on `/report`, but `Saved buildings` on `/pass` (`229 Wythe Avenue #515 · Locked`) has no remove/unsave action. Add a remove button per row.
  - **Badge collision:** Pidge's speech bubble in the bottom-right corner is clipped by the `Powered by Netlify` badge.

---

### 9. 404 Error Page (e.g., `/the-block`)
- **What works well:** `Wrong stop. / This page isn't on the map.` with the transit-map Pidge and `Back home` CTA is clean, on-brand, and well-proportioned on both desktop and mobile.
- **Recommendation:** Add a secondary `Search apartments` button alongside `Back home` so users who hit a dead link can jump straight back into apartment discovery.
