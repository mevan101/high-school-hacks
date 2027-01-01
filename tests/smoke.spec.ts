import { expect, test } from '@playwright/test';
import { levels } from '../src/data/levels';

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
  await page.goto('./play/#find');
  await page.locator('#find-go').click();
  for (let i = 1; i <= 10; i++) {
    await expect(page.locator('#find-round')).toHaveText(`${i} of 10`);
    const name = await page.locator('#find-ask').evaluate((el) => el.firstChild!.textContent!.trim());
    await page.locator(`#find-map path[aria-label="${name}"]`).focus();
    await page.locator(`#find-map path[aria-label="${name}"]`).dispatchEvent('click', { detail: 1 });
  }
  await expect(page.locator('#find-ask')).toHaveText('10 out of 10');
  await expect(page.locator('#game-find [data-flowers]')).toHaveAttribute('aria-label', '3 of 3 flowers');
  const [card] = await Promise.all([page.waitForEvent('download'), page.locator('#game-find [data-save]').click()]);
  expect(card.suggestedFilename()).toBe('high-school-hacks-find.png');
  await page.reload();
  await expect(page.locator('#find-best')).toHaveText('Your best: 10 out of 10');
  await page.goto('./play/');
  await expect(page.locator('#flower-count')).toHaveText('3 of 18 flowers');
});

test('the clock says how far off you were', async ({ page }) => {
  await page.goto('./play/#clock');
  await page.locator('#clock-go').click();
  await expect(page.locator('#clock-digits')).toHaveText('?.??', { timeout: 4000 });
  await page.locator('#clock-go').press('Enter');
  await expect(page.locator('#clock-note')).toContainText('seconds too early');
});

test('rickshaw rush starts, pauses and ends', async ({ page }) => {
  test.setTimeout(75000); // slow frames slow the game down too
  await page.goto('./play/#rush');
  test.skip(!(await page.evaluate(() => document.createElement('canvas').getContext('webgl2'))), 'no WebGL here');
  await page.locator('#rush-play').click();
  await expect(page.locator('#rush-cover')).toBeHidden();
  await page.waitForTimeout(500);
  await page.keyboard.press('Escape');
  await expect(page.locator('#rush-say')).toHaveText('Paused.');
  await page.locator('#rush-play').click();
  // nobody steers, so the traffic wins
  await expect(page.locator('#rush-play')).toHaveText('Play again', { timeout: 60000 });
  await expect(page.locator('#rush-bumps')).toHaveText('0');
});

test('without 3D the flat games still work', async ({ page }) => {
  await page.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) { return kind.startsWith('webgl') ? null : (get as Function).call(this, kind, ...rest); } as typeof get; });
  await page.goto('./play/#rush');
  await expect(page.locator('#rush-say')).toContainText('needs 3D graphics');
  await page.goto('./play/#drive');
  await expect(page.locator('#drive-say')).toContainText('needs 3D graphics');
  await page.goto('./play/#find');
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
  await page.locator('.parts label', { hasText: 'Props' }).click();
  await page.locator('[data-prop=round]').click();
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

test('the game zone opens one game at a time and the back button returns', async ({ page }) => {
  test.setTimeout(60000);
  let loads = 0;
  page.on('load', () => { loads++; });
  await page.goto('./play/');
  await expect(page.locator('.posters a')).toHaveCount(6);
  for (const id of ['rush', 'carrom', 'drive', 'fuchka', 'find', 'clock']) {
    await page.locator(`.posters a[href="#${id}"]`).click();
    expect(loads, 'the page never reloads by itself').toBe(1);
    // a machine without a graphics chip freezes for seconds while a 3D game starts
    await expect(page.locator(`#game-${id} h1`)).toBeFocused({ timeout: 20000 });
    await expect(page.locator('.game:visible')).toHaveCount(1);
    await expect(page.locator('#hall')).toBeHidden();
    await page.goBack();
    await expect(page.locator('#hall')).toBeVisible();
  }
});

test('a tap while a game is still loading is not lost', async ({ page }) => {
  await page.route(/games\/find|find\.[\w-]+\.js/, async (route) => { await new Promise((r) => setTimeout(r, 1500)); await route.continue(); });
  await page.goto('./play/#find');
  await expect(page.locator('#find-go')).toBeVisible();
  expect(await page.locator('#find-go').evaluate((b) => !!b.closest('[inert]'))).toBe(true);
  await page.locator('#find-go').click();
  await expect(page.locator('#find-round')).toHaveText('1 of 10');
});

