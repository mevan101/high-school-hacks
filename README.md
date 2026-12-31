# High School Hacks 2027

The website for High School Hacks 2027, a free hackathon festival for grades 6–12 across all 64 districts of Bangladesh.

Live at https://mevan101.github.io/high-school-hacks/ once deployed.

## Run it locally

Needs Node 22.12 or newer.

```bash
npm install
npm run dev
```

Open the address it prints, ending in `/high-school-hacks/`. `npm run build` type-checks and builds to `dist/`.

## Open the forms

The pre-register and organizer links are empty until the organizers have real forms. Paste each URL into `src/site.config.ts` and push to `main`. Until then the site says the form isn't open yet.

These forms collect details from children, so keep the questions to what you need and don't use public GitHub issues for sign-ups.

## Consent for under 18s

Every pre-register button leads to `/join/`. Students under 18 can't continue until a parent or guardian ticks each statement. That page saves and sends nothing, so it is a prompt, not proof. **The real form must also ask for the parent's or guardian's name, contact and agreement**, and keep that record.

`/consent/` is the paper form to sign before the finals. It is marked as a draft. Before registration opens, have an adult organizer (ideally with legal advice) approve the wording, have a native speaker check the Bangla, then remove the draft notes. The statements for both pages are in `src/data/content.ts`.

## Where things are

| Change | File |
| --- | --- |
| Form links, sponsor email | `src/site.config.ts` |
| Divisions, festival events, parent info, sponsor tiers, FAQ | `src/data/content.ts` |
| Page structure and headings | `src/pages/index.astro`, shared shell in `src/layouts/Page.astro` |
| Under-18 sign-up step, paper consent form | `src/pages/join.astro`, `src/pages/consent.astro` |
| Colours, type, layout | `src/styles/site.css` |
| Scroll effects and page behaviour | `src/scripts/site.ts`, `src/scripts/scroll.ts` |
| 3D board, students, rickshaw ride | `src/scripts/three/journey.ts` |
| 3D rickshaw, and its turntable | `src/scripts/three/rickshaw.ts`, `ride.ts` |
| 3D student crew | `src/scripts/three/crew.ts` |
| Closing 3D scene, the rickshaw on the footer | `src/scripts/three/last.ts` |
| Pictures for parents, sponsors and questions | `src/scripts/three/props.ts`, redrawn with `node scripts/stills.mjs` |
| Rickshaw designs, patterns and paintings | `src/scripts/rickart.ts` |
| Game zone | `src/pages/play.astro`, `src/scripts/play.ts`, one file per game in `src/scripts/games/` |
| 3D for the games | `src/scripts/three/rush.ts`, `town.ts` |
| Flowers to earn, petals | `src/data/awards.ts`, `src/scripts/fx.ts` |
| Coding puzzle levels | `src/data/levels.ts` |
| Photo booth | `src/pages/booth.astro`, `src/scripts/booth.ts`, `src/scripts/three/portrait.ts` |
| Booth props, cameras, frames | `src/scripts/booth/`, names in `src/data/booth.ts` |
| Which fair toys open a page | `events` in `src/data/content.ts` |
| 3D fair toys | `src/scripts/three/toys.ts`, placed by `fair.ts` |
| District shapes and names | `src/data/districts.json`, rebuilt with `scripts/districts.py` |

## Deploy

`.github/workflows/deploy.yml` builds every pull request, and deploys to GitHub Pages on each push to `main`.

One-time setup: in the repository, open Settings, then Pages, and set **Source** to **GitHub Actions**.

## Credits

District boundaries come from [geoBoundaries](https://www.geoboundaries.org/) (BGD ADM2; Bangladesh Bureau of Statistics and OCHA ROAP), [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/), simplified, with narrow creeks filled in, and recoloured. Keep the credit in the footer. Bangla district names come from [bangladesh-geojson](https://www.npmjs.com/package/bangladesh-geojson) (MIT), with three spellings corrected.

The 3D toys are modelled in code with [three.js](https://threejs.org) (MIT). `public/stills/` holds pictures of them for visitors who prefer reduced motion or have no WebGL; retake them if the 3D changes.

Design skills in `.claude/skills/`: [Impeccable](https://github.com/pbakaus/impeccable) (Apache 2.0), [Unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky (CC BY 4.0) and [Taste](https://github.com/Leonxlnx/taste-skill) (MIT; its asset library and stop hook are left out).

Fonts: Anek Latin and Anek Bangla, both under the SIL Open Font License.
