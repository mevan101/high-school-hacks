import { expect, test } from '@playwright/test';

test('division tabs switch panels', async ({ page }) => {
  await page.goto('./');

  await page.getByRole('tab', { name: /Seniors/ }).click();

  await expect(page.getByRole('tab', { name: /Seniors/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#seniors')).toBeVisible();
  await expect(page.locator('#juniors')).toBeHidden();
});

test('district sticker downloads for the selected district', async ({ page }) => {
  await page.goto('./');
  await page.getByLabel('District', { exact: true }).selectOption({ label: 'Bagerhat' });

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download sticker' }).click();

  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('high-school-hacks-bagerhat.png');
  await expect(page.getByRole('status')).toHaveText('Bagerhat sticker downloaded.');
});

test('FAQ answers open', async ({ page }) => {
  await page.goto('./');
  await page.getByText('I have never coded. Can I still join?').click();

  await expect(page.getByText('Yes. The event is built for beginners, with workshops and mentors in both divisions.')).toBeVisible();
});

test('district map controls work with the keyboard', async ({ page }) => {
  await page.goto('./');
  const district = page.locator('#map-districts path[tabindex="0"]');
  const selectedDistrict = await district.getAttribute('aria-label');
  await district.focus();
  await page.keyboard.press('ArrowRight');

  const nextDistrict = page.locator('#map-districts path[tabindex="0"]');
  const selectedIndex = (await nextDistrict.getAttribute('data-i')) ?? '';
  await expect(nextDistrict).not.toHaveAttribute('aria-label', selectedDistrict!);
  await expect(nextDistrict).toHaveAttribute('aria-pressed', 'true');
  expect(selectedIndex).not.toBe('');
  await expect(page.getByLabel('District', { exact: true })).toHaveValue(selectedIndex);
});

test('layout has no horizontal overflow at required widths', async ({ page }) => {
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('./');
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    expect(fits, `layout should fit at ${width}px`).toBe(true);
  }
});

test('sponsors can reach the public address', async ({ page }) => {
  await page.goto('./');
  const link = page.locator('#sponsors').getByRole('link', { name: 'info@mlbangladesh.org' });
  await expect(link).toHaveAttribute('href', /^mailto:info@mlbangladesh\.org\?/);
});

test('reduced motion gets the whole story as a plain page with stills', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await expect(page.locator('html')).not.toHaveClass(/motion/);
  await expect(page.locator('#journey')).toBeHidden();
  for (const name of ['Start where you live', 'Every peg is a student', '200 go to Dhaka', 'Then it becomes a fair']) {
    await expect(page.getByRole('heading', { name })).toBeVisible();
  }
  await expect(page.getByRole('heading', { name: 'Expo demos' })).toBeVisible();
});

test('scrolling the journey swaps the words', async ({ page }) => {
  await page.goto('./');
  // without WebGL the page falls back to the plain version, which the test above covers
  await page.waitForTimeout(1500);
  test.skip(!(await page.evaluate(() => document.documentElement.classList.contains('motion'))), 'no WebGL here');
  await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('.journey')!;
    scrollTo(0, 0.42 * (el.offsetHeight - innerHeight));
  });
  await expect(page.getByRole('heading', { name: 'Every peg is a student' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeHidden();
});