test('leaving a game before it has loaded does not start it, and coming back does', async ({ page }) => {
  await page.route(/find\.[\w-]+\.js/, async (route) => { await new Promise((r) => setTimeout(r, 800)); await route.continue(); });
  await page.goto('./play/#find');
  await page.locator('#game-find .all a').click();
  await expect(page.locator('#hall')).toBeVisible();
  await page.waitForTimeout(1200);
  expect(await page.locator('#find-go').evaluate((b) => !!b.closest('[inert]'))).toBe(true);
  await page.locator('.posters a[href="#find"]').click();
  await page.locator('#find-go').click();
  await expect(page.locator('#find-round')).toHaveText('1 of 10');
});

test('the home page opens each game on its wall', async ({ page }) => {
  await page.goto('./');
  const links = page.locator('.wall a');
  await expect(links).toHaveCount(4);
  for (const href of await links.evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href))) {
    await page.goto(href);
    await expect(page.locator(`#game-${new URL(href).hash.slice(1)}`)).toBeVisible();
  }
});

test('every puzzle can be solved with the steps it gives', () => {
  for (const [n, l] of levels.entries()) {
    const [main, trick] = l.answer, waiting = new Set<string>();
    let x = 0, y = 0, dir = 0, won = false;
    l.grid.forEach((row, j) => [...row].forEach((c, i) => { if (c === '>') [x, y] = [i, j]; if (c === 's') waiting.add(`${i},${j}`); }));
    expect(new Set(l.grid.map((r) => r.length)).size, `puzzle ${n + 1} is a rectangle`).toBe(1);
    expect(main.length, `puzzle ${n + 1} program fits`).toBeLessThanOrEqual(l.main);
    expect(trick.length, `puzzle ${n + 1} trick fits`).toBeLessThanOrEqual(l.trick);
    const stack = [...main].reverse();
    for (let k = 0; stack.length && k < 120 && !won; k++) {
      const s = stack.pop()!;
      if (s === 'T') { stack.push(...[...trick].reverse()); continue; }
      if (s !== 'F') { dir = (dir + (s === 'R' ? 1 : 3)) % 4; continue; }
      x += [1, 0, -1, 0][dir]; y += [0, 1, 0, -1][dir];
      expect(l.grid[y]?.[x] ?? '#', `puzzle ${n + 1} stays on the road`).not.toBe('#');
      waiting.delete(`${x},${y}`);
      won = l.grid[y][x] === 'H' && !waiting.size;
    }
    expect(won, `puzzle ${n + 1} is solved`).toBe(true);
  }
});

test('the first puzzle: a wrong program says why, a right one opens the next', async ({ page }) => {
  await page.goto('./play/#drive');
  test.skip(!(await page.evaluate(() => document.createElement('canvas').getContext('webgl2'))), 'no WebGL here');
  await page.locator('[data-add=L]').click({ timeout: 20000 });
  await page.locator('[data-add=F]').click();
  await page.locator('#drive-go').click();
  await expect(page.locator('#drive-say')).toContainText('no road there', { timeout: 20000 });
  await page.locator('#drive-clear').click();
  for (let i = 0; i < 3; i++) await page.locator('[data-add=F]').click();
  await page.locator('#drive-go').click();
  await expect(page.locator('#drive-say')).toContainText('Everyone’s at school', { timeout: 20000 });
  await page.locator('#drive-next').click();
  await expect(page.locator('[data-level="1"]')).toHaveAttribute('aria-current', 'true');
});

test('carrom: two people take turns with the keyboard', async ({ page }) => {
  await page.goto('./play/#carrom');
  await page.locator('.modes label', { hasText: 'A friend here' }).click();
  await expect(page.locator('#carrom-a')).toHaveClass(/on/);
  await page.locator('#carrom-slide').fill('-1');
  await page.locator('#carrom-board').focus();
  // straight up the side at low power: nothing is there to pot
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.locator('#carrom-say')).toContainText('Player 2’s turn', { timeout: 20000 });
  await expect(page.locator('#carrom-b')).toHaveClass(/on/);
});

test('carrom: the computer takes its shot', async ({ page }) => {
  await page.goto('./play/#carrom');
  await page.locator('#carrom-slide').fill('-1');
  await page.locator('#carrom-board').focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.locator('#carrom-say')).toContainText('The computer is aiming', { timeout: 20000 });
  await expect(page.locator('#carrom-say')).toContainText(/Your turn|goes again|coin comes back/, { timeout: 25000 });
});

