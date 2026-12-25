// spec: specs/locale.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Navigation, persistence and raw header negotiation', () => {
  test.use({ locale: 'en-US', timezoneId: 'UTC' });

  test('Language links navigate by URL and clicking Back reverts to browser language', async ({
    page,
  }) => {
    await test.step("In a context with locale 'en-US' and timezoneId 'UTC', navigate to /locale.", async () => {
      await page.goto('/locale');

      // expect: `#greeting` is 'Hello!' and `#server-language` is 'en'.
      await expect(page.locator('#greeting')).toHaveText('Hello!');
      await expect(page.locator('#server-language')).toHaveText('en');
    });

    await test.step("Click the German language link (`a.language-link` with text 'de').", async () => {
      await page.locator('a.language-link', { hasText: /^de$/ }).click();

      // expect: URL becomes https://the-internet.herokuapp.com/locale?lang=de.
      await expect(page).toHaveURL('/locale?lang=de');

      // expect: `#greeting` is 'Hallo!' with `lang="de"` and `#server-language` is 'de'.
      await expect(page.locator('#greeting')).toHaveText('Hallo!');
      await expect(page.locator('#greeting')).toHaveAttribute('lang', 'de');
      await expect(page.locator('#server-language')).toHaveText('de');

      // expect: `#browser-language` is still 'en-US', `#browser-timezone` is 'UTC' and `#formatted-date` is still 'Wednesday, April 15, 2026 at 12:00 PM'.
      await expect(page.locator('#browser-language')).toHaveText('en-US');
      await expect(page.locator('#browser-timezone')).toHaveText('UTC');
      await expect(page.locator('#formatted-date')).toHaveText(
        'Wednesday, April 15, 2026 at 12:00 PM',
      );
    });

    await test.step('Reload the page.', async () => {
      await page.reload();

      // expect: URL still contains `?lang=de` and `#greeting` remains 'Hallo!' / `de` (language comes from the URL).
      await expect(page).toHaveURL('/locale?lang=de');
      await expect(page.locator('#greeting')).toHaveText('Hallo!');
      await expect(page.locator('#server-language')).toHaveText('de');
    });

    await test.step('Go back in browser history to `/locale`.', async () => {
      await page.goBack();

      // expect: URL is https://the-internet.herokuapp.com/locale.
      await expect(page).toHaveURL('/locale');

      // expect: `#greeting` returns to 'Hello!' and `#server-language` returns to 'en'.
      await expect(page.locator('#greeting')).toHaveText('Hello!');
      await expect(page.locator('#server-language')).toHaveText('en');
    });

    await test.step('Check client storage for an app-specific language preference.', async () => {
      // expect: `localStorage` and `sessionStorage` contain no language/locale key (both were empty in observed runs).
      const storage = await page.evaluate(() => ({
        localStorage: Object.keys(localStorage),
        sessionStorage: Object.keys(sessionStorage),
      }));
      for (const key of [...storage.localStorage, ...storage.sessionStorage]) {
        expect(key.toLowerCase()).not.toContain('lang');
        expect(key.toLowerCase()).not.toContain('locale');
      }
    });
  });
});
