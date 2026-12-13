# Design assets spec: NYC rental finder

For: generating the app's art with Antigravity image generation, plus the color and font tokens that don't need generation.

**Two brand sets to compare.** Laxman wants both made before picking one:

| | Set A | Set D |
|---|---|---|
| App name | **Stoop** | **InsPeck** |
| Mascot | **Bodie**, a bodega cat | **Pecky**, a NYC pigeon |
| Logo idea | cat sitting on three brownstone steps | pigeon pecking a check mark |
| Files | `cat-*.png`, `*-a.png` | `bird-*.png`, `*-d.png` |

Everything in **Part 1 (shared)** is generated once and used by both sets. **Part 2** is Set A only and **Part 3** is Set D only. No image has the app name or the mascot's name in it, and filenames use `cat`/`bird`, so a rename never means regenerating art.

**Set D app name: InsPeck** (inspect + peck), chosen. Other options that were considered:
- **Prospeck** (prospect + peck): scouting for a place to live.
- **Peck**: short and simple.
- **Pecking Order**: fits the ranked area search; better as a feature name or tagline than an app name.

**Pigeon name: Pecky** (chosen).

Theme recap: dark background with light NYC line-art, NYC details carried by images and icons rather than loud text, a mascot in different poses on different screens, a Notion-esque calm home screen, subtle pulsing "futuristic" loading touches, one job per screen, nothing that reads as generic AI design. The old bluish navy and Instrument fonts are replaced in section 1.3.

---

# Part 1 · Shared

## 1.1 How to generate (read once)

1. **Generate each mascot's wave pose first** (A-M01 `cat-wave`, D-M01 `bird-wave`). When you like it, attach it as a **reference image** for every other pose of that set and add "Same character as the reference image." That's how the poses stay one character.
2. **Paste the shared blocks** (section 1.2) where a prompt says `[STYLE]`, `[BG-MAGENTA]` or `[BG-BLACK]`, and the set's character block where it says `[CAT]` or `[BIRD]`. Or tell Antigravity: "expand the [TOKENS] using the blocks in ASSETS.md".
3. **Transparency.** Image models don't reliably output a real alpha channel. So:
   - **"transparent: key out magenta"** assets are generated on flat `#FF00FF` (not in our palette). Afterwards ask Antigravity: *"Remove the flat #FF00FF background from these PNGs, save them as transparent PNGs, trimmed with 4% padding."* (`rembg` or a color key both work.)
   - **"screen blend"** assets are light lines on pure black `#000000`. The app shows them with CSS `mix-blend-mode: screen`, so the black disappears on any dark background.
   - **"opaque"** assets keep their background.
4. **Size.** Generate at the aspect ratio given, then resize or crop to the final pixel size. Big backgrounds as **WebP (quality 82)**, anything transparent as **PNG**.
5. **No text in images.** Every prompt says so. Labels belong in the UI.
6. Use exactly the filenames below and the folders in section 1.6.

## 1.2 Shared prompt blocks