test('the fuchka stall serves a customer, and a wrong filling costs time', async ({ page }) => {
  await page.goto('./play/#fuchka');
  await page.locator('#fuchka-go').click();
  await page.waitForTimeout(200);
  await page.locator('[data-item=Tok]').click();
  await expect(page.locator('#fuchka-say')).toContainText('Not tok yet');
  for (let left = await page.locator('#fuchka-order li').count(); left > 0; left--) {
    const next = await page.locator('#fuchka-order li:not(.done)').first().textContent();
    await page.locator(`[data-item="${next}"]`).click();
  }
  await expect(page.locator('#fuchka-plates')).toHaveText('1');
});

test('the booth changes camera, frame and shape', async ({ page }) => {
  await page.goto('./booth/');
  test.skip(!(await page.evaluate(() => document.createElement('canvas').getContext('webgl2'))), 'no WebGL here');
  await page.locator('#use-pegs').click();
  await expect(page.locator('#step-booth')).toBeVisible({ timeout: 20000 });
  const look = (s: string) => page.locator(s).evaluate((c: HTMLCanvasElement) => c.toDataURL().length);
  const before = await look('#body');
  await page.locator('.pic', { hasText: 'Old studio' }).click();
  expect(await look('#body')).not.toBe(before);
  await page.locator('#snap').click();
  await expect(page.locator('#step-result')).toBeVisible({ timeout: 40000 });
  const size = () => page.locator('#strip').evaluate((c: HTMLCanvasElement) => [c.width, c.height]);
  expect(await size()).toEqual([720, 1874]);
  await page.locator('#step-result .choice', { hasText: 'Square' }).click();
  expect(await size()).toEqual([1440, 1440]);
  const red = await look('#strip');
  await page.locator('.pic', { hasText: 'Kantha stitch' }).click();
  expect(await look('#strip')).not.toBe(red);
});

test('every rickshaw design repaints the sticker', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await expect(page.locator('.design')).toHaveCount(8);
  const seen = new Set<string>();
  for (const d of await page.locator('.design').all()) { await d.click(); seen.add(await page.locator('#sticker-canvas').evaluate((c: HTMLCanvasElement) => c.toDataURL())); }
  expect(seen.size).toBe(8);
});

const slowCamera = () => {
  const streams: MediaStream[] = [];
  Object.assign(window, { streams });
  navigator.mediaDevices.getUserMedia = async () => {
    await new Promise((r) => setTimeout(r, 400));
    const c = document.createElement('canvas'), g = c.getContext('2d')!;
    c.width = 640; c.height = 480;
    setInterval(() => { g.fillStyle = `hsl(${Date.now() % 360} 80% 60%)`; g.fillRect(0, 0, 640, 480); }, 60);
    const s = c.captureStream(15);
    streams.push(s);
    return s;
  };
};

test.describe('camera', () => {
  const live = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as { streams: MediaStream[] }).streams.map((s) => s.getTracks()[0].readyState));

  test('tapping the camera button twice never leaves a camera on', async ({ page }) => {
    await page.addInitScript(slowCamera);
    await page.goto('./booth/');
    await page.evaluate(() => { const b = document.querySelector<HTMLElement>('#use-camera')!; b.click(); b.click(); });
    await expect(page.locator('#step-booth')).toBeVisible();
    await expect.poll(async () => (await live(page)).sort()).toEqual(['ended', 'live']);
    await page.locator('#leave').click();
    expect(await live(page)).toEqual(['ended', 'ended']);
  });

  test('choosing peg people while the camera is being asked for keeps the camera off', async ({ page }) => {
    await page.addInitScript(slowCamera);
    await page.goto('./booth/');
    await page.evaluate(() => { document.querySelector<HTMLElement>('#use-camera')!.click(); document.querySelector<HTMLElement>('#use-pegs')!.click(); });
    await expect.poll(() => live(page)).toEqual(['ended']);
    await expect(page.locator('#step-booth')).toBeVisible({ timeout: 20000 });
    expect(await page.locator('.pegs-only').first().evaluate((e: HTMLElement) => e.hidden)).toBe(false);
  });

  test('a camera that stops by itself says so', async ({ page }) => {
    await page.addInitScript(slowCamera);
    await page.goto('./booth/');
    await page.locator('#use-camera').click();
    await expect(page.locator('#step-booth')).toBeVisible();
    await page.evaluate(() => { (window as unknown as { streams: MediaStream[] }).streams[0].getTracks()[0].dispatchEvent(new Event('ended')); });
    await expect(page.locator('#start-status')).toContainText('The camera stopped');
    expect(await live(page)).toEqual(['ended']);
  });
});

