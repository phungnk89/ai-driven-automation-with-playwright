// spec: specs/challenging-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const LABELS = ['foo', 'bar', 'baz', 'qux'];

test.describe('Action Button Behavior', () => {
  test('Clicking the plain action button reloads the page and regenerates ids and labels', async ({
    page,
  }) => {
    let buttons: import('@playwright/test').Locator;
    let firstIds: string[];
    let firstRowText: string;
    let plainButton: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/challenging_dom and record the three button ids, labels, and the first...', async () => {
      await page.goto('/challenging_dom');
      buttons = page.locator('.large-2.columns a');

      // expect: The page URL is https://the-internet.herokuapp.com/challenging_dom and the ids match the UUID pattern.
      await expect(page).toHaveURL('/challenging_dom');
      firstIds = await buttons.evaluateAll((els) => els.map((el) => el.id));
      for (const id of firstIds) {
        expect(id).toMatch(UUID_PATTERN);
      }
      firstRowText = await page.locator('table tbody tr').first().innerText();

      // expect: The plain button is `a.button:not(.alert):not(.success)` with href ''.
      plainButton = page.locator('a.button:not(.alert):not(.success)');
      await expect(plainButton).toHaveCount(1);
      await expect(plainButton).toHaveAttribute('href', '');
    });

    await test.step('Click the plain action button and wait for the navigation/reload to finish.', async () => {
      await Promise.all([page.waitForEvent('load'), plainButton.click()]);

      // expect: The page URL is still https://the-internet.herokuapp.com/challenging_dom with no hash.
      await expect(page).toHaveURL('/challenging_dom');

      // expect: All three button ids are different from the recorded ids and the labels are again within {foo, bar, baz, qux}.
      const secondIds = await buttons.evaluateAll((els) => els.map((el) => el.id));
      for (let i = 0; i < 3; i += 1) {
        expect(secondIds[i]).not.toBe(firstIds[i]);
      }
      const secondLabels = await buttons.evaluateAll((els) =>
        els.map((el) => (el.textContent ?? '').trim()),
      );
      for (const label of secondLabels) {
        expect(LABELS).toContain(label);
      }

      // expect: The class order 'button', 'button alert', 'button success' is preserved.
      const classes = await buttons.evaluateAll((els) => els.map((el) => el.getAttribute('class')));
      expect(classes).toEqual(['button', 'button alert', 'button success']);

      // expect: The first table row still reads the same text and heading 'Challenging DOM' is visible.
      const firstRowAfter = page.locator('table tbody tr').first();
      await expect(firstRowAfter).toHaveText(
        'Iuvaret0 Apeirian0 Adipisci0 Definiebas0 Consequuntur0 Phaedrum0 edit delete',
      );
      expect(firstRowText.replace(/\s+/g, ' ').trim()).toBe(
        'Iuvaret0 Apeirian0 Adipisci0 Definiebas0 Consequuntur0 Phaedrum0 edit delete',
      );
      await expect(page.getByRole('heading', { level: 3, name: 'Challenging DOM' })).toBeVisible();
    });
  });
});
