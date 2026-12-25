// spec: specs/locale.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From context-de-fr-ja.spec.ts
test.describe('context-de-fr-ja', () => {
  test.describe('Browser locale and time zone formatting', () => {
    test('@regression German, French and Japanese contexts each localize the whole page', async ({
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
          await expect(page.locator('#formatted-date')).toHaveText(
            'mercredi 15 avril 2026 à 14:00',
          );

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
});

// From context-spanish.spec.ts
test.describe('context-spanish', () => {
  test.describe('Browser locale and time zone formatting', () => {
    test.use({ locale: 'es-ES', timezoneId: 'Europe/Madrid' });

    test('@regression Spanish browser context localizes greeting, date, number and price', async ({
      page,
    }) => {
      await test.step("Create a context with locale 'es-ES' and timezoneId 'Europe/Madrid' and navigate to /locale (no query).", async () => {
        await page.goto('/locale');

        // expect: `#greeting` text is '¡Hola!' with `lang="es"`.
        await expect(page.locator('#greeting')).toHaveText('¡Hola!');
        await expect(page.locator('#greeting')).toHaveAttribute('lang', 'es');

        // expect: `#server-language` is 'es' and paragraph reads 'Language: es (Español)'.
        await expect(page.locator('#server-language')).toHaveText('es');
        await expect(
          page.locator('p').filter({ has: page.locator('#server-language') }),
        ).toHaveText('Language: es (Español)');
      });

      await test.step('Inspect the browser table.', async () => {
        // expect: `#browser-language` is 'es-ES' and `#browser-timezone` is 'Europe/Madrid'.
        await expect(page.locator('#browser-language')).toHaveText('es-ES');
        await expect(page.locator('#browser-timezone')).toHaveText('Europe/Madrid');

        // expect: `#formatted-date` matches Spanish full/short formatting for 2026-04-15T12:00Z at Europe/Madrid: 'miércoles, 15 de abril de 2026, 14:00'.
        const fixed = new Date(Date.UTC(2026, 3, 15, 12, 0, 0));
        await expect(page.locator('#formatted-date')).toHaveText(
          new Intl.DateTimeFormat('es-ES', {
            dateStyle: 'full',
            timeStyle: 'short',
            timeZone: 'Europe/Madrid',
          }).format(fixed),
        );

        // expect: `#formatted-number` is '1.234.567,891'.
        await expect(page.locator('#formatted-number')).toHaveText('1.234.567,891');

        // expect: `#formatted-price` is '1234,50 €' (with a non-breaking space before €).
        await expect(page.locator('#formatted-price')).toHaveText(
          new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(1234.5),
        );
        await expect(page.locator('#formatted-price')).toHaveText('1234,50\u00a0€');
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Baseline page and server translations', () => {
    test.use({ locale: 'en-US', timezoneId: 'UTC' });

    test('@regression Initial state in en-US/UTC shows English greeting and formatted browser values', async ({
      page,
    }) => {
      await test.step("Create the test context with locale 'en-US' and timezoneId 'UTC', then navigate to https://the-internet.herokuapp.com...", async () => {
        const response = await page.goto('/locale');

        // expect: Page title is 'The Internet' and response status is 200.
        await expect(page).toHaveTitle('The Internet');
        expect(response?.status()).toBe(200);

        // expect: Heading level 3 'Locale & Time Zone', heading level 4 'From the server' and heading level 4 'From the browser' are visible.
        await expect(
          page.getByRole('heading', { name: 'Locale & Time Zone', level: 3 }),
        ).toBeVisible();
        await expect(
          page.getByRole('heading', { name: 'From the server', level: 4 }),
        ).toBeVisible();
        await expect(
          page.getByRole('heading', { name: 'From the browser', level: 4 }),
        ).toBeVisible();
      });

      await test.step('Inspect the server section.', async () => {
        const greeting = page.locator('#greeting');
        const serverLanguage = page.locator('#server-language');

        // expect: `#greeting` shows 'Hello!' and has `lang="en"`.
        await expect(greeting).toHaveText('Hello!');
        await expect(greeting).toHaveAttribute('lang', 'en');

        // expect: `#server-language` shows 'en' and its paragraph reads 'Language: en (English)'.
        await expect(serverLanguage).toHaveText('en');
        await expect(page.locator('p').filter({ has: serverLanguage })).toHaveText(
          'Language: en (English)',
        );

        // expect: Five `.language-link` links are visible: en -> /locale?lang=en, es -> /locale?lang=es, de -> /locale?lang=de, fr -> /locale?lang=fr, ja -> /locale?lang=ja.
        const links = page.locator('a.language-link');
        await expect(links).toHaveCount(5);
        const expectedLinks = [
          { text: 'en', href: '/locale?lang=en' },
          { text: 'es', href: '/locale?lang=es' },
          { text: 'de', href: '/locale?lang=de' },
          { text: 'fr', href: '/locale?lang=fr' },
          { text: 'ja', href: '/locale?lang=ja' },
        ];
        for (const { text, href } of expectedLinks) {
          const link = links.filter({ hasText: text });
          await expect(link).toHaveText(text);
          await expect(link).toHaveAttribute('href', href);
          await expect(link).toBeVisible();
        }
      });

      await test.step('Inspect the browser table `#browser-locale`.', async () => {
        const table = page.locator('table#browser-locale');
        await expect(table).toBeVisible();

        // expect: `#browser-language` shows 'en-US'.
        await expect(page.locator('#browser-language')).toHaveText('en-US');

        // expect: `#browser-timezone` shows 'UTC'.
        await expect(page.locator('#browser-timezone')).toHaveText('UTC');

        // expect: `#formatted-date` shows 'Wednesday, April 15, 2026 at 12:00 PM'.
        await expect(page.locator('#formatted-date')).toHaveText(
          'Wednesday, April 15, 2026 at 12:00 PM',
        );

        // expect: `#formatted-number` shows '1,234,567.891'.
        await expect(page.locator('#formatted-number')).toHaveText('1,234,567.891');

        // expect: `#formatted-price` shows '€1,234.50'.
        await expect(page.locator('#formatted-price')).toHaveText('€1,234.50');
      });
    });
  });
});

// From invalid-lang-fallback.spec.ts
test.describe('invalid-lang-fallback', () => {
  test.describe('Overrides and invalid parameters', () => {
    test('@regression Invalid or unsupported ?lang values fall back to browser language', async ({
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
});

// From language-link-navigation.spec.ts
test.describe('language-link-navigation', () => {
  test.describe('Navigation, persistence and raw header negotiation', () => {
    test.use({ locale: 'en-US', timezoneId: 'UTC' });

    test('@regression Language links navigate by URL and clicking Back reverts to browser language', async ({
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
});

// From query-overrides-browser-context.spec.ts
test.describe('query-overrides-browser-context', () => {
  test.describe('Overrides and invalid parameters', () => {
    test('@regression ?lang overrides greeting only, leaving browser locale and time zone intact', async ({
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
          await expect(page.locator('#formatted-date')).toHaveText(
            'mercredi 15 avril 2026 à 14:00',
          );
        }
      });
    });
  });
});

// From server-supported-languages.spec.ts
test.describe('server-supported-languages', () => {
  test.describe('Baseline page and server translations', () => {
    test.use({ locale: 'en-US', timezoneId: 'UTC' });

    test('@regression Every supported ?lang value renders its greeting, lang attribute and label', async ({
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
});

// From timezone-and-regional-variants.spec.ts
test.describe('timezone-and-regional-variants', () => {
  test.describe('Browser locale and time zone formatting', () => {
    test('@regression Time zone changes the displayed hour while locale controls format style', async ({
      openPage,
    }) => {
      await test.step("Create a context with locale 'en-US' and timezoneId 'America/New_York', navigate to /locale, then close the context.", async () => {
        {
          const { page } = await openPage({ locale: 'en-US', timezoneId: 'America/New_York' });
          await page.goto('/locale');

          // expect: `#browser-language` is 'en-US', `#browser-timezone` is 'America/New_York'.
          await expect(page.locator('#browser-language')).toHaveText('en-US');
          await expect(page.locator('#browser-timezone')).toHaveText('America/New_York');

          // expect: `#formatted-date` is 'Wednesday, April 15, 2026 at 8:00 AM' (UTC noon minus 4 hours in April).
          await expect(page.locator('#formatted-date')).toHaveText(
            'Wednesday, April 15, 2026 at 8:00 AM',
          );

          // expect: `#formatted-number` is '1,234,567.891' and `#formatted-price` is '€1,234.50'.
          await expect(page.locator('#formatted-number')).toHaveText('1,234,567.891');
          await expect(page.locator('#formatted-price')).toHaveText('€1,234.50');

          // expect: `#greeting` is 'Hello!' and `#server-language` is 'en'.
          await expect(page.locator('#greeting')).toHaveText('Hello!');
          await expect(page.locator('#server-language')).toHaveText('en');
        }
      });

      await test.step("Create a context with locale 'en-GB' and timezoneId 'Europe/London', navigate to /locale, then close the context.", async () => {
        {
          const { page } = await openPage({ locale: 'en-GB', timezoneId: 'Europe/London' });
          await page.goto('/locale');

          // expect: `#browser-language` is 'en-GB', `#browser-timezone` is 'Europe/London'.
          await expect(page.locator('#browser-language')).toHaveText('en-GB');
          await expect(page.locator('#browser-timezone')).toHaveText('Europe/London');

          // expect: `#formatted-date` is 'Wednesday, 15 April 2026 at 13:00' (24-hour clock and day-before-month ordering, UTC+1 in April).
          await expect(page.locator('#formatted-date')).toHaveText(
            'Wednesday, 15 April 2026 at 13:00',
          );

          // expect: `#formatted-number` is '1,234,567.891' and `#formatted-price` is '€1,234.50'.
          await expect(page.locator('#formatted-number')).toHaveText('1,234,567.891');
          await expect(page.locator('#formatted-price')).toHaveText('€1,234.50');

          // expect: `#greeting` is 'Hello!' and `#server-language` is 'en'.
          await expect(page.locator('#greeting')).toHaveText('Hello!');
          await expect(page.locator('#server-language')).toHaveText('en');
        }
      });
    });
  });
});