test('fuchka: leaving just after serving someone does not lose the next customer', async ({ page }) => {
  await page.goto('./play/#fuchka');
  await page.locator('#fuchka-go').click();
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const order = [...document.querySelectorAll('#fuchka-order li')].map((li) => li.textContent);
    for (const item of order) document.querySelector<HTMLElement>(`[data-item="${item}"]`)!.click();
    location.hash = '#clock';
  });
  await expect(page.locator('#fuchka-plates')).toHaveText('1');
  await expect(page.locator('#game-clock')).toBeVisible();
  await page.waitForTimeout(600);
  await page.evaluate(() => { location.hash = '#fuchka'; });
  await page.locator('#fuchka-go').click();
  await expect(page.locator('#fuchka-order .done')).toHaveCount(0);
  await expect(page.locator('#fuchka-order li').first()).toBeVisible();
});

test('the clock hears the keyboard after a finger slides off, and leaving resets it', async ({ page }) => {
  await page.goto('./play/#clock');
  const go = page.locator('#clock-go');
  await expect(go).toBeEnabled();
  await expect(page.locator('.clock-grid')).not.toHaveAttribute('inert', '');
  await go.hover();
  await page.mouse.down();
  await expect(go).toHaveText('Stop!');
  await page.mouse.move(5, 5);
  await page.mouse.up();
  await go.press('Enter');
  await expect(go).toHaveText('Try again');
  await go.press('Enter');
  await expect(go).toHaveText('Stop!');
  await page.evaluate(() => { location.hash = '#find'; });
  await expect(go).toHaveText('Start');
  await expect(page.locator('#clock-note')).toHaveText('');
});

test('carrom waits while you are away and carries on when you return', async ({ page }) => {
  await page.goto('./play/#carrom');
  await expect(page.locator('.carrom-grid')).not.toHaveAttribute('inert', '');
  await page.locator('#carrom-board').press('Enter');
  await page.evaluate(() => { location.hash = '#clock'; });
  await expect(page.locator('#game-clock')).toBeVisible();
  const said = await page.locator('#carrom-say').textContent();
  await page.waitForTimeout(3500);
  await expect(page.locator('#carrom-say')).toHaveText(said!);
  await page.evaluate(() => { location.hash = '#carrom'; });
  await expect(page.locator('#carrom-say')).not.toHaveText(said!, { timeout: 15000 });
});

test('find the district: the name and the whole map fit together on a phone, either way up', async ({ page }) => {
  for (const [width, height] of [[390, 844], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await page.goto('./play/');
    await page.goto('./play/#find');
    await page.locator('#find-go').click();
    await page.waitForTimeout(300);
    const [map, name] = [(await page.locator('#find-map').boundingBox())!, (await page.locator('#find-ask').boundingBox())!];
    expect(map.y, `map top at ${width}`).toBeGreaterThanOrEqual(60);
    expect(map.y + map.height, `map bottom at ${width}`).toBeLessThanOrEqual(height);
    expect(name.y, `name at ${width}`).toBeGreaterThanOrEqual(60);
    expect(name.y + name.height).toBeLessThanOrEqual(height);
  }
});

test('on a sideways phone a game fits the screen when it starts and when you come back to it', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('./play/#fuchka');
  await expect(page.locator('#game-fuchka [inert]')).toHaveCount(0);
  await page.evaluate(() => { scrollTo(0, 18); document.querySelector<HTMLButtonElement>('#fuchka-go')!.click(); }); // the fillings fit from here, the order does not
  const fits = async () => { for (const part of ['#fuchka-time', '#fuchka-order', '[data-item=Potato]', '[data-item=Tok]']) await expect(page.locator(part)).toBeInViewport({ ratio: 1 }); };
  await fits();
  const go = (id: string) => page.evaluate((h) => { location.hash = h; }, id);
  await go('');
  await expect(page.locator('#hall')).toBeVisible();
  await go('fuchka');
  await page.getByRole('button', { name: 'Carry on' }).click();
  await fits();
  await expect(page.locator('#fuchka-say')).not.toHaveText('Paused.');
  await go('find');
  await page.locator('#find-go').click();
  await expect(page.locator('#find-map')).toBeInViewport({ ratio: 0.99 });
  await go('');
  await expect(page.locator('#hall')).toBeVisible();
  await go('find');
  await expect(page.locator('#find-map')).toBeInViewport({ ratio: 0.99 });
  await expect(page.locator('#find-ask')).toBeInViewport({ ratio: 1 });
  await go('drive');
  await expect(page.locator('#game-drive [inert]')).toHaveCount(0, { timeout: 30_000 });
  await expect(page.locator('#drive-go')).toBeInViewport({ ratio: 1 });
});

