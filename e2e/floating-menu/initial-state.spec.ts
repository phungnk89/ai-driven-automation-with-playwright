// spec: specs/floating-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Floating menu behavior', () => {
  test('Initial page layout and menu structure', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/floating_menu.', async () => {
      await page.goto('/floating_menu');

      // expect: Page title is 'The Internet' and heading 'Floating Menu' is visible.
      await expect(page).toHaveTitle('The Internet');
      const heading = page.getByRole('heading', { name: 'Floating Menu', level: 3 });
      await expect(heading).toBeVisible();

      // expect: Paragraph content (10 long lorem paragraphs) is present below the heading.
      const paragraphs = page.locator('.example .row .scroll p');
      await expect(paragraphs).toHaveCount(10);
      await expect(paragraphs.first()).toBeVisible();
      const headingBox = await heading.boundingBox();
      const firstParagraphBox = await paragraphs.first().boundingBox();
      expect(headingBox).not.toBeNull();
      expect(firstParagraphBox).not.toBeNull();
      expect(firstParagraphBox!.y).toBeGreaterThan(headingBox!.y + headingBox!.height - 1);

      // expect: Header home link, skip link and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
      const homeLink = page.locator('a.home-link');
      const skipLink = page.getByRole('link', { name: 'Skip to content' });
      await expect(homeLink).toBeVisible();
      await expect(homeLink).toHaveAttribute('href', '/');
      await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');
      await expect(skipLink).toBeVisible();
      await expect(skipLink).toHaveAttribute('href', '#content');
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
    });

    await test.step('Inspect #menu and its links.', async () => {
      const menu = page.locator('#menu');
      await expect(menu).toBeVisible();

      // expect: #menu is visible and contains exactly four links in order: Home (#home), News (#news), Contact (#contact), About (#about).
      const links = menu.locator('a');
      await expect(links).toHaveCount(4);
      expect(
        await links.evaluateAll((els) =>
          els.map((el) => ({ text: el.textContent?.trim(), href: el.getAttribute('href') })),
        ),
      ).toEqual([
        { text: 'Home', href: '#home' },
        { text: 'News', href: '#news' },
        { text: 'Contact', href: '#contact' },
        { text: 'About', href: '#about' },
      ]);

      // expect: Computed style of #menu shows position absolute, left 30%, z-index 100.
      const menuStyle = await menu.evaluate((el) => {
        const computed = getComputedStyle(el);
        const rules: string[] = [];
        for (const sheet of Array.from(document.styleSheets)) {
          try {
            for (const rule of Array.from(sheet.cssRules) as CSSStyleRule[]) {
              if (rule.selectorText === '#menu') rules.push(rule.style.cssText);
            }
          } catch {
            // ignore stylesheets that cannot be inspected
          }
        }
        return {
          position: computed.position,
          zIndex: computed.zIndex,
          rules: rules.join('; '),
        };
      });
      expect(menuStyle.position).toBe('absolute');
      expect(menuStyle.zIndex).toBe('100');
      expect(menuStyle.rules).toContain('left: 30%');

      // expect: Each link is visible with white background, ~96x32 px size and all four links are fully inside the viewport.
      const viewport = page.viewportSize();
      expect(viewport).toEqual({ width: 1280, height: 720 });
      await expect(links).toHaveCount(4);
      for (let i = 0; i < 4; i++) {
        const link = links.nth(i);
        await expect(link).toBeVisible();
        const box = await link.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.width).toBeGreaterThan(90);
        expect(box!.width).toBeLessThan(102);
        expect(box!.height).toBeGreaterThan(28);
        expect(box!.height).toBeLessThan(36);
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.y).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(viewport!.width);
        expect(box!.y + box!.height).toBeLessThanOrEqual(viewport!.height);
        expect(await link.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
          'rgb(255, 255, 255)',
        );
      }

      // expect: At 1280x720 the #menu box top is about 99 px and its inline style top is '0px'.
      const menuBox = await menu.boundingBox();
      expect(menuBox).not.toBeNull();
      expect(Math.abs(menuBox!.y - 99)).toBeLessThanOrEqual(4);
      await expect(menu).toHaveAttribute('style', /top:\s*0px/);
      expect(await menu.evaluate((el) => (el as HTMLElement).style.top)).toBe('0px');

      // expect: No elements with ids home, news, contact or about exist in the document.
      expect(
        await page.evaluate(() =>
          ['home', 'news', 'contact', 'about'].filter((id) => document.getElementById(id) !== null),
        ),
      ).toEqual([]);
    });
  });
});
