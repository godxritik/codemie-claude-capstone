import { test, expect } from '@playwright/test';

const KEY = 'timetable-theme';
const BG = { dark: 'rgb(28, 33, 39)', light: 'rgb(246, 243, 236)' };
const iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const toggle = (page) => page.getByRole('button', { name: 'Dark theme' });
const theme = (page) => page.evaluate(() => document.documentElement.getAttribute('data-theme'));
const bodyBg = (page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

async function seed(request, items) {
  const date = iso();
  const list = await (await request.get(`/api/entries?date=${date}`)).json();
  for (const e of list) await request.delete(`/api/entries/${e.id}`);
  let h = 6;
  for (const [title, category] of items) {
    const hh = String(h).padStart(2, '0');
    const r = await request.post('/api/entries', { data: { date, title, start: `${hh}:00`, end: `${hh}:30`, category } });
    expect(r.status()).toBe(201);
    h += 1;
  }
}

// Set the theme through the real UI so the app state, html attribute and storage stay consistent.
async function useTheme(page, want) {
  await expect(toggle(page)).toBeVisible();
  if ((await theme(page)) !== want) await toggle(page).click();
  await expect.poll(() => theme(page)).toBe(want);
  await expect(page.locator('html.theme-switching')).toHaveCount(0);
}

// WCAG 2.1 contrast of an element's text colour over its composited ancestor backgrounds.
async function contrast(locator) {
  return locator.evaluate((el) => {
    const parse = (s) => {
      const n = s.match(/-?\d*\.?\d+/g).map(Number);
      if (s.startsWith('color(')) return [n[0] * 255, n[1] * 255, n[2] * 255, n.length > 3 ? n[3] : 1];
      return [n[0], n[1], n[2], n.length > 3 ? n[3] : 1];
    };
    const over = (top, base) => {
      const a = top[3];
      return [0, 1, 2].map((i) => top[i] * a + base[i] * (1 - a)).concat(1);
    };
    const chain = [];
    for (let n = el; n; n = n.parentElement) chain.unshift(n);
    let bg = [255, 255, 255, 1];
    for (const n of chain) {
      const c = parse(getComputedStyle(n).backgroundColor);
      if (c[3] > 0) bg = over(c, bg);
    }
    const fg = over(parse(getComputedStyle(el).color), bg);
    const lum = (c) => {
      const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    };
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
    return (a + 0.05) / (b + 0.05);
  });
}

test.use({ colorScheme: 'dark' });

test.beforeEach(async ({ page, request }) => {
  await seed(request, [['Plan sprint', 'work']]);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
});

test('AC1 TC-1 toggle is visible in day and week view', async ({ page }) => {
  await page.goto('/');
  await expect(toggle(page)).toBeVisible();
  await page.getByRole('button', { name: 'Week', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Week', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(toggle(page)).toBeVisible();
});

test('AC2 TC-2 click switches theme without reload', async ({ page }) => {
  await page.goto('/');
  await expect(toggle(page)).toBeVisible();
  expect(await theme(page)).toBe('dark');
  expect(await bodyBg(page)).toBe(BG.dark);
  await page.evaluate(() => { window.__noReload = 1; });
  await toggle(page).click();
  await expect.poll(() => theme(page)).toBe('light');
  await expect.poll(() => bodyBg(page)).toBe(BG.light);
  expect(await page.evaluate(() => window.__noReload)).toBe(1);
});

test('AC3 TC-3 second click switches back', async ({ page }) => {
  await page.goto('/');
  await toggle(page).click();
  await expect.poll(() => theme(page)).toBe('light');
  await toggle(page).click();
  await expect.poll(() => theme(page)).toBe('dark');
  await expect.poll(() => bodyBg(page)).toBe(BG.dark);
});

test('AC4 TC-4 Enter and Space toggle and focus ring is visible', async ({ page }) => {
  await page.goto('/');
  await expect(toggle(page)).toBeVisible();
  let focused = false;
  for (let i = 0; i < 20 && !focused; i++) {
    await page.keyboard.press('Tab');
    focused = await toggle(page).evaluate((el) => el === document.activeElement);
  }
  expect(focused).toBe(true);
  const ring = () => toggle(page).evaluate((el) => getComputedStyle(el).boxShadow);
  expect(await ring()).not.toBe('none');
  await page.keyboard.press('Enter');
  await expect.poll(() => theme(page)).toBe('light');
  expect(await ring()).not.toBe('none');
  await page.keyboard.press('Space');
  await expect.poll(() => theme(page)).toBe('dark');
});

test('AC5 TC-5 aria-pressed matches active theme', async ({ page }) => {
  await page.goto('/');
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
  await toggle(page).click();
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
  await toggle(page).click();
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true');
});

test('AC6 TC-6 theme survives reload', async ({ page }) => {
  await page.goto('/');
  await toggle(page).click();
  await expect.poll(() => theme(page)).toBe('light');
  await page.reload();
  expect(await theme(page)).toBe('light');
  expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBe('light');
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
  await toggle(page).click();
  await page.reload();
  expect(await theme(page)).toBe('dark');
  expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBe('dark');
});

test.describe('OS light', () => {
  test.use({ colorScheme: 'light' });

  test('AC6 TC-7 nothing is stored until the user clicks', async ({ page }) => {
    await page.goto('/');
    await expect(toggle(page)).toBeVisible();
    expect(await theme(page)).toBe('light');
    expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBeNull();
    await page.reload();
    expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBeNull();
  });

  test('AC7 TC-9 first visit follows OS light preference', async ({ page }) => {
    await page.goto('/');
    await expect(toggle(page)).toBeVisible();
    expect(await theme(page)).toBe('light');
    await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false');
  });

  test('AC7 TC-12 tampered stored value is ignored', async ({ page }) => {
    await page.addInitScript((k) => localStorage.setItem(k, 'blue'), KEY);
    await page.goto('/');
    await expect(toggle(page)).toBeVisible();
    expect(await theme(page)).toBe('light');
  });

  test('AC7 TC-13 theme is painted before JavaScript runs', async ({ page }) => {
    await page.route('**/assets/*.js', (r) => r.abort());
    await page.goto('/');
    await expect.poll(() => theme(page)).toBe('light');
    await expect.poll(() => bodyBg(page)).toBe(BG.light);
  });
});

test('AC6 TC-8 toggle works when storage is unavailable', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException('quota', 'QuotaExceededError'); };
  });
  await page.goto('/');
  await toggle(page).click();
  await expect.poll(() => theme(page)).toBe('light');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await page.reload();
  expect(await theme(page)).toBe('dark');
  expect(errors).toEqual([]);
});