test('the booth never scrolls sideways on a narrow phone', async ({ page }) => {
  for (const width of [320, 344, 360, 390]) {
    await page.setViewportSize({ width, height: 640 });
    await page.goto('./booth/');
    await page.locator('#use-pegs').click();
    await expect(page.locator('#step-booth')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `at ${width}`).toBeLessThanOrEqual(0);
  }
});

test('a retake that cannot start the camera keeps the strip you already have', async ({ page }) => {
  await page.addInitScript(slowCamera);
  await page.goto('./booth/');
  await page.locator('#use-camera').click();
  await page.locator('#snap').click();
  await expect(page.locator('#step-result')).toBeVisible({ timeout: 20_000 });
  await page.evaluate(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('busy', 'NotReadableError')); });
  for (let i = 0; i < 2; i++) {
    await page.locator('#again').click();
    await expect(page.locator('#save-status')).toContainText('The camera didn’t start');
    await expect(page.locator('#strip')).toBeVisible();
  }
  const saved = page.waitForEvent('download');
  await page.locator('#save').click();
  await saved;
});

test('a new round takes back the last round’s score card', async ({ page }) => {
  await page.goto('./play/#clock');
  const save = page.locator('#game-clock [data-save]'), button = page.locator('#clock-go');
  await expect(page.locator('#game-clock [inert]')).toHaveCount(0);
  await button.click();
  await button.click();
  await expect(save).toBeVisible();
  await button.click();
  await expect(save).toBeHidden();
  await button.click();
  await expect(save).toBeVisible();
});

/** A camera whose picture is red on its left half and blue on its right. */
const twoTone = () => {
  navigator.mediaDevices.getUserMedia = async () => {
    const c = document.createElement('canvas'), g = c.getContext('2d')!;
    c.width = 640; c.height = 480;
    setInterval(() => { g.fillStyle = '#f00'; g.fillRect(0, 0, 320, 480); g.fillStyle = '#00f'; g.fillRect(320, 0, 320, 480); }, 60);
    return c.captureStream(15);
  };
};
const pixel = (sel: string, x: number, y: number) => `(() => { const c = document.querySelector('${sel}'); return [...c.getContext('2d').getImageData(c.width * ${x}, c.height * ${y}, 1, 1).data].slice(0, 3); })()`;

test('the booth mirrors the live picture but prints it the right way round', async ({ page }) => {
  await page.addInitScript(twoTone);
  await page.goto('./booth/');
  await page.locator('#use-camera').click();
  await expect.poll(async () => (await page.evaluate<number[]>(pixel('#view', 0.2, 0.5)))[2]).toBeGreaterThan(200);
  await page.locator('#snap').click();
  await expect(page.locator('#step-result')).toBeVisible({ timeout: 20000 });
  expect((await page.evaluate<number[]>(pixel('#strip', 0.25, 0.2)))[0]).toBeGreaterThan(200);
  expect((await page.evaluate<number[]>(pixel('#strip', 0.75, 0.2)))[2]).toBeGreaterThan(200);
});

test('the booth countdown can be stopped, and one photo can be taken again without losing the strip', async ({ page }) => {
  await page.addInitScript(twoTone);
  await page.goto('./booth/');
  await page.locator('#use-camera').click();
  const snap = page.locator('#snap'), count = page.locator('#count');
  await snap.click();
  await expect(count).toHaveText('3');
  await snap.click();
  await expect(count).toBeEmpty();
  await expect(snap).toHaveText('Take three photos');
  await snap.click();
  await expect(page.locator('#step-result')).toBeVisible({ timeout: 20000 });
  const print = () => page.evaluate(() => document.querySelector<HTMLCanvasElement>('#strip')!.toDataURL()), before = await print();

  await page.getByRole('button', { name: 'Photo 2' }).click();
  await expect(snap).toHaveText('Take photo 2 again');
  await page.locator('#leave').click();
  await expect(page.locator('#step-result')).toBeVisible();
  expect(await print()).toBe(before);

  await page.getByRole('button', { name: 'Photo 2' }).click();
  await page.getByText('Props', { exact: true }).click();
  await page.locator('[data-prop]').first().click();
  await snap.click();
  await expect(page.locator('#step-result')).toBeVisible({ timeout: 15000 });
  const row = (y: number) => page.evaluate(async ([a, at]) => {
    const old = new Image(); old.src = a as string; await old.decode();
    const c = document.querySelector<HTMLCanvasElement>('#strip')!, o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d')!.drawImage(old, 0, 0);
    const cut = (k: HTMLCanvasElement) => k.getContext('2d')!.getImageData(60, c.height * (at as number), 600, 300).data, p = cut(c), q = cut(o);
    return p.reduce((n, v, i) => n + (Math.abs(v - q[i]) > 60 ? 1 : 0), 0);
  }, [before, y] as const);
  expect(await row(0.15)).toBe(0);
  expect(await row(0.42)).toBeGreaterThan(500);
});

