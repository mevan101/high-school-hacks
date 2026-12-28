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
