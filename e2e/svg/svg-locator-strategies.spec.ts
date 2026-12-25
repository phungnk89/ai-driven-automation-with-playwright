// spec: specs/svg.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SVG', () => {
  test('Namespace-aware locators resolve SVG shapes and text', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/svg.', async () => {
      await page.goto('/svg');

      // expect: page.locator('#chart rect.bar').count() is 3.
      await expect(page.locator('#chart rect.bar')).toHaveCount(3);

      // expect: page.locator("xpath=//*[local-name()='rect' and @id='bar-apples']").count() is 1.
      await expect(page.locator("xpath=//*[local-name()='rect' and @id='bar-apples']")).toHaveCount(
        1,
      );

      // expect: page.locator('svg#chart').count() is 1.
      await expect(page.locator('svg#chart')).toHaveCount(1);
    });

    await test.step('Resolve text and accessible-name locators on the fresh page.', async () => {
      // expect: getByRole('img', { name: 'Fruit sales' }).count() is 1.
      await expect(page.getByRole('img', { name: 'Fruit sales' })).toHaveCount(1);

      // expect: getByText('Click me').count() is 1,
      // and getByText('Apples'), getByText('Bananas'), getByText('Cherries') each count 1.
      await expect(page.getByText('Click me')).toHaveCount(1);
      await expect(page.getByText('Apples')).toHaveCount(1);
      await expect(page.getByText('Bananas')).toHaveCount(1);
      await expect(page.getByText('Cherries')).toHaveCount(1);

      // expect: page.locator('#chart text').allTextContents() equals ['Apples', 'Bananas', 'Cherries', 'Click me'].
      await expect(page.locator('#chart text')).toHaveText([
        'Apples',
        'Bananas',
        'Cherries',
        'Click me',
      ]);
    });

    await test.step('Read SVG DOM properties of #bar-apples.', async () => {
      // expect: tagName is 'rect', namespaceURI is 'http://www.w3.org/2000/svg',
      // data-label is 'Apples', data-value is '120'.
      const props = await page.locator('#bar-apples').evaluate((el) => ({
        tagName: el.tagName,
        namespaceURI: el.namespaceURI,
        dataLabel: el.getAttribute('data-label'),
        dataValue: el.getAttribute('data-value'),
      }));
      expect(props).toEqual({
        tagName: 'rect',
        namespaceURI: 'http://www.w3.org/2000/svg',
        dataLabel: 'Apples',
        dataValue: '120',
      });

      // expect: Its getBBox() is x 0, y 80, width 50, height 120.
      const bbox = await page.locator('#bar-apples').evaluate((el) => {
        const b = (el as SVGGraphicsElement).getBBox();
        return { x: b.x, y: b.y, width: b.width, height: b.height };
      });
      expect(bbox).toEqual({ x: 0, y: 80, width: 50, height: 120 });
    });
  });
});