test('on a sideways phone the whole carrom board, the striker slider and the score fit together', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('./play/#carrom');
  await expect(page.locator('#game-carrom [inert]')).toHaveCount(0);
  for (const id of ['#carrom-board', '#carrom-slide', '#carrom-say']) await expect(page.locator(id)).toBeInViewport({ ratio: 1 });
});

test('rickshaw rush: eighteen flowers fill the bell, it rings once, and Pause works by touch', async ({ page }) => {
  test.setTimeout(120000);
  // with this, every row opens the right-hand lane and lines it with flowers
  await page.addInitScript(() => { Math.random = () => 0.99; });
  await page.setViewportSize({ width: 480, height: 640 });
  await page.goto('./play/#rush');
  await page.locator('#rush-play').click({ timeout: 30000 });
  await page.keyboard.press('ArrowRight');
  const bell = page.locator('#rush-bell');
  await expect(bell).toBeDisabled();
  // the flowers can be seen, not only collected: orange on the grey road, in the lane they fill
  await expect.poll(async () => {
    const shot = (await page.locator('#rush-canvas').screenshot()).toString('base64');
    return page.evaluate(async (data) => {
      const i = new Image(); i.src = `data:image/png;base64,${data}`; await i.decode();
      const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
      const g = c.getContext('2d')!; g.drawImage(i, 0, 0);
      const d = g.getImageData(i.width * 0.53, i.height * 0.3, i.width * 0.12, i.height * 0.25).data;
      let n = 0;
      for (let k = 0; k < d.length; k += 4) if (d[k] > 190 && d[k + 1] > 70 && d[k + 1] < 200 && d[k + 2] < 90) n++;
      return n;
    }, shot);
  }, { timeout: 20000 }).toBeGreaterThan(40);
  await expect(bell).toBeEnabled({ timeout: 80000 });
  await bell.click();
  await expect(bell).toBeDisabled();
  await page.locator('#rush-pause').click();
  await expect(page.locator('#rush-say')).toHaveText('Paused.');
  await expect(page.locator('#rush-pause')).toBeHidden();
  await expect(page.locator('#rush-play')).toBeFocused();
});

test('the booth switches between two webcams that do not say which way they face', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { opened: string[]; gone: string };
    w.opened = [];
    w.gone = '';
    const ids = ['desk', 'lid'];
    navigator.mediaDevices.enumerateDevices = async () => ids.map((deviceId) => ({ deviceId, kind: 'videoinput', label: deviceId, groupId: '' }) as MediaDeviceInfo);
    navigator.mediaDevices.getUserMedia = async (ask) => {
      const want = ((ask?.video as MediaTrackConstraints).deviceId as ConstrainDOMStringParameters | undefined)?.exact as string | undefined, id = want ?? 'desk', c = document.createElement('canvas');
      if (id === w.gone) throw new DOMException('', 'OverconstrainedError');
      w.opened.push(id);
      c.width = 640; c.height = 480;
      setInterval(() => c.getContext('2d')!.fillRect(0, 0, 640, 480), 60);
      const s = c.captureStream(15);
      s.getVideoTracks()[0].getSettings = () => ({ deviceId: id });
      return s;
    };
  });
  await page.goto('./booth/');
  await page.locator('#use-camera').click();
  const other = page.locator('#turn-round'), opened = () => page.evaluate(() => (window as unknown as { opened: string[] }).opened);
  await other.click();
  await expect.poll(opened).toEqual(['desk', 'lid']);
  await other.click();
  await expect.poll(opened).toEqual(['desk', 'lid', 'desk']);
  await expect(other).toBeVisible();
  // the second webcam is unplugged: the booth says so, and the next try opens the one that is left
  await page.evaluate(() => { (window as unknown as { gone: string }).gone = 'lid'; });
  await other.click();
  await expect(page.locator('#start-status')).toContainText('didn’t start');
  await page.locator('#use-camera').click();
  await expect.poll(opened).toEqual(['desk', 'lid', 'desk', 'desk']);
  await expect(page.locator('#step-booth')).toBeVisible();
  await page.locator('#leave').click();
  await page.locator('#use-pegs').click();
  await expect(page.locator('#step-booth')).toBeVisible({ timeout: 20000 });
  await expect(other).toBeHidden();
});

