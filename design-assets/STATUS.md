# Asset Generation Status

Tracks generation and post-processing progress against [`ASSETS.md`](./ASSETS.md).

**Last updated:** 2026-12-12  
**Blocker:** Image generation capacity quota reached (`RESOURCE_EXHAUSTED`, HTTP 429; resets in ~5 hours from 2026-12-12 03:57 ET).  
**Summary:** **16 output files saved** in `public/` (9 generated images + derived sizes/crops), covering all foundational comparison assets (`wave` poses, `look` poses, logo marks, app icons, and skyline backgrounds). Remaining items fall back cleanly to SVG placeholders via `useAsset` until quota resets.

---

## Summary by Category

| Category | Done | Remaining | Notes |
|---|---|---|---|
| Shared Backgrounds (`G01`–`G03`) | 2 | 1 (optional `G03`) | `skyline-hero.webp` & `skyline-strip.webp` ready |
| Shared Illustrations (`I01`–`I08`) | 0 | 8 (5 Should, 3 Could) | Blocked by quota |
| Shared Stamps (`S01`–`S05`) | 0 | 5 | Blocked by quota |
| Set A: Brand (`A-B01`–`B02` + derived) | 5 PNGs | 1 SVG trace (`logo-mark-a.svg`) | PNG logo + icons ready |
| Set A: Mascot (`A-M01`–`M14`) | 2 | 12 | `cat-wave` + `cat-look` ready |
| Set A: Stamp (`A-S06`) | 0 | 1 | Blocked by quota |
| Set D: Brand (`D-B01`–`B02` + derived) | 5 PNGs | 1 SVG trace (`logo-mark-d.svg`) | PNG logo + icons ready |
| Set D: Mascot (`D-M01`–`M14`) | 2 | 12 | `bird-wave` + `bird-look` ready |
| Set D: Stamp (`D-S06`) | 0 | 1 | Blocked by quota |

---

## Part 1 · Shared Assets

### Backgrounds (`public/backgrounds/`)
- [x] **G01** `public/backgrounds/skyline-hero.webp` — `2880×960` WebP (q82), pure `#000000` ground for `mix-blend-mode: screen`
- [x] **G02** `public/backgrounds/skyline-strip.webp` — `2880×360` WebP (q82), cropped from bottom 360px of `skyline-hero.webp`
- [ ] **G03** `public/backgrounds/checking-bg.webp` — `1600×1600` WebP *(Optional / Could)* — Not generated (quota)

### Illustrations (`public/illustrations/`)
- [ ] **I01** `public/illustrations/neighborhood-east-village.webp` — `1200×800` *(Should)*
- [ ] **I02** `public/illustrations/neighborhood-williamsburg.webp` — `1200×800` *(Could)*
- [ ] **I03** `public/illustrations/neighborhood-astoria.webp` — `1200×800` *(Could)*
- [ ] **I04** `public/illustrations/neighborhood-upper-west-side.webp` — `1200×800` *(Could)*
- [ ] **I05** `public/illustrations/illus-move-in.webp` — `1600×600` *(Should)*
- [ ] **I06** `public/illustrations/bundle-movers.png` — `512×512` transparent PNG *(Should)*
- [ ] **I06** `public/illustrations/bundle-cleaning.png` — `512×512` transparent PNG *(Should)*
- [ ] **I06** `public/illustrations/bundle-insurance.png` — `512×512` transparent PNG *(Should)*
- [ ] **I07** `public/illustrations/illus-pass-card.webp` — `1200×760` *(Should)*
- [ ] **I08** `public/illustrations/og-art.webp` — `1200×630` *(Should)*

### Quest Stamps (`public/stamps/`)
- [ ] **S01** `public/stamps/stamp-first-slice.png` — `512×512` transparent PNG *(Should)*
- [ ] **S02** `public/stamps/stamp-coffee.png` — `512×512` transparent PNG *(Should)*
- [ ] **S03** `public/stamps/stamp-dining.png` — `512×512` transparent PNG *(Should)*
- [ ] **S04** `public/stamps/stamp-park.png` — `512×512` transparent PNG *(Should)*
- [ ] **S05** `public/stamps/stamp-laundromat.png` — `512×512` transparent PNG *(Should)*

---

## Part 2 · Set A: Stoop + Bodie the Bodega Cat

### Brand (`public/brand/`)
- [x] **A-B01** `public/brand/logo-mark-a.png` — `1024×1024` transparent PNG (magenta keyed + 4% padding)
- [ ] **A-B01 (SVG)** `public/brand/logo-mark-a.svg` — Vector trace of `logo-mark-a.png` *(optional; `Logo.tsx` uses `.png` directly)*
- [x] **A-B02** `public/brand/app-icon-a.png` — `1024×1024` opaque PNG
- [x] **A-B02 (derived)** `public/brand/icon-512-a.png` (`512×512`), `apple-touch-icon-a.png` (`180×180`), `favicon-32-a.png` (`32×32`)

