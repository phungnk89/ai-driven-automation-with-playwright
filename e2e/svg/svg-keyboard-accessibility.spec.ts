// spec: specs/svg.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SVG', () => {
  test('SVG shapes are not keyboard operable and have no button semantics', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/svg.', async () => {
      await page.goto('/svg');

      // expect: #chart is exposed as role="img" named 'Fruit sales'.
      await expect(page.locator('#chart')).toHaveAttribute('role', 'img');
      await expect(page.getByRole('img', { name: 'Fruit sales' })).toHaveCount(1);

      // expect: The three bars and #toggle-circle have no role, no tabindex, and no inline on* handler attributes.
      const violations = await page.locator('#chart rect.bar, #toggle-circle').evaluateAll((els) =>
        els.flatMap((el) => {
          const issues: string[] = [];
          if (el.hasAttribute('role')) issues.push(`${el.id}:role`);
          if (el.hasAttribute('tabindex')) issues.push(`${el.id}:tabindex`);
          for (const attr of el.getAttributeNames()) {
            if (/^on/i.test(attr)) issues.push(`${el.id}:${attr}`);
          }
          return issues;
        }),
      );
      expect(violations).toEqual([]);
      await expect(page.locator('#chart rect.bar')).toHaveCount(3);
    });

    await test.step('Press Tab up to five times from the page start, recording document.activeElement each time.', async () => {
      const svgIds = [
        'chart',
        'bar-apples',
        'bar-bananas',
        'bar-cherries',
        'toggle-circle',
        'circle-label',
      ];
      const controls = ['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'];
      let controlsFocused = 0;
      for (let i = 0; i < 5; i++) {
        await page.keyboard.press('Tab');
        const active = await page.evaluate(() => {
          const el = document.activeElement as Element | null;
          return {
            tag: el?.tagName ?? '',
            id: el?.id ?? '',
            isSvg: el ? el.namespaceURI === 'http://www.w3.org/2000/svg' : false,
            insideChart: !!el && !!el.closest && el.closest('#chart') !== null,
          };
        });

        // expect: Focus moves through page links/controls and never lands on #chart
        // or any SVG rect/circle element; no SVG element id appears as the active element.
        expect(active.tag === 'BODY' || controls.includes(active.tag)).toBe(true);
        if (controls.includes(active.tag)) {
          controlsFocused += 1;
        }
        expect(active.isSvg).toBe(false);
        expect(active.insideChart).toBe(false);
        expect(svgIds).not.toContain(active.id);
      }
      expect(controlsFocused).toBeGreaterThanOrEqual(1);
    });

    await test.step('Click a blank corner of #chart (5px, 5px) and press Enter, then Space.', async () => {
      const box = await page.locator('#chart').boundingBox();
      expect(box).not.toBeNull();
      await page.mouse.click(box!.x + 5, box!.y + 5);

      const getActiveTag = () =>
        page.evaluate(() => ({
          tag: document.activeElement?.tagName ?? '',
          isSvg: document.activeElement
            ? (document.activeElement as Element).namespaceURI === 'http://www.w3.org/2000/svg'
            : false,
        }));

      // expect: document.activeElement is BODY (not the SVG or a shape).
      let active = await getActiveTag();
      expect(active.tag).toBe('BODY');
      expect(active.isSvg).toBe(false);

      await page.keyboard.press('Enter');
      await page.keyboard.press('Space');

      active = await getActiveTag();
      expect(active.tag).toBe('BODY');

      // expect: #result remains 'Nothing selected'.
      await expect(page.locator('#result')).toHaveText('Nothing selected');

      // expect: All bar fills remain '#334bc3', #toggle-circle fill remains '#abe082',
      // and #circle-label remains 'Click me'.
      await expect(page.locator('#bar-apples')).toHaveAttribute('fill', '#334bc3');
      await expect(page.locator('#bar-bananas')).toHaveAttribute('fill', '#334bc3');
      await expect(page.locator('#bar-cherries')).toHaveAttribute('fill', '#334bc3');
      await expect(page.locator('#toggle-circle')).toHaveAttribute('fill', '#abe082');
      await expect(page.locator('#circle-label')).toHaveText('Click me');
    });
  });
});