test.describe('OS no preference', () => {
  // Chromium reports prefers-color-scheme: light for 'no-preference', so a browser with no colour-scheme signal is simulated
  // by making every prefers-color-scheme query report no match.
  test('AC7 TC-10 first visit without OS preference uses dark', async ({ page }) => {
    await page.addInitScript(() => {
      const orig = window.matchMedia.bind(window);
      window.matchMedia = (q) => (/prefers-color-scheme/.test(q) ? { ...orig('not all'), media: q, matches: false } : orig(q));
    });
    await page.goto('/');
    await expect(toggle(page)).toBeVisible();
    expect(await theme(page)).toBe('dark');
  });
});

test('AC7 TC-11 stored value beats OS preference', async ({ page }) => {
  await page.addInitScript((k) => localStorage.setItem(k, 'light'), KEY);
  await page.goto('/');
  await expect(toggle(page)).toBeVisible();
  expect(await theme(page)).toBe('light');
  expect(await bodyBg(page)).toBe(BG.light);
});

for (const t of ['dark', 'light']) {
  test(`AC8 TC-14 native controls follow color-scheme (${t})`, async ({ page }) => {
    await page.goto('/');
    await useTheme(page, t);
    for (const sel of ['input[type="date"]', 'input[type="time"]', 'select']) {
      const cs = await page.locator(sel).first().evaluate((el) => getComputedStyle(el).colorScheme);
      expect(cs, sel).toBe(t);
    }
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe(t);
  });

  test(`AC8 TC-15 body and control text meets 4.5:1 (${t})`, async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Plan sprint')).toBeVisible();
    await useTheme(page, t);
    const targets = {
      heading: page.getByRole('heading', { name: 'My Day Timetable' }),
      'entry title': page.getByText('Plan sprint'),
      'entry time': page.getByText('06:00–06:30'),
      'form label': page.locator('label', { hasText: 'Title' }).first(),
    };
    for (const [name, loc] of Object.entries(targets)) {
      expect(await contrast(loc), `${name} (${t})`).toBeGreaterThanOrEqual(4.5);
    }
  });

  test(`AC8 TC-19 toggle label meets 4.5:1 (${t})`, async ({ page }) => {
    await page.goto('/');
    await useTheme(page, t);
    await page.mouse.move(0, 0);
    expect(await contrast(toggle(page))).toBeGreaterThanOrEqual(4.5);
  });

  test(`AC10 TC-21 toggle is hidden in print (${t})`, async ({ page }) => {
    await page.goto('/');
    await useTheme(page, t);
    await page.emulateMedia({ media: 'print' });
    await expect(toggle(page)).toBeHidden();
  });

  test(`AC10 TC-22 print is light (${t})`, async ({ page }) => {
    await page.goto('/');
    await useTheme(page, t);
    await page.emulateMedia({ media: 'print' });
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe('light');
    expect(await page.evaluate(() => getComputedStyle(document.body).color)).toBe('rgb(0, 0, 0)');
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(255, 255, 255)');
  });
}

