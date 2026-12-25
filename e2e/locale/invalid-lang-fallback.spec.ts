// spec: specs/locale.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Overrides and invalid parameters', () => {
  test('Invalid or unsupported ?lang values fall back to browser language', async ({
    openPage,
  }) => {
    await test.step("In a context with locale 'en-US' and timezoneId 'UTC', verify each of `/locale?lang=zz`, `/locale?lang=EN`, `/locale?...", async () => {
      {
        const { page } = await openPage({ locale: 'en-US', timezoneId: 'UTC' });
        const urls = [
          '/locale?lang=zz',
          '/locale?lang=EN',
          '/locale?lang=es-MX',
          '/locale?lang=',
          '/locale?foo=bar',
        ];
        for (const url of urls) {
          const response = await page.goto(url);

          // expect: For every URL, response status is 200 and no error page appears.
          expect(response?.status(), `status for ${url}`).toBe(200);
          await expect(page.locator('body')).not.toContainText('Internal Server Error');
          await expect(page.locator('body')).not.toContainText('404');

          // expect: `#greeting` is 'Hello!' with `lang="en"` and `#server-language` is 'en' for all five URLs.
          await expect(page.locator('#greeting'), `greeting for ${url}`).toHaveText('Hello!');
          await expect(page.locator('#greeting'), `greeting lang for ${url}`).toHaveAttribute(
            'lang',
            'en',
          );
          await expect(page.locator('#server-language'), `server-language for ${url}`).toHaveText(
            'en',
          );
        }
      }
    });

    await test.step("In a context with locale 'de-DE' and timezoneId 'Europe/Berlin', navigate to `/locale?lang=zz`.", async () => {
      {
        const { page } = await openPage({ locale: 'de-DE', timezoneId: 'Europe/Berlin' });
        await page.goto('/locale?lang=zz');

        // expect: `#greeting` is 'Hallo!' with `lang="de"` and `#server-language` is 'de' (falls back to the German Accept-Language, not to English).
        await expect(page.locator('#greeting')).toHaveText('Hallo!');
        await expect(page.locator('#greeting')).toHaveAttribute('lang', 'de');
        await expect(page.locator('#server-language')).toHaveText('de');

        // expect: `#browser-language` is 'de-DE' and `#formatted-date` is 'Mittwoch, 15. April 2026 um 14:00'.
        await expect(page.locator('#browser-language')).toHaveText('de-DE');
        await expect(page.locator('#formatted-date')).toHaveText(
          'Mittwoch, 15. April 2026 um 14:00',
        );
      }
    });

    await test.step("In an 'en-US' / 'UTC' context, navigate to `/locale?lang=es&lang=fr`.", async () => {
      {
        const { page } = await openPage({ locale: 'en-US', timezoneId: 'UTC' });
        await page.goto('/locale?lang=es&lang=fr');

        // expect: `#greeting` is 'Bonjour !' with `lang="fr"` and `#server-language` is 'fr' (the last supported occurrence wins).
        await expect(page.locator('#greeting')).toHaveText('Bonjour !');
        await expect(page.locator('#greeting')).toHaveAttribute('lang', 'fr');
        await expect(page.locator('#server-language')).toHaveText('fr');
      }
    });
  });
});
