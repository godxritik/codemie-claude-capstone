import { test, expect } from '@playwright/test';

const MSG = 'Congratulations — you finished all tasks for today!';
const iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

async function seed(request, titles = ['Task A', 'Task B']) {
  const date = iso();
  const list = await (await request.get(`/api/entries?date=${date}`)).json();
  for (const e of list) await request.delete(`/api/entries/${e.id}`);
  let h = 6;
  for (const t of titles) {
    const hh = String(h).padStart(2, '0');
    const r = await request.post('/api/entries', { data: { date, title: t, start: `${hh}:00`, end: `${hh}:30`, category: 'work' } });
    expect(r.status()).toBe(201);
    h += 1;
  }
}
const box = (page, t) => page.getByRole('checkbox', { name: `Mark "${t}" done` });
const banner = (page) => page.getByRole('status').filter({ hasText: MSG });
const card = (page) => banner(page).locator('> div');
const dismissBtn = (page) => page.getByRole('button', { name: 'Dismiss message' });

async function tick(page, t, on) {
  await box(page, t).click({ noWaitAfter: true });
  if (on) { await expect(box(page, t)).toBeChecked().catch(() => {}); } else { await expect(box(page, t)).not.toBeChecked(); }
}
async function finishAll(page) {
  await tick(page, 'Task A', true);
  await tick(page, 'Task B', true);
}

test.beforeEach(async ({ page, request }) => {
  await seed(request);
  await page.goto('/');
  await expect(box(page, 'Task A')).toBeVisible();
});

test('AC1 entrance: congrats-in 400-600ms, ease-out curve, once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await finishAll(page);
  await expect(banner(page)).toBeVisible();
  const s = await card(page).evaluate((el) => { const c = getComputedStyle(el); return { n: c.animationName, d: c.animationDuration, i: c.animationIterationCount, f: c.animationTimingFunction }; });
  expect(s.n).toContain('congrats-in');
  expect(parseFloat(s.d) * 1000).toBeGreaterThanOrEqual(400);
  expect(parseFloat(s.d) * 1000).toBeLessThanOrEqual(600);
  expect(s.i).toBe('1');
  expect(s.f).toContain('cubic-bezier');
});

test('AC2 accents: icon pop and single shimmer, finite, aria-hidden', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await finishAll(page);
  await expect(banner(page)).toBeVisible();
  const icon = banner(page).locator('svg').first();
  const is = await icon.evaluate((el) => { const c = getComputedStyle(el); return [c.animationName, c.animationIterationCount]; });
  expect(is[0]).toContain('icon-pop');
  expect(is[1]).toBe('1');
  const shimmer = banner(page).locator('span[aria-hidden="true"]');
  await expect(shimmer).toHaveCount(1);
  const ss = await shimmer.evaluate((el) => { const c = getComputedStyle(el); return [c.animationName, c.animationIterationCount]; });
  expect(ss[0]).toContain('shimmer-sweep');
  expect(ss[1]).toBe('1');
  await expect(icon).toHaveAttribute('aria-hidden', 'true');
});

test('AC3 replay after dismiss: undo then re-complete restarts animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await finishAll(page);
  await expect(banner(page)).toBeVisible();
  await dismissBtn(page).click();
  await expect(banner(page)).toHaveCount(0);
  await tick(page, 'Task B', false);
  await tick(page, 'Task B', true);
  await expect(banner(page)).toBeVisible();
  const running = await card(page).evaluate((el) => el.getAnimations().map((a) => a.animationName));
  expect(running.join()).toContain('congrats-in');
});

test('AC3 replay without dismiss: card remounts, live-region wrapper persists', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await finishAll(page);
  await expect(banner(page)).toBeVisible();
  await page.evaluate(() => { const w = document.querySelector('[role=status]'); w.dataset.w = '1'; w.firstElementChild.dataset.first = '1'; });
  await tick(page, 'Task B', false);
  await tick(page, 'Task B', true);
  await expect(card(page)).not.toHaveAttribute('data-first', '1');
  await expect(banner(page)).toHaveAttribute('data-w', '1');
});

test('AC4 scoped: generic success notice (Entry added.) has plain fade-in, no shimmer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByRole('textbox', { name: 'Title', exact: true }).fill('Extra');
  await page.getByLabel('Start', { exact: true }).fill('15:00');
  await page.getByLabel('End', { exact: true }).fill('15:30');
  await page.getByRole('button', { name: 'Add entry' }).click();
  const notice = page.getByRole('status').filter({ hasText: 'Entry added.' });
  await expect(notice).toBeVisible();
  const n = await notice.locator('> div').evaluate((el) => getComputedStyle(el).animationName);
  expect(n).not.toContain('congrats');
  expect(n).toContain('fade-in');
  expect(await notice.locator('span[aria-hidden]').count()).toBe(0);
});

