// spec: specs/responsive.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { afterContent, gridTracks, cardRects, noHorizontalOverflow } from '../../utils/responsive';
import { VIEWPORTS } from '../../data/viewports';

test.describe('Responsive Layout', () => {
  test('Desktop layout at 1280px', async ({ page }) => {
    await test.step('Set viewport to 1280x800, then navigate to https://the-internet.herokuapp.com/responsive.', async () => {
      await page.setViewportSize(VIEWPORTS.desktop);
      await page.goto('/responsive');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading 'Responsive Layout' is visible.
      await expect(
        page.getByRole('heading', { name: 'Responsive Layout', level: 3 }),
      ).toBeVisible();

      // expect: Brand text 'Example Shop' is visible.
      await expect(page.locator('.brand')).toHaveText('Example Shop');
      await expect(page.locator('.brand')).toBeVisible();
    });

    await test.step('Check header controls and layout indicator.', async () => {
      const toggle = page.locator('#menu-toggle');
      const nav = page.locator('#site-nav');

      // expect: #menu-toggle is hidden.
      await expect(toggle).toBeHidden();

      // expect: #site-nav is visible and contains links Home, Products, Pricing, Contact with hrefs #home, #products, #pricing, #contact.
      await expect(nav).toBeVisible();
      const links = nav.getByRole('link');
      await expect(links).toHaveCount(4);
      await expect(links).toHaveText(['Home', 'Products', 'Pricing', 'Contact']);
      expect(await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
        '#home',
        '#products',
        '#pricing',
        '#contact',
      ]);

      // expect: Computed ::after content of #layout-name is '"desktop"'.
      await expect.poll(() => afterContent(page)).toBe('"desktop"');
    });

    await test.step('Check the cards and initial result text.', async () => {
      // expect: #nav-result reads 'No menu item clicked'.
      await expect(page.locator('#nav-result')).toHaveText('No menu item clicked');

      // expect: #cards uses a three-column grid and shows cards Fast/'Pages load quickly.', Simple/'Nothing to set up.', Cheap/'Free to try.'.
      await expect.poll(() => gridTracks(page)).toBe(3);
      for (const [id, title, text] of [
        ['#card-1', 'Fast', 'Pages load quickly.'],
        ['#card-2', 'Simple', 'Nothing to set up.'],
        ['#card-3', 'Cheap', 'Free to try.'],
      ] as const) {
        const card = page.locator(id);
        await expect(card).toBeVisible();
        await expect(card.getByRole('heading', { name: title })).toBeVisible();
        await expect(card).toContainText(text);
      }

      // expect: The three cards have the same top coordinate and are ordered left to right.
      const rects = await cardRects(page);
      expect(rects).toHaveLength(3);
      const tops = rects.map((rect) => rect.top);
      expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(1);
      expect(rects[0].left).toBeLessThan(rects[1].left);
      expect(rects[1].left).toBeLessThan(rects[2].left);

      // expect: document.documentElement.scrollWidth is less than or equal to window.innerWidth (no horizontal overflow).
      expect(await noHorizontalOverflow(page)).toBe(true);
    });
  });
});
