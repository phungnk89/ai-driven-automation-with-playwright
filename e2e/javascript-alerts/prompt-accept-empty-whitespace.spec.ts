// spec: specs/javascript-alerts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Prompt handling', () => {
  test('JS Prompt accepted with empty and whitespace text preserves the raw value', async ({
    page,
  }) => {
    let result: import('@playwright/test').Locator;
    let dialogInfo: { type: string; message: string; defaultValue: string } | undefined;

    await test.step("Navigate to /javascript_alerts and register `page.once('dialog', ...)` to call `dialog.accept('')`.", async () => {
      await page.goto('/javascript_alerts');
      result = page.locator('#result');
      dialogInfo = undefined;
      page.once('dialog', async (dialog) => {
        dialogInfo = {
          type: dialog.type(),
          message: dialog.message(),
          defaultValue: dialog.defaultValue(),
        };
        await dialog.accept('');
      });

      // expect: `#result` is initially empty.
      await expect(result).toHaveText('');
    });

    await test.step("Click 'Click for JS Prompt'.", async () => {
      await page.getByRole('button', { name: 'Click for JS Prompt' }).click();

      // expect: The dialog has type 'prompt', message 'I am a JS prompt', defaultValue ''.
      expect(dialogInfo).toEqual({ type: 'prompt', message: 'I am a JS prompt', defaultValue: '' });

      // expect: `#result` text becomes exactly 'You entered: ' (with one trailing space and no extra text).
      expect(await result.evaluate((el) => el.textContent)).toBe('You entered: ');
    });

    await test.step("Register another `page.once('dialog', ...)` to call `dialog.accept(' spaced ')` and click 'Click for JS Prompt' again.", async () => {
      let spacedDialogInfo: { type: string; message: string; defaultValue: string } | undefined;
      page.once('dialog', async (dialog) => {
        spacedDialogInfo = {
          type: dialog.type(),
          message: dialog.message(),
          defaultValue: dialog.defaultValue(),
        };
        await dialog.accept('  spaced  ');
      });
      await page.getByRole('button', { name: 'Click for JS Prompt' }).click();

      // expect: `#result` text becomes exactly 'You entered:   spaced  ' (three spaces after the colon and two trailing spaces; the entered text is not trimmed).
      expect(spacedDialogInfo).toEqual({
        type: 'prompt',
        message: 'I am a JS prompt',
        defaultValue: '',
      });
      expect(await result.evaluate((el) => el.textContent)).toBe('You entered:   spaced  ');
    });
  });
});
