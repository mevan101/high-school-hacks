# Working on the High School Hacks 2027 site

Astro static site with plain CSS, TypeScript and three.js. No UI framework. Run `npm run build` before you finish; it must pass with no errors. `npm run test:e2e` builds the site and tests that build, not the development server.

## Facts

Use only facts already in `src/data/content.ts` and `src/pages/index.astro`, or given by an organizer. Never invent sponsors, logos, testimonials, statistics, prizes, venues, dates or prices.

- Organized by Machine Learning Bangladesh and led by young people from high schools and colleges. Public contact: info@mlbangladesh.org.
- Dates are "Summer 2027, dates to be announced" (July to September).
- 1,000 registrations and 500 projects are targets, so write "aiming for".
- HCB fiscal sponsorship is planned, not confirmed. Don't say donations are tax-deductible today.
- Every student under 18 needs a parent's or guardian's consent to register and a signed form before the finals. All pre-register links go to `/join/`; never link the form directly or weaken that step.
- Most visitors are minors. Don't add analytics, trackers or forms that collect data on this site.

## Look

Bangladesh as a painted wooden toy board. The districts are puzzle pieces, students are pegs, a toy rickshaw rides to Dhaka and a fair opens there.

- Use the colour variables in `src/styles/site.css`. Each section is one full-width field of flat colour.
- Anek Latin for everything in English and Anek Bangla for Bangla (always with `lang="bn"`). Big headings are weight 800 and slightly condensed.
- The flat map sits on the blue tray (`--sea`) with white joints. Don't put it straight on yellow: white and orange pieces vanish there.
- Letters and numbers keep one width. Don't animate `font-stretch`: the big division number grew until it ran into the text beside it.
- Never colour a district blue or teal in 3D: on the blue tray it looks like missing land.
- The rickshaw follows photographs of real Dhaka rickshaws (hood appliqué, painted backboard, tinsel, bench behind the rider). Keep it that way, and keep religious imagery off it.
- People are peg people: `person()` for close-ups, `crowdHead()` and `crowdHair()` for the crowd. Vary skin, hair and clothes with `SKIN` and `HAIR`; no arms, no jokes about anyone's looks.
- New 3D objects are modelled in `src/scripts/three/` with the `paint()` material. No stock art, AI images, icon packs or emoji.

Don't add ink outlines with hard offset shadows, gradients on surfaces, glass or blur effects, cards inside cards, grids of icon tiles, gray text on colour, small labels above headings, or dark-mode SaaS styling.

## Words

Keep it short: one or two sentences per block. Readers are 11 and up, and many parents read Bangla first.

Plain and specific, the way a student organizer would say it. No "unleash", "empower", "innovators of tomorrow" or similar.

## Motion and access

- Scroll motion must show something about the event. Two pinned scenes (`.journey`, `.festival`) are enough; don't add fade-in reveals to other sections.
- Captions and 3D read the same eased position from `track()`. Don't read `scrollY` or measure elements inside a frame.
- Animate with real time (`dt` or `now`), never a fixed step per frame. On a slow phone fixed steps play in slow motion.
- All 64 districts are in view from the first frame. A board that starts empty looks like missing land.
- The photo booth never sends, uploads or stores a photo, and the camera is asked for only after a tap and stops when the strip is done or the tab is hidden. Best scores in the game zone stay in the browser. No online scoreboard.
- Traffic in Rickshaw Rush always leaves a lane open, one step from the last. No crashes, injuries or people as obstacles.
- Every coding puzzle in `src/data/levels.ts` carries an `answer`, and a test drives it. A new level needs one.
- Each game gives up to three marigolds; the goals are in `src/data/awards.ts` and games report through `report()` in `games/kit.ts`. Petals and floating words come from `src/scripts/fx.ts`, which stays quiet when motion is off. Nothing a player needs to know may appear only there.
- Game posters in `public/stills/game-*.webp` are pictures of the real games. Retake them if a game's look changes.
- Booth camera looks use canvas blend modes, not `ctx.filter`, which Safari lacks.
- Sounds are synthesized in `src/scripts/sound.ts`, play only after a tap, and can be switched off.
- Pictures that don't need to move are drawn once from `props.ts` with `scripts/stills.mjs`. Don't add another live canvas for them.
- `bake()` still models, instance repeats, and check draw calls when you add anything.
- Never take over native scrolling. Draw only while a scene is on screen and something changed (`onTick` in `src/scripts/scroll.ts`).
- With `prefers-reduced-motion` or no WebGL, the `.motion` class is absent and the page must read fully with stills.
- Everything works by keyboard, text contrast is at least 4.5:1, touch targets are about 44px.
- Check 375, 768 and 1440px widths, with no sideways scroll.
- Links to local files must use `import.meta.env.BASE_URL`; the site lives under `/high-school-hacks/`.
