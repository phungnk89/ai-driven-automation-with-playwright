// spec: specs/api-contracts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '@playwright/test';
import Ajv, { type JSONSchemaType } from 'ajv';
import { httpAuth } from '../../data/users';

type DownloadJson = {
  users: Array<{ id: number; name: string }>;
};

type LocaleContract = {
  greetingLang: string;
  greeting: string;
  serverLanguage: string;
};

const downloadJsonSchema: JSONSchemaType<DownloadJson> = {
  type: 'object',
  required: ['users'],
  additionalProperties: false,
  properties: {
    users: {
      type: 'array',
      minItems: 1,
      items: {
        type: 'object',
        required: ['id', 'name'],
        additionalProperties: false,
        properties: {
          id: { type: 'integer', minimum: 1 },
          name: { type: 'string', minLength: 1 },
        },
      },
    },
  },
};

const localeContractSchema: JSONSchemaType<LocaleContract> = {
  type: 'object',
  required: ['greetingLang', 'greeting', 'serverLanguage'],
  additionalProperties: false,
  properties: {
    greetingLang: { type: 'string', minLength: 2 },
    greeting: { type: 'string', minLength: 1 },
    serverLanguage: { type: 'string', minLength: 2 },
  },
};

const ajv = new Ajv({ allErrors: true });
const validateDownloadJson = ajv.compile<DownloadJson>(downloadJsonSchema);
const validateLocaleContract = ajv.compile<LocaleContract>(localeContractSchema);

test.describe('API response contracts', () => {
  test('@regression Authenticated sample.json matches the users JSON schema', async ({
    request,
  }) => {
    const authorization = `Basic ${Buffer.from(`${httpAuth.username}:${httpAuth.password}`).toString('base64')}`;
    const response = await request.get('/download_secure/sample.json', {
      headers: { authorization },
    });

    expect(response.status()).toBe(200);
    expect(response.headers()['content-disposition']).toContain('sample.json');

    const payload: unknown = await response.json();
    expect(validateDownloadJson(payload), ajv.errorsText(validateDownloadJson.errors)).toBe(true);
    if (validateDownloadJson(payload)) {
      expect(payload.users.length).toBeGreaterThan(0);
      expect(payload.users[0].name.trim().length).toBeGreaterThan(0);
    }
  });

  test('@regression Unauthenticated sample.json returns the 401 challenge contract', async ({
    request,
  }) => {
    const response = await request.get('/download_secure/sample.json');

    expect(response.status()).toBe(401);
    expect(response.headers()['www-authenticate']).toBe('Basic realm="Restricted Area"');
    expect(response.headers()['content-type'] ?? '').toContain('text/html');
    expect(await response.text()).toBe('Not authorized\n');
  });

  test('@regression Locale negotiation response matches the HTML contract schema', async ({
    request,
  }) => {
    const response = await request.get('/locale', {
      headers: { 'Accept-Language': 'fr-CA,fr;q=0.9,en;q=0.5' },
    });

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type'] ?? '').toContain('text/html');

    const html = await response.text();
    const contract: LocaleContract = {
      greetingLang: html.match(/id="greeting"[^>]*\blang="([^"]+)"/)?.[1] ?? '',
      greeting: html.match(/id="greeting"[^>]*>([^<]+)</)?.[1] ?? '',
      serverLanguage: html.match(/id="server-language"[^>]*>([^<]+)</)?.[1] ?? '',
    };

    expect(validateLocaleContract(contract), ajv.errorsText(validateLocaleContract.errors)).toBe(
      true,
    );
    expect(contract).toEqual({
      greetingLang: 'fr',
      greeting: 'Bonjour !',
      serverLanguage: 'fr',
    });
  });
});
