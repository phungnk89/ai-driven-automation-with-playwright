// spec: specs/locale.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '@playwright/test';

interface LocaleCase {
  header: string;
  query?: string;
  lang: string;
  greeting: string;
}

const localeCases: LocaleCase[] = [
  { header: 'de-DE,de;q=0.9,en;q=0.8', lang: 'de', greeting: 'Hallo!' },
  { header: 'fr-CA,fr;q=0.9,en;q=0.5', lang: 'fr', greeting: 'Bonjour !' },
  { header: 'ja;q=0.9,en;q=0.1', lang: 'ja', greeting: 'こんにちは！' },
  // Higher q-value wins, regardless of order.
  { header: 'es;q=0.1,de;q=0.9', lang: 'de', greeting: 'Hallo!' },
  { header: 'de;q=0.5,fr;q=0.9', lang: 'fr', greeting: 'Bonjour !' },
  { header: 'es-ES,es;q=0.9', lang: 'es', greeting: '¡Hola!' },
  // Unknown / wildcard fall back to English.
  { header: 'zz-ZZ', lang: 'en', greeting: 'Hello!' },
  { header: '*', lang: 'en', greeting: 'Hello!' },
  // ?lang= overrides the header.
  { header: 'de;q=0.5,fr;q=0.9', query: '?lang=es', lang: 'es', greeting: '¡Hola!' },
];

test.describe('Navigation, persistence and raw header negotiation', () => {
  for (const c of localeCases) {
    test(`@smoke @regression Accept-Language: ${c.header}${c.query ? ` + ${c.query}` : ''} → ${c.lang}`, async ({
      request,
    }) => {
      const response = await request.get(`/locale${c.query ?? ''}`, {
        headers: { 'Accept-Language': c.header },
      });

      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain(`id="greeting" lang="${c.lang}">${c.greeting}</p>`);
      expect(html).toContain(`id="server-language">${c.lang}</span>`);
    });
  }
});
