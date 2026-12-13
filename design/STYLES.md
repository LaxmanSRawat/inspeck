# Redesign styles (2026-12-12)

Three looks the app can switch between, so Laxman can compare them before one becomes the default. Switch with `?theme=night|toile|riso` on any page, the small switcher at the bottom right, or open `/themes` to see all three side by side. The default is set in `lib/theme.ts`: **Toile** since 2026-12-12 (Laxman's pick), with the Riso home layout (headline left, the move as a row of plates on a timeline) printed in cobalt.

The references: [social-impact-capital.com](https://social-impact-capital.com/) and a Pinterest pin. Both Pinterest links in the request (`pin.it/EeBiZLbOY` and `pin.it/7rmY1tMPY`) open the same pin, "Card to Page Transition" (Morning, Mostly by Tubik Studio), so the third reference is still missing.

## 1. Toile ("Ink on paper"), from Social Impact Capital

**What the reference looks like.** An almost white page (#FCFCFC) printed in one ink, a strong cobalt (#2A2ECD). The imagery is toile de Jouy: copperplate engravings with fine hatching, mixing classical scenes (an eagle, a lady in a gown, garden urns, flowers) with modern ones (a drone, a satellite, a city skyline, sheep under skyscrapers). The engravings fill the edges and frame the content, fading to a pale lavender tint where they sit behind text. Headlines are a classic Times-style serif ("Times Now") set in capitals, large and light, in the same cobalt. Body text is a Swiss grotesk ("Suisse Int'l") in black. The masthead is a stacked, centered wordmark with a monogram. A date in Roman numerals (XII · XII · MMXXVI) sits over the headline. Long statements reveal word by word as you scroll, going from pale grey to full black. A thin news ticker runs along the bottom. No cards, no shadows, no rounded boxes: hairlines and white space.

**Why it fits.** It reads like a public record or a deed: engraved, archival, trustworthy. That is exactly the "fact-check the listing against city records" promise. Toile is also a story told in pictures, which suits a block-by-block NYC walk.

**How the app translates it.**
- Paper #FBFBF7, one cobalt ink #2B30C8 for headings, primary actions, map pins and line art; text in near-black ink #14163A.
- Verdicts keep meaning without breaking the one-ink rule: "checks out" in cobalt, "not mentioned" in an ochre #A8741A, "doesn't hold up" in vermilion #C5371F, all as ink, never as filled blobs.
- Display: Newsreader (a Times-like serif with optical sizes), capitals for the hero, sentence case elsewhere. Body: Hanken Grotesk.
- Square corners, hairline rules, no shadows. Buttons are cobalt bars with paper text, or hairline outlines.
- The skyline line art is printed in cobalt (masked from the existing art), and Pecky is shown as a one-ink cobalt print, like an engraving plate.
- A slow ticker naming the live data sources runs along the bottom of the home page. (The Roman-numeral date was tried and removed at Laxman's request.)
- Maps use Mapbox's day, monochrome look so they sit on paper.

## 2. Riso ("Morning print"), from the Pinterest pin

**What the reference looks like.** A warm cream page (#EAE3D2) with near-black type. The headline is a heavy, tightly tracked grotesk in two lines, with one phrase in a hot red-orange ("**before** nine a.m."). Small uppercase monospace labels do the navigation (RITUALS · PRINTS · SHOP · ABOUT) and the metadata (a clock "07:24 walk the…", "Risograph, 3 colours per print · edition of 50"). The content is a row of slightly tilted risograph prints: flat blocks of color (cobalt blue #5B8FC0, pink #E58BD0, red-orange #FF4A1C, olive #85842A) with grainy, slightly misregistered illustrations of everyday objects (an alarm clock, socks, a moka pot, eggs, a dog walk). Under each print: a red monospace time, a bold title, two lines of copy and a colored pill tag (WEAR, OUTSIDE, KITCHEN). A thin timeline with tick marks runs along the bottom and a red dot moves on it as you scroll sideways. The signature interaction: tapping a print floods the screen with that print's color in a circle growing from the tap point, then the detail page settles in (a big pale number "04", the illustration, a heading, four steps, three facts). Closing plays the same circle in reverse.

**Why it fits.** Moving into an apartment is a sequence of small rituals (find, check, see the building, move in, meet the block), which maps one to one onto a row of prints on a timeline. It is warm and human where the toile look is formal, and it gives Pecky a natural home as a riso print.

**How the app translates it.**
- Cream paper #ECE5D3 with a light print grain; ink #1B1A17.
- Riso inks: red-orange #F2461B (primary action and "doesn't hold up"), blue #4F86BD ("checks out" and the Bilt accent), pink #E38BCB, olive #7E7D26 ("not mentioned" uses an ochre #C98A14 for contrast).
- Display: Schibsted Grotesk at 800 weight, tight tracking. Body: Schibsted Grotesk. Monospace (IBM Plex Mono) only for times, prices, counts and record IDs, where it carries data.
- The home page is a row of tilted prints, one per step of the move, each a Pecky pose on a riso color with a time, a title and a tag; a timeline runs under them.
- Opening a listing report floods the screen with color from the tapped point, as in the pin.
- The header uses small uppercase labels and a live New York clock.
- Maps use Mapbox's day look.

## 3. Night (current)

The existing Draft 2 look, kept for comparison: navy #0F1226, mint and amber, Instrument Serif and Sans, light skyline line art.
