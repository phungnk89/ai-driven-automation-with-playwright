// spec: specs/challenging-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const LABELS = ['foo', 'bar', 'baz', 'qux'];
const EXPECTED_CLASSES = ['button', 'button alert', 'button success'];

test.describe('Page Structure and Dynamically Generated Values', () => {
  test('Action buttons use random UUID ids and labels from foo/bar/baz/qux that change on reload', async ({
    page,
  }) => {
    let buttons: import('@playwright/test').Locator;
    let firstIds: string[];

    await test.step('Navigate to https://the-internet.herokuapp.com/challenging_dom and inspect the three `.large-2.columns a` elements.', async () => {
      await page.goto('/challenging_dom');
      buttons = page.locator('.large-2.columns a');
      await expect(buttons).toHaveCount(3);

      // expect: There are exactly three links, with class attributes 'button', 'button alert', and 'button success' in that order.
      const classes = await buttons.evaluateAll((els) => els.map((el) => el.getAttribute('class')));
      expect(classes).toEqual(EXPECTED_CLASSES);

      // expect: Each link has href '' and a text label that is one of 'foo', 'bar', 'baz', or 'qux'.
      const hrefs = await buttons.evaluateAll((els) => els.map((el) => el.getAttribute('href')));
      expect(hrefs).toEqual(['', '', '']);

      const labels = await buttons.evaluateAll((els) =>
        els.map((el) => (el.textContent ?? '').trim()),
      );
      for (const label of labels) {
        expect(LABELS).toContain(label);
      }

      // expect: Each link has an id matching the UUID pattern and all three ids are distinct.
      firstIds = await buttons.evaluateAll((els) => els.map((el) => el.id));
      for (const id of firstIds) {
        expect(id).toMatch(UUID_PATTERN);
      }
      expect(new Set(firstIds).size).toBe(3);
    });

    await test.step('Record the three ids and labels, reload the page, and inspect the three links again.', async () => {
      await page.reload();
      await expect(buttons).toHaveCount(3);

      // expect: All three ids are different from the ids recorded before the reload.
      const secondIds = await buttons.evaluateAll((els) => els.map((el) => el.id));
      for (let i = 0; i < 3; i += 1) {
        expect(secondIds[i]).not.toBe(firstIds[i]);
      }
      for (const id of secondIds) {
        expect(id).toMatch(UUID_PATTERN);
      }

      // expect: The class attributes remain 'button', 'button alert', and 'button success' in the same order.
      const classesAfterReload = await buttons.evaluateAll((els) =>
        els.map((el) => el.getAttribute('class')),
      );
      expect(classesAfterReload).toEqual(EXPECTED_CLASSES);

      // expect: Every new label is still one of 'foo', 'bar', 'baz', or 'qux' (labels may repeat within a load).
      const labelsAfterReload = await buttons.evaluateAll((els) =>
        els.map((el) => (el.textContent ?? '').trim()),
      );
      for (const label of labelsAfterReload) {
        expect(LABELS).toContain(label);
      }
    });
  });
});