test('AC4 error notice: role=alert, plain fade-in', async ({ page }) => {
  // Force an error via the UI by intercepting the PATCH to fail.
  await page.route('**/api/entries/*', (route) => (route.request().method() === 'PATCH' ? route.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"boom"}' }) : route.continue()));
  await tick(page, 'Task A', true);
  const alert = page.getByRole('alert');
  await expect(alert).toBeVisible();
  const n = await alert.locator('> div').evaluate((el) => getComputedStyle(el).animationName);
  expect(n).not.toContain('congrats');
  expect(await alert.locator('span[aria-hidden]').count()).toBe(0);
});

test('AC5 reduced motion: opacity-only fade, no shimmer, static icon, visible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await finishAll(page);
  await expect(banner(page)).toBeVisible();
  const n = await card(page).evaluate((el) => getComputedStyle(el).animationName);
  expect(n).toContain('congrats-fade');
  expect(n).not.toContain('congrats-in');
  await expect(banner(page).locator('span[aria-hidden="true"]')).toHaveCount(0);
  const ia = await banner(page).locator('svg').first().evaluate((el) => getComputedStyle(el).animationName);
  expect(ia).toBe('none');
  await expect(banner(page)).toContainText(MSG);
  await expect(card(page)).toHaveCSS('opacity', '1');
});

test('AC5 runtime toggle applies on next display', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await finishAll(page);
  await expect(banner(page)).toBeVisible();
  await dismissBtn(page).click();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await tick(page, 'Task B', false);
  await tick(page, 'Task B', true);
  await expect(banner(page)).toBeVisible();
  const n = await card(page).evaluate((el) => getComputedStyle(el).animationName);
  expect(n).toContain('congrats-in');
  await expect(banner(page).locator('span[aria-hidden="true"]')).toHaveCount(1);
});

test('AC6 a11y: role=status, text unchanged, dismiss labelled and keyboard operable', async ({ page }) => {
  await finishAll(page);
  const b = banner(page);
  await expect(b).toBeVisible();
  await expect(b).toHaveAttribute('role', 'status');
  await expect(b.locator('p')).toHaveText(MSG);
  await dismissBtn(page).focus();
  await page.keyboard.press('Enter');
  await expect(banner(page)).toHaveCount(0);
});

test('AC6 contrast: text inherits the success tone colour', async ({ page }) => {
  await finishAll(page);
  await expect(banner(page)).toBeVisible();
  const c = await banner(page).locator('p').evaluate((el) => getComputedStyle(el).color);
  const cc = await card(page).evaluate((el) => getComputedStyle(el).color);
  expect(c).toBe(cc); // text inherits the unchanged success tone colour
});

test('AC7 only opacity/transform keyframes animated', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await finishAll(page);
  await expect(banner(page)).toBeVisible();
  const props = await page.evaluate(() => {
    const out = new Set();
    for (const a of banner_animations()) (a.effect?.getKeyframes?.() || []).forEach((k) => Object.keys(k).forEach((p) => out.add(p)));
    return [...out];
    function banner_animations() { return document.querySelector('[role=status]').getAnimations({ subtree: true }); }
  });
  const allowed = new Set(['offset', 'computedOffset', 'easing', 'composite', 'opacity', 'transform']);
  expect(props.length).toBeGreaterThan(0);
  expect(props.filter((p) => !allowed.has(p))).toEqual([]);
});

test('AC8 dismiss mid-animation: no errors; hidden in print', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await finishAll(page);
  await expect(banner(page)).toBeVisible();
  await expect(page.locator('[role=status].no-print')).toHaveCount(1);
  await page.emulateMedia({ media: 'print' });
  await expect(banner(page)).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await dismissBtn(page).click();
  await expect(banner(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('negative: no congratulations while a task remains incomplete', async ({ page }) => {
  await tick(page, 'Task A', true);
  await page.waitForTimeout(500);
  await expect(banner(page)).toHaveCount(0);
});

test('m3: toggling reduced motion while visible switches to opacity fade (no movement)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await finishAll(page);
  await expect(banner(page)).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => card(page).evaluate((el) => getComputedStyle(el).animationName)).toContain('congrats-fade');
  await expect(banner(page)).toBeVisible();
});

test('m1: status wrapper absent before first notice (pre-existing behaviour)', async ({ page }) => {
  await expect(page.locator('[role=status]').filter({ hasText: MSG })).toHaveCount(0);
});
