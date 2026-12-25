// spec: specs/locale.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Baseline page and server translations', () => {
  test.use({ locale: 'en-US', timezoneId: 'UTC' });

  test('Initial state in en-US/UTC shows English greeting and formatted browser values', async ({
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
      await expect(page.getByRole('heading', { name: 'From the server', level: 4 })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'From the browser', level: 4 })).toBeVisible();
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
