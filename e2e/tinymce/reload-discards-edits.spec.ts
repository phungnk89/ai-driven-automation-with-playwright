// spec: specs/tinymce.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Persistence and boundaries', () => {
  test('Reload discards edits and resets the editor', async ({ page }) => {
    const body = page.frameLocator('iframe.tox-edit-area__iframe').locator('body#tinymce');

    await test.step('Navigate to /tinymce, wait for the editor, click into the iframe body, select all with ControlOrMeta+A and type "Pers...', async () => {
      await page.goto('/tinymce');
      await expect(page.locator('.tox-tinymce')).toBeVisible();
      await expect(body).toHaveText('Your content goes here.');
      await body.click();
      await page.keyboard.press('ControlOrMeta+A');
      await page.keyboard.type('Persist?');

      // expect: Iframe body innerHTML is `<p>Persist?</p>`.
      await expect(body).toHaveJSProperty('innerHTML', '<p>Persist?</p>');

      // expect: The hidden `#mce_0` value is still "Your content goes here." (no save/persistence mechanism).
      await expect(page.locator('#mce_0')).toHaveValue('Your content goes here.');
    });

    await test.step('Reload the page and wait for `.tox-tinymce` to be visible again.', async () => {
      await page.reload();
      await expect(page.locator('.tox-tinymce')).toBeVisible();
      const reloadedBody = page
        .frameLocator('iframe.tox-edit-area__iframe')
        .locator('body#tinymce');
      await expect(reloadedBody).toHaveText('Your content goes here.');

      // expect: Iframe body innerHTML is reset to `<p>Your content goes here.</p>`.
      await expect(reloadedBody).toHaveJSProperty('innerHTML', '<p>Your content goes here.</p>');

      // expect: `#mce_0` value is reset to "Your content goes here.".
      await expect(page.locator('#mce_0')).toHaveValue('Your content goes here.');

      // expect: The edited text "Persist?" is not present anywhere in the iframe body.
      await expect(reloadedBody).not.toContainText('Persist?');
    });
  });
});