**[STYLE]**
> Flat vector illustration with confident hand-inked linework: uniform medium-weight outlines in warm cream (#F3EEE3) with rounded line caps, simple flat color fills, very light risograph grain. Limited palette only: warm asphalt black #121110, charcoal #2A2723, streetlight cream #F3EEE3, taxi yellow #FFC52E, patina green #5FC4A0 (Statue of Liberty copper), brick red #EF6A50, brownstone tan #C9A27A, a small touch of soft violet #9C8CFF. Night-time New York City mood, warm and reassuring, slightly witty. No gradients except a soft glow around lights. No text, no letters, no numbers, no logos, no signatures, no watermark, no photorealism, no 3D render, no glossy plastic look.

**[BG-MAGENTA]**
> Isolated on a perfectly flat, solid #FF00FF magenta background, no shadow on the background, no floor, generous empty margin around the subject.

**[BG-BLACK]**
> On a perfectly flat, solid pure black #000000 background.

## 1.3 Tokens you don't need to generate (both sets)

### Colors (replaces the navy palette)

Warm "asphalt at night" instead of blue. Contrast checked on `--background`: cream 16.3:1, muted 7.3:1, subtle 5.4:1, yellow 11.9:1, patina 8.9:1, brick 6.2:1, so all pass WCAG AA.

| Token | Hex | Use |
|---|---|---|
| `--background` | `#121110` | app ground (asphalt black) |
| `--card` | `#1C1A17` | cards, panels, sheets |
| `--card-raised` | `#25221E` | hover, popovers, map overlays |
| `--border` | `#36322C` | hairlines, inputs |
| `--foreground` | `#F3EEE3` | main text, skyline lines (streetlight cream) |
| `--muted-foreground` | `#A8A091` | secondary text |
| `--subtle-foreground` | `#8F887B` | captions, timestamps (12px and up) |
| `--primary` | `#FFC52E` | main buttons, focus ring, active pin (taxi yellow) |
| `--primary-foreground` | `#121110` | text on yellow |
| `--verified` | `#5FC4A0` | claim checks out, good score (patina green) |
| `--flagged` | `#EF6A50` | claim contradicted by records (brick red) |
| `--caution` | `#D9A62A` | no record either way |
| `--accent-violet` | `#9C8CFF` | sparing: premium pass only |
| `--glow` | `rgba(255,197,46,.35)` | pulse rings, window-light glow |

Verified and flagged also differ in lightness and always carry an icon (check / x), so they work for color-blind users.

```css
:root {
  --background: #121110;
  --card: #1C1A17;
  --card-raised: #25221E;
  --border: #36322C;
  --foreground: #F3EEE3;
  --muted-foreground: #A8A091;
  --subtle-foreground: #8F887B;
  --primary: #FFC52E;
  --primary-foreground: #121110;
  --verified: #5FC4A0;
  --flagged: #EF6A50;
  --caution: #D9A62A;
  --accent-violet: #9C8CFF;
  --glow: rgba(255, 197, 46, .35);
  --radius: 14px;
}
```

### Fonts (replaces Instrument Serif / Sans)

All free on Google Fonts, so they load with `next/font/google`. **Recommended: Pairing 1.**

| Pairing | Headings | Body / UI | Data (addresses, record IDs, dates) | Why |
|---|---|---|---|---|
| **1 (recommended)** | **Bricolage Grotesque** 600–800, tracking -0.02em | **Geist** 400/500/600 | **JetBrains Mono** 400/500 | Quirky, inky grotesque with character, unlike the usual AI default. Geist keeps UI clean. |
| 2 | **Archivo** (width ~75, 700), condensed street-sign headings | Archivo 400 | IBM Plex Mono | Feels like NYC street and subway signage. One family, fast. |
| 3 | **Fraunces** 600 | **Figtree** 400/500 | Space Mono | Warmer, editorial "neighbor" feel. |

Mascot speech bubbles: **Gochi Hand** (or Patrick Hand), 18–20px, dark text on a cream bubble.

### Icons

Don't generate UI icons. Use **lucide-react** (shadcn's default) at stroke width 1.75. Map pins, score badges, the radar loader and skyline window lights stay SVG/CSS so they can animate.

## 1.4 Shared backgrounds

