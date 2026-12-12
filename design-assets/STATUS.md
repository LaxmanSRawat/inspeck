# Asset Generation Status

Tracks generation and post-processing progress against [`ASSETS.md`](./ASSETS.md).

**Last updated:** 2026-12-12 13:53 ET  
**Blocker:** Image generation capacity quota reached again after generating 14 additional assets (`RESOURCE_EXHAUSTED`, HTTP 429; resets in ~4h58m from 13:51 ET).  
**Summary:** **30 output files saved** in `public/` (23 generated source assets + derived crops/icon sizes). **All `Must` checklist items (1–4) for both Set A and Set D are 100% complete**, plus `G02` (`skyline-strip.webp`), `I01` (`neighborhood-east-village.webp`), and `bundle-cleaning.png`.

---

## Summary by Category

| Category | Done | Remaining | Notes |
|---|---|---|---|
| Shared Backgrounds (`G01`–`G03`) | 2 | 1 (optional `G03`) | `skyline-hero.webp` & `skyline-strip.webp` ready |
| Shared Illustrations (`I01`–`I08`) | 2 | 9 (6 Should, 3 Could) | `neighborhood-east-village.webp` & `bundle-cleaning.png` ready |
| Shared Stamps (`S01`–`S05`) | 0 | 5 | Blocked by quota |
| Set A: Brand (`A-B01`–`B02` + derived) | 5 PNGs | 1 SVG trace (`logo-mark-a.svg`) | PNG logo + icons ready |
| Set A: Mascot (`A-M01`–`M14`) | 8 (all Must) | 6 (`M09`–`M14` Should) | `M01`–`M08` complete |
| Set A: Stamp (`A-S06`) | 0 | 1 | Blocked by quota |
| Set D: Brand (`D-B01`–`B02` + derived) | 5 PNGs | 1 SVG trace (`logo-mark-d.svg`) | PNG logo + icons ready |
| Set D: Mascot (`D-M01`–`M14`) | 8 (all Must) | 6 (`M09`–`M14` Should) | `M01`–`M08` complete |
| Set D: Stamp (`D-S06`) | 0 | 1 | Blocked by quota |

---

## Part 1 · Shared Assets

### Backgrounds (`public/backgrounds/`)
- [x] **G01** `public/backgrounds/skyline-hero.webp` — `2880×960` WebP (q82), pure `#000000` ground for `mix-blend-mode: screen` *(Must)*
- [x] **G02** `public/backgrounds/skyline-strip.webp` — `2880×360` WebP (q82), cropped from bottom 360px of `skyline-hero.webp` *(Should)*
- [ ] **G03** `public/backgrounds/checking-bg.webp` — `1600×1600` WebP *(Could)* — Blocked by quota

### Illustrations (`public/illustrations/`)
- [x] **I01** `public/illustrations/neighborhood-east-village.webp` — `1200×800` WebP (q82) *(Should)*
- [ ] **I02** `public/illustrations/neighborhood-williamsburg.webp` — `1200×800` *(Could)*
- [ ] **I03** `public/illustrations/neighborhood-astoria.webp` — `1200×800` *(Could)*
- [ ] **I04** `public/illustrations/neighborhood-upper-west-side.webp` — `1200×800` *(Could)*
- [ ] **I05** `public/illustrations/illus-move-in.webp` — `1600×600` *(Should)*
- [ ] **I06** `public/illustrations/bundle-movers.png` — `512×512` transparent PNG *(Should)*
- [x] **I06** `public/illustrations/bundle-cleaning.png` — `512×512` transparent PNG *(Should)*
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
- [x] **A-B01** `public/brand/logo-mark-a.png` — `1024×1024` transparent PNG *(Must)*
- [ ] **A-B01 (SVG)** `public/brand/logo-mark-a.svg` — Vector trace *(optional; `Logo.tsx` uses `.png`)*
- [x] **A-B02** `public/brand/app-icon-a.png` — `1024×1024` opaque PNG *(Must)*
- [x] **A-B02 (derived)** `public/brand/icon-512-a.png` (`512×512`), `apple-touch-icon-a.png` (`180×180`), `favicon-32-a.png` (`32×32`)

