// spec: specs/shifting-content.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { MENU_HREFS, MENU_TEXTS, expectMenuLinks } from '../../utils/shiftingContent';

test.describe('Shifting Content', () => {
  test('Menu mode=random chooses a shift within the allowed range per load', async ({ page }) => {
    // Random mode can require up to ~34 page loads in one test; under full-suite
    // parallel load the default 30 s timeout is too tight for that many navigations.
    test.setTimeout(120000);

    let menuLinks: import('@playwright/test').Locator;
    let leftOfGallery: () => Promise<string>;

    await test.step('In a fresh session navigate to https://the-internet.herokuapp.com/shifting_content/menu?mode=random.', async () => {
      await page.goto('/shifting_content/menu?mode=random');

      // expect: Heading 'Shifting Content: Menu Element' is visible and the Gallery link has class shift.
      await expect(
        page.getByRole('heading', { name: 'Shifting Content: Menu Element', level: 3 }),
      ).toBeVisible();
      menuLinks = await expectMenuLinks(page);
      await expect(menuLinks.nth(4)).toHaveClass(/\bshift\b/);
      const gallery = menuLinks.nth(4);
      leftOfGallery = () => gallery.evaluate((el) => getComputedStyle(el).left);
    });

    await test.step('Load/reload the page eight times, reading computed left of the Gallery link each time.', async () => {
      for (let i = 0; i < 8; i++) {
        if (i > 0) {
          await page.reload();
          menuLinks = await expectMenuLinks(page);
        }

        // expect: Every reading is either '0px' or '-25px' (never any other value).
        const left = await leftOfGallery();
        expect(['0px', '-25px']).toContain(left);

        // expect: On every load the other four menu links remain present with unchanged hrefs and text, and only Gallery has class shift.
        await expect(menuLinks).toHaveCount(5);
        await expect(menuLinks).toHaveText(MENU_TEXTS);
        expect(
          await menuLinks.evaluateAll((els) => els.map((el) => el.getAttribute('href'))),
        ).toEqual(MENU_HREFS);
        expect(
          await menuLinks.evaluateAll((els) => els.map((el) => el.classList.contains('shift'))),
        ).toEqual([false, false, false, false, true]);
      }
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/menu?mode=random&pixel_shift=100 and load/reload it s...', async () => {
      const readings: Array<{ left: string; x: number }> = [];
      const readOnce = async () => {
        await expect(
          page.getByRole('heading', { name: 'Shifting Content: Menu Element', level: 3 }),
        ).toBeVisible();
        const links = await expectMenuLinks(page);
        const galleryLink = links.nth(4);
        const reading = await galleryLink.evaluate((el) => ({
          left: getComputedStyle(el).left,
          x: el.getBoundingClientRect().x,
        }));
        expect(['0px', '-100px']).toContain(reading.left);
        readings.push(reading);
      };

      await page.goto('/shifting_content/menu?mode=random&pixel_shift=100');
      await readOnce();
      for (let i = 1; i < 6; i++) {
        await page.reload();
        await readOnce();
      }

      // Random mode may theoretically repeat one value; take extra reloads if needed to observe both allowed readings.
      for (let i = 0; i < 20; i++) {
        if (readings.some((r) => r.left === '0px') && readings.some((r) => r.left === '-100px'))
          break;
        await page.reload();
        await readOnce();
      }

      const zeroReadings = readings.filter((r) => r.left === '0px');
      const shiftedReadings = readings.filter((r) => r.left === '-100px');

      // expect: Every reading of the Gallery link's computed left is either '0px' or '-100px'.
      expect(zeroReadings.length + shiftedReadings.length).toBe(readings.length);
      expect(zeroReadings.length).toBeGreaterThan(0);
      expect(shiftedReadings.length).toBeGreaterThan(0);

      // expect: When the reading is '-100px', the Gallery x coordinate is roughly 100px less than when the reading is '0px' (allow ±1px rounding).
      expect(Math.abs(zeroReadings[0].x - shiftedReadings[0].x - 100)).toBeLessThanOrEqual(1);
    });
  });
});