**G01 · `skyline-hero.webp`**
- Where: S1 home, bottom 45% of the screen. Also at 25% opacity behind S2b "checking the record".
- Size: 2880×960 (3:1). Gen AR 21:9, crop to 3:1 keeping the bottom. Screen blend.
- Prompt:
  > [STYLE] Ultra-wide panoramic New York City skyline at night drawn ONLY as clean, light cream line art (#F3EEE3), outlines and window grids, no fills, left to right: Brooklyn Bridge cables and towers, lower Manhattan with One World Trade Center, a row of tenement walk-ups with fire escapes and rooftop water towers in the foreground, the Chrysler Building's crown, the Empire State Building with its antenna, more mid-rise towers trailing off to the right. Buildings sit on one flat baseline at the very bottom. A few dozen windows glow in taxi yellow #FFC52E, very sparse. Empty sky above the tallest antenna. Elegant and airy, buildings fill about 60% of the height. [BG-BLACK]
- Keep the existing animated SVG window lights / Empire State beacon pulse as a thin overlay on top.

**G02 · `skyline-strip.webp`**: footer strip on inner pages (S3–S9), 2880×360 at 15% opacity. **Don't generate**: crop the bottom 360px of G01.

**G03 · `checking-bg.webp`** *(optional)*
- Where: S2b loading screen, behind the radar ring. Size 1600×1600, Gen AR 1:1, screen blend.
- Prompt:
  > [STYLE] Top-down abstract map of a few Manhattan city blocks as thin cream line art: street grid, building footprints, a tiny park square, very sparse, with faint concentric circles centered in the middle like a radar sweep and one taxi-yellow dot at the center. Minimal, technical, calm. [BG-BLACK]

## 1.5 Shared illustrations (no mascot in them)

Scenes leave the mascot out on purpose. The app places the set's mascot cutout on top, so one scene works for both sets.

**I01 · `neighborhood-east-village.webp`**
- Where: S2c area search header card, home "Browse a neighborhood" card. 1200×800, Gen AR 3:2, opaque.
- Prompt:
  > [STYLE] An East Village New York street corner at dusk: five-story brick tenement walk-ups with zig-zag fire escapes, a corner bodega with a patina-green awning, a small park tree line with an iron fence on the right, warm taxi-yellow lit windows, one parked bicycle. Seen straight on, calm, no people. Sky solid #121110 with a faint warm glow near the horizon. No animals.

**I02–I04 · more neighborhoods** *(only if the build caches them)*: same settings as I01, swap the scene sentence:
- `neighborhood-williamsburg.webp`: "Williamsburg, Brooklyn: converted warehouse lofts with big arched windows, a rooftop water tower, a mural wall as abstract shapes, the Williamsburg Bridge in the distance."
- `neighborhood-astoria.webp`: "Astoria, Queens: two-story row houses with small front gates and stoops, the elevated subway track on steel columns crossing the scene, a corner bakery awning."
- `neighborhood-upper-west-side.webp`: "Upper West Side: brownstones with high stoops and iron railings, trees along the sidewalk, Central Park treetops at the end of the street."

**I05 · `illus-move-in.webp`**
- Where: S6 move-in bundle top banner (mascot `*-box.png` placed on the boxes in code). 1600×600, Gen AR 21:9 cropped to 8:3, opaque.
- Prompt:
  > [STYLE] Wide scene: a brownstone stoop at night with its door open and warm light spilling out, a small moving van at the curb with its back open, a neat stack of brownstone-tan moving boxes on the steps, a potted plant and a rolled rug, a fire hydrant in front. Calm empty asphalt-black space on the left third. Background solid #121110. No people, no animals.

**I06 · `bundle-movers.png`, `bundle-cleaning.png`, `bundle-insurance.png`**
- Where: S6 line-item cards. 512×512 each, Gen AR 1:1, transparent: key out magenta.
- Prompts (`[STYLE]` + subject + `[BG-MAGENTA]`):
  - Movers: "A spot illustration of a hand truck carrying two stacked moving boxes and a lamp, simple and iconic."
  - Cleaning: "A spot illustration of a bucket with a mop and a spray bottle, a few patina-green sparkle shapes, simple and iconic."
  - Insurance: "A spot illustration of a brownstone apartment door with a patina-green shield in front of it, simple and iconic."
- Added 2026-12-12 (the two optional bundle items had no art, so they showed plain line icons beside the illustrated three):
  - `bundle-lock.png`, Lock change: "A spot illustration of a brass door lock cylinder with three new keys on a patina-green ring, simple and iconic."
  - `bundle-internet.png`, Internet setup: "A spot illustration of a small Wi-Fi router with a patina-green signal arc and a coiled cable, simple and iconic."

**I07 · `illus-pass-card.webp`**
- Where: S9 premium pass (Whop) card art; price and perks are UI text on top. 1200×760, Gen AR 3:2 cropped, opaque.
- Prompt:
  > [STYLE] Artwork for a premium membership card: deep asphalt black #121110 card face with a fine cream line-art pattern of a city block seen from above (street grid, building footprints, a tiny park), a soft violet #9C8CFF and patina-green glow sweeping diagonally from the bottom left. Keep the left half quiet for text. No text, no numbers, no chip, no logos, no animals.
- The set's logo mark is placed in the top-right corner in code.

**I08 · `og-art.webp`**
- Where: link previews and Devpost cover; the build adds app name, tagline and mascot cutout with `next/og`. 1200×630, Gen AR 16:9 cropped to 1.91:1 keeping the bottom, opaque.
- Prompt:
  > [STYLE] Wide banner. Lower half: cream line-art Manhattan skyline at night across the full width (Empire State Building, Chrysler Building, One World Trade Center, rooftop water towers, Brooklyn Bridge on the far right) with scattered taxi-yellow lit windows; in the right foreground, an empty brownstone stoop with an iron railing. Left 55% of the upper half is calm empty sky (#121110) with a few tiny stars, reserved for a title. Background solid #121110. No animals, no people.

## 1.6 Where the files go in the repo

Proposed (the build thread hasn't confirmed yet):

```
public/
  brand/          logo-mark-a.png/.svg, app-icon-a.png, logo-mark-d.png/.svg, app-icon-d.png
                  (+ icon-512, apple-touch-icon, favicon-32 for the chosen set)
  backgrounds/    skyline-hero.webp, skyline-strip.webp, checking-bg.webp
  mascot/         cat-*.png (Set A, 14) and bird-*.png (Set D, 14)
  illustrations/  neighborhood-*.webp, illus-move-in.webp, illus-pass-card.webp, og-art.webp,
                  bundle-movers.png, bundle-cleaning.png, bundle-insurance.png
  stamps/         stamp-*.png (5 shared) + stamp-neighbor-a.png, stamp-neighbor-d.png
```

Wiring notes: one `<Mascot pose="wave" size={92} />` component with a single `MASCOT_SET = "cat" | "bird"` constant mapping to `/mascot/${set}-${pose}.png`, and the logo the same way. Flipping one constant swaps the whole brand for the comparison. Add a slow 3s "breathing" scale (1 → 1.02) on the mascot and a 2s taxi-yellow `--glow` pulse ring on the loader.

## 1.7 Shared quest stamps (S8 Block Passport)

All 512×512 PNG, Gen AR 1:1, transparent: key out magenta. Locked stamps are greyed in CSS (`filter: grayscale(1) opacity(.35)`). Quest names are UI text.

Stamp prompt, then the motif:
> [STYLE] A round rubber passport stamp, slightly uneven ink with a worn, imperfect rubber-stamp texture, single ink color as stated, double circle border with small star dots, a simple icon in the center. No text, no letters, no numbers. Tilted about 8 degrees. [BG-MAGENTA]

| ID | Filename | Ink | Center motif |
|---|---|---|---|
| S01 | `stamp-first-slice.png` | brick red #EF6A50 | a single slice of New York pizza with a fold |
| S02 | `stamp-coffee.png` | patina green #5FC4A0 | a paper coffee cup with steam |
| S03 | `stamp-dining.png` | taxi yellow #FFC52E | a crossed fork and knife over a small plate (Bilt Dining quest; no Bilt logo) |
| S04 | `stamp-park.png` | patina green #5FC4A0 | a park bench under a tree |
| S05 | `stamp-laundromat.png` | cream #F3EEE3 | a front-loading washing machine with a round door |

The sixth stamp, `stamp-neighbor`, has the mascot in it, so it's in each set's part.

---

# Part 2 · Set A: Stoop + Bodie the bodega cat

**[CAT]**
> Bodie, the mascot: a New York bodega cat. A stocky, round-cheeked tabby with brownstone-tan (#C9A27A) fur and cream (#F3EEE3) stripes, cream muzzle and chest, cream outline; big friendly half-lidded eyes in patina green (#5FC4A0) with dark pupils and a tiny highlight; small pink-tan nose; one slightly bent ear tip (street-cat character); a patina-green bandana knotted around the neck; long tail with a curl at the end. About 2.5 heads tall when standing on hind legs. Street-smart, unbothered, quietly protective, like the cat who has watched this block for years and knows every building. Cute but not babyish. Full body, centered, three-quarter view facing right unless stated, consistent proportions.

## A · Brand

**A-B01 · `logo-mark-a.png`**: header (all pages), loading screen center, favicon source. 1024×1024, Gen AR 1:1, transparent: key out magenta.
> [STYLE] A minimal logo mark: the silhouette of a sitting cat seen from the side, tail curled around its feet, sitting on top of three simple brownstone stoop steps with a short iron railing, all drawn with a few bold cream strokes, one patina-green eye as the only color accent. Must read clearly at 24 pixels: thick strokes, very few details, strong silhouette. Centered. [BG-MAGENTA]

Afterwards: ask Antigravity to trace it to `logo-mark-a.svg`.

**A-B02 · `app-icon-a.png`** (+ derived favicon-32, apple-touch-icon 180, icon-512): 1024×1024, Gen AR 1:1, opaque.
> [STYLE] App icon: the same cat-on-stoop mark, large and centered, cream lines on a solid warm asphalt black #121110 square, a soft taxi-yellow glow behind the cat like a lit doorway at night. Bold, simple, readable at 32 pixels. No rounded corners baked in, fill the square edge to edge.

## A · Mascot poses

All 1024×1024 PNG, Gen AR 1:1, transparent: key out magenta. Prompt = `[STYLE] [CAT]` + pose + `[BG-MAGENTA]`. Attach A-M01 as reference for the rest.

| ID | Filename | Where | Pose |
|---|---|---|---|
| A-M01 | `cat-wave.png` | S1 home, bottom-left with the speech bubble | Standing on hind legs, raising one front paw in a friendly wave, mouth slightly open as if saying hi, looking at the viewer. |
| A-M02 | `cat-rest.png` | Default, sign-in | Sitting upright like a bodega cat on a counter, tail curled around its paws, calm confident half-smile. |
| A-M03 | `cat-look.png` | S2 paste a link, S2b checking | Leaning forward, holding a large magnifying glass with a patina-green rim, one eye enlarged through the lens, curious and focused. |
| A-M04 | `cat-clipboard.png` | S3 report, S5 before you sign | Holding a small clipboard with a taxi-yellow clip; the sheet shows three patina-green tick marks and one brick-red cross (shapes only, no writing); serious "I checked" look. |
| A-M05 | `cat-hardhat.png` | S4 3D building by floor | Wearing a taxi-yellow construction hard hat slightly too big, ears poking out the sides, pointing up with one paw at a floor of a building. |
| A-M06 | `cat-box.png` | S6 move-in bundle | Sitting inside a brownstone-tan cardboard moving box with only head and front paws out, very pleased (cats love boxes). |
| A-M07 | `cat-map.png` | S7 block guide, S2c area search | Holding open a folded paper street map in cream with a dashed patina-green route and a brick-red pin, studying it. |
| A-M08 | `cat-pass.png` | S9 premium pass | Proudly holding up a small rectangular transit-style pass card in patina green with a violet stripe (no text, no logos), chest puffed out. |
| A-M09 | `cat-walk.png` | Page transitions, loader (CSS bob) | Mid-stride trotting to the right, tail up high like a question mark, determined, small motion lines behind. |
| A-M10 | `cat-celebrate.png` | Checkout paid, pass unlocked, quest done | Jumping with both front paws up, eyes happy-closed, taxi-yellow and patina-green ticker-tape confetti strips around. |
| A-M11 | `cat-confused.png` | Errors, 404, bad link, no results | Sitting with head tilted, one paw tangled in a ball of cream yarn that trails off, puzzled expression. |
| A-M12 | `cat-sleep.png` | Empty states (no saved buildings, no quests) | Curled up asleep in a loaf shape on a rooftop ledge, a tiny water tower behind, a small crescent moon above. |
| A-M13 | `cat-thumbsup.png` | "This checks out", good score | Sitting, giving a confident paw-up with a slow cat blink (eyes half closed, content). |
| A-M14 | `cat-avatar.png` | Avatar in bubbles, toasts (final 512×512) | Head and bandana only, facing the viewer, friendly half-smile, filling the frame, works in a circle crop. |

**A-S06 · `stamp-neighbor-a.png`**: shared stamp prompt, ink taxi yellow, motif "a cat sitting on a brownstone stoop".

---

# Part 3 · Set D: InsPeck + Pecky the pigeon

**[BIRD]**
> Pecky, the mascot: a friendly New York City rock pigeon. Round, chubby, egg-shaped body in charcoal slate grey (#2A2723) with a cream outline; small round head; one big friendly cream eye with a dark pupil and a tiny white highlight; an iridescent neck band in patina green (#5FC4A0) with a thin violet (#9C8CFF) sheen line under it; short taxi-yellow (#FFC52E) beak; little taxi-yellow feet; two darker wing bars; short fanned tail. About 2.5 heads tall. Street-smart and kind, like a local who has your back; cute but not babyish. Full body, centered, three-quarter view facing right unless stated, consistent proportions.

## D · Brand

**D-B01 · `logo-mark-d.png`**: header, loading screen, favicon source. 1024×1024, Gen AR 1:1, transparent: key out magenta.
> [STYLE] A minimal logo mark: the head and neck of the pigeon in profile facing right, bending down so its taxi-yellow beak pecks the end of a bold patina-green check mark, drawn with only a few thick cream strokes, patina-green neck band. Must read clearly at 24 pixels: thick strokes, very few details, strong silhouette. Centered. [BG-MAGENTA]

Afterwards: trace to `logo-mark-d.svg`.

**D-B02 · `app-icon-d.png`** (+ derived favicons): 1024×1024, Gen AR 1:1, opaque.
> [STYLE] App icon: the same pecking-pigeon check mark, large and centered, cream lines on a solid warm asphalt black #121110 square, a soft taxi-yellow glow behind the head like a single lit window at night. Bold, simple, readable at 32 pixels. No rounded corners baked in, fill the square edge to edge.

## D · Mascot poses

All 1024×1024 PNG, Gen AR 1:1, transparent: key out magenta. Prompt = `[STYLE] [BIRD]` + pose + `[BG-MAGENTA]`. Attach D-M01 as reference for the rest.

| ID | Filename | Where | Pose |
|---|---|---|---|
| D-M01 | `bird-wave.png` | S1 home, bottom-left with the speech bubble | Standing, raising its right wing in a big friendly wave, beak slightly open as if saying hi, looking at the viewer. |
| D-M02 | `bird-rest.png` | Default, sign-in | Standing relaxed, wings folded, calm confident half-smile, one foot slightly forward. |
| D-M03 | `bird-look.png` | S2 paste a link, S2b checking | Leaning forward, holding a large magnifying glass with a patina-green rim in its wing, one eye enlarged through the lens, curious and focused. |
| D-M04 | `bird-clipboard.png` | S3 report, S5 before you sign | Holding a small clipboard with a taxi-yellow clip; the sheet shows three patina-green tick marks and one brick-red cross (shapes only, no writing); serious "I checked" look. |
| D-M05 | `bird-hardhat.png` | S4 3D building by floor | Wearing a taxi-yellow construction hard hat slightly too big, pointing up with one wing at a floor of a building. |
| D-M06 | `bird-box.png` | S6 move-in bundle | Peeking out of, and carrying, a brownstone-tan cardboard moving box with packing tape, cheerful and a bit strained. |
| D-M07 | `bird-map.png` | S7 block guide, S2c area search | Holding open a folded paper street map in cream with a dashed patina-green route and a brick-red pin, studying it. |
| D-M08 | `bird-pass.png` | S9 premium pass | Proudly holding up a small rectangular transit-style pass card in patina green with a violet stripe (no text, no logos), chest puffed out. |
| D-M09 | `bird-flying.png` | Page transitions, loader (CSS bob) | Flying to the right, wings spread wide mid-flap, determined, small motion lines behind. |
| D-M10 | `bird-celebrate.png` | Checkout paid, pass unlocked, quest done | Jumping with both wings up, eyes happy-closed, taxi-yellow and patina-green ticker-tape confetti strips around. |
| D-M11 | `bird-confused.png` | Errors, 404, bad link, no results | Head tilted, one wing scratching its head, a tangled bit of the paper map at its feet, puzzled. |
| D-M12 | `bird-sleep.png` | Empty states | Fluffed up asleep on a rooftop ledge, a tiny water tower behind, eyes closed, a small crescent moon above. |
| D-M13 | `bird-pecking.png` | "This checks out", good score; also a fun loader | Bending down to peck at a patina-green check mark on the ground, tail up, focused. |
| D-M14 | `bird-avatar.png` | Avatar in bubbles, toasts (final 512×512) | Head and neck only, facing the viewer, friendly half-smile, filling the frame, works in a circle crop. |

**D-S06 · `stamp-neighbor-d.png`**: shared stamp prompt, ink taxi yellow, motif "a pigeon perched on a brownstone stoop railing".

---

## Checklist (do both sets to compare)

| # | Item | Gen? | Priority |
|---|---|---|---|
| 1 | A-M01 `cat-wave`, D-M01 `bird-wave` | yes, first | Must |
| 2 | A-B01/B02 and D-B01/B02 logos and icons | yes | Must |
| 3 | G01 skyline-hero (shared) | yes | Must |
| 4 | M02–M08 core poses, both sets | yes | Must |
| 5 | Colors and fonts (1.3) | no, code | Must |
| 6 | M09–M14 state poses | yes | Should (or only for the winner) |
| 7 | I01, I05, I06, I07, I08 shared illustrations | yes | Should |
| 8 | S01–S05 shared stamps + each set's S06 | yes | Should |
| 9 | G02 skyline-strip | crop of G01 | Should |
| 10 | G03, I02–I04 | yes | Could |

To save time: generate items 1 and 2 for both sets, put the two wave poses and logos side by side, pick one, and only then do the rest of that set's poses.
