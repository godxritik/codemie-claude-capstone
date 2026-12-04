import { test, expect } from '@playwright/test';

const glow = (page) => page.locator('#cursor-glow');

test('Cursor glow appears on mouse move and updates transform', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');

  await expect(glow(page)).toHaveCount(1);

  const initialTransform = await glow(page).evaluate((el) => getComputedStyle(el).transform);
  const initialOpacity = await glow(page).evaluate((el) => getComputedStyle(el).opacity);
  expect(Number(initialOpacity)).toBe(0);

  await page.mouse.move(120, 140);

  await expect.poll(async () => {
    return Number(await glow(page).evaluate((el) => getComputedStyle(el).opacity));
  }).toBeGreaterThan(0);

  await expect.poll(async () => {
    const t = await glow(page).evaluate((el) => getComputedStyle(el).transform);
    return t !== initialTransform;
  }).toBeTruthy();
});

test('Cursor glow is disabled when prefers-reduced-motion is reduce', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  await expect(glow(page)).toHaveCount(0);
});
