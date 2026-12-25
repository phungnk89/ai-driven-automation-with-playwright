// spec: specs/locale.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Overrides and invalid parameters', () => {
  test('?lang overrides greeting only, leaving browser locale and time zone intact', async ({
    openPage,
  }) => {
    await test.step("Create a context with locale 'en-US' and timezoneId 'UTC' and navigate to `/locale?lang=de`.", async () => {
      {
        const { page } = await openPage({ locale: 'en-US', timezoneId: 'UTC' });
        await page.goto('/locale?lang=de');

        // expect: `#greeting` is 'Hallo!' with `lang="de"` and `#server-language` is 'de'.
        await expect(page.locator('#greeting')).toHaveText('Hallo!');
        await expect(page.locator('#greeting')).toHaveAttribute('lang', 'de');
        await expect(page.locator('#server-language')).toHaveText('de');

        // expect: `#browser-language` remains 'en-US', `#browser-timezone` remains 'UTC'.
        await expect(page.locator('#browser-language')).toHaveText('en-US');
        await expect(page.locator('#browser-timezone')).toHaveText('UTC');

        // expect: `#formatted-date` remains 'Wednesday, April 15, 2026 at 12:00 PM', number '1,234,567.891', price '€1,234.50'. Close the context.
        await expect(page.locator('#formatted-date')).toHaveText(
          'Wednesday, April 15, 2026 at 12:00 PM',
        );
        await expect(page.locator('#formatted-number')).toHaveText('1,234,567.891');
        await expect(page.locator('#formatted-price')).toHaveText('€1,234.50');
      }
    });

    await test.step("Create a context with locale 'es-ES' and timezoneId 'America/Los_Angeles' and navigate to `/locale?lang=fr`.", async () => {
      {
        const { page } = await openPage({ locale: 'es-ES', timezoneId: 'America/Los_Angeles' });
        await page.goto('/locale?lang=fr');

        // expect: `#greeting` is 'Bonjour !' with `lang="fr"` and `#server-language` is 'fr'.
        await expect(page.locator('#greeting')).toHaveText('Bonjour !');
        await expect(page.locator('#greeting')).toHaveAttribute('lang', 'fr');
        await expect(page.locator('#server-language')).toHaveText('fr');

        // expect: `#browser-language` is 'es-ES' and `#browser-timezone` is 'America/Los_Angeles'.
        await expect(page.locator('#browser-language')).toHaveText('es-ES');
        await expect(page.locator('#browser-timezone')).toHaveText('America/Los_Angeles');

        // expect: `#formatted-date` is 'miércoles, 15 de abril de 2026, 5:00' (UTC noon minus 7 hours in April).
        await expect(page.locator('#formatted-date')).toHaveText(
          'miércoles, 15 de abril de 2026, 5:00',
        );

        // expect: `#formatted-number` is '1.234.567,891' and `#formatted-price` '1234,50 €'. Close the context.
        await expect(page.locator('#formatted-number')).toHaveText('1.234.567,891');
        await expect(page.locator('#formatted-price')).toHaveText('1234,50\u00a0€');
      }
    });

    await test.step("Create a context with locale 'fr-FR' and timezoneId 'Europe/Paris' and navigate to `/locale?lang=ja`.", async () => {
      {
        const { page } = await openPage({ locale: 'fr-FR', timezoneId: 'Europe/Paris' });
        await page.goto('/locale?lang=ja');

        // expect: `#greeting` is 'こんにちは！' with `lang="ja"`; `#server-language` is 'ja'.
        await expect(page.locator('#greeting')).toHaveText('こんにちは！');
        await expect(page.locator('#greeting')).toHaveAttribute('lang', 'ja');
        await expect(page.locator('#server-language')).toHaveText('ja');

        // expect: `#browser-language` is 'fr-FR', `#browser-timezone` is 'Europe/Paris', `#formatted-date` is 'mercredi 15 avril 2026 à 14:00'.
        await expect(page.locator('#browser-language')).toHaveText('fr-FR');
        await expect(page.locator('#browser-timezone')).toHaveText('Europe/Paris');
        await expect(page.locator('#formatted-date')).toHaveText('mercredi 15 avril 2026 à 14:00');
      }
    });
  });
});
