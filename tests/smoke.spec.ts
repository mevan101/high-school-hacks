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
    for (const path of ['./', './join/', './consent/']) {
      await page.goto(path);
      const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
      expect(fits, `${path} should fit at ${width}px`).toBe(true);
    }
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

test('under 18s cannot continue without a parent or guardian agreeing', async ({ page }) => {
  await page.goto('./join/');
  const result = page.locator('#join-result'), go = page.getByRole('button', { name: 'Continue' });
  await page.getByLabel('I’m a student under 18').check();
  const guardian = page.getByRole('group', { name: /Parent or guardian/ });
  await expect(guardian).toBeVisible();

  await page.getByLabel('I want to take part.').check();
  await go.click();
  await expect(result).toBeEmpty();

  const boxes = guardian.getByRole('checkbox');
  const count = await boxes.count();
  for (let i = 0; i < count; i++) {
    await expect(result).toBeEmpty();
    await boxes.nth(i).check();
  }
  await go.click();
  await expect(result).not.toBeEmpty();
});

test('changing who is signing up clears consent, and adults skip the guardian step', async ({ page }) => {
  await page.goto('./join/');
  await page.getByLabel('I’m a student under 18').check();
  await page.getByRole('group', { name: /Parent or guardian/ }).getByRole('checkbox').first().check();
  await page.getByLabel('I’m a student and I’m 18 or older').check();
  await expect(page.getByRole('group', { name: /Parent or guardian/ })).toBeHidden();
  await page.getByLabel('I’m a student under 18').check();
  await expect(page.getByRole('group', { name: /Parent or guardian/ }).getByRole('checkbox').first()).not.toBeChecked();
});

test('every pre-register link goes through the consent page', async ({ page }) => {
  await page.goto('./');
  const links = page.getByRole('link', { name: 'Pre-register', includeHidden: true });
  expect(await links.count()).toBeGreaterThan(2);
  for (const link of await links.all()) await expect(link).toHaveAttribute('href', /\/join\/$/);
});

test('the map keeps the offshore islands', async ({ page }) => {
  await page.goto('./');
  const pieces = await page.locator('#map-districts path').evaluateAll((all) => all.map((el) => el.getAttribute('d')!.split('M').length - 1));
  expect(pieces).toHaveLength(64);
  expect(pieces.reduce((a, b) => a + b)).toBeGreaterThan(95);
});

test('animation can be switched off', async ({ page }) => {
  await page.goto('./');
  await page.waitForTimeout(1500);
  test.skip(!(await page.evaluate(() => document.documentElement.classList.contains('motion'))), 'no WebGL here');
  await page.locator('#calm').click();
  await expect(page.locator('html')).not.toHaveClass(/motion/);
  await expect(page.getByRole('heading', { name: '200 go to Dhaka' })).toBeVisible();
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
  await expect(page.locator('.hero')).toHaveCSS('--o', '0');
  // links that have faded out can't take focus, but the words stay readable to a screen reader
  await expect(page.locator('.hero .btn-main')).toBeHidden();
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Start where you live' })).toHaveCount(1);
});

test('division tabs move with arrows, Home and End', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('tab', { name: /Juniors/ }).focus();
  await page.keyboard.press('End');
  await expect(page.getByRole('tab', { name: /Seniors/ })).toBeFocused();
  await expect(page.locator('#seniors')).toBeVisible();
  await page.keyboard.press('Home');
  await expect(page.getByRole('tab', { name: /Juniors/ })).toBeFocused();
});

test('turning animation off keeps your place, without a reload', async ({ page }) => {
  await page.goto('./');
  await page.waitForTimeout(1500);
  test.skip(!(await page.evaluate(() => document.documentElement.classList.contains('motion'))), 'no WebGL here');
  const button = page.locator('#calm');
  await button.click();
  await expect(button).toHaveText('Turn on animation');
  await expect(button).toBeInViewport();
  await expect(button).toBeFocused();
  await page.reload();
  await expect(page.locator('html')).not.toHaveClass(/motion/);
});

