// spec: specs/canvas.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const INSTRUCTIONS =
  'Click inside the canvas to draw a dot. Click it, then type to write text; press Enter to submit it. Everything is drawn on the canvas, so it is not in the DOM.';

test.describe('Initial State and Keyboard Focus', () => {
  test('Initial page state and instruction text', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/canvas.', async () => {
      await page.goto('/canvas');

      // expect: The page URL is https://the-internet.herokuapp.com/canvas and the page title is 'The Internet'.
      await expect(page).toHaveURL('/canvas');
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Canvas' is visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Canvas' })).toBeVisible();

      // expect: The instruction paragraph reads exactly '...'.
      await expect(page.locator('.example > p').first()).toHaveText(INSTRUCTIONS);

      // expect: The status paragraph #canvas-log has the exact text 'Nothing yet'.
      await expect(page.locator('#canvas-log')).toHaveText('Nothing yet');

      // expect: The footer text 'Powered by Elemental Selenium and Sauce Labs' is visible.
      await expect(page.locator('#page-footer')).toContainText(
        'Powered by Elemental Selenium and Sauce Labs',
      );
    });

    await test.step('Verify that the page contains no form controls for text entry.', async () => {
      // expect: There are no input, textarea, select, or contenteditable elements on the page.
      await expect(page.locator('input, textarea, select')).toHaveCount(0);
      await expect(page.locator('[contenteditable]')).toHaveCount(0);

      // expect: The only interactive drawing surface is canvas#canvas with tabindex='0'.
      await expect(page.locator('canvas')).toHaveCount(1);
      const canvas = page.locator('canvas#canvas');
      await expect(canvas).toHaveCount(1);
      await expect(canvas).toHaveAttribute('tabindex', '0');
    });
  });
});
