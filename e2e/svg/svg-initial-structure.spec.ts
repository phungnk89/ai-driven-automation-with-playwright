// spec: specs/svg.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SVG', () => {
  test('Initial SVG structure, attributes, and accessibility', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/svg.', async () => {
      await page.goto('/svg');

      // expect: Page title is 'The Internet' and heading 'SVG' is visible.
      await expect(page).toHaveTitle('The Internet');
      await expect(page.getByRole('heading', { name: 'SVG', level: 3 })).toBeVisible();

      // expect: The paragraph explains the inline SVG chart and namespace-aware locators.
      const paragraph = page.locator('#content .example p').first();
      await expect(paragraph).toContainText('inline SVG chart');
      await expect(paragraph).toContainText('namespace');
      await expect(paragraph).toContainText("local-name()='rect'");

      // expect: #result reads 'Nothing selected'.
      await expect(page.locator('#result')).toHaveText('Nothing selected');

      // expect: There is exactly one svg element, #chart, and it is visible.
      await expect(page.locator('svg')).toHaveCount(1);
      await expect(page.locator('svg#chart')).toBeVisible();
    });

    await test.step('Inspect the SVG root and accessibility metadata.', async () => {
      const chart = page.locator('#chart');

      // expect: #chart has attribute role="img", aria-labelledby="chart-title",
      // viewBox="0 0 420 260", width="420", and height="260".
      await expect(chart).toHaveAttribute('role', 'img');
      await expect(chart).toHaveAttribute('aria-labelledby', 'chart-title');
      await expect(chart).toHaveAttribute('viewBox', '0 0 420 260');
      await expect(chart).toHaveAttribute('width', '420');
      await expect(chart).toHaveAttribute('height', '260');

      // expect: #chart title#chart-title has text 'Fruit sales'; #chart desc count is 0.
      await expect(page.locator('#chart title#chart-title')).toHaveText('Fruit sales');
      await expect(page.locator('#chart desc')).toHaveCount(0);

      // expect: getByRole('img', { name: 'Fruit sales' }) matches exactly 1 element.
      await expect(page.getByRole('img', { name: 'Fruit sales' })).toHaveCount(1);

      // expect: #chart has no tabindex or focusable attribute.
      expect(await chart.getAttribute('tabindex')).toBeNull();
      expect(await chart.getAttribute('focusable')).toBeNull();
    });

    await test.step('Inspect the bar group and bars.', async () => {
      const barsGroup = page.locator('#bars');

      // expect: #bars is a g with transform 'translate(40, 20)'.
      expect(await barsGroup.evaluate((el) => el.tagName.toLowerCase())).toBe('g');
      await expect(barsGroup).toHaveAttribute('transform', 'translate(40, 20)');

      // expect: #chart rect.bar count is 3: #bar-apples, #bar-bananas, #bar-cherries.
      const bars = page.locator('#chart rect.bar');
      await expect(bars).toHaveCount(3);
      expect(await bars.evaluateAll((els) => els.map((el) => el.id))).toEqual([
        'bar-apples',
        'bar-bananas',
        'bar-cherries',
      ]);

      // expect: #bar-apples has x '0', y '80', width '50', height '120', data-label 'Apples', data-value '120'.
      const apples = page.locator('#bar-apples');
      await expect(apples).toHaveAttribute('x', '0');
      await expect(apples).toHaveAttribute('y', '80');
      await expect(apples).toHaveAttribute('width', '50');
      await expect(apples).toHaveAttribute('height', '120');
      await expect(apples).toHaveAttribute('data-label', 'Apples');
      await expect(apples).toHaveAttribute('data-value', '120');

      // expect: #bar-bananas has x '70', y '20', width '50', height '180', data-label 'Bananas', data-value '180'.
      const bananas = page.locator('#bar-bananas');
      await expect(bananas).toHaveAttribute('x', '70');
      await expect(bananas).toHaveAttribute('y', '20');
      await expect(bananas).toHaveAttribute('width', '50');
      await expect(bananas).toHaveAttribute('height', '180');
      await expect(bananas).toHaveAttribute('data-label', 'Bananas');
      await expect(bananas).toHaveAttribute('data-value', '180');

      // expect: #bar-cherries has x '140', y '140', width '50', height '60', data-label 'Cherries', data-value '60'.
      const cherries = page.locator('#bar-cherries');
      await expect(cherries).toHaveAttribute('x', '140');
      await expect(cherries).toHaveAttribute('y', '140');
      await expect(cherries).toHaveAttribute('width', '50');
      await expect(cherries).toHaveAttribute('height', '60');
      await expect(cherries).toHaveAttribute('data-label', 'Cherries');
      await expect(cherries).toHaveAttribute('data-value', '60');

      // expect: All three bars have fill '#334bc3'.
      await expect(bars).toHaveCount(3);
      expect(await bars.evaluateAll((els) => els.map((el) => el.getAttribute('fill')))).toEqual([
        '#334bc3',
        '#334bc3',
        '#334bc3',
      ]);
    });

    await test.step('Inspect the circle, label, and axis texts.', async () => {
      const circle = page.locator('#toggle-circle');

      // expect: #toggle-circle is a circle with cx '330', cy '110', r '45',
      // fill '#abe082', stroke '#192319', stroke-width '2'.
      expect(await circle.evaluate((el) => el.tagName.toLowerCase())).toBe('circle');
      await expect(circle).toHaveAttribute('cx', '330');
      await expect(circle).toHaveAttribute('cy', '110');
      await expect(circle).toHaveAttribute('r', '45');
      await expect(circle).toHaveAttribute('fill', '#abe082');
      await expect(circle).toHaveAttribute('stroke', '#192319');
      await expect(circle).toHaveAttribute('stroke-width', '2');

      // expect: #circle-label textContent is 'Click me' and its pointer-events attribute is 'none'.
      const circleLabel = page.locator('#circle-label');
      await expect(circleLabel).toHaveText('Click me');
      await expect(circleLabel).toHaveAttribute('pointer-events', 'none');

      // expect: #chart text textContents are exactly ['Apples', 'Bananas', 'Cherries', 'Click me'].
      await expect(page.locator('#chart text')).toHaveText([
        'Apples',
        'Bananas',
        'Cherries',
        'Click me',
      ]);

      // expect: No rect, circle, or text elements in #chart have role, tabindex, or inline on* attributes.
      const violations = await page
        .locator('#chart rect, #chart circle, #chart text')
        .evaluateAll((els) =>
          els.flatMap((el) => {
            const issues: string[] = [];
            if (el.hasAttribute('role')) issues.push(`${el.id || el.tagName}:role`);
            if (el.hasAttribute('tabindex')) issues.push(`${el.id || el.tagName}:tabindex`);
            for (const attr of el.getAttributeNames()) {
              if (/^on/i.test(attr)) issues.push(`${el.id || el.tagName}:${attr}`);
            }
            return issues;
          }),
        );
      expect(violations).toEqual([]);

      // expect: #content a count is 0 (no links inside the SVG content area).
      await expect(page.locator('#content a')).toHaveCount(0);
    });
  });
});