test('the carrom header stays on screen in short windows', async ({ page }) => {
  for (const [width, height] of [[640, 560], [640, 360], [667, 375], [740, 540], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await page.goto('./play/#carrom');
    await page.reload();
    await expect(page.locator('#game-carrom [inert]')).toHaveCount(0);
    for (const e of await page.locator('#game-carrom .game-head :is(h1, a, button):visible').all()) {
      const b = (await e.boundingBox())!;
      expect(b.x + b.width, `${width}x${height}`).toBeLessThanOrEqual(width);
      expect(await e.evaluate((n) => n.scrollWidth - n.clientWidth), `${width}x${height}`).toBeLessThanOrEqual(1);
    }
    await expect(page.locator('#carrom-board')).toBeInViewport({ ratio: 1 });
    await page.screenshot({ path: `test-results/carrom-${width}x${height}.png` });
  }
});

test('rickshaw rush: one fast swipe crosses two lanes and a short one crosses one', async ({ page }) => {
  await page.goto('./play/#rush');
  await page.locator('#rush-play').click({ timeout: 30000 });
  const side = () => page.evaluate(() => document.querySelector<HTMLCanvasElement>('#rush-canvas')!.dataset.lane);
  const swipe = async (by: number) => {
    const b = (await page.locator('#rush-canvas').boundingBox())!, x = b.x + b.width / 2, y = b.y + b.height / 2;
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + by, y); await page.mouse.up();
  };
  await swipe(-60);
  expect(await side()).toBe('0');
  await swipe(200);
  expect(await side()).toBe('2');
  await swipe(-60);
  expect(await side()).toBe('1');
});

test('a retake cut short keeps the strip, every layout fits small screens, and throwing it away starts fresh', async ({ page }) => {
  test.setTimeout(90000);
  await page.addInitScript(twoTone);
  await page.addInitScript(() => {
    const ask = navigator.mediaDevices.getUserMedia, w = window as unknown as { track: MediaStreamTrack };
    navigator.mediaDevices.getUserMedia = async (c) => { const s = await ask.call(navigator.mediaDevices, c); w.track = s.getTracks()[0]; return s; };
  });
  await page.goto('./booth/');
  await page.locator('#use-camera').click();
  const snap = page.locator('#snap'), result = page.locator('#step-result'), said = page.locator('#save-status');
  await snap.click();
  await expect(result).toBeVisible({ timeout: 20000 });
  const print = () => page.evaluate(() => document.querySelector<HTMLCanvasElement>('#strip')!.toDataURL()), before = await print();

  await page.getByRole('button', { name: 'Photo 1' }).click();
  await snap.click();
  await expect(page.locator('#count')).toHaveText('3');
  await page.evaluate(() => (window as unknown as { track: MediaStreamTrack }).track.dispatchEvent(new Event('ended')));
  await expect(result).toBeVisible();
  await expect(said).toContainText('The camera stopped');
  await page.getByRole('button', { name: 'Photo 1' }).click();
  await expect(page.locator('#step-booth')).toBeVisible();
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await expect(result).toBeVisible();
  await expect(said).toContainText('turned off');
  expect(await page.evaluate(() => (window as unknown as { track: MediaStreamTrack }).track.readyState)).toBe('ended');
  await page.evaluate(() => Object.defineProperty(document, 'hidden', { value: false, configurable: true }));
  await page.waitForTimeout(3500);
  expect(await print()).toBe(before);

  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1280, 800]]) {
    await page.setViewportSize({ width, height });
    for (const i of [0, 1, 2]) {
      await page.locator('[name=layout]').nth(i).check({ force: true });
      const m = await page.evaluate(() => { const c = document.querySelector<HTMLCanvasElement>('#strip')!; return { skew: (c.offsetWidth / c.offsetHeight) / (c.width / c.height), over: document.documentElement.scrollWidth - innerWidth }; });
      expect(Math.abs(m.skew - 1), `layout ${i} at ${width}x${height}`).toBeLessThan(0.02);
      expect(m.over, `layout ${i} at ${width}x${height}`).toBeLessThanOrEqual(0);
    }
  }
  await page.locator('#start-over').click();
  await page.locator('#use-camera').click();
  await expect(snap).toHaveText('Take three photos');
});

