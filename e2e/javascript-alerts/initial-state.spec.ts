// spec: specs/javascript-alerts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page state, alert and confirm', () => {
  test('Initial page state', async ({ page }) => {
    let dialogCount = 0;
    page.on('dialog', async (dialog) => {
      dialogCount++;
      await dialog.dismiss();
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/javascript_alerts (baseURL + /javascript_alerts).', async () => {
      await page.goto('/javascript_alerts');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'JavaScript Alerts' is visible.
      await expect(
        page.getByRole('heading', { level: 3, name: 'JavaScript Alerts' }),
      ).toBeVisible();

      // expect: Paragraph 'Here are some examples of different JavaScript alerts which can be troublesome for automation' is visible.
      await expect(
        page.getByText(
          'Here are some examples of different JavaScript alerts which can be troublesome for automation',
          { exact: true },
        ),
      ).toBeVisible();

      // expect: Header 'Skip to content' (#content), home link and footer links 'Elemental Selenium' and 'Sauce Labs' are present.
      await expect(page.getByRole('link', { name: 'Skip to content' })).toBeVisible();
      await expect(page.locator('#content')).toBeAttached();
      const homeLink = page.getByRole('link', { name: 'The Internet: home' });
      await expect(homeLink).toBeVisible();
      await expect(homeLink).toHaveAttribute('href', '/');
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeAttached();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeAttached();
    });

    await test.step('Inspect the buttons.', async () => {
      const buttons = page.locator('.example ul button');

      // expect: Exactly three buttons are visible and enabled with texts 'Click for JS Alert', 'Click for JS Confirm' and 'Click for JS Prompt' in that order.
      await expect(buttons).toHaveCount(3);
      await expect(buttons).toHaveText([
        'Click for JS Alert',
        'Click for JS Confirm',
        'Click for JS Prompt',
      ]);
      for (let i = 0; i < 3; i++) {
        await expect(buttons.nth(i)).toBeVisible();
        await expect(buttons.nth(i)).toBeEnabled();
      }

      // expect: Each button is inside its own list item.
      const listItems = page.locator('.example ul li');
      await expect(listItems).toHaveCount(3);
      for (let i = 0; i < 3; i++) {
        await expect(listItems.nth(i).locator('button')).toHaveCount(1);
      }
    });

    await test.step('Inspect the result area.', async () => {
      const result = page.locator('#result');

      // expect: Heading level 4 'Result:' is visible.
      await expect(page.getByRole('heading', { level: 4, name: 'Result:' })).toBeVisible();

      // expect: `#result` exists directly after the heading, has text '' and innerHTML ''.
      await expect(page.locator('h4 + #result')).toHaveCount(1);
      expect(await result.evaluate((el) => el.previousElementSibling?.tagName)).toBe('H4');
      expect(await result.evaluate((el) => el.previousElementSibling?.textContent)).toBe('Result:');
      await expect(result).toHaveText('');
      expect(await result.evaluate((el) => el.innerHTML)).toBe('');

      // expect: `#result` computed color is 'rgb(0, 128, 0)' and its rendered height is 0 (empty, yet attached to the DOM).
      const resultStyle = await result.evaluate((el) => ({
        color: getComputedStyle(el).color,
        height: el.getBoundingClientRect().height,
      }));
      expect(resultStyle.color).toBe('rgb(0, 128, 0)');
      expect(resultStyle.height).toBe(0);

      // expect: No dialog has fired (no `dialog` event was observed).
      expect(dialogCount).toBe(0);
    });
  });
});