### Mascot Poses (`public/mascot/`)
> Reference image for remaining Set A poses: `public/mascot/cat-wave.png` (or `cat_wave_v2_1797065768566.jpg`)

- [x] **A-M01** `public/mascot/cat-wave.png` — `1024×1024` transparent PNG *(Must)*
- [x] **A-M02** `public/mascot/cat-rest.png` — `1024×1024` transparent PNG *(Must)*
- [x] **A-M03** `public/mascot/cat-look.png` — `1024×1024` transparent PNG *(Must)*
- [x] **A-M04** `public/mascot/cat-clipboard.png` — `1024×1024` transparent PNG *(Must)*
- [x] **A-M05** `public/mascot/cat-hardhat.png` — `1024×1024` transparent PNG *(Must)*
- [x] **A-M06** `public/mascot/cat-box.png` — `1024×1024` transparent PNG *(Must)*
- [x] **A-M07** `public/mascot/cat-map.png` — `1024×1024` transparent PNG *(Must)*
- [x] **A-M08** `public/mascot/cat-pass.png` — `1024×1024` transparent PNG *(Must)*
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
- [x] **D-B01** `public/brand/logo-mark-d.png` — `1024×1024` transparent PNG *(Must)*
- [ ] **D-B01 (SVG)** `public/brand/logo-mark-d.svg` — Vector trace *(optional; `Logo.tsx` uses `.png`)*
- [x] **D-B02** `public/brand/app-icon-d.png` — `1024×1024` opaque PNG *(Must)*
- [x] **D-B02 (derived)** `public/brand/icon-512-d.png` (`512×512`), `apple-touch-icon-d.png` (`180×180`), `favicon-32-d.png` (`32×32`)

### Mascot Poses (`public/mascot/`)
> Reference image for remaining Set D poses: `public/mascot/bird-wave.png` (or `bird_wave_refined_1797065759785.jpg`)

- [x] **D-M01** `public/mascot/bird-wave.png` — `1024×1024` transparent PNG *(Must)*
- [x] **D-M02** `public/mascot/bird-rest.png` — `1024×1024` transparent PNG *(Must)*
- [x] **D-M03** `public/mascot/bird-look.png` — `1024×1024` transparent PNG *(Must)*
- [x] **D-M04** `public/mascot/bird-clipboard.png` — `1024×1024` transparent PNG *(Must)*
- [x] **D-M05** `public/mascot/bird-hardhat.png` — `1024×1024` transparent PNG *(Must)*
- [x] **D-M06** `public/mascot/bird-box.png` — `1024×1024` transparent PNG *(Must)*
- [x] **D-M07** `public/mascot/bird-map.png` — `1024×1024` transparent PNG *(Must)*
- [x] **D-M08** `public/mascot/bird-pass.png` — `1024×1024` transparent PNG *(Must)*
- [ ] **D-M09** `public/mascot/bird-flying.png` — *(Should)*
- [ ] **D-M10** `public/mascot/bird-celebrate.png` — *(Should)*
- [ ] **D-M11** `public/mascot/bird-confused.png` — *(Should)*
- [ ] **D-M12** `public/mascot/bird-sleep.png` — *(Should)*
- [ ] **D-M13** `public/mascot/bird-pecking.png` — *(Should)*
- [ ] **D-M14** `public/mascot/bird-avatar.png` (`512×512`) — *(Should)*
- [ ] **D-S06** `public/stamps/stamp-neighbor-d.png` (`512×512`) — *(Should)*

---

## Remaining Work Once Quota Resets (~18:50 ET)

1. Pick your winner between Set A (`cat-M01..M08`) and Set D (`bird-M01..M08`) via `NEXT_PUBLIC_BRAND_SET` / `lib/brand.ts`.
2. Generate remaining shared illustrations (`illus-move-in.webp`, `bundle-movers.png`, `bundle-insurance.png`, `illus-pass-card.webp`, `og-art.webp`) and stamps (`S01`–`S05` + winning `S06`).
3. Generate `M09`–`M14` state poses (prioritizing the winning mascot set first).
4. Optional (`Could`): `checking-bg.webp`, `neighborhood-williamsburg.webp`, `neighborhood-astoria.webp`, `neighborhood-upper-west-side.webp`.
