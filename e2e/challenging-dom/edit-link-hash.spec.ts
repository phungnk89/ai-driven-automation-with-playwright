// spec: specs/challenging-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

test.describe('Table Action Links', () => {
  test('Edit links update the URL hash to #edit without reloading or changing generated values', async ({
    page,
  }) => {
    let dialogMessages: string[];
    let buttons: import('@playwright/test').Locator;
    let idsBefore: string[];
    let labelsBefore: string[];
    let scriptBefore: string;

    await test.step('Navigate to https://the-internet.herokuapp.com/challenging_dom and record the three button ids, labels, and the canva...', async () => {
      dialogMessages = [];
      page.on('dialog', async (dialog) => {
        dialogMessages.push(dialog.message());
        await dialog.accept();
      });

      await page.goto('/challenging_dom');
      buttons = page.locator('.large-2.columns a');
      idsBefore = await buttons.evaluateAll((els) => els.map((el) => el.id));
      labelsBefore = await buttons.evaluateAll((els) =>
        els.map((el) => (el.textContent ?? '').trim()),
      );
      scriptBefore = (await page.locator('#content script').last().textContent()) ?? '';

      // expect: The three button ids are UUIDs and the URL has no fragment.
      for (const id of idsBefore) {
        expect(id).toMatch(UUID_PATTERN);
      }
      expect(page.url()).toBe(fullUrl('/challenging_dom'));
    });

    await test.step('Click the edit link in the first table row (`table tbody tr:nth-child(1) a[href="#edit"]`).', async () => {
      await page.locator('table tbody tr:nth-child(1) a[href="#edit"]').click();

      // expect: The page URL becomes https://the-internet.herokuapp.com/challenging_dom#edit.
      await expect(page).toHaveURL('/challenging_dom#edit');

      // expect: No reload occurs: all three button ids, labels, and the canvas script text are identical to the recorded values.
      const idsAfter = await buttons.evaluateAll((els) => els.map((el) => el.id));
      const labelsAfter = await buttons.evaluateAll((els) =>
        els.map((el) => (el.textContent ?? '').trim()),
      );
      const scriptAfter = page.locator('#content script').last();
      expect(idsAfter).toEqual(idsBefore);
      expect(labelsAfter).toEqual(labelsBefore);
      await expect.poll(() => scriptAfter.textContent()).toBe(scriptBefore);

      // expect: No dialog appears and the table still has 10 rows.
      expect(dialogMessages).toHaveLength(0);
      await expect(page.locator('table tbody tr')).toHaveCount(10);
    });

    await test.step('Focus the edit link in row 5 and press Enter.', async () => {
      await page.locator('table tbody tr:nth-child(5) a[href="#edit"]').focus();
      await page.keyboard.press('Enter');

      // expect: The URL still ends with '#edit' after keyboard activation.
      await expect.poll(() => page.url().endsWith('#edit')).toBe(true);

      // expect: Button ids, labels, and the canvas script text remain unchanged (fragment navigation only).
      const idsAfterKeyboard = await buttons.evaluateAll((els) => els.map((el) => el.id));
      const labelsAfterKeyboard = await buttons.evaluateAll((els) =>
        els.map((el) => (el.textContent ?? '').trim()),
      );
      const scriptAfterKeyboard = page.locator('#content script').last();
      expect(idsAfterKeyboard).toEqual(idsBefore);
      expect(labelsAfterKeyboard).toEqual(labelsBefore);
      await expect.poll(() => scriptAfterKeyboard.textContent()).toBe(scriptBefore);
    });
  });
});
