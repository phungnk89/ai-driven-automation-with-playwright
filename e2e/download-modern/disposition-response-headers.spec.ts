// spec: specs/download-modern.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Content-Disposition from the server', () => {
  test('Server responses advertise the documented Content-Disposition headers', async ({
    request,
  }) => {
    await test.step('Using the Playwright request fixture, GET https://the-internet.herokuapp.com/download_modern/file/inline.', async () => {
      const inlineResponse = await request.get('/download_modern/file/inline');

      // expect: Status is 200, content-type contains 'text/plain'.
      expect(inlineResponse.status()).toBe(200);
      expect(inlineResponse.headers()['content-type']).toContain('text/plain');

      // expect: The Content-Disposition header value equals 'inline; filename="inline.txt"'.
      expect(inlineResponse.headers()['content-disposition']).toBe('inline; filename="inline.txt"');
    });

    await test.step('GET /download_modern/file/utf8, /download_modern/file/spaces, /download_modern/file/no_name and /download_modern/file...', async () => {
      const utf8Response = await request.get('/download_modern/file/utf8');
      const utf8Body = await utf8Response.body();

      // expect: /download_modern/file/utf8 returns 200 with Content-Disposition 'attachment; filename="resume.txt"; filename*=UTF-8''r%C3%A9sum%C3%A9.txt' and body length 44.
      expect(utf8Response.status()).toBe(200);
      expect(utf8Response.headers()['content-disposition']).toBe(
        'attachment; filename="resume.txt"; filename*=UTF-8\'\'r%C3%A9sum%C3%A9.txt',
      );
      expect(utf8Body).toHaveLength(44);

      const spacesResponse = await request.get('/download_modern/file/spaces');
      const spacesBody = await spacesResponse.body();

      // expect: /download_modern/file/spaces returns 200 with Content-Disposition 'attachment; filename="my report 2026.txt"' and body length 30.
      expect(spacesResponse.status()).toBe(200);
      expect(spacesResponse.headers()['content-disposition']).toBe(
        'attachment; filename="my report 2026.txt"',
      );
      expect(spacesBody).toHaveLength(30);

      const noNameResponse = await request.get('/download_modern/file/no_name');
      const noNameBody = await noNameResponse.body();

      // expect: /download_modern/file/no_name returns 200 with Content-Disposition exactly 'attachment' and body length 59.
      expect(noNameResponse.status()).toBe(200);
      expect(noNameResponse.headers()['content-disposition']).toBe('attachment');
      expect(noNameBody).toHaveLength(59);

      const reportResponse = await request.get('/download_modern/file/report.json');
      const reportBody = await reportResponse.body();

      // expect: /download_modern/file/report.json returns 200 with content-type 'application/json', Content-Disposition 'attachment; filename="report.json"' and body length 28.
      expect(reportResponse.status()).toBe(200);
      expect(reportResponse.headers()['content-type']).toBe('application/json');
      expect(reportResponse.headers()['content-disposition']).toBe(
        'attachment; filename="report.json"',
      );
      expect(reportBody).toHaveLength(28);
    });
  });
});
