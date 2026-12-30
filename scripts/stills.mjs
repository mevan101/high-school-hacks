// Redraws the small pictures in public/stills/ that come from src/scripts/three/props.ts.
// Run `npm run dev` first, then: node scripts/stills.mjs [name ...]
// CHROMIUM=/path/to/chrome uses a browser you already have; otherwise run `npx playwright install chromium` once.
import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

const site = process.env.SITE ?? 'http://localhost:4321/high-school-hacks/';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1100, height: 800 }, deviceScaleFactor: 1.6, reducedMotion: 'reduce' });
await page.goto(site, { waitUntil: 'networkidle' });
const names = process.argv.slice(2).length ? process.argv.slice(2) : await page.evaluate(async (at) => Object.keys((await import(at)).props), `${site}src/scripts/three/props.ts`);
for (const name of names) {
  const webp = await page.evaluate(async ([at, name]) => {
    const picture = new Image();
    picture.src = await (await import(at)).shoot(name);
    await picture.decode();
    const canvas = document.createElement('canvas');
    canvas.width = picture.width; canvas.height = picture.height;
    canvas.getContext('2d').drawImage(picture, 0, 0);
    return canvas.toDataURL('image/webp', 0.86);
  }, [`${site}src/scripts/three/props.ts`, name]);
  await writeFile(new URL(`../public/stills/${name}.webp`, import.meta.url), Buffer.from(webp.split(',')[1], 'base64'));
  console.log(name);
}
await browser.close();
