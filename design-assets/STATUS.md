# Asset Generation Status

Tracks generation and post-processing progress against [`ASSETS.md`](./ASSETS.md).

**Last updated:** 2026-12-12 23:56 ET  
**Status:** **100% Complete** across all **Must**, **Should**, and **Could** image assets!  
**Summary:** **58 output files saved** in `public/` (51 generated source assets + 7 derived crops/icon sizes). Both Set A (`Stoop` + Bodie) and Set D (`InsPeck` + Pecky) are complete and ready for side-by-side comparison via `NEXT_PUBLIC_BRAND_SET` / `lib/brand.ts`.

---

## Summary by Category

| Category | Done | Remaining | Notes |
|---|---|---|---|
| Shared Backgrounds (`G01`–`G03`) | 3 | 0 | `skyline-hero.webp`, `skyline-strip.webp`, `checking-bg.webp` ready |
| Shared Illustrations (`I01`–`I08`) | 10 | 0 | All 4 neighborhoods, move-in, 3 bundle icons, pass card, OG art ready |
| Shared Stamps (`S01`–`S05`) | 5 | 0 | 100% complete |
| Set A: Brand (`A-B01`–`B02` + derived) | 5 PNGs | 1 optional SVG trace (`logo-mark-a.svg`) | `Logo.tsx` uses `.png` directly |
| Set A: Mascot (`A-M01`–`M14`) | 14 | 0 | 100% complete |
| Set A: Stamp (`A-S06`) | 1 | 0 | 100% complete |
| Set D: Brand (`D-B01`–`B02` + derived) | 5 PNGs | 1 optional SVG trace (`logo-mark-d.svg`) | `Logo.tsx` uses `.png` directly |
| Set D: Mascot (`D-M01`–`M14`) | 14 | 0 | 100% complete |
| Set D: Stamp (`D-S06`) | 1 | 0 | 100% complete |

---

## Part 1 · Shared Assets

### Backgrounds (`public/backgrounds/`)
- [x] **G01** `public/backgrounds/skyline-hero.webp` — `2880×960` WebP (q82), pure `#000000` ground for `mix-blend-mode: screen` *(Must)*
- [x] **G02** `public/backgrounds/skyline-strip.webp` — `2880×360` WebP (q82), cropped from bottom 360px of `skyline-hero.webp` *(Should)*
- [x] **G03** `public/backgrounds/checking-bg.webp` — `1600×1600` WebP (q82), pure `#000000` ground for `mix-blend-mode: screen` *(Could)*

### Illustrations (`public/illustrations/`)
- [x] **I01** `public/illustrations/neighborhood-east-village.webp` — `1200×800` WebP (q82) *(Should)*
- [x] **I02** `public/illustrations/neighborhood-williamsburg.webp` — `1200×800` WebP (q82) *(Could)*
- [x] **I03** `public/illustrations/neighborhood-astoria.webp` — `1200×800` WebP (q82) *(Could)*
- [x] **I04** `public/illustrations/neighborhood-upper-west-side.webp` — `1200×800` WebP (q82) *(Could)*
- [x] **I05** `public/illustrations/illus-move-in.webp` — `1600×600` WebP (q82) *(Should)*
- [x] **I06** `public/illustrations/bundle-movers.png` — `512×512` transparent PNG *(Should)*
- [x] **I06** `public/illustrations/bundle-cleaning.png` — `512×512` transparent PNG *(Should)*
- [x] **I06** `public/illustrations/bundle-insurance.png` — `512×512` transparent PNG *(Should)*
- [x] **I07** `public/illustrations/illus-pass-card.webp` — `1200×760` WebP (q82) *(Should)*
- [x] **I08** `public/illustrations/og-art.webp` — `1200×630` WebP (q82) *(Should)*

### Quest Stamps (`public/stamps/`)
- [x] **S01** `public/stamps/stamp-first-slice.png` — `512×512` transparent PNG *(Should)*
- [x] **S02** `public/stamps/stamp-coffee.png` — `512×512` transparent PNG *(Should)*
- [x] **S03** `public/stamps/stamp-dining.png` — `512×512` transparent PNG *(Should)*
- [x] **S04** `public/stamps/stamp-park.png` — `512×512` transparent PNG *(Should)*
- [x] **S05** `public/stamps/stamp-laundromat.png` — `512×512` transparent PNG *(Should)*

---

## Part 2 · Set A: Stoop + Bodie the Bodega Cat