test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test('lifting one finger after a pinch leaves the prop where it is, and the other finger still drags it', async ({ page }) => {
    await page.addInitScript(() => {
      navigator.mediaDevices.getUserMedia = async () => {
        const c = document.createElement('canvas'); c.width = 640; c.height = 480;
        setInterval(() => { const g = c.getContext('2d')!; g.fillStyle = '#00f'; g.fillRect(0, 0, 640, 480); }, 60);
        return c.captureStream(15);
      };
    });
    await page.goto('./booth/');
    await page.locator('#use-camera').click();
    await page.getByText('Props', { exact: true }).click();
    await page.locator('[data-prop]').first().click();
    await page.locator('#view').scrollIntoViewIfNeeded();
    const middle = () => page.evaluate(() => {
      const c = document.querySelector<HTMLCanvasElement>('#view')!, d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
      let n = 0, x = 0, y = 0;
      for (let i = 0; i < d.length; i += 16) if (d[i] > 120) { n++; x += (i / 4) % c.width; y += Math.floor(i / 4 / c.width); }
      return { x: x / n, y: y / n };
    });
    await page.waitForTimeout(400);
    const b = (await page.locator('#view').boundingBox())!, at = await middle(), k = b.width / 960;
    const cx = b.x + at.x * k, cy = b.y + at.y * k;
    // the browser's own touch emulation can't lift one finger of two, so the events are sent by hand
    await page.evaluate(() => { document.querySelector('#view')!.setPointerCapture = () => {}; });
    const finger = async (type: string, pointerId: number, x: number) => {
      await page.evaluate(([t, id, px, py]) => document.querySelector('#view')!.dispatchEvent(new PointerEvent(t as string, { pointerId: id as number, clientX: px as number, clientY: py as number, bubbles: true })), [type, pointerId, x, cy] as const);
      await page.waitForTimeout(150);
    };
    await finger('pointerdown', 1, cx);
    await finger('pointerdown', 2, cx + 40);
    await finger('pointermove', 2, cx + 55);
    const pinched = await middle();
    await finger('pointerup', 1, cx);
    const lifted = await middle();
    expect(Math.hypot(lifted.x - pinched.x, lifted.y - pinched.y)).toBeLessThan(8);
    await finger('pointermove', 2, cx + 25);
    const dragged = await middle();
    expect(Math.abs(dragged.x - lifted.x + 30 / k)).toBeLessThan(14);
    await finger('pointerup', 2, cx + 25);
    await page.locator('#remove').click();
    await expect(page.locator('#view')).toBeFocused();
  });
});

test('floating words stay on a phone screen, and full-screen carrom shows the whole board on a sideways phone', async ({ page }) => {
  test.setTimeout(90000);
  await page.addInitScript(() => {
    Math.random = () => 0.99;
    const w = window as unknown as { words: { text: string; left: number; right: number }[] }, fill = CanvasRenderingContext2D.prototype.fillText;
    w.words = [];
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y) {
      if (this.canvas.className === 'fx') { const half = this.measureText(text).width / 2; w.words.push({ text, left: x - half, right: x + half }); }
      fill.call(this, text, x, y);
    };
  });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('./play/#rush');
  await page.locator('#rush-play').click({ timeout: 30000 });
  await page.keyboard.press('ArrowRight');
  const words = () => page.evaluate(() => (window as unknown as { words: { text: string; left: number; right: number }[] }).words);
  await expect.poll(async () => (await words()).some((w) => /^[A-Z][a-z]{3}/.test(w.text)), { timeout: 50000 }).toBe(true);
  await page.waitForTimeout(500);
  for (const w of await words()) { expect(w.left, w.text).toBeGreaterThanOrEqual(0); expect(w.right, w.text).toBeLessThanOrEqual(320); }

  for (const [width, height] of [[844, 390], [667, 375]]) {
    await page.setViewportSize({ width, height });
    await page.goto('./play/#carrom');
    await page.reload();
    await expect(page.locator('#game-carrom [inert]')).toHaveCount(0);
    await page.locator('#game-carrom [data-full]').click();
    await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
    await expect(page.locator('#carrom-board')).toBeInViewport({ ratio: 1 });
    await page.screenshot({ path: `test-results/full-${width}.png` });
    await page.evaluate(() => document.exitFullscreen());
  }
  await page.goto('./play/#rush');
  await page.reload();
  await page.locator('#rush-play:not([disabled])').waitFor({ timeout: 30000 });
  await page.locator('#game-rush [data-full]').click();
  await page.locator('#rush-play').click();
  for (const id of ['[data-steer="-1"]', '#rush-jump', '#rush-bell', '[data-steer="1"]']) await expect(page.locator(id)).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: 'test-results/full-rush.png' });
});
