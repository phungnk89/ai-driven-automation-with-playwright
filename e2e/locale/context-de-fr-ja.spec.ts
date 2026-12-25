// spec: specs/locale.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Browser locale and time zone formatting', () => {
  test('German, French and Japanese contexts each localize the whole page', async ({
    openPage,
  }) => {
    const fixed = new Date(Date.UTC(2026, 3, 15, 12, 0, 0));

    await test.step("Create a context with locale 'de-DE' and timezoneId 'Europe/Berlin', navigate to /locale, then close the context.", async () => {
      {
        const { page } = await openPage({ locale: 'de-DE', timezoneId: 'Europe/Berlin' });
        await page.goto('/locale');

        // expect: `#greeting` is 'Hallo!' with `lang="de"`; `#server-language` is 'de' and paragraph reads 'Language: de (Deutsch)'.
        await expect(page.locator('#greeting')).toHaveText('Hallo!');
        await expect(page.locator('#greeting')).toHaveAttribute('lang', 'de');
        await expect(page.locator('#server-language')).toHaveText('de');
        await expect(
          page.locator('p').filter({ has: page.locator('#server-language') }),
        ).toHaveText('Language: de (Deutsch)');

        // expect: `#browser-language` is 'de-DE' and `#browser-timezone` is 'Europe/Berlin'.
        await expect(page.locator('#browser-language')).toHaveText('de-DE');
        await expect(page.locator('#browser-timezone')).toHaveText('Europe/Berlin');

        // expect: `#formatted-date` is 'Mittwoch, 15. April 2026 um 14:00'.
        await expect(page.locator('#formatted-date')).toHaveText(
          'Mittwoch, 15. April 2026 um 14:00',
        );

        // expect: `#formatted-number` is '1.234.567,891' and `#formatted-price` is '1.234,50 €' (non-breaking space before €).
        await expect(page.locator('#formatted-number')).toHaveText('1.234.567,891');
        await expect(page.locator('#formatted-price')).toHaveText('1.234,50\u00a0€');
      }
    });

    await test.step("Create a context with locale 'fr-FR' and timezoneId 'Europe/Paris', navigate to /locale, then close the context.", async () => {
      {
        const { page } = await openPage({ locale: 'fr-FR', timezoneId: 'Europe/Paris' });
        await page.goto('/locale');

        // expect: `#greeting` is 'Bonjour !' with `lang="fr"`; `#server-language` is 'fr' and paragraph reads 'Language: fr (Français)'.
        await expect(page.locator('#greeting')).toHaveText('Bonjour !');
        await expect(page.locator('#greeting')).toHaveAttribute('lang', 'fr');
        await expect(page.locator('#server-language')).toHaveText('fr');
        await expect(
          page.locator('p').filter({ has: page.locator('#server-language') }),
        ).toHaveText('Language: fr (Français)');

        // expect: `#browser-language` is 'fr-FR' and `#browser-timezone` is 'Europe/Paris'.
        await expect(page.locator('#browser-language')).toHaveText('fr-FR');
        await expect(page.locator('#browser-timezone')).toHaveText('Europe/Paris');

        // expect: `#formatted-date` is 'mercredi 15 avril 2026 à 14:00'.
        await expect(page.locator('#formatted-date')).toHaveText('mercredi 15 avril 2026 à 14:00');

        // expect: `#formatted-number` equals the French grouping of 1234567.891 ('1 234 567,891' with narrow no-break spaces).
        await expect(page.locator('#formatted-number')).toHaveText(
          new Intl.NumberFormat('fr-FR').format(1234567.891),
        );

        // expect: `#formatted-price` equals '1 234,50 €' (narrow no-break space before €).
        await expect(page.locator('#formatted-price')).toHaveText(
          new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(1234.5),
        );
      }
    });

    await test.step("Create a context with locale 'ja-JP' and timezoneId 'Asia/Tokyo', navigate to /locale, then close the context.", async () => {
      {
        const { page } = await openPage({ locale: 'ja-JP', timezoneId: 'Asia/Tokyo' });
        await page.goto('/locale');

        // expect: `#greeting` is 'こんにちは！' with `lang="ja"`; `#server-language` is 'ja' and paragraph reads 'Language: ja (日本語)'.
        await expect(page.locator('#greeting')).toHaveText('こんにちは！');
        await expect(page.locator('#greeting')).toHaveAttribute('lang', 'ja');
        await expect(page.locator('#server-language')).toHaveText('ja');
        await expect(
          page.locator('p').filter({ has: page.locator('#server-language') }),
        ).toHaveText('Language: ja (日本語)');

        // expect: `#browser-language` is 'ja-JP' and `#browser-timezone` is 'Asia/Tokyo'.
        await expect(page.locator('#browser-language')).toHaveText('ja-JP');
        await expect(page.locator('#browser-timezone')).toHaveText('Asia/Tokyo');

        // expect: `#formatted-date` is '2026年4月15日水曜日 21:00' (UTC noon is 21:00 in Tokyo).
        await expect(page.locator('#formatted-date')).toHaveText('2026年4月15日水曜日 21:00');
        expect(fixed.toISOString()).toBe('2026-04-15T12:00:00.000Z');

        // expect: `#formatted-number` is '1,234,567.891' and `#formatted-price` is '€1,234.50'.
        await expect(page.locator('#formatted-number')).toHaveText('1,234,567.891');
        await expect(page.locator('#formatted-price')).toHaveText('€1,234.50');
      }
    });
  });
});
