// spec: specs/frames.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('iFrame and TinyMCE editor', () => {
  test('Reloading the iFrame page resets the editor content', async ({ page }) => {
    // 1. Navigate to /iframe, wait for the editor, fill the editor body inside the iframe with 'Filled by Playwright' and verify the body shows that text.
    await page.goto('/iframe');
    const editorBody = page.frameLocator('iframe').locator('body');
    await expect(editorBody).toHaveText('Your content goes here.');
    await editorBody.fill('Filled by Playwright');

    // expect: Editor body innerText is 'Filled by Playwright' and innerHTML is '<p>Filled by Playwright</p>'.
    await expect(editorBody).toHaveText('Filled by Playwright');
    await expect
      .poll(() => editorBody.evaluate((el) => el.innerHTML))
      .toBe('<p>Filled by Playwright</p>');

    // 2. Reload the page (page.reload()) and wait for the editor to initialize again.
    await page.reload();
    await expect(editorBody).toHaveText('Your content goes here.');

    // expect: page.frames() has length 2 and the iframe name is still 'mce_0_ifr'.
    await expect
      .poll(() => page.frames().map((frame) => frame.name()), { timeout: 10000 })
      .toEqual(['', 'mce_0_ifr']);

    // expect: There is still exactly one iframe (#mce_0_ifr).
    await expect(page.locator('iframe')).toHaveCount(1);
    await expect(page.locator('iframe#mce_0_ifr')).toHaveCount(1);

    // expect: The editor body innerText is restored to 'Your content goes here.' and innerHTML to '<p>Your content goes here.</p>'.
    await expect(editorBody).toHaveText('Your content goes here.');
    await expect
      .poll(() => editorBody.evaluate((el) => el.innerHTML))
      .toBe('<p>Your content goes here.</p>');
  });
});
