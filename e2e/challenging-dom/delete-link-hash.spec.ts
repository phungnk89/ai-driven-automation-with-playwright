// spec: specs/challenging-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Table Action Links', () => {
  test('Delete links update the URL hash to #delete and leave all rows intact', async ({
    page,
  }) => {
    let dialogMessages: string[];
    let buttons: import('@playwright/test').Locator;
    let rows: import('@playwright/test').Locator;
    let idsBefore: string[];
    let rowTextsBefore: string[];

    await test.step('Navigate to https://the-internet.herokuapp.com/challenging_dom and record the three button ids and the text of all te...', async () => {
      dialogMessages = [];
      page.on('dialog', async (dialog) => {
        dialogMessages.push(dialog.message());
        await dialog.accept();
      });

      await page.goto('/challenging_dom');
      buttons = page.locator('.large-2.columns a');
      rows = page.locator('table tbody tr');
      idsBefore = await buttons.evaluateAll((els) => els.map((el) => el.id));
      rowTextsBefore = await rows.evaluateAll((els) =>
        els.map((el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim()),
      );

      // expect: Ten rows exist, row 1 begins with 'Iuvaret0' and row 10 begins with 'Iuvaret9'.
      await expect(rows).toHaveCount(10);
      expect(rowTextsBefore[0].startsWith('Iuvaret0')).toBe(true);
      expect(rowTextsBefore[9].startsWith('Iuvaret9')).toBe(true);
    });

    await test.step('Click the delete link in the last row (`table tbody tr:nth-child(10) a[href="#delete"]`).', async () => {
      await page.locator('table tbody tr:nth-child(10) a[href="#delete"]').click();

      // expect: The page URL becomes https://the-internet.herokuapp.com/challenging_dom#delete.
      await expect(page).toHaveURL('/challenging_dom#delete');

      // expect: The table still has exactly 10 rows with the same text content as recorded (the row is not deleted).
      await expect(rows).toHaveCount(10);
      const rowTextsAfter = await rows.evaluateAll((els) =>
        els.map((el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim()),
      );
      expect(rowTextsAfter).toEqual(rowTextsBefore);

      // expect: No reload occurs: all three button ids are identical to the recorded ids, and no dialog appears.
      const idsAfter = await buttons.evaluateAll((els) => els.map((el) => el.id));
      expect(idsAfter).toEqual(idsBefore);
      expect(dialogMessages).toHaveLength(0);
    });

    await test.step('Focus the delete link in row 2 and press Enter.', async () => {
      await page.locator('table tbody tr:nth-child(2) a[href="#delete"]').focus();
      await page.keyboard.press('Enter');

      // expect: The URL still ends with '#delete' and the table still has 10 rows.
      await expect.poll(() => page.url().endsWith('#delete')).toBe(true);
      await expect(rows).toHaveCount(10);

      // expect: Button ids remain identical to the recorded ids, confirming only the URL fragment changed.
      const idsAfterKeyboard = await buttons.evaluateAll((els) => els.map((el) => el.id));
      expect(idsAfterKeyboard).toEqual(idsBefore);
    });
  });
});