test('on a phone held sideways the caption leaves room for the picture, and the menu scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('./');
  const menu = page.locator('#menu-btn');
  await menu.click();
  const box = (await page.locator('#menu').boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(390);
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await page.waitForTimeout(1500);
  test.skip(!(await page.evaluate(() => document.documentElement.classList.contains('motion'))), 'no WebGL here');
  for (const beat of await page.locator('.beat').all()) expect((await beat.boundingBox())!.width).toBeLessThan(844 / 2);
});

test('switching reduced motion on and off keeps slides still and the animation button honest', async ({ page }) => {
  const seconds = () => page.locator('details').first().evaluate((el) => getComputedStyle(el, '::details-content').transitionDuration);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await expect(page.locator('#calm')).toBeHidden();
  expect(await seconds()).toBe('0s');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('#calm')).toBeVisible();
  await expect(page.locator('#calm')).toHaveText('Turn on animation');
});

test('turning animation off early stops the later 3D scenes from loading', async ({ page }) => {
  await page.goto('./');
  test.skip(!(await page.evaluate(() => document.createElement('canvas').getContext('webgl2'))), 'no WebGL here');
  const loaded: string[] = [];
  page.on('request', (r) => { if (/\/(fair|ride|crew|last)\.[\w.-]*(ts|js)/.test(r.url())) loaded.push(r.url()); });
  await page.locator('.ride-tools [data-calm]').click();
  for (const id of ['festival', 'sticker', 'crew', 'join']) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
  }
  expect(loaded).toEqual([]);
});

test('the big grade numbers keep one width while scrolling and stay clear of the text and the screen edge', async ({ page }) => {
  test.slow();
  for (const width of [390, 901, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('./');
    await page.evaluate(() => document.fonts.load('800 200px "Anek Latin Variable"', '6–8'));
    for (const id of ['juniors', 'seniors']) {
      await page.locator(`#tab-${id}`).click();
      const widths = new Set<number>();
      for (const offset of [-700, -350, 0]) {
        const { wide, room } = await page.evaluate(async ([id, offset]) => {
          const grade = document.querySelector<HTMLElement>(`#${id} .grade`)!, range = document.createRange();
          scrollTo(0, grade.getBoundingClientRect().top + scrollY + Number(offset));
          await new Promise((done) => setTimeout(done, 700));
          range.selectNodeContents(grade);
          const text = range.getBoundingClientRect(), beside = grade.nextElementSibling!.getBoundingClientRect();
          return { wide: Math.round(text.width), room: (beside.left > text.left + 40 ? beside.left : innerWidth) - text.right };
        }, [id, offset] as const);
        widths.add(wide);
        expect(room, `${id} at ${width}px`).toBeGreaterThan(16);
      }
      expect(widths.size, `${id} at ${width}px changes width`).toBe(1);
    }
  }
});

test('every picture loads and nothing scrolls sideways', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('./');
    for (const img of await page.locator('main img').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth), { message: (await img.getAttribute('src'))! }).toBeGreaterThan(0);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test('on a phone the rickshaw sits above the choices that repaint it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await page.waitForTimeout(500);
  test.skip(!(await page.evaluate(() => document.documentElement.classList.contains('motion'))), 'no WebGL here');
  const top = (s: string) => page.locator(s).evaluate((el) => el.getBoundingClientRect().top + scrollY);
  expect(await top('#ride')).toBeLessThan(await top('.maker-form'));
  expect((await top('#download')) - (await top('#ride'))).toBeLessThan(844);
});

test('the rickshaw rides in at the end of the page', async ({ page }) => {
  await page.goto('./');
  await page.waitForTimeout(500);
  test.skip(!(await page.evaluate(() => document.documentElement.classList.contains('motion'))), 'no WebGL here');
  await page.locator('#last').scrollIntoViewIfNeeded();
  await expect(page.locator('#last')).toHaveClass(/ready/, { timeout: 20000 });
  await expect(page.locator('.last img')).toBeHidden();
});

test('the fair opens the game zone and the photo booth', async ({ page }) => {
  await page.goto('./');
  const links = page.locator('.rail a');
  await expect(links).toHaveCount(3);
  for (const href of await links.evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href))) {
    expect((await page.request.get(href)).ok()).toBe(true);
  }
  await page.getByRole('link', { name: 'Open the photo booth' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Photo booth' })).toBeVisible();
});

