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

The pre-register, organizer and prospectus links are empty until the organizers have real forms. Paste each URL into `src/site.config.ts` and push to `main`. Until then the site says the form isn't open yet.

These forms collect details from children, so keep the questions to what you need and don't use public GitHub issues for sign-ups.

## Where things are

| Change | File |
| --- | --- |
| Form links | `src/site.config.ts` |
| Divisions, festival events, parent info, sponsor tiers, FAQ | `src/data/content.ts` |
| Page structure and headings | `src/pages/index.astro` |
| Colours, type, layout | `src/styles/site.css` |
| Sticker drawings | `src/data/stickers.ts` |
| District shapes and names | `src/data/districts.json` |

## Deploy

`.github/workflows/deploy.yml` builds every pull request, and deploys to GitHub Pages on each push to `main`.

One-time setup: in the repository, open Settings, then Pages, and set **Source** to **GitHub Actions**.

## Credits

District boundaries come from [geoBoundaries](https://www.geoboundaries.org/) (BGD ADM2; Bangladesh Bureau of Statistics and OCHA ROAP), [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/), simplified and recoloured. Keep the credit in the footer. Bangla district names come from [bangladesh-geojson](https://www.npmjs.com/package/bangladesh-geojson) (MIT), with three spellings corrected.

Fonts: Bowlby One, Familjen Grotesk, Courier Prime and Anek Bangla, all under the SIL Open Font License.
