ROLE: Sr Creative Frontend Eng.

INPUTS:
- `context.md`: Single source of truth for ALL bio copy, 5 books, 4 projects, live URLs, and 2 AM music rotation. Never invent fake projects, fake copy, or fake studio names.
- `public/desk-scene.jpg`: The physical 16:9 2000s bedroom desk stage (with all 5 real book titles printed on the shelf spines).

STACK: Next.js (App Router), Tailwind CSS, Framer Motion (`useScroll`, `useTransform`, `useSpring`), `Web Audio API`. STRICTLY NO Three.js, NO WebGL, NO external MP3 URLs.

STRICT VISUAL & ASSET RULES:
- **NO AI IMAGES:** Do NOT generate, embed, or invent AI stock photos/illustrations anywhere inside the CRT UI. Render real user images from `/public/projects/` (using clean, bold typographic/editorial spec frames as graceful fallbacks if a file is not present yet).
- **2 AM CREATIVE TECHNOLOGIST AESTHETIC (INSIDE CRT):** Once zoomed into the monitor, the UI must feel like a creative technologist's 2:00 AM workstation—dark phosphor/charcoal canvas, live `02:14 AM` clock, open browser/terminal tabs, raw monospace metadata, sharp editorial typography, tactile sticky notes, and subtle neon accents (acid yellow, hot pink, cyan). Zero generic SaaS templates, zero corporate bento grids.

SCROLL-TO-ZOOM + IN-SCREEN AGENTIC BUILD ARCHITECTURE:
1. Sticky Zoom Stage (Desktop >=768px):
   - Outer scroll container: `h-[260vh]`.
   - Inner sticky stage: `sticky top-0 h-screen w-full overflow-hidden bg-black flex items-center justify-center`.
   - Inside stage: locked `aspect-video` (`16:9`) desk wrapper holding `public/desk-scene.jpg`.
   - Scroll scrub (`useScroll` + `useSpring`): smooth zoom from `scale(1)` at 0% scroll to `scale(3.4)` at 85% scroll, anchored strictly at `transform-origin: 50.25% 32.25%` (dead-center of CRT glass).
   - From 75% to 92% scroll, softly cross-fade the outer desk bezel layer so the inner CRT workstation cleanly occupies 100% of the viewport.
   - Clicking the CRT glass at scroll 0 smoothly auto-scrolls to 100% (entering the screen). Add a `ZOOM OUT TO DESK` button in the CRT taskbar that scrolls smoothly back to 0%.
   - Include a `?debug=1` URL query toggle that outlines all hotspot boxes with coordinate labels for fast calibration.