test('AC8 TC-16 Work chip text meets 4.5:1 in light theme', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Plan sprint')).toBeVisible();
  await useTheme(page, 'light');
  const chip = page.locator('li', { hasText: 'Plan sprint' }).getByText('Work', { exact: true });
  expect(await contrast(chip)).toBeGreaterThanOrEqual(4.5);
});

test('AC8 TC-17 other category chips meet 4.5:1 in both themes', async ({ page, request }) => {
  const cats = [['Study item', 'study', 'Study'], ['Health item', 'health', 'Health'], ['Personal item', 'personal', 'Personal'],
    ['Break item', 'break', 'Break'], ['General item', 'general', 'General']];
  await seed(request, cats.map(([t, c]) => [t, c]));
  await page.goto('/');
  await expect(page.getByText('General item')).toBeVisible();
  for (const t of ['dark', 'light']) {
    await useTheme(page, t);
    for (const [title, , label] of cats) {
      const chip = page.locator('li', { hasText: title }).getByText(label, { exact: true });
      expect.soft(await contrast(chip), `${label} chip (${t})`).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test('AC8 TC-18 Day Planner eyebrow meets 4.5:1 in light theme', async ({ page }) => {
  await page.goto('/');
  await useTheme(page, 'light');
  expect(await contrast(page.getByText('Day Planner', { exact: true }))).toBeGreaterThanOrEqual(4.5);
});

test('AC9 TC-20 no colour transition runs under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(toggle(page)).toBeVisible();
  await toggle(page).hover();
  await expect.poll(() => page.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSTransition).length)).toBe(0);
  await page.evaluate(() => {
    window.__tr = 0;
    document.addEventListener('transitionrun', () => { window.__tr += 1; }, true);
  });
  await toggle(page).click();
  await expect.poll(() => theme(page)).toBe('light');
  await expect(page.locator('html.theme-switching')).toHaveCount(0);
  await page.waitForTimeout(300); // let any late transition start (negative assertion window)
  expect(await page.evaluate(() => window.__tr)).toBe(0);
});
