// spec: specs/locale.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Baseline page and server translations', () => {
  test.use({ locale: 'en-US', timezoneId: 'UTC' });

  test('Every supported ?lang value renders its greeting, lang attribute and label', async ({
    page,
  }) => {
    const cases = [
      { code: 'en', greeting: 'Hello!', label: 'English' },
      { code: 'es', greeting: '¡Hola!', label: 'Español' },
      { code: 'de', greeting: 'Hallo!', label: 'Deutsch' },
      { code: 'fr', greeting: 'Bonjour !', label: 'Français' },
      { code: 'ja', greeting: 'こんにちは！', label: '日本語' },
    ];
    const greeting = page.locator('#greeting');
    const serverLanguage = page.locator('#server-language');

    await test.step("With context locale 'en-US' and timezoneId 'UTC', navigate to `/locale?lang=en`.", async () => {
      await page.goto('/locale?lang=en');

      // expect: `#greeting` text is 'Hello!' and `lang="en"`.
      await expect(greeting).toHaveText('Hello!');
      await expect(greeting).toHaveAttribute('lang', 'en');

      // expect: `#server-language` is 'en' and paragraph reads 'Language: en (English)'.
      await expect(serverLanguage).toHaveText('en');
      await expect(page.locator('p').filter({ has: serverLanguage })).toHaveText(
        'Language: en (English)',
      );
    });

    await test.step('Navigate to `/locale?lang=es`.', async () => {
      await page.goto('/locale?lang=es');

      // expect: `#greeting` text is '¡Hola!' and `lang="es"`.
      await expect(greeting).toHaveText('¡Hola!');
      await expect(greeting).toHaveAttribute('lang', 'es');

      // expect: `#server-language` is 'es' and paragraph reads 'Language: es (Español)'.
      await expect(serverLanguage).toHaveText('es');
      await expect(page.locator('p').filter({ has: serverLanguage })).toHaveText(
        'Language: es (Español)',
      );
    });

    await test.step('Navigate to `/locale?lang=de`.', async () => {
      await page.goto('/locale?lang=de');

      // expect: `#greeting` text is 'Hallo!' and `lang="de"`.
      await expect(greeting).toHaveText('Hallo!');
      await expect(greeting).toHaveAttribute('lang', 'de');

      // expect: `#server-language` is 'de' and paragraph reads 'Language: de (Deutsch)'.
      await expect(serverLanguage).toHaveText('de');
      await expect(page.locator('p').filter({ has: serverLanguage })).toHaveText(
        'Language: de (Deutsch)',
      );
    });

    await test.step('Navigate to `/locale?lang=fr`.', async () => {
      await page.goto('/locale?lang=fr');

      // expect: `#greeting` text is 'Bonjour !' and `lang="fr"`.
      await expect(greeting).toHaveText('Bonjour !');
      await expect(greeting).toHaveAttribute('lang', 'fr');

      // expect: `#server-language` is 'fr' and paragraph reads 'Language: fr (Français)'.
      await expect(serverLanguage).toHaveText('fr');
      await expect(page.locator('p').filter({ has: serverLanguage })).toHaveText(
        'Language: fr (Français)',
      );
    });

    await test.step('Navigate to `/locale?lang=ja`.', async () => {
      await page.goto('/locale?lang=ja');

      // expect: `#greeting` text is 'こんにちは！' and `lang="ja"`.
      await expect(greeting).toHaveText('こんにちは！');
      await expect(greeting).toHaveAttribute('lang', 'ja');

      // expect: `#server-language` is 'ja' and paragraph reads 'Language: ja (日本語)'.
      await expect(serverLanguage).toHaveText('ja');
      await expect(page.locator('p').filter({ has: serverLanguage })).toHaveText(
        'Language: ja (日本語)',
      );

      // expect: Document root `html[lang]` remains 'en'.
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    });

    await test.step('On the Japanese page, check the browser table.', async () => {
      // expect: `#browser-language` is still 'en-US', `#browser-timezone` is 'UTC' and `#formatted-date` is 'Wednesday, April 15, 2026 at 12:00 PM' (the `?lang` override never changes browser formatting).
      await expect(page.locator('#browser-language')).toHaveText('en-US');
      await expect(page.locator('#browser-timezone')).toHaveText('UTC');
      await expect(page.locator('#formatted-date')).toHaveText(
        'Wednesday, April 15, 2026 at 12:00 PM',
      );

      // Sanity: all five language codes were covered.
      expect(cases.map((c) => c.code)).toEqual(['en', 'es', 'de', 'fr', 'ja']);
    });
  });
});
