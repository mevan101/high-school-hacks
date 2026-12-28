# Working on the High School Hacks 2027 site

Astro static site with plain CSS and one small TypeScript file. No UI framework. Run `npm run build` before you finish; it must pass with no errors.

## Facts

Use only facts already in `src/data/content.ts` and `src/pages/index.astro`, or given by an organizer. Never invent sponsors, logos, testimonials, statistics, prizes, venues, dates or prices.

- Dates are "Summer 2027, dates to be announced" (July to September).
- 1,000 registrations and 500 projects are targets, so write "aiming for".
- HCB fiscal sponsorship is planned, not confirmed. Don't say donations are tax-deductible today.
- Most visitors are minors. Don't add analytics, trackers or forms that collect data on this site.

## Look

Daylight festival poster, borrowing from Bangladeshi rickshaw painting: flat enamel colour, thick ink outlines, die-cut stickers.

- Use the colour variables in `src/styles/site.css`. Each section is one full-width field of colour.
- Bowlby One for headings, Familjen Grotesk for text, Anek Bangla for Bangla (always with `lang="bn"`), Courier Prime only for small printed details.
- New pictures are drawn as SVG in `src/data/stickers.ts` with the same ink outline. No stock art, AI images, icon packs or emoji.

Don't add purple-to-blue gradients, glass or blur effects, cards inside cards, three-column grids of icon tiles, gray text on colour, dark-mode SaaS styling, or default system fonts.

## Words

Plain and specific, the way a student organizer would say it. No "unleash", "empower", "innovators of tomorrow" or similar.

## Motion and access

- Transitions stay under 200ms and only answer something the visitor did. No bounce, no scroll reveals. Respect `prefers-reduced-motion`.
- Everything works by keyboard, text contrast is at least 4.5:1, touch targets are about 44px.
- Check 375, 768 and 1440px widths, with no sideways scroll.
- Links to local files must use `import.meta.env.BASE_URL`; the site lives under `/high-school-hacks/`.
