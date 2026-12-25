// spec: specs/responsive.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import {
  afterContent,
  cardRects,
  cardTops,
  gridTracks,
  noHorizontalOverflow,
} from '../../utils/responsive';
import { VIEWPORTS } from '../../data/viewports';

// From responsive-breakpoint-boundary.spec.ts
test.describe('responsive-breakpoint-boundary', () => {
  test.describe('Responsive Layout', () => {
    test('@regression Breakpoint boundary at 640px and 641px', async ({ page }) => {
      let toggle: import('@playwright/test').Locator;
      let nav: import('@playwright/test').Locator;

      await test.step('Set viewport to 640x800 and navigate to https://the-internet.herokuapp.com/responsive.', async () => {
        await page.setViewportSize(VIEWPORTS.mobileBoundary);
        await page.goto('/responsive');
        toggle = page.locator('#menu-toggle');
        nav = page.locator('#site-nav');

        // expect: #menu-toggle is visible (computed display 'block').
        await expect(toggle).toBeVisible();
        await expect(toggle).toHaveCSS('display', 'block');

        // expect: #site-nav is hidden (computed display 'none').
        await expect(nav).toBeHidden();
        await expect(nav).toHaveCSS('display', 'none');

        // expect: Computed ::after content of #layout-name is '"mobile"'.
        await expect.poll(() => afterContent(page)).toBe('"mobile"');

        // expect: #cards has a single column (gridTemplateColumns resolves to one track) and the three cards have different top coordinates.
        await expect.poll(() => gridTracks(page)).toBe(1);
        const mobileTops = await cardTops(page);
        expect(new Set(mobileTops).size).toBe(3);
      });

      await test.step('Resize the viewport to 641x800 and wait for layout.', async () => {
        await page.setViewportSize(VIEWPORTS.desktopBoundary);

        // expect: #menu-toggle becomes hidden (computed display 'none').
        await expect(toggle).toBeHidden();
        await expect(toggle).toHaveCSS('display', 'none');

        // expect: #site-nav becomes visible (computed display 'block').
        await expect(nav).toBeVisible();
        await expect(nav).toHaveCSS('display', 'block');

        // expect: Computed ::after content of #layout-name becomes '"desktop"'.
        await expect.poll(() => afterContent(page)).toBe('"desktop"');

        // expect: #cards resolves to three columns and all three cards share the same top coordinate.
        await expect.poll(() => gridTracks(page)).toBe(3);
        const desktopTops = await cardTops(page);
        expect(Math.max(...desktopTops) - Math.min(...desktopTops)).toBeLessThanOrEqual(1);
      });

      await test.step('Resize back to 640x800.', async () => {
        await page.setViewportSize(VIEWPORTS.mobileBoundary);

        // expect: The layout returns to mobile: toggle visible, nav hidden, layout pseudo-content '"mobile"', single-column cards.
        await expect(toggle).toBeVisible();
        await expect(nav).toBeHidden();
        await expect.poll(() => afterContent(page)).toBe('"mobile"');
        await expect.poll(() => gridTracks(page)).toBe(1);
      });
    });
  });
});

