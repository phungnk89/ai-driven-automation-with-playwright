// spec: specs/frames.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('iFrame and TinyMCE editor', () => {
  test('Editing content inside the editor iframe via frameLocator', async ({ page }) => {
    let editorBody: import('@playwright/test').Locator;

    await test.step("Navigate to /iframe and wait for the editor body to show 'Your content goes here.'.", async () => {
      await page.goto('/iframe');
      editorBody = page.frameLocator('iframe').locator('body');
      await expect(editorBody).toHaveText('Your content goes here.');

      // expect: The editor body inside the iframe is visible and contains '<p>Your content goes here.</p>'.
      await expect(editorBody).toBeVisible();
      expect(await editorBody.evaluate((el) => el.innerHTML)).toBe(
        '<p>Your content goes here.</p>',
      );
    });

    await test.step("Use the frame locator for the iframe to fill its body with 'Filled by Playwright'.", async () => {
      await editorBody.fill('Filled by Playwright');

      // expect: The editor body innerText becomes 'Filled by Playwright'.
      await expect(editorBody).toHaveText('Filled by Playwright');

      // expect: The editor body innerHTML becomes '<p>Filled by Playwright</p>'.
      await expect
        .poll(() => editorBody.evaluate((el) => el.innerHTML))
        .toBe('<p>Filled by Playwright</p>');

      // expect: tinymce.get('mce_0').getContent() returns '<p>Filled by Playwright</p>'.
      await expect
        .poll(() =>
          page.evaluate(() => {
            const tinymce = (
              window as unknown as {
                tinymce?: { get: (id: string) => { getContent: () => string } };
              }
            ).tinymce;
            return tinymce ? tinymce.get('mce_0').getContent() : '';
          }),
        )
        .toBe('<p>Filled by Playwright</p>');

      // expect: page.frame({ name: 'mce_0_ifr' }).locator('body').innerHTML() returns '<p>Filled by Playwright</p>'.
      const editorFrame = page.frame({ name: 'mce_0_ifr' });
      expect(editorFrame).not.toBeNull();
      expect((await editorFrame!.locator('body').innerHTML()).trim()).toBe(
        '<p>Filled by Playwright</p>',
      );
    });

    await test.step('Check the hidden textarea and URL after editing.', async () => {
      // expect: textarea#mce_0 value remains the original 'Your content goes here.' (the textarea is not synced during editing).
      await expect(page.locator('textarea#mce_0')).toHaveValue('Your content goes here.');

      // expect: URL remains https://the-internet.herokuapp.com/iframe and #flash-messages is still empty.
      await expect(page).toHaveURL('/iframe');
      await expect(page.locator('#flash-messages')).toHaveText('');
    });
  });
});
