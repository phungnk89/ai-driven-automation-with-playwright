// spec: specs/javascript-alerts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Prompt handling', () => {
  test('JS Prompt value is rendered as HTML via innerHTML', async ({ page }) => {
    // 1. Navigate to /javascript_alerts and register `page.once('dialog', ...)` to call `dialog.accept('<b>hi</b> & "q"')`.
    await page.goto('/javascript_alerts');
    const result = page.locator('#result');
    let dialogInfo: { type: string; message: string; defaultValue: string } | undefined;
    page.once('dialog', async (dialog) => {
      dialogInfo = {
        type: dialog.type(),
        message: dialog.message(),
        defaultValue: dialog.defaultValue(),
      };
      await dialog.accept('<b>hi</b> & "q"');
    });

    // expect: `#result` is initially empty.
    await expect(result).toHaveText('');

    // 2. Click the 'Click for JS Prompt' button.
    await page.getByRole('button', { name: 'Click for JS Prompt' }).click();

    // expect: The dialog type is 'prompt' with message 'I am a JS prompt' and defaultValue ''.
    expect(dialogInfo).toEqual({ type: 'prompt', message: 'I am a JS prompt', defaultValue: '' });

    // expect: `#result` textContent is exactly 'You entered: hi & "q"'.
    expect(await result.evaluate((el) => el.textContent)).toBe('You entered: hi & "q"');

    // expect: `#result` innerHTML is exactly `You entered: <b>hi</b> &amp; "q"`.
    expect(await result.evaluate((el) => el.innerHTML)).toBe('You entered: <b>hi</b> &amp; "q"');

    // expect: `#result b` matches exactly one element with text 'hi' (the tags were interpreted, not escaped as text).
    const bold = result.locator('b');
    await expect(bold).toHaveCount(1);
    await expect(bold).toHaveText('hi');
  });
});
