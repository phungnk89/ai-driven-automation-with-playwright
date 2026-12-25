// spec: specs/locale.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Browser locale and time zone formatting', () => {
  test.use({ locale: 'es-ES', timezoneId: 'Europe/Madrid' });

  test('Spanish browser context localizes greeting, date, number and price', async ({ page }) => {
    await test.step("Create a context with locale 'es-ES' and timezoneId 'Europe/Madrid' and navigate to /locale (no query).", async () => {
      await page.goto('/locale');

      // expect: `#greeting` text is '¡Hola!' with `lang="es"`.
      await expect(page.locator('#greeting')).toHaveText('¡Hola!');
      await expect(page.locator('#greeting')).toHaveAttribute('lang', 'es');

      // expect: `#server-language` is 'es' and paragraph reads 'Language: es (Español)'.
      await expect(page.locator('#server-language')).toHaveText('es');
      await expect(page.locator('p').filter({ has: page.locator('#server-language') })).toHaveText(
        'Language: es (Español)',
      );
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
