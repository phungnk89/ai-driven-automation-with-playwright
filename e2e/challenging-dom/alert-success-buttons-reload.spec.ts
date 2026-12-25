// spec: specs/challenging-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const LABELS = ['foo', 'bar', 'baz', 'qux'];

test.describe('Action Button Behavior', () => {
  test('The alert and success action buttons also reload the page', async ({ page }) => {
    let buttons: import('@playwright/test').Locator;
    let idsAfterAlert: string[];

    await test.step('Navigate to https://the-internet.herokuapp.com/challenging_dom and click `a.button.alert` (the second action button),...', async () => {
      await page.goto('/challenging_dom');
      buttons = page.locator('.large-2.columns a');
      const idsBefore = await buttons.evaluateAll((els) => els.map((el) => el.id));

      await Promise.all([page.waitForEvent('load'), page.locator('a.button.alert').click()]);

      // expect: The navigation performs a full page load; the URL remains https://the-internet.herokuapp.com/challenging_dom.
      await expect(page).toHaveURL('/challenging_dom');

      // expect: All three button ids changed compared with the values before the click, and heading 'Challenging DOM' is visible.
      idsAfterAlert = await buttons.evaluateAll((els) => els.map((el) => el.id));
      for (let i = 0; i < 3; i += 1) {
        expect(idsAfterAlert[i]).not.toBe(idsBefore[i]);
      }
      await expect(page.getByRole('heading', { level: 3, name: 'Challenging DOM' })).toBeVisible();
    });

    await test.step('Record the new ids, click `a.button.success` (the third action button), and wait for navigation.', async () => {
      await Promise.all([page.waitForEvent('load'), page.locator('a.button.success').click()]);

      // expect: The page reloads again; the URL remains https://the-internet.herokuapp.com/challenging_dom.
      await expect(page).toHaveURL('/challenging_dom');

      // expect: All three button ids are different from the values recorded before this second click.
      const idsAfterSuccess = await buttons.evaluateAll((els) => els.map((el) => el.id));
      for (let i = 0; i < 3; i += 1) {
        expect(idsAfterSuccess[i]).not.toBe(idsAfterAlert[i]);
      }

      // expect: Each button label remains one of 'foo', 'bar', 'baz', or 'qux'.
      const labels = await buttons.evaluateAll((els) =>
        els.map((el) => (el.textContent ?? '').trim()),
      );
      for (const label of labels) {
        expect(LABELS).toContain(label);
      }
    });
  });
});