### Brand (`public/brand/`)
- [x] **A-B01** `public/brand/logo-mark-a.png` — `1024×1024` transparent PNG *(Must)*
- [ ] **A-B01 (SVG)** `public/brand/logo-mark-a.svg` — Optional vector trace *(not needed by `Logo.tsx`)*
- [x] **A-B02** `public/brand/app-icon-a.png` — `1024×1024` opaque PNG *(Must)*
- [x] **A-B02 (derived)** `public/brand/icon-512-a.png` (`512×512`), `apple-touch-icon-a.png` (`180×180`), `favicon-32-a.png` (`32×32`)

### Mascot Poses & Stamp (`public/mascot/`, `public/stamps/`)
- [x] **A-M01** `public/mascot/cat-wave.png` — `1024×1024` transparent PNG *(Must)*
- [x] **A-M02** `public/mascot/cat-rest.png` — `1024×1024` transparent PNG *(Must)*
- [x] **A-M03** `public/mascot/cat-look.png` — `1024×1024` transparent PNG *(Must)*
- [x] **A-M04** `public/mascot/cat-clipboard.png` — `1024×1024` transparent PNG *(Must)*
- [x] **A-M05** `public/mascot/cat-hardhat.png` — `1024×1024` transparent PNG *(Must)*
- [x] **A-M06** `public/mascot/cat-box.png` — `1024×1024` transparent PNG *(Must)*
- [x] **A-M07** `public/mascot/cat-map.png` — `1024×1024` transparent PNG *(Must)*
- [x] **A-M08** `public/mascot/cat-pass.png` — `1024×1024` transparent PNG *(Must)*
- [x] **A-M09** `public/mascot/cat-walk.png` — `1024×1024` transparent PNG *(Should)*
- [x] **A-M10** `public/mascot/cat-celebrate.png` — `1024×1024` transparent PNG *(Should)*
- [x] **A-M11** `public/mascot/cat-confused.png` — `1024×1024` transparent PNG *(Should)*
- [x] **A-M12** `public/mascot/cat-sleep.png` — `1024×1024` transparent PNG *(Should)*
- [x] **A-M13** `public/mascot/cat-thumbsup.png` — `1024×1024` transparent PNG *(Should)*
- [x] **A-M14** `public/mascot/cat-avatar.png` — `512×512` transparent PNG *(Should)*
- [x] **A-S06** `public/stamps/stamp-neighbor-a.png` — `512×512` transparent PNG, 8° tilt *(Should)*

---

## Part 3 · Set D: InsPeck + Pecky the Pigeon

### Brand (`public/brand/`)
- [x] **D-B01** `public/brand/logo-mark-d.png` — `1024×1024` transparent PNG *(Must)*
- [ ] **D-B01 (SVG)** `public/brand/logo-mark-d.svg` — Optional vector trace *(not needed by `Logo.tsx`)*
- [x] **D-B02** `public/brand/app-icon-d.png` — `1024×1024` opaque PNG *(Must)*
- [x] **D-B02 (derived)** `public/brand/icon-512-d.png` (`512×512`), `apple-touch-icon-d.png` (`180×180`), `favicon-32-d.png` (`32×32`)

### Mascot Poses & Stamp (`public/mascot/`, `public/stamps/`)
- [x] **D-M01** `public/mascot/bird-wave.png` — `1024×1024` transparent PNG *(Must)*
- [x] **D-M02** `public/mascot/bird-rest.png` — `1024×1024` transparent PNG *(Must)*
- [x] **D-M03** `public/mascot/bird-look.png` — `1024×1024` transparent PNG *(Must)*
- [x] **D-M04** `public/mascot/bird-clipboard.png` — `1024×1024` transparent PNG *(Must)*
- [x] **D-M05** `public/mascot/bird-hardhat.png` — `1024×1024` transparent PNG *(Must)*
- [x] **D-M06** `public/mascot/bird-box.png` — `1024×1024` transparent PNG *(Must)*
- [x] **D-M07** `public/mascot/bird-map.png` — `1024×1024` transparent PNG *(Must)*
- [x] **D-M08** `public/mascot/bird-pass.png` — `1024×1024` transparent PNG *(Must)*
- [x] **D-M09** `public/mascot/bird-flying.png` — `1024×1024` transparent PNG *(Should)*
- [x] **D-M10** `public/mascot/bird-celebrate.png` — `1024×1024` transparent PNG *(Should)*
- [x] **D-M11** `public/mascot/bird-confused.png` — `1024×1024` transparent PNG *(Should)*
- [x] **D-M12** `public/mascot/bird-sleep.png` — `1024×1024` transparent PNG *(Should)*
- [x] **D-M13** `public/mascot/bird-pecking.png` — `1024×1024` transparent PNG *(Should)*
- [x] **D-M14** `public/mascot/bird-avatar.png` — `512×512` transparent PNG *(Should)*
- [x] **D-S06** `public/stamps/stamp-neighbor-d.png` — `512×512` transparent PNG *(Should)*
