# Clarus School — website

Confidential. Not for public release. `noindex` is set on both pages.

Two pages, one feel: both scroll through a continuous 3D world with smooth scrolling, and moving between them uses a soft page transition.

| Page | What it is |
| --- | --- |
| `about.html` | About: story, vision & mission (with the 7 commitments), six core values, the Clarus Way, identity (logo piece by piece, tagline, firefly, houses), brand promise, leadership chain + team cards, how the school runs, and the interactive ground-floor plan. |
| `academics.html` | Clarus Steps: EYES (Montessori–KG), Rise (Class I–V), Peak (Class VI–O Levels), how we teach + assessment, associations (Cambridge, AKU-EB, Jolly Phonics) and robotics kits (LEGO, VEX). |
| `life.html` | Programs (Robotics, Life Skills, Music, DEAR Time, Sports, Art, Montessori), clubs & societies, DEAR Time, the four houses, the firefly mascot, the year at Clarus. |
| `admissions.html` | Five steps, admission policy, documents to bring, downloads (coming soon), visit form, FAQ. No fees and no age limits, on purpose. |
| `contact.html` | WhatsApp, phone, email, campus, careers (open roles). |
| `portal.html` | Parent & student portal: what families will see, opening with term one. |
| `index.html` | The main school site, in the paper-and-ink style: torn-paper opening (logo draws itself, star lands, counter to 100, the sheet tears open) → hero with the full-width CLARUS word and a framed photo → class staircase with a climbing star → Junior and Senior campuses → uniform → Clarus Junior, principal, teachers, school life, admissions, footer. |
| `junior.html` | Clarus Junior: the playful 3D walk through Nursery, KG, Class 1 and Class 2. |

## Run it

Must be served over HTTP (3D and modules do not load from a double-clicked file).

```
python3 -m http.server 8000
```

Open http://localhost:8000. On Vercel it works as-is: static files, no build on the server.

## Editing

The site structure follows the Academus School website (menus, sections, admissions path, life at school), in Clarus's own paper-and-ink design.

