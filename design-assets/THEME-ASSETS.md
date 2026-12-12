# Assets for the Toile and Riso looks (2026-12-12)

The two new looks (design/STYLES.md) run today on the existing art, recolored in code: Pecky and the illustrations are printed in cobalt through an SVG filter in Toile and get a riso grain in Riso, and the skyline is masked into cobalt ink. That reads well at a glance, but the art was drawn as a cartoon sticker, so these assets would make each look feel made rather than filtered. Generate them only for the look that wins.

Paths follow ASSETS.md conventions. "Must" means the look has a visible gap without it.

## Toile (one cobalt ink on paper, copperplate engraving)

Shared style line for every prompt: *copperplate engraving, toile de Jouy, fine parallel hatching and cross-hatching, single ink color #2B30C8 on transparent background, no fill colors, no gradients, no text.*

| ID | File | Size | Priority | What |
|---|---|---|---|---|
| T01 | `public/backgrounds/toile-hero.webp` | 2880×1100, transparent | Must | A toile panorama of New York for the home page: Brooklyn Bridge, water towers, brownstone stoops with fire escapes, a moving truck, pigeons on a wire, a bodega awning, a street tree. Engraved scenes that fade out toward the top so the headline sits on paper. Replaces the masked skyline. |
| T02 | `public/mascot/toile-<pose>.png` (wave, look, clipboard, hardhat, box, map, pass, rest) | 512×512, transparent | Must | Pecky redrawn as an engraved pigeon in each pose, same poses as Set D, hatching instead of flat color. Replaces the filtered cartoon. |
| T03 | `public/backgrounds/toile-tile.webp` | 1200×1200, seamless | Should | A repeating toile pattern (pigeons, water towers, keys, a moving box, small vignettes of stoops) at 30% density, for empty states and the Block Pass card edges. |
| T04 | `public/illustrations/toile-east-village.webp` (and other demo neighborhoods) | 1200×800 | Should | Each neighborhood as an engraved vignette, replacing the painted night scene. |
| T05 | `public/stamps/toile-*.png` | 256×256 | Could | Block passport stamps as engraved seals (round, with a small scene and a serif caption ring). |
| T06 | `public/brand/logo-toile.svg` | vector | Could, after the name is chosen | A stacked, centered serif wordmark with a small monogram, like an engraved letterhead. |

**Online sources worth checking before generating T01/T04.** Public-domain 1880s engravings of New York, which could be recolored to cobalt and composed into the hero: the Brooklyn Museum's Harper's Weekly 1883 Brooklyn Bridge prints (listed with no known copyright restrictions, for example [The New York and Brooklyn suspension-bridge, from the Brooklyn Side](https://brooklynmuseum.org/opencollection/print/archives/55632)) and the [Brooklyn Public Library's public-domain bridge terminal print](https://www.bklynlibrary.org/digitalcollections/item/d90bb48b-5c2a-4fca-bf4a-00d748a638f3). Check each item's rights line before use. They are period engravings, so the modern pieces (moving truck, bodega, Pecky) still need generating.

## Riso (cream paper, two or three flat riso inks, grain)

Shared style line: *risograph print, 2 to 3 flat spot inks, visible grain and slight misregistration, bold simple shapes, thick black linework kept to a minimum, no gradients, no text, transparent background.* Inks: red-orange #FF4A1C, blue #5B8FC0, pink #E58BD0, olive #85842A, yellow #F2B632, black #1B1A17.

| ID | File | Size | Priority | What |
|---|---|---|---|---|
| R01 | `public/prints/riso-find.png`, `riso-check.png`, `riso-building.png`, `riso-movein.png`, `riso-block.png` | 800×1000, transparent | Must | The five home-page prints: Pecky with a folded map; Pecky with a magnifier over a listing sheet; Pecky in a hard hat beside a stack of floors; Pecky carrying a moving box; Pecky at a bodega counter with a stamp card. Each in 2 inks that sit on its card color (blue, pink, olive, red, yellow). Replaces the filtered sticker art. |
| R02 | `public/prints/riso-bundle-*.png` (movers, cleaning, insurance, locks) | 512×512 | Should | Move-in bundle objects as riso prints: a moving dolly with boxes, a mop and bucket, an umbrella over a building, a key and lock. |
| R03 | `public/illustrations/riso-east-village.webp` | 1200×800 | Should | The East Village corner as a 3-ink riso print (replaces the painted night scene). |
| R04 | `public/stamps/riso-*.png` | 256×256 | Could | Block passport stamps as small riso badges. |
| R05 | `public/backgrounds/riso-paper.webp` | 1024×1024, seamless | Could | A scanned cream paper texture to replace the SVG noise, for a more physical grain. |

## Night (current look)

No new assets needed; the open items in STATUS.md still apply.