// From responsive-desktop-initial.spec.ts
test.describe('responsive-desktop-initial', () => {
  test.describe('Responsive Layout', () => {
    test('@regression Desktop layout at 1280px', async ({ page }) => {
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
});

// From responsive-desktop-nav-click.spec.ts
test.describe('responsive-desktop-nav-click', () => {
  test.describe('Responsive Layout', () => {
    test('@regression Desktop nav links update result without navigation', async ({ page }) => {
      let nav: import('@playwright/test').Locator;
      let result: import('@playwright/test').Locator;

      await test.step('Set viewport to 1280x800 and navigate to https://the-internet.herokuapp.com/responsive.', async () => {
        await page.setViewportSize(VIEWPORTS.desktop);
        await page.goto('/responsive');
        const toggle = page.locator('#menu-toggle');
        nav = page.locator('#site-nav');
        result = page.locator('#nav-result');

        // expect: #menu-toggle is hidden and #site-nav is visible.
        await expect(toggle).toBeHidden();
        await expect(nav).toBeVisible();

        // expect: #nav-result reads 'No menu item clicked'.
        await expect(result).toHaveText('No menu item clicked');
      });

      await test.step('Click each nav link in turn: Home, Products, Pricing, Contact.', async () => {
        for (const name of ['Home', 'Products', 'Pricing', 'Contact']) {
          await nav.getByRole('link', { name, exact: true }).click();

          // expect: After each click #nav-result reads 'You clicked <name>'.
          await expect(result).toHaveText(`You clicked ${name}`);
        }
      });

      await test.step('Verify navigation side effects after the clicks.', async () => {
        // expect: URL remains https://the-internet.herokuapp.com/responsive with no hash fragment.
        await expect(page).toHaveURL('/responsive');

        // expect: #site-nav remains visible throughout.
        await expect(nav).toBeVisible();
      });
    });
  });
});

// From responsive-mobile-initial.spec.ts
test.describe('responsive-mobile-initial', () => {
  test.describe('Responsive Layout', () => {
    test('@regression Mobile layout at 375px', async ({ page }) => {
      await test.step('Set viewport to 375x800, then navigate to https://the-internet.herokuapp.com/responsive.', async () => {
        await page.setViewportSize(VIEWPORTS.mobile);
        await page.goto('/responsive');

        // expect: Heading 'Responsive Layout' is visible.
        await expect(
          page.getByRole('heading', { name: 'Responsive Layout', level: 3 }),
        ).toBeVisible();

        // expect: Computed ::after content of #layout-name is '"mobile"'.
        await expect.poll(() => afterContent(page)).toBe('"mobile"');
      });

      await test.step('Check mobile navigation controls.', async () => {
        const toggle = page.locator('#menu-toggle');
        const nav = page.locator('#site-nav');

        // expect: #menu-toggle is visible with text '☰ Menu', aria-label 'Menu', aria-controls 'site-nav', and aria-expanded 'false'.
        await expect(toggle).toBeVisible();
        await expect(toggle).toHaveText('☰ Menu');
        await expect(toggle).toHaveAttribute('aria-label', 'Menu');
        await expect(toggle).toHaveAttribute('aria-controls', 'site-nav');
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');

        // expect: #site-nav is hidden and does not have class open.
        await expect(nav).toBeHidden();
        await expect(nav).not.toHaveClass(/\bopen\b/);

        // expect: The nav links Home, Products, Pricing, Contact exist in the DOM but are not visible.
        const links = nav.locator('a');
        await expect(links).toHaveCount(4);
        await expect(links).toHaveText(['Home', 'Products', 'Pricing', 'Contact']);
        for (let i = 0; i < 4; i++) {
          await expect(links.nth(i)).toBeHidden();
        }
      });

      await test.step('Check stacked cards and overflow.', async () => {
        // expect: #cards computes to a single-column grid.
        await expect.poll(() => gridTracks(page)).toBe(1);

        // expect: The three cards appear in source order with increasing top coordinates (stacked vertically).
        const rects = await cardRects(page);
        expect(rects).toHaveLength(3);
        expect(rects[0].top).toBeLessThan(rects[1].top);
        expect(rects[1].top).toBeLessThan(rects[2].top);

        // expect: document.documentElement.scrollWidth is less than or equal to window.innerWidth.
        expect(await noHorizontalOverflow(page)).toBe(true);

        // expect: #nav-result reads 'No menu item clicked'.
        await expect(page.locator('#nav-result')).toHaveText('No menu item clicked');
      });
    });
  });
});

// From responsive-mobile-menu-toggle.spec.ts
test.describe('responsive-mobile-menu-toggle', () => {
  test.describe('Responsive Layout', () => {
    test('@regression Mobile menu toggle opens and closes the navigation', async ({ page }) => {
      let toggle: import('@playwright/test').Locator;
      let nav: import('@playwright/test').Locator;

      await test.step('Set viewport to 375x800, navigate to https://the-internet.herokuapp.com/responsive, and verify initial state.', async () => {
        await page.setViewportSize(VIEWPORTS.mobile);
        await page.goto('/responsive');
        toggle = page.locator('#menu-toggle');
        nav = page.locator('#site-nav');

        // expect: #menu-toggle is visible with aria-expanded 'false'; #site-nav is hidden with no open class.
        await expect(toggle).toBeVisible();
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect(nav).toBeHidden();
        await expect(nav).not.toHaveClass(/\bopen\b/);
      });

      await test.step('Click #menu-toggle.', async () => {
        await toggle.click();

        // expect: #site-nav becomes visible and has class open.
        await expect(nav).toBeVisible();
        await expect(nav).toHaveClass(/\bopen\b/);

        // expect: #menu-toggle aria-expanded becomes 'true'.
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');

        // expect: The four nav links become visible.
        const links = nav.getByRole('link');
        await expect(links).toHaveCount(4);
        for (let i = 0; i < 4; i++) {
          await expect(links.nth(i)).toBeVisible();
        }
      });

      await test.step('Click #menu-toggle again.', async () => {
        await toggle.click();

        // expect: #site-nav becomes hidden and loses class open.
        await expect(nav).toBeHidden();
        await expect(nav).not.toHaveClass(/\bopen\b/);

        // expect: #menu-toggle aria-expanded becomes 'false'.
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      });

      await test.step('Repeat open and close once more to confirm toggling remains stable.', async () => {
        await toggle.click();
        // expect: Each click alternates visibility of #site-nav and aria-expanded of #menu-toggle.
        await expect(nav).toBeVisible();
        await expect(nav).toHaveClass(/\bopen\b/);
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await toggle.click();
        await expect(nav).toBeHidden();
        await expect(nav).not.toHaveClass(/\bopen\b/);
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      });

      await test.step('Focus #menu-toggle and press Enter on the keyboard.', async () => {
        await toggle.focus();
        await page.keyboard.press('Enter');

        // expect: #site-nav opens (visible, class open, aria-expanded 'true').
        await expect(nav).toBeVisible();
        await expect(nav).toHaveClass(/\bopen\b/);
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      });
    });
  });
});

// From responsive-mobile-nav-click.spec.ts
test.describe('responsive-mobile-nav-click', () => {
  test.describe('Responsive Layout', () => {
    test('@regression Mobile nav link click updates result and closes the menu', async ({
      page,
    }) => {
      let toggle: import('@playwright/test').Locator;
      let nav: import('@playwright/test').Locator;
      let result: import('@playwright/test').Locator;

      await test.step('Set viewport to 375x800, navigate to https://the-internet.herokuapp.com/responsive, and click #menu-toggle.', async () => {
        await page.setViewportSize(VIEWPORTS.mobile);
        await page.goto('/responsive');
        toggle = page.locator('#menu-toggle');
        nav = page.locator('#site-nav');
        result = page.locator('#nav-result');
        await toggle.click();

        // expect: #site-nav is visible with class open and aria-expanded 'true'.
        await expect(nav).toBeVisible();
        await expect(nav).toHaveClass(/\bopen\b/);
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');

        // expect: #nav-result reads 'No menu item clicked'.
        await expect(result).toHaveText('No menu item clicked');
      });

      await test.step("Click the 'Products' link.", async () => {
        await nav.getByRole('link', { name: 'Products', exact: true }).click();

        // expect: #nav-result reads 'You clicked Products'.
        await expect(result).toHaveText('You clicked Products');

        // expect: URL remains https://the-internet.herokuapp.com/responsive (no hash appended).
        await expect(page).toHaveURL('/responsive');

        // expect: #site-nav becomes hidden and loses class open.
        await expect(nav).toBeHidden();
        await expect(nav).not.toHaveClass(/\bopen\b/);

        // expect: #menu-toggle aria-expanded becomes 'false'.
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      });

      await test.step('Open the menu again and click each remaining link in turn: Home, Pricing, Contact.', async () => {
        for (const name of ['Home', 'Pricing', 'Contact']) {
          await toggle.click();
          await expect(nav).toBeVisible();
          await expect(nav).toHaveClass(/\bopen\b/);
          await nav.getByRole('link', { name, exact: true }).click();

          // expect: After each click #nav-result reads 'You clicked <name>'.
          await expect(result).toHaveText(`You clicked ${name}`);

          // expect: After each click the URL stays https://the-internet.herokuapp.com/responsive and the menu closes (aria-expanded 'false', nav hidden).
          await expect(page).toHaveURL('/responsive');
          await expect(toggle).toHaveAttribute('aria-expanded', 'false');
          await expect(nav).toBeHidden();
        }
      });
    });
  });
});

// From responsive-reload-reset.spec.ts
test.describe('responsive-reload-reset', () => {
  test.describe('Responsive Layout', () => {
    test('@regression Reload resets navigation result and menu state', async ({ page }) => {
      let toggle: import('@playwright/test').Locator;
      let nav: import('@playwright/test').Locator;

      await test.step("Set viewport to 375x800, navigate to https://the-internet.herokuapp.com/responsive, open the menu, and click 'Pricing'.", async () => {
        await page.setViewportSize(VIEWPORTS.mobile);
        await page.goto('/responsive');
        toggle = page.locator('#menu-toggle');
        nav = page.locator('#site-nav');
        await toggle.click();
        await nav.getByRole('link', { name: 'Pricing', exact: true }).click();

        // expect: #nav-result reads 'You clicked Pricing'.
        await expect(page.locator('#nav-result')).toHaveText('You clicked Pricing');

        // expect: Menu is closed: #site-nav hidden, #menu-toggle aria-expanded 'false'.
        await expect(nav).toBeHidden();
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      });

      await test.step('Reload the page.', async () => {
        await page.reload();

        // expect: #nav-result is reset to 'No menu item clicked'.
        await expect(page.locator('#nav-result')).toHaveText('No menu item clicked');

        // expect: #menu-toggle aria-expanded is 'false' and #site-nav is hidden without class open.
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect(nav).toBeHidden();
        await expect(nav).not.toHaveClass(/\bopen\b/);

        // expect: Computed ::after content of #layout-name is '"mobile"' and #cards is single-column.
        await expect.poll(() => afterContent(page)).toBe('"mobile"');
        await expect.poll(() => gridTracks(page)).toBe(1);
      });

      await test.step('Resize the viewport to 1280x800 and reload the page.', async () => {
        await page.setViewportSize(VIEWPORTS.desktop);
        await page.reload();

        // expect: After reload at 1280px, #nav-result is 'No menu item clicked'.
        await expect(page.locator('#nav-result')).toHaveText('No menu item clicked');

        // expect: #menu-toggle is hidden, #site-nav is visible, and #layout-name pseudo-content is '"desktop"'.
        await expect(toggle).toBeHidden();
        await expect(nav).toBeVisible();
        await expect.poll(() => afterContent(page)).toBe('"desktop"');

        // expect: #cards is three-column.
        await expect.poll(() => gridTracks(page)).toBe(3);
      });
    });
  });
});

// From responsive-resize-open-menu.spec.ts
test.describe('responsive-resize-open-menu', () => {
  test.describe('Responsive Layout', () => {
    test('@regression Resizing with the mobile menu open preserves the open state', async ({
      page,
    }) => {
      let toggle: import('@playwright/test').Locator;
      let nav: import('@playwright/test').Locator;

      await test.step('Set viewport to 375x800, navigate to https://the-internet.herokuapp.com/responsive, and click #menu-toggle.', async () => {
        await page.setViewportSize(VIEWPORTS.mobile);
        await page.goto('/responsive');
        toggle = page.locator('#menu-toggle');
        nav = page.locator('#site-nav');
        await toggle.click();

        // expect: #site-nav is visible with class open; #menu-toggle aria-expanded is 'true'.
        await expect(nav).toBeVisible();
        await expect(nav).toHaveClass(/\bopen\b/);
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      });

      await test.step('Resize the viewport to 1280x800 and wait for layout.', async () => {
        await page.setViewportSize(VIEWPORTS.desktop);

        // expect: #menu-toggle becomes hidden.
        await expect(toggle).toBeHidden();

        // expect: #site-nav remains visible (desktop navigation) and computed ::after content of #layout-name is '"desktop"'.
        await expect(nav).toBeVisible();
        await expect.poll(() => afterContent(page)).toBe('"desktop"');

        // expect: #site-nav still has class open and #menu-toggle aria-expanded remains 'true' (no JS resize handler resets the state).
        await expect(nav).toHaveClass(/\bopen\b/);
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');

        // expect: #cards becomes three-column.
        await expect.poll(() => gridTracks(page)).toBe(3);
      });

      await test.step('Resize the viewport back to 375x800.', async () => {
        await page.setViewportSize(VIEWPORTS.mobile);

        // expect: #menu-toggle is visible again with aria-expanded 'true'.
        await expect(toggle).toBeVisible();
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');

        // expect: #site-nav is visible because it still has class open.
        await expect(nav).toBeVisible();
        await expect(nav).toHaveClass(/\bopen\b/);

        // expect: Computed ::after content of #layout-name returns to '"mobile"'.
        await expect.poll(() => afterContent(page)).toBe('"mobile"');
      });
    });
  });
});

// From responsive-widths-matrix.spec.ts
test.describe('responsive-widths-matrix', () => {
  test.describe('Responsive Layout', () => {
    test('@regression Across multiple viewport widths, layout switches only at 640px', async ({
      page,
    }) => {
      let toggle: import('@playwright/test').Locator;
      let nav: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/responsive at 1280x800.', async () => {
        await page.setViewportSize(VIEWPORTS.desktop);
        await page.goto('/responsive');

        // expect: Heading 'Responsive Layout' is visible.
        await expect(
          page.getByRole('heading', { name: 'Responsive Layout', level: 3 }),
        ).toBeVisible();

        toggle = page.locator('#menu-toggle');
        nav = page.locator('#site-nav');
      });

      await test.step('For each width in [320, 375, 480, 600, 640], resize the viewport and wait for layout.', async () => {
        for (const width of [320, 375, 480, 600, 640]) {
          await page.setViewportSize({ width, height: 800 });

          // expect: At every width, #menu-toggle is visible and #site-nav is hidden.
          await expect
            .poll(() => toggle.isVisible(), { message: `toggle visible at ${width}px` })
            .toBe(true);
          await expect
            .poll(() => nav.isVisible(), { message: `nav hidden at ${width}px` })
            .toBe(false);

          // expect: Computed ::after content of #layout-name is '"mobile"'.
          await expect
            .poll(() => afterContent(page), { message: `layout at ${width}px` })
            .toBe('"mobile"');

          // expect: #cards has a single grid column and the three cards are stacked (distinct top coordinates).
          await expect.poll(() => gridTracks(page), { message: `columns at ${width}px` }).toBe(1);
          const tops = await cardTops(page);
          expect(new Set(tops).size, `card tops at ${width}px`).toBe(3);

          // expect: document.documentElement.scrollWidth is less than or equal to window.innerWidth.
          expect(await noHorizontalOverflow(page), `overflow at ${width}px`).toBe(true);
        }
      });

      await test.step('For each width in [641, 768, 1024, 1280], resize the viewport and wait for layout.', async () => {
        for (const width of [641, 768, 1024, 1280]) {
          await page.setViewportSize({ width, height: 800 });

          // expect: At every width, #menu-toggle is hidden and #site-nav is visible.
          await expect
            .poll(() => toggle.isVisible(), { message: `toggle hidden at ${width}px` })
            .toBe(false);
          await expect
            .poll(() => nav.isVisible(), { message: `nav visible at ${width}px` })
            .toBe(true);

          // expect: Computed ::after content of #layout-name is '"desktop"'.
          await expect
            .poll(() => afterContent(page), { message: `layout at ${width}px` })
            .toBe('"desktop"');

          // expect: #cards resolves to three grid columns and all three cards share the same top coordinate.
          await expect.poll(() => gridTracks(page), { message: `columns at ${width}px` }).toBe(3);
          const tops = await cardTops(page);
          expect(
            Math.max(...tops) - Math.min(...tops),
            `card tops at ${width}px`,
          ).toBeLessThanOrEqual(1);

          // expect: document.documentElement.scrollWidth is less than or equal to window.innerWidth.
          expect(await noHorizontalOverflow(page), `overflow at ${width}px`).toBe(true);
        }
      });
    });
  });
});