2. Interactive Desk Props (Active at Scroll 0%–25%, Persistent Audio):
   - Percentage hotspots pinned inside the `aspect-video` desk wrapper:
     - `crtGlass`: left `35.4%`, top `11.5%`, width `29.6%`, height `41.5%` (subtle pulsing prompt on dark glass: `SCROLL OR CLICK TO ENTER // 02:00 AM`).
     - `walkmanProp`: left `1.0%`, top `56.0%`, width `16.2%`, height `24.5%` (toggles `Web Audio API` late-night lo-fi/breakbeat synth loop + mechanical click/eject SFX; audio persists uninterrupted when zooming into the CRT).
     - `headphonesProp`: left `16.8%`, top `55.5%`, width `13.2%`, height `20.5%` (global mute/unmute + subtle EQ glow).
     - `oldKeyboard`: left `22.0%`, top `71.0%`, width `58.0%`, height `21.5%` (clicking/typing triggers crisp `Web Audio API` mechanical key-clack SFX).
     - `cdProp`: left `69.5%`, top `52.0%`, width `29.5%`, height `28.5%` (zooms into CRT and opens the `2AM CRATE + SAMPLE DECK` tab).
     - 5 Individual Shelf Spines (`top: 2.0%`, `height: 21.0%`, mapped left-to-right to the 5 books in `context.md`). **CRITICAL BOOK RULE:** Hovering shows the book title tooltip; clicking ANY book spine directly opens `https://vishwjeet-books.netlify.app/` in a new tab (`target="_blank" rel="noopener noreferrer"`):
       - `book1` (*The Age of Spectacle*): left `75.0%`, width `4.8%`.
       - `book2` (*A Jazz Bar Inside a Spaceship*): left `79.8%`, width `4.0%`.
       - `book3` (*Can We Get Much Higher*): left `83.8%`, width `4.0%`.
       - `book4` (*A Caterpillar's Requiem*): left `87.8%`, width `3.8%`.
       - `book5` (*Inside Is Not an Exit*): left `91.6%`, width `3.4%`.
     - 4 Wall Posters (mapped to the 4 projects in `context.md`; clicking zooms into CRT and focuses that project):
       - `poster1` (*Books*): left `3.5%`, top `2.0%`, width `17.2%`, height `37.0%`.
       - `poster2` (*Monolith Designworks*): left `21.0%`, top `2.0%`, width `10.5%`, height `35.5%`.
       - `poster3` (*Nepo Baby*): left `74.5%`, top `31.5%`, width `12.0%`, height `28.5%`.
       - `poster4` (*Bombay 2003 // Euro Capsule 01*): left `87.0%`, top `33.5%`, width `12.0%`, height `29.0%`.

3. Razor-Sharp Native CRT Layer + Mid-Zoom Multi-Cursor Agentic Build:
   - CRITICAL ANTI-BLUR RULE: Render the inner CRT workstation at native full-viewport resolution and counter-scale it DOWN (`scale(0.295)`) to sit clipped inside `crtGlass` at scroll 0%, smoothly interpolating to `scale(1)` at full zoom so text stays crisp at every step.
   - Add subtle CRT scanlines + radial glass glare overlay that fades to ultra-subtle once zoomed in.
   - **Multi-Cursor Agentic Build (Fires Inside Screen While Zooming In):**
     - Mount a `pointer-events-none` SVG cursor overlay (`EDITORIAL`, `VISUALS`, `CODE` chunky Y2K labeled cursors) INSIDE the CRT screen container (`position: absolute; inset: 0`).
     - Trigger automatically once scroll passes `42%` (gated on `document.fonts.ready`), OR immediately if the user clicks the CRT to enter.
     - LIVE CONTAINER-LOCAL COORDINATE HOOK: Never hardcode pixels. Measure target refs (`bioHeader`, `workTabs`, `booksRow`, `crateDeck`, `statusBar`) relative to the CRT container: `(targetRect - containerRect) / currentScale`, so all 3 cursors stay pixel-locked EVEN WHILE the CRT is still zooming in.
     - Sequence (3.5s): sections start as late-night blueprint wireframes (dashed crop-lines, monospace dimension tags, `opacity-0` content) -> CRT phosphor boot flash -> 3 cursors glide, flash marquee selection boxes, snap borders solid, and spring-reveal the 2 AM workstation UI.
     - On completion: agent cursors exit and enable a custom glossy Y2K desktop cursor (`cursor: none` on desktop) morphing per widget.
     - Bottom 2 AM Taskbar: `ZOOM OUT TO DESK`, `REPLAY BUILD`, `SKIP`, quick tabs (`WORKBENCH`, `PROJECTS`, `BOOKS`, `2AM CRATE + PADS`), live `02:XX AM` clock, Walkman audio toggle, and mute button.

4. Inside-the-CRT Interactive Modules:
   - **2 AM Crate + Sample Deck (`crateDeck`):**
     - *Crate Browser:* Interactive CD/vinyl liner-note switcher featuring all 7 artists/albums from `context.md` (Charli xcx, Olivia Rodrigo, Megan Thee Stallion, Kendrick, Kanye, Bo Burnham, Peter Cat Recording Co. & Lifafa) with Vish's sharp 2-line takes and a spinning CSS holographic disc.
     - *8-Pad Web Audio Sample Deck:* Playable late-night beat sketchpad (`Q W E R / A S D F` keys + mouse/touch) synthesizing kick, snare, hi-hat, 808 bass, synth stab, chord, vocal-blip, and vinyl-crackle via `Web Audio API`, with live visual pad flashes and a basic 8-step loop toggle.
   - **Books Row (`booksRow`):** Displays all 5 books from `context.md` in an editorial shelf strip; clicking ANY book opens `https://vishwjeet-books.netlify.app/` in a new tab.
   - **Projects (`workTabs`):** Displays the 4 projects from `context.md` with real `/public/projects/*.jpg` image slots (graceful typographic spec fallback if missing), role, medium, hook, and live URL button.

5. Accessibility & Mobile:
   - If `prefers-reduced-motion: reduce` OR viewport width is below `768px`: skip the zoom stage and multi-cursor intro, immediately rendering the responsive vertical 2 AM creative-technologist portfolio + 2 AM Crate & Sample Deck.

VERIFICATION:
- Start dev server, inspect at `1440px` and `1024px`.
- Slowly scroll 0% to 100%: verify zoom centers on `crtGlass`, text stays crisp, 3 cursors assemble the UI mid-zoom without coordinate drift, clicking any book spine/card opens `https://vishwjeet-books.netlify.app/`, Walkman audio persists across the zoom, and `Q W E R / A S D F` triggers the 8-pad sample deck with 0 console errors.