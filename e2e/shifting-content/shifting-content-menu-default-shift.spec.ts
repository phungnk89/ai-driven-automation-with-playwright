// spec: specs/shifting-content.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { MENU_HREFS, MENU_TEXTS } from '../../utils/shiftingContent';

test.describe('Shifting Content', () => {
  test('Menu page structure and default alternating shift in a fresh session', async ({ page }) => {
    let menuLinks: import('@playwright/test').Locator;
    let gallery: import('@playwright/test').Locator;
    let firstXs: number[];

    await test.step('Set viewport to 1280x800 and navigate to https://the-internet.herokuapp.com/shifting_content/menu (fresh session).', async () => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto('/shifting_content/menu');

      // expect: Heading 'Shifting Content: Menu Element' is visible.
      await expect(
        page.getByRole('heading', { name: 'Shifting Content: Menu Element', level: 3 }),
      ).toBeVisible();

      // expect: Three helper links with text 'click here' point to /shifting_content/menu?mode=random, ?pixel_shift=100, and ?mode=random&pixel_shift=100.
      const helpers = page.locator('#content .example p a');
      await expect(helpers).toHaveCount(3);
      await expect(helpers).toHaveText(['click here', 'click here', 'click here']);
      expect(await helpers.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
        '/shifting_content/menu?mode=random',
        '/shifting_content/menu?pixel_shift=100',
        '/shifting_content/menu?mode=random&pixel_shift=100',
      ]);

      // expect: The menu list contains five links: Home (/), About (/about/), Contact Us (/contact-us/), Portfolio (/portfolio/), Gallery (/gallery/).
      menuLinks = page.locator('#content ul li a');
      await expect(menuLinks).toHaveCount(5);
      await expect(menuLinks).toHaveText(MENU_TEXTS);
      expect(
        await menuLinks.evaluateAll((els) => els.map((el) => el.getAttribute('href'))),
      ).toEqual(MENU_HREFS);

      // expect: Only Gallery has class shift.
      expect(
        await menuLinks.evaluateAll((els) => els.map((el) => el.classList.contains('shift'))),
      ).toEqual([false, false, false, false, true]);

      // expect: On this first load, computed left of the Gallery link is '0px' (unshifted).
      gallery = menuLinks.nth(4);
      await expect.poll(() => gallery.evaluate((el) => getComputedStyle(el).left)).toBe('0px');
      firstXs = await menuLinks.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().x));
    });

    await test.step('Reload the page in the same context.', async () => {
      await page.reload();

      // expect: Computed left of the Gallery link becomes '-25px', and the Gallery link's x coordinate decreases by roughly 25px compared with the first load (allow ±1px rounding).
      await expect.poll(() => gallery.evaluate((el) => getComputedStyle(el).left)).toBe('-25px');
      const secondXs = await menuLinks.evaluateAll((els) =>
        els.map((el) => el.getBoundingClientRect().x),
      );
      expect(Math.abs(firstXs[4] - secondXs[4] - 25)).toBeLessThanOrEqual(1);

      // expect: The other four menu links keep their previous positions (x coordinates unchanged).
      for (let i = 0; i < 4; i++) {
        expect(Math.abs(secondXs[i] - firstXs[i])).toBeLessThanOrEqual(1);
      }
    });

    await test.step('Reload once more.', async () => {
      await page.reload();

      // expect: Computed left of the Gallery link returns to '0px' and its x coordinate returns to the first-load position.
      await expect.poll(() => gallery.evaluate((el) => getComputedStyle(el).left)).toBe('0px');
      const thirdXs = await menuLinks.evaluateAll((els) =>
        els.map((el) => el.getBoundingClientRect().x),
      );
      expect(Math.abs(thirdXs[4] - firstXs[4])).toBeLessThanOrEqual(1);

      // expect: All five menu links remain visible and unchanged in text/hrefs.
      await expect(menuLinks).toHaveCount(5);
      await expect(menuLinks).toHaveText(MENU_TEXTS);
      expect(
        await menuLinks.evaluateAll((els) => els.map((el) => el.getAttribute('href'))),
      ).toEqual(MENU_HREFS);
      for (let i = 0; i < 5; i++) {
        await expect(menuLinks.nth(i)).toBeVisible();
      }
    });
  });
});