### Mascot Poses (`public/mascot/`)
> Reference image for remaining Set A poses: `public/mascot/cat-wave.png` (or source draft `cat_wave_v2_1797065768566.jpg`)

- [x] **A-M01** `public/mascot/cat-wave.png` — `1024×1024` transparent PNG *(Must)*
- [ ] **A-M02** `public/mascot/cat-rest.png` — *(Must)*
- [x] **A-M03** `public/mascot/cat-look.png` — `1024×1024` transparent PNG *(Must)*
- [ ] **A-M04** `public/mascot/cat-clipboard.png` — *(Must)*
- [ ] **A-M05** `public/mascot/cat-hardhat.png` — *(Must)*
- [ ] **A-M06** `public/mascot/cat-box.png` — *(Must)*
- [ ] **A-M07** `public/mascot/cat-map.png` — *(Must)*
- [ ] **A-M08** `public/mascot/cat-pass.png` — *(Must)*
- [ ] **A-M09** `public/mascot/cat-walk.png` — *(Should)*
- [ ] **A-M10** `public/mascot/cat-celebrate.png` — *(Should)*
- [ ] **A-M11** `public/mascot/cat-confused.png` — *(Should)*
- [ ] **A-M12** `public/mascot/cat-sleep.png` — *(Should)*
- [ ] **A-M13** `public/mascot/cat-thumbsup.png` — *(Should)*
- [ ] **A-M14** `public/mascot/cat-avatar.png` (`512×512`) — *(Should)*
- [ ] **A-S06** `public/stamps/stamp-neighbor-a.png` (`512×512`) — *(Should)*

---

## Part 3 · Set D: InsPeck + Pecky the Pigeon

### Brand (`public/brand/`)
- [x] **D-B01** `public/brand/logo-mark-d.png` — `1024×1024` transparent PNG (magenta keyed + 4% padding)
- [ ] **D-B01 (SVG)** `public/brand/logo-mark-d.svg` — Vector trace of `logo-mark-d.png` *(optional; `Logo.tsx` uses `.png` directly)*
- [x] **D-B02** `public/brand/app-icon-d.png` — `1024×1024` opaque PNG
- [x] **D-B02 (derived)** `public/brand/icon-512-d.png` (`512×512`), `apple-touch-icon-d.png` (`180×180`), `favicon-32-d.png` (`32×32`)

### Mascot Poses (`public/mascot/`)
> Reference image for remaining Set D poses: `public/mascot/bird-wave.png` (or source draft `bird_wave_refined_1797065759785.jpg`)

- [x] **D-M01** `public/mascot/bird-wave.png` — `1024×1024` transparent PNG *(Must)*
- [ ] **D-M02** `public/mascot/bird-rest.png` — *(Must)*
- [x] **D-M03** `public/mascot/bird-look.png` — `1024×1024` transparent PNG *(Must)*
- [ ] **D-M04** `public/mascot/bird-clipboard.png` — *(Must)*
- [ ] **D-M05** `public/mascot/bird-hardhat.png` — *(Must)*
- [ ] **D-M06** `public/mascot/bird-box.png` — *(Must)*
- [ ] **D-M07** `public/mascot/bird-map.png` — *(Must)*
- [ ] **D-M08** `public/mascot/bird-pass.png` — *(Must)*
- [ ] **D-M09** `public/mascot/bird-flying.png` — *(Should)*
- [ ] **D-M10** `public/mascot/bird-celebrate.png` — *(Should)*
- [ ] **D-M11** `public/mascot/bird-confused.png` — *(Should)*
- [ ] **D-M12** `public/mascot/bird-sleep.png` — *(Should)*
- [ ] **D-M13** `public/mascot/bird-pecking.png` — *(Should)*
- [ ] **D-M14** `public/mascot/bird-avatar.png` (`512×512`) — *(Should)*
- [ ] **D-S06** `public/stamps/stamp-neighbor-d.png` (`512×512`) — *(Should)*

---

## Next Steps Once Quota Resets

1. Compare Set A (`NEXT_PUBLIC_BRAND_SET=cat`) vs. Set D (`NEXT_PUBLIC_BRAND_SET=bird`) using the generated `wave`, `look`, `logo-mark-*`, and `app-icon-*` assets.
2. Pick the winning set first, then generate its remaining `M02`, `M04`–`M08` (Must) and `M09`–`M14` (Should) poses using `cat-wave` or `bird-wave` as the reference image.
3. Generate shared illustrations (`I01`, `I05`, `I06`, `I07`, `I08`) and stamps (`S01`–`S05`, plus winning `S06`).
4. Key out `#FF00FF` and crop/resize to exact dimensions, just as done for the Phase 1 assets.
