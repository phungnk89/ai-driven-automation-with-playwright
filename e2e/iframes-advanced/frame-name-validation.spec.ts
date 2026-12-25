// spec: specs/iframes-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Frame endpoint and edge cases', () => {
  test('Frame name validation falls back to plain', async ({ page }) => {
    await test.step('Navigate to /iframes_advanced/frame?name=alpha and to /iframes_advanced/frame (no query string).', async () => {
      await page.goto('/iframes_advanced/frame?name=alpha');
      // expect: The 'alpha' URL renders title 'Frame: alpha'.
      await expect(page).toHaveTitle('Frame: alpha');

      const plainResponse = await page.goto('/iframes_advanced/frame');
      // expect: The URL without a name parameter renders title 'Frame: plain' with H4 'Frame: plain' and a message from 'plain'.
      await expect(page).toHaveTitle('Frame: plain');
      await expect(page.locator('h4#frame-title')).toHaveText('Frame: plain');
      expect(plainResponse?.status()).toBe(200);

      await page.evaluate(() => {
        window.__messages = [];
        window.addEventListener('message', (event) => window.__messages!.push(event.data));
      });
      await page.locator('button#send-message').click();
      await expect(page.locator('button#send-message')).toHaveText('Message sent');
      await expect.poll(() => page.evaluate(() => window.__messages!.length)).toBeGreaterThan(0);
      expect(await page.evaluate(() => window.__messages![0])).toEqual({
        from: 'plain',
        text: 'hello',
      });
    });

    await test.step("Try the names 'Alpha', 'alpha-1', 'alpha_1', '123', 'alpha beta', '<b>x</b>' and 21 lowercase letters.", async () => {
      const invalidNames = [
        'Alpha',
        'alpha-1',
        'alpha_1',
        '123',
        'alpha beta',
        '<b>x</b>',
        'a'.repeat(21),
      ];
      for (const name of invalidNames) {
        await page.goto(`/iframes_advanced/frame?name=${encodeURIComponent(name)}`);
        // expect: Every one of these renders 'Frame: plain'.
        await expect(page).toHaveTitle('Frame: plain');
        await expect(page.locator('h4#frame-title')).toHaveText('Frame: plain');
        // expect: The heading and title never echo the rejected input.
        const visibleText = await page.locator('body').innerText();
        expect(visibleText).not.toContain(name);
      }
    });

    await test.step('Try a name made of 20 lowercase letters and a name made of 1 lowercase letter.', async () => {
      for (const name of ['a'.repeat(20), 'a']) {
        await page.goto(`/iframes_advanced/frame?name=${encodeURIComponent(name)}`);
        // expect: Both names are accepted and echoed in the title and H4 ('Frame: <name>').
        await expect(page).toHaveTitle(`Frame: ${name}`);
        await expect(page.locator('h4#frame-title')).toHaveText(`Frame: ${name}`);
      }
      // expect: This confirms the accepted pattern is 1 to 20 lowercase ASCII letters.
      await page.goto(`/iframes_advanced/frame?name=${'b'.repeat(20)}`);
      await expect(page).toHaveTitle('Frame: ' + 'b'.repeat(20));
    });
  });
});