test('find the district: ten right answers score ten', async ({ page }) => {
  await page.goto('./play/');
  await page.locator('#find-go').click();
  for (let i = 1; i <= 10; i++) {
    await expect(page.locator('#find-round')).toHaveText(`${i} of 10`);
    const name = await page.locator('#find-ask').evaluate((el) => el.firstChild!.textContent!.trim());
    await page.locator(`#find-map path[aria-label="${name}"]`).focus();
    await page.locator(`#find-map path[aria-label="${name}"]`).dispatchEvent('click', { detail: 1 });
  }
  await expect(page.locator('#find-ask')).toHaveText('10 out of 10');
  await page.reload();
  await expect(page.locator('#find-best')).toHaveText('Your best: 10 out of 10');
});

test('the clock says how far off you were', async ({ page }) => {
  await page.goto('./play/');
  await page.locator('#clock-go').click();
  await expect(page.locator('#clock-digits')).toHaveText('?.??', { timeout: 4000 });
  await page.locator('#clock-go').press('Enter');
  await expect(page.locator('#clock-note')).toContainText('seconds too early');
});

test('rickshaw rush starts, pauses and ends', async ({ page }) => {
  await page.goto('./play/');
  test.skip(!(await page.evaluate(() => document.createElement('canvas').getContext('webgl2'))), 'no WebGL here');
  await page.locator('#rush-play').click();
  await expect(page.locator('#rush-cover')).toBeHidden();
  await page.waitForTimeout(500);
  await page.keyboard.press('Escape');
  await expect(page.locator('#rush-say')).toHaveText('Paused.');
  await page.locator('#rush-play').click();
  // nobody steers, so the traffic wins
  await expect(page.locator('#rush-play')).toHaveText('Play again', { timeout: 40000 });
  await expect(page.locator('#rush-bumps')).toHaveText('0');
});

test('without 3D the game zone still has two games', async ({ page }) => {
  await page.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) { return kind.startsWith('webgl') ? null : (get as Function).call(this, kind, ...rest); } as typeof get; });
  await page.goto('./play/');
  await expect(page.locator('#rush-say')).toContainText('needs 3D graphics');
  await page.locator('#find-go').click();
  await expect(page.locator('#find-round')).toHaveText('1 of 10');
});

test('the booth asks for the camera only after a tap, turns it off, and sends nothing', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { asked: number; tracks: MediaStreamTrack[] };
    w.asked = 0;
    navigator.mediaDevices.getUserMedia = async () => {
      w.asked++;
      const c = document.createElement('canvas');
      c.width = 640; c.height = 480;
      setInterval(() => { const g = c.getContext('2d')!; g.fillStyle = `hsl(${Date.now() % 360} 80% 60%)`; g.fillRect(0, 0, 640, 480); }, 60);
      const s = c.captureStream(15);
      w.tracks = s.getTracks();
      return s;
    };
  });
  await page.goto('./booth/');
  await page.waitForLoadState('networkidle');
  expect(await page.evaluate(() => (window as unknown as { asked: number }).asked)).toBe(0);
  const sent: string[] = [];
  page.on('request', (r) => { if (r.method() !== 'GET' || !/^(https?:\/\/(127\.0\.0\.1|localhost)|blob:|data:)/.test(r.url())) sent.push(r.url()); });
  await page.locator('#use-camera').click();
  await page.locator('[data-prop=glasses]').click();
  await page.locator('#snap').click();
  await expect(page.locator('#step-result')).toBeVisible({ timeout: 30000 });
  expect(await page.evaluate(() => (window as unknown as { tracks: MediaStreamTrack[] }).tracks.every((t) => t.readyState === 'ended'))).toBe(true);
  const saved = page.waitForEvent('download');
  await page.locator('#save').click();
  expect((await saved).suggestedFilename()).toBe('high-school-hacks-photo-booth.png');
  expect(sent).toEqual([]);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('data:image');
});

test('saying no to the camera still leaves a way in', async ({ page }) => {
  await page.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no', 'NotAllowedError')); });
  await page.goto('./booth/');
  await page.locator('#use-camera').click();
  await expect(page.locator('#start-status')).toContainText('The camera stayed off');
  await expect(page.locator('#use-pegs')).toBeVisible();
});
