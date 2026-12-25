// spec: specs/stale-element.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Manual list rebuilds', () => {
  test('Initial page state', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/stale_element (baseURL + /stale_element).', async () => {
      await page.goto('/stale_element');

      // expect: Page title is "The Internet".
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 "Stale Element" is visible.
      await expect(page.getByRole('heading', { name: 'Stale Element', level: 3 })).toBeVisible();

      // expect: The explanatory paragraph mentions "thrown away and drawn again" and "a reference to an old one is stale".
      const example = page.locator('#content .example p').first();
      await expect(example).toContainText('thrown away and drawn again');
      await expect(example).toContainText('a reference to an old one is stale');

      // expect: The paragraph contains a link with text "/stale_element?interval=2000" and href="/stale_element?interval=2000".
      const exampleLink = example.getByRole('link');
      await expect(exampleLink).toHaveText('/stale_element?interval=2000');
      await expect(exampleLink).toHaveAttribute('href', '/stale_element?interval=2000');

      // expect: URL has no query string.
      await expect(page).toHaveURL('/stale_element');
    });

    await test.step('Inspect the button and list.', async () => {
      const button = page.locator('#rerender');

      // expect: Button #rerender is visible, enabled, has type="button" and text "Rebuild the list".
      await expect(button).toBeVisible();
      await expect(button).toBeEnabled();
      await expect(button).toHaveAttribute('type', 'button');
      await expect(button).toHaveText('Rebuild the list');

      // expect: Exactly one ul#items exists and it has no class attribute.
      const list = page.locator('ul#items');
      await expect(list).toHaveCount(1);
      expect(await list.getAttribute('class')).toBeNull();

      // expect: #items li count is 3.
      const items = page.locator('#items li');
      await expect(items).toHaveCount(3);

      // expect: The three items have class "item", data-index values "1", "2", "3",
      // and texts "Item 1", "Item 2", "Item 3" in order.
      expect(
        await items.evaluateAll((els) =>
          els.map((el) => ({
            className: el.getAttribute('class'),
            dataIndex: el.getAttribute('data-index'),
            text: el.textContent?.trim(),
          })),
        ),
      ).toEqual([
        { className: 'item', dataIndex: '1', text: 'Item 1' },
        { className: 'item', dataIndex: '2', text: 'Item 2' },
        { className: 'item', dataIndex: '3', text: 'Item 3' },
      ]);
    });

    await test.step('Inspect the status texts.', async () => {
      // expect: #render-count text is "Rebuilt 0 times".
      await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');

      // expect: #timer-status text is "Timer: off".
      await expect(page.locator('#timer-status')).toHaveText('Timer: off');
    });
  });
});