| What | Where |
| --- | --- |
| School phone, WhatsApp, email, address, hours, map link | `js/school.js` (every page reads it; empty values show "To be announced" and hide their buttons) |
| House names, meanings and colours | `houses` in `js/school.js` |
| Inner pages (About, Academics, Life, Admissions, Contact, Portal) | `src/<page>.template.html`, then `python3 src/build.py` |
| Inner page titles and descriptions | `META` in `src/build.py` |
| Inner page styles | `css/pages.css` (tokens at the top, on top of `css/clarus.css`) |
| Inner page behaviour (smooth scroll, reveals, houses, floor plan, visit form) | `js/pages.js` (the plan's rooms are in `ROOMS`) |
| Navbar dropdowns | `src/nav.html` (desktop panels + the phone menu's folding groups); one opens at a time (`js/site.js`) |
| Card look (rounded, raised, round "+" badge, equal heights) | the CARD SYSTEM block at the end of `css/pages.css`, after the MFM site's cards |
| Campus 3D models | `js/campus3d.js`: `juniorStages` (Clarus EYES), `seniorStages` (Clarus Rise), `peakStages` (Clarus Peak). Stills in `assets/photos/campus-eyes.webp`, `campus-rise.webp`, `campus-peak*.webp` |
| Pop-ups on every card | `js/pop.js`: `CARDS` lists which cards open one, `MORE` holds the extra detail for each card (keyed by its title) |
| Campuses | `CAMPUSES` in `js/clarus.js`: Clarus EYES and Clarus Rise cards, plus the Clarus Peak banner in `src/index.template.html` |
| Partner logos | `assets/partners/` (Cambridge, AKU-EB, Jolly Phonics, LEGO education, VEX Robotics), shown on white tiles |
| Class names and wording on the main page | `CLASSES` at the top of `js/clarus.js` |
| Campus names, classes, address, hours, map links | `CAMPUSES` at the top of `js/clarus.js` (empty address/hours show "To be announced") |
| School WhatsApp number for the visit form | `WHATSAPP` at the top of `js/clarus.js` |
| Page text | `src/index.template.html`, then run `python3 src/build.py` to rebuild `index.html` |
| Main page colours, fonts, layout | `css/clarus.css` (tokens at the top) |
| Navbar, footer, chat (shared by both pages) | `src/nav.html`, `src/foot.html`, `src/chat.html`, then run `python3 src/build.py` |
| Chat answers | `KB` in `js/site.js` (answers only what the school has confirmed) |
| Event dates for the countdown pop-ups | `EVENTS` at the top of `js/clarus.js` (date like `2026-12-15T09:00`, Pakistan time) |
| Clarus Junior page styles | `css/junior.css` on top of `css/clarus.css` |
| Junior page | `src/junior.template.html`, `css/junior.css`, `js/main.js`, `js/world.js` |

`index.html` is generated: edit `src/index.template.html` and run `python3 src/build.py`. The build only pastes in the logo shapes (`src/defs.html`), the preloader (`src/loader.html`) and the Nexlyr credit (`src/nexlyr.html`). `src/` is not deployed.

## Logo

The approved logo (20 Dec 2026: the C rising from open book pages, the star inside it, THE CLARUS SCHOOL with a blue dot in the A, and the line IGNITE. ILLUMINATE. INSPIRE.) is traced to vectors from the client's artwork:
- `assets/clarus-logo.svg` / `assets/clarus-logo-dark.svg`: the full logo with its tagline line, light and dark (ivory) versions (About → Our identity)
- `assets/clarus-mark.svg` (navy C) / `assets/clarus-mark-dark.svg` (ivory C, for dark surfaces), `assets/clarus-word.svg` (wordmark only, used on the 3D building signs)
- `assets/favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `assets/icon-*.png`: the mark on ivory
- `src/defs.html`: `clp1`–`clp5` (the mark's parts, drawn one by one in the opening), `cl-star` (the star alone, for the decorative stars), `cl-star-m` (the star in its place in the mark), `cl-word` (the wordmark used in the navbar and footer), `cmark-c` (the full-colour mark; its C follows `--logo-c`, ivory in dark mode) and the `cmark` symbol used everywhere.
The older shapes (`cb1`–`cb4`, `cstar`) stay in `defs.html` because the decorative compass stars and 3D models still use them.

## Share images

`src/og/og-main.html` (→ `assets/og.jpg`, V1 pages), `src/og/og-junior.html` (→ `assets/og-junior.jpg`) and `src/og/og-v2.html` (→ `assets/v2/og-v2.jpg`): open each at 1200 × 630 through a local server, screenshot, save as JPEG, then bump the `?v=` on the og:image links.

## Approved colour palette (20 Dec 2026)

| Name | Hex | Use |
|---|---|---|
| Deep Navy | `#24477C` | the C, wordmark, headings, buttons and accents |
| Mist Blue | `#91B5D6` | book pages, dark-mode accents, soft highlights |
| Sage Green | `#A8B7A1` | the middle book page |
| Amber | `#E7A94B` | the star, ILLUMINATE, gold accents |
| Ivory | `#F3F0E8` | paper backgrounds, the reversed logo |
| Sand | `#B9A58B` | warm rules and neutral tints |

Body text and dark-mode surfaces are darker shades of Deep Navy. House colours, uniform swatches, partner logos and the Nexlyr credit keep their own colours.

## Brand lines (use only these)

- Tagline: **Ignite. Illuminate. Inspire.** (from the approved logo, 21 Dec 2026; replaces "Ignite Curiosity. Illuminate Possibilities.")
- Brand philosophy: **Every Child Has a Spark. Every Spark Deserves to Shine.**
- The Clarus Way: Spark · Discover · Illuminate · Shine
- Brand promise: At Clarus, we see potential in every child, nurture the spark within and provide the light to help them discover how far they can go.

The old lines "Ignite Curiosity. Illuminate Possibilities." and "Learn anywhere, succeed everywhere" have been retired everywhere, including the logo file and the OG image.

## Theme, cookies, share image

| What | Where |
| --- | --- |
| Light / Dark switch, cookie consent | `js/prefs.js` (analytics or pixels go in `loadAnalytics()`, which only runs after consent) |
| Styles for both, plus the dark "night paper" theme | `css/premium.css` (texture: `assets/tex/night-tile.webp`) |
| No-flash theme script | inline in `src/head.html`, `src/index.template.html`, `src/junior.template.html` |
| Share image | `src/og/og-main.html` → screenshot at 1200 × 630 → `assets/og.jpg`; bump `?v=` in the head files |

## Placeholders still to replace

- Campus addresses and hours (Clarus EYES, Clarus Rise; Clarus Peak opens later)
- WhatsApp number for the form (until then it says online booking opens soon)
- Principal's photo, name and message (`src/index.template.html`, section `.msg`, marked PLACEHOLDER)
- Faculty profiles (section `.staff` on the home page shows four faculty commitments until profiles are ready)
- School contact details: `js/school.js`
- Leadership names and photos, Hira's title (About → Leadership)
- The school's own founding story (About → Our story)
- Clubs' names, assessment policy, admission policy and document list (marked "Placeholder" on the pages)
- Prospectus and registration form downloads (Admissions, "Coming soon")
- Clarus Peak: confirm the exact classes (shown as Class VI to O Levels)
- Fees and age limits are deliberately left off the website
- Event dates (section `.life`, shows "Date to be announced")
- Footer: campus address and school hours
- Clarus Junior: the four number tiles (00)

## Photographs

Main page photos (`classroom-sun`, `books-light`, `junior-room`, `hallway`, `pencils` in `assets/photos/`) are sample photos from Unsplash (Unsplash License: free to use, no attribution required). No people are shown on purpose. Swap them for the school's own photos when they exist, keeping the same file names. The older `ev-*` / `ph-*` photos are no longer used on the main page.

## Main page design

- Palette: see "Approved colour palette" above (ivory paper, deep navy ink and accents, amber star gold). Junior Campus leans warm paper + gold highlighter; Senior Campus leans ink + crimson.
- Type: Archivo Wide 900 caps for headings, Archivo Wide 700 for labels, Archivo for text, a handwritten face for notes.
- Paper/ink textures and torn edges are in `assets/tex/`.
- Buttons are square slabs (no pill shapes).
- Uniform: one full-width card in the uniform section, using the mockup photo `assets/photos/pt-kit.webp` (phones get `pt-kit-m.webp`): navy, sky blue, red and yellow polos with denim drawstring trousers and white trainers. Swap the photo (same file names) if the design changes.
- `js/home.js`, `js/world-home.js` and `js/sound.js` belonged to the old main page and are no longer used; they can be deleted.

## Sharing, icons and hosting

- Link previews (WhatsApp, Facebook, X, LinkedIn): `assets/og.jpg` for the main page, `assets/og-junior.jpg` for Clarus Junior, 1200×630. The site address in the tags is `https://clarus.nexlyr.solutions`.
- Icons: `favicon.ico`, `assets/favicon.svg`, `apple-touch-icon.png`, `assets/icon-192.png`, `assets/icon-512.png`, listed in `site.webmanifest` (the site can be added to a phone's home screen).
- `vercel.json`: clean URLs (`/junior`), long caching for fonts, libraries and models, and basic security headers. `404.html` is the branded not-found page.
- Both pages still carry `noindex`, so search engines skip them; remove that tag when the school is ready to be found on Google.

## Notes

- Preloader plays once per browser session; reduced-motion users skip it.
- Theme follows the device the first time, then remembers the visitor's choice.
- Pixel ratio is capped (1.6 on phones, 2 on desktop); the 3D stops rendering once the content sheet covers it.
- Design language follows the Sir Xahid site: layered glass, grain and glows, rolling-label buttons, and the Light/Dark mode pill with the sound button bottom-left. Palette: the approved Clarus palette above, with a glowing ember orb on buttons (from the user's glass button references). Admissions, fees and the footer use frosted ink glass.
- The logo's star is an eight-point compass star (src/defs.html), replacing the long-armed four-point star.
- Sounds play only after the visitor's first tap, and can be switched off from the side controls.
- Vendors are local: Three.js r187 (minified to `vendor/three/three.min.js`), GSAP 3.15, Lenis 1.3. Fonts are self-hosted: Cinzel (logo wordmark), Playfair Display (headings) and Poppins (text), plus Jost for the 3D labels on the junior page. Clarus Junior shares the main page's nav, buttons and footer (`js/chrome.js`) and is built from `src/junior.template.html` by `python3 src/build.py`.

### Phone pass (Dec 2026)
| What | Where |
|---|---|
| Phone menu: a compact solid panel, one group open at a time | `src/nav.html` (`.menu-pop`), styles at the end of `css/pages.css` |
| Embedded cards (transparent, hairlines fade at the sides): Clarus Way strip, approach, process, symbols, class lists | `css/pages.css`, "embedded cards" |
| Compact cards on phones: two to a row, text cut to three lines, full detail in the pop-up | `css/pages.css`, "compact cards on phones" |
| Recognised standards: three logo cards in one row on phones | `css/pages.css` + `.abbr` in `src/academics.template.html` |

### Type and sound (Dec 2026)
| What | Where |
|---|---|
| Fonts follow the proposal PDF: Cambria headings, Calibri text. Shipped as Caladea and Carlito (SIL OFL, metric twins) | `fonts/caladea-*`, `fonts/carlito-*`, `@font-face` at the top of `css/clarus.css` |
| Interface sounds: tap, tick, open, close, panel, done (Kenney Interface Sounds, CC0, cleaned and levelled) | `assets/sfx/*.mp3`, `js/sfx.js`; speaker button in the navbar turns them off |


## V2: the full site (Dec 2026)

`/v2/` is the home page; every other V2 page is generated. The page structure follows the Academus site (About, Academic programme, Admissions, Life, Support), in the V2 design. V1 is not touched by any of this.

| What | Where |
| --- | --- |
| Words and layout of every inner page | `src/v2/pages.py`, then `python3 src/v2/build.py` |
| Menus (nav, phone menu, footer, page strips) | `NAV` in `src/v2/parts.py`; the build also refreshes the home page's nav and footer |
| Building blocks (hero, cards, steps, tables, forms) | `src/v2/parts.py` |
| Styles / behaviour | `css/v2-pages.css` / `js/v2-pages.js`, `js/v2-nav.js`, `js/v2-model.js` (3D campuses) |
| Final logo (26 Dec 2026), traced from the client's artwork | `assets/v2/brand/` |
| Share images | `python3 src/v2/og.py` (needs a local server on port 8123), then bump `V` in `build.py` |

- **Colours (final):** Deep Navy `#192559`, Mist Blue `#88B7E1`, Sage `#A0BCA5`, Amber `#EBA546`, Ivory `#F4EBE2`, Sand `#BEA68E`.
- **Type (final):** Myriad Roman and Myriad Bold, served by the Adobe Fonts kit `jud5xim`. Source Sans 3 (self-hosted) shows while it loads or if the kit is unavailable.
- **Generated photographs:** `assets/v2/pg/reception`, `assets/v2/pg/interview`.

### To confirm with the school
Drafted wording that is not in the school's brief: the class placement guide, the fee questions, the shape of the day, department duties, the teacher training cycle, Clarus Cares steps, house points, the careers process and the Nursery to Class 2 year summaries. Still missing: phone, WhatsApp, email, address and hours (`js/school.js`), leadership names, fee schedule, prospectus, calendar dates.

## Admissions 2027–28 page (`/admissions-2027-28`)

- Built in the V2 design by `python3 src/v2/admissions_2027.py` (text, classes, questions and SEO tags are all in that file). Styles: `css/v2-admissions.css`. Form: `js/admissions.js`.
- **Where registrations go:** set `SAVE` at the top of `js/admissions.js` (Supabase URL + publishable key, after running `supabase/admissions.sql` in the school's own project), or fill in `whatsapp` in `js/school.js`. With neither, parents are told the form was not sent.
- The page asks Google to index it from 1 January 2027 (Pakistan time); before that it carries `noindex`. The rest of the site stays `noindex`.
- Pictures: `assets/v2/pg/adm-*.webp` (each has an `-m` version for phones). Children and room pictures are AI-made design concepts; the uniform crest is the exact official mark.
- Standalone on purpose: no menu and no links to other pages of the site.
