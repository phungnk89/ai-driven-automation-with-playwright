// spec: specs/download-modern.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';

// From blob-csv-download.spec.ts
test.describe('blob-csv-download', () => {
  test.describe('Made in the browser', () => {
    test('@regression Download a CSV made with a Blob', async ({ page }) => {
      let status: import('@playwright/test').Locator;
      let download: import('@playwright/test').Download;

      await test.step("Navigate to /download_modern and register page.waitForEvent('download') before clicking 'Download a CSV made with a B...", async () => {
        await page.goto('/download_modern');
        status = page.locator('#download-status');

        // expect: #download-status shows 'Nothing downloaded yet' before clicking.
        await expect(status).toHaveText('Nothing downloaded yet');
      });

      await test.step('Click #blob-download and await the download event.', async () => {
        const downloadPromise = page.waitForEvent('download');
        await page.locator('#blob-download').click();
        download = await downloadPromise;

        // expect: A download event fires.
        expect(download).toBeTruthy();

        // expect: download.suggestedFilename() is 'report.csv'.
        expect(download.suggestedFilename()).toBe('report.csv');
      });

      await test.step('Save the download (download.path() or saveAs) and read the file bytes.', async () => {
        const filePath = await download.path();
        expect(filePath).not.toBeNull();
        const buffer = readFileSync(filePath!);

        // expect: The file exists and contains exactly 'name,count\napple,3\nbanana,5\n'.
        expect(buffer.toString('utf8')).toBe('name,count\napple,3\nbanana,5\n');

        // expect: The file size is 28 bytes.
        expect(buffer).toHaveLength(28);

        // expect: #download-status updates to exactly 'Saved report.csv (28 bytes, text/csv)'.
        await expect(status).toHaveText('Saved report.csv (28 bytes, text/csv)');

        // expect: The page URL remains https://the-internet.herokuapp.com/download_modern (no navigation).
        await expect(page).toHaveURL('/download_modern');
      });
    });
  });
});

// From data-url-download.spec.ts
test.describe('data-url-download', () => {
  test.describe('Made in the browser', () => {
    test('@regression Download from a data URL', async ({ page }) => {
      let link: import('@playwright/test').Locator;
      let status: import('@playwright/test').Locator;
      let download: import('@playwright/test').Download;

      await test.step("Navigate to /download_modern and register page.waitForEvent('download') before clicking the link 'Download from a dat...", async () => {
        await page.goto('/download_modern');
        link = page.locator('#data-url-download');
        status = page.locator('#download-status');

        // expect: The link is visible with href starting 'data:text/plain;charset=utf-8' and download attribute 'hello.txt'.
        await expect(link).toBeVisible();
        const href = await link.getAttribute('href');
        expect(href).not.toBeNull();
        expect(href!.startsWith('data:text/plain;charset=utf-8')).toBe(true);
        await expect(link).toHaveAttribute('download', 'hello.txt');

        // expect: #download-status shows 'Nothing downloaded yet'.
        await expect(status).toHaveText('Nothing downloaded yet');
      });

      await test.step('Click #data-url-download and await the download event.', async () => {
        const downloadPromise = page.waitForEvent('download');
        await link.click();
        download = await downloadPromise;

        // expect: A download event fires.
        expect(download).toBeTruthy();

        // expect: download.suggestedFilename() is 'hello.txt'.
        expect(download.suggestedFilename()).toBe('hello.txt');
      });

      await test.step('Save the download, read its bytes and inspect the status text.', async () => {
        const filePath = await download.path();
        expect(filePath).not.toBeNull();
        const buffer = readFileSync(filePath!);

        // expect: The saved file content is exactly 'Hello from a data URL\n' (22 bytes).
        expect(buffer.toString('utf8')).toBe('Hello from a data URL\n');
        expect(buffer).toHaveLength(22);

        // expect: #download-status updates to exactly 'Saved hello.txt from a data URL'.
        await expect(status).toHaveText('Saved hello.txt from a data URL');

        // expect: The page URL remains /download_modern.
        await expect(page).toHaveURL('/download_modern');
      });
    });
  });
});

// From disposition-response-headers.spec.ts
test.describe('disposition-response-headers', () => {
  test.describe('Content-Disposition from the server', () => {
    test('@regression Server responses advertise the documented Content-Disposition headers', async ({
      request,
    }) => {
      await test.step('Using the Playwright request fixture, GET https://the-internet.herokuapp.com/download_modern/file/inline.', async () => {
        const inlineResponse = await request.get('/download_modern/file/inline');

        // expect: Status is 200, content-type contains 'text/plain'.
        expect(inlineResponse.status()).toBe(200);
        expect(inlineResponse.headers()['content-type']).toContain('text/plain');

        // expect: The Content-Disposition header value equals 'inline; filename="inline.txt"'.
        expect(inlineResponse.headers()['content-disposition']).toBe(
          'inline; filename="inline.txt"',
        );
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
});

// From fetch-json-download.spec.ts
test.describe('fetch-json-download', () => {
  test.describe('Made in the browser', () => {
    test('@regression Fetch JSON then save it', async ({ page }) => {
      let status: import('@playwright/test').Locator;
      let download: import('@playwright/test').Download;
      let request: import('@playwright/test').Request;

      await test.step("Navigate to /download_modern and register page.waitForEvent('download') before clicking 'Fetch JSON, then save it' (#...", async () => {
        await page.goto('/download_modern');
        status = page.locator('#download-status');

        // expect: #download-status shows 'Nothing downloaded yet'.
        await expect(status).toHaveText('Nothing downloaded yet');
      });

      await test.step('Click #fetch-download and await the download event (it fires after the fetch of /download_modern/file/report.json com...', async () => {
        const requestPromise = page.waitForRequest((req) =>
          req.url().endsWith('/download_modern/file/report.json'),
        );
        const downloadPromise = page.waitForEvent('download');
        await page.locator('#fetch-download').click();
        download = await downloadPromise;
        request = await requestPromise;

        // expect: A download event fires.
        expect(download).toBeTruthy();

        // expect: download.suggestedFilename() is 'report.json' (derived from the response Content-Disposition filename="report.json").
        expect(download.suggestedFilename()).toBe('report.json');
      });

      await test.step('Save the download and read the file bytes; also assert the network request to /download_modern/file/report.json was m...', async () => {
        const filePath = await download.path();
        expect(filePath).not.toBeNull();
        const buffer = readFileSync(filePath!);
        expect(request.url()).toContain('/download_modern/file/report.json');

        // expect: The saved file is 28 bytes.
        expect(buffer).toHaveLength(28);

        // expect: The file content parses as JSON equal to {"fruit":"apple","count":3}.
        expect(JSON.parse(buffer.toString('utf8'))).toEqual({ fruit: 'apple', count: 3 });

        // expect: #download-status updates to exactly 'Saved report.json (28 bytes, application/json)'.
        await expect(status).toHaveText('Saved report.json (28 bytes, application/json)');

        // expect: The page URL is still /download_modern.
        await expect(page).toHaveURL('/download_modern');
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Made in the browser', () => {
    test('@regression Initial page state', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/download_modern (baseURL + /download_modern).', async () => {
        await page.goto('/download_modern');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Modern File Download' is visible.
        await expect(
          page.getByRole('heading', { level: 3, name: 'Modern File Download' }),
        ).toBeVisible();

        // expect: Paragraph 'Downloads that don't come from a plain link to a file on the server.' is visible.
        await expect(
          page.getByText("Downloads that don't come from a plain link to a file on the server."),
        ).toBeVisible();

        // expect: Heading level 4 'Made in the browser' and heading level 4 'Content-Disposition from the server' are visible.
        await expect(
          page.getByRole('heading', { level: 4, name: 'Made in the browser' }),
        ).toBeVisible();
        await expect(
          page.getByRole('heading', { level: 4, name: 'Content-Disposition from the server' }),
        ).toBeVisible();
      });

      await test.step('Inspect the browser-made download controls and the status text.', async () => {
        // expect: Button 'Download a CSV made with a Blob' (#blob-download) is visible and enabled.
        const blobButton = page.locator('#blob-download');
        await expect(blobButton).toBeVisible();
        await expect(blobButton).toBeEnabled();
        await expect(blobButton).toHaveText('Download a CSV made with a Blob');

        // expect: Button 'Fetch JSON, then save it' (#fetch-download) is visible and enabled.
        const fetchButton = page.locator('#fetch-download');
        await expect(fetchButton).toBeVisible();
        await expect(fetchButton).toBeEnabled();
        await expect(fetchButton).toHaveText('Fetch JSON, then save it');

        // expect: Link 'Download from a data URL' (#data-url-download) is visible with href starting 'data:text/plain' and download attribute 'hello.txt'.
        const dataUrlLink = page.locator('#data-url-download');
        await expect(dataUrlLink).toBeVisible();
        await expect(dataUrlLink).toHaveText('Download from a data URL');
        const dataHref = await dataUrlLink.getAttribute('href');
        expect(dataHref).not.toBeNull();
        expect(dataHref!.startsWith('data:text/plain')).toBe(true);
        await expect(dataUrlLink).toHaveAttribute('download', 'hello.txt');

        // expect: The status element (role=status, #download-status) shows exactly 'Nothing downloaded yet'.
        const status = page.locator('#download-status');
        await expect(status).toHaveRole('status');
        await expect(status).toHaveText('Nothing downloaded yet');
      });

      await test.step('Inspect the Content-Disposition list (#disposition-links).', async () => {
        // expect: Four links are visible: 'inline.txt' (href /download_modern/file/inline), 'résumé.txt' (href /download_modern/file/utf8), 'my report 2026.txt' (href /download_modern/file/spaces) and 'no name' (href /download_modern/file/no_name).
        const links = page.locator('#disposition-links a');
        await expect(links).toHaveCount(4);
        const expectedLinks = [
          { name: 'inline.txt', href: '/download_modern/file/inline' },
          { name: 'résumé.txt', href: '/download_modern/file/utf8' },
          { name: 'my report 2026.txt', href: '/download_modern/file/spaces' },
          { name: 'no name', href: '/download_modern/file/no_name' },
        ];
        for (const { name, href } of expectedLinks) {
          const link = page.locator('#disposition-links').getByRole('link', { name, exact: true });
          await expect(link).toBeVisible();
          await expect(link).toHaveAttribute('href', href);
        }

        // expect: Header, footer and skip links are present (home link '/', footer 'Elemental Selenium' and 'Sauce Labs').
        await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
          'href',
          '#content',
        );
        await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
          'href',
          '/',
        );
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
      });
    });
  });
});

// From inline-opens-in-browser.spec.ts
test.describe('inline-opens-in-browser', () => {
  test.describe('Content-Disposition from the server', () => {
    test('@regression inline.txt opens in the browser and does not download', async ({ page }) => {
      let response: import('@playwright/test').Response;

      await test.step("Navigate to /download_modern, attach a download listener that records any download event, then click the 'inline.txt'...", async () => {
        await page.goto('/download_modern');
        let downloadFired = false;
        page.on('download', () => {
          downloadFired = true;
        });
        const responsePromise = page.waitForResponse((response) =>
          response.url().endsWith('/download_modern/file/inline'),
        );
        await page
          .locator('#disposition-links')
          .getByRole('link', { name: 'inline.txt', exact: true })
          .click();
        response = await responsePromise;

        // expect: No download event fires (the Content-Disposition value is 'inline; filename="inline.txt"').
        expect(downloadFired).toBe(false);
      });

      await test.step('Wait for the navigation to settle and inspect the resulting page.', async () => {
        await page.waitForLoadState('load');

        // expect: The URL becomes https://the-internet.herokuapp.com/download_modern/file/inline.
        await expect(page).toHaveURL('/download_modern/file/inline');

        // expect: The document response status is 200 with content type 'text/plain;charset=utf-8'.
        expect(response.status()).toBe(200);
        expect(response.headers()['content-type']).toBe('text/plain;charset=utf-8');

        // expect: The page body displays the text 'This file opens in the browser instead of downloading.'.
        await expect(page.locator('body')).toContainText(
          'This file opens in the browser instead of downloading.',
        );

        // expect: The download status element of the original page is no longer shown (the browser navigated).
        await expect(page.locator('#download-status')).toHaveCount(0);
      });
    });
  });
});

// From no-name-attachment-download.spec.ts
test.describe('no-name-attachment-download', () => {
  test.describe('Content-Disposition from the server', () => {
    test('@regression attachment without a filename derives a name from the URL', async ({
      page,
    }) => {
      let link: import('@playwright/test').Locator;
      let download: import('@playwright/test').Download;

      await test.step("Navigate to /download_modern and register page.waitForEvent('download') before clicking the 'no name' link (href /dow...", async () => {
        await page.goto('/download_modern');
        link = page
          .locator('#disposition-links')
          .getByRole('link', { name: 'no name', exact: true });

        // expect: The link 'no name' is visible.
        await expect(link).toBeVisible();
        await expect(link).toHaveAttribute('href', '/download_modern/file/no_name');
      });

      await test.step('Click the link and await the download event.', async () => {
        const downloadPromise = page.waitForEvent('download');
        await link.click();
        download = await downloadPromise;

        // expect: A download event fires.
        expect(download).toBeTruthy();

        // expect: download.suggestedFilename() is 'no_name.txt' in Chromium (the server sends 'Content-Disposition: attachment' with no filename, so the browser derives the base name from the URL path 'no_name' and adds the .txt extension from the text/plain content type).
        expect(download.suggestedFilename()).toBe('no_name.txt');
      });

      await test.step('Save the download and read its bytes.', async () => {
        const filePath = await download.path();
        expect(filePath).not.toBeNull();
        const buffer = readFileSync(filePath!);

        // expect: The saved file is 59 bytes and contains 'A file without a name; the browser picks one from the URL.\n'.
        expect(buffer).toHaveLength(59);
        expect(buffer.toString('utf8')).toBe(
          'A file without a name; the browser picks one from the URL.\n',
        );

        // expect: The page URL remains /download_modern.
        await expect(page).toHaveURL('/download_modern');
      });
    });
  });
});

// From reload-resets-status.spec.ts
test.describe('reload-resets-status', () => {
  test.describe('State, repeated downloads and errors', () => {
    test('@regression Reload resets the status text and downloads still work', async ({ page }) => {
      let status: import('@playwright/test').Locator;

      await test.step('Navigate to /download_modern, download the Blob CSV and verify the status is no longer the initial message.', async () => {
        await page.goto('/download_modern');
        status = page.locator('#download-status');
        const firstDownloadPromise = page.waitForEvent('download');
        await page.locator('#blob-download').click();
        await firstDownloadPromise;

        // expect: #download-status shows 'Saved report.csv (28 bytes, text/csv)'.
        await expect(status).toHaveText('Saved report.csv (28 bytes, text/csv)');
      });

      await test.step('Reload the page (page.reload()).', async () => {
        await page.reload();

        // expect: Heading 'Modern File Download' is visible.
        await expect(
          page.getByRole('heading', { level: 3, name: 'Modern File Download' }),
        ).toBeVisible();

        // expect: #download-status is reset to exactly 'Nothing downloaded yet'.
        await expect(status).toHaveText('Nothing downloaded yet');

        // expect: The data URL link still has download attribute 'hello.txt' and all four Content-Disposition links are visible.
        await expect(page.locator('#data-url-download')).toHaveAttribute('download', 'hello.txt');
        const links = page.locator('#disposition-links a');
        await expect(links).toHaveCount(4);
        for (let i = 0; i < 4; i++) {
          await expect(links.nth(i)).toBeVisible();
        }
      });

      await test.step("After the reload, register page.waitForEvent('download') and click #blob-download again.", async () => {
        const secondDownloadPromise = page.waitForEvent('download');
        await page.locator('#blob-download').click();
        const secondDownload = await secondDownloadPromise;

        // expect: A download event fires with suggested filename 'report.csv'.
        expect(secondDownload.suggestedFilename()).toBe('report.csv');

        // expect: #download-status again shows 'Saved report.csv (28 bytes, text/csv)'.
        await expect(status).toHaveText('Saved report.csv (28 bytes, text/csv)');
      });
    });
  });
});

// From repeat-blob-download.spec.ts
test.describe('repeat-blob-download', () => {
  test.describe('State, repeated downloads and errors', () => {
    test('@regression Repeated downloads of the same Blob produce identical files', async ({
      page,
      tempDownloadDir: downloadDir,
    }) => {
      {
        // 1. Navigate to /download_modern and perform two consecutive Blob CSV downloads (click #blob-download twice, each time awaiting a new download event and saving the file).
        await page.goto('/download_modern');

        const firstDownloadPromise = page.waitForEvent('download');
        await page.locator('#blob-download').click();
        const firstDownload = await firstDownloadPromise;
        const firstPath = path.join(downloadDir, 'first-report.csv');
        await firstDownload.saveAs(firstPath);

        const secondDownloadPromise = page.waitForEvent('download');
        await page.locator('#blob-download').click();
        const secondDownload = await secondDownloadPromise;
        const secondPath = path.join(downloadDir, 'second-report.csv');
        await secondDownload.saveAs(secondPath);

        // expect: Two separate download events fire, both with suggested filename 'report.csv'.
        expect(firstDownload.suggestedFilename()).toBe('report.csv');
        expect(secondDownload.suggestedFilename()).toBe('report.csv');

        // expect: Both saved files exist, are 28 bytes and have byte-identical content 'name,count\napple,3\nbanana,5\n'.
        const firstBuffer = readFileSync(firstPath);
        const secondBuffer = readFileSync(secondPath);
        expect(statSync(firstPath).size).toBe(28);
        expect(statSync(secondPath).size).toBe(28);
        expect(firstBuffer.equals(secondBuffer)).toBe(true);
        expect(firstBuffer.toString('utf8')).toBe('name,count\napple,3\nbanana,5\n');
        expect(secondBuffer.toString('utf8')).toBe('name,count\napple,3\nbanana,5\n');

        // expect: #download-status still shows 'Saved report.csv (28 bytes, text/csv)'.
        await expect(page.locator('#download-status')).toHaveText(
          'Saved report.csv (28 bytes, text/csv)',
        );
      }
    });
  });
});

// From sequential-downloads.spec.ts
test.describe('sequential-downloads', () => {
  test.describe('State, repeated downloads and errors', () => {
    test('@regression Sequential browser-made downloads each fire and update the status', async ({
      page,
    }) => {
      let status: import('@playwright/test').Locator;

      await test.step('Navigate to /download_modern and click #blob-download while awaiting the download event.', async () => {
        await page.goto('/download_modern');
        status = page.locator('#download-status');
        const blobDownloadPromise = page.waitForEvent('download');
        await page.locator('#blob-download').click();
        const blobDownload = await blobDownloadPromise;

        // expect: A download named 'report.csv' fires.
        expect(blobDownload.suggestedFilename()).toBe('report.csv');

        // expect: #download-status shows 'Saved report.csv (28 bytes, text/csv)'.
        await expect(status).toHaveText('Saved report.csv (28 bytes, text/csv)');
      });

      await test.step('Click #fetch-download while awaiting the download event.', async () => {
        const fetchDownloadPromise = page.waitForEvent('download');
        await page.locator('#fetch-download').click();
        const fetchDownload = await fetchDownloadPromise;

        // expect: A second download named 'report.json' fires.
        expect(fetchDownload.suggestedFilename()).toBe('report.json');

        // expect: #download-status shows 'Saved report.json (28 bytes, application/json)' (replaced, not appended).
        await expect(status).toHaveText('Saved report.json (28 bytes, application/json)');
      });

      await test.step('Click #data-url-download while awaiting the download event.', async () => {
        const dataDownloadPromise = page.waitForEvent('download');
        await page.locator('#data-url-download').click();
        const dataDownload = await dataDownloadPromise;

        // expect: A third download named 'hello.txt' fires.
        expect(dataDownload.suggestedFilename()).toBe('hello.txt');

        // expect: #download-status shows 'Saved hello.txt from a data URL'.
        await expect(status).toHaveText('Saved hello.txt from a data URL');

        // expect: The page is still at /download_modern with heading 'Modern File Download' visible and all three controls still enabled.
        await expect(page).toHaveURL('/download_modern');
        await expect(
          page.getByRole('heading', { level: 3, name: 'Modern File Download' }),
        ).toBeVisible();
        await expect(page.locator('#blob-download')).toBeEnabled();
        await expect(page.locator('#fetch-download')).toBeEnabled();
        await expect(page.locator('#data-url-download')).toBeEnabled();
      });
    });
  });
});

// From spaces-filename-download.spec.ts
test.describe('spaces-filename-download', () => {
  test.describe('Content-Disposition from the server', () => {
    test('@regression Filename containing spaces is preserved', async ({ page }) => {
      let link: import('@playwright/test').Locator;
      let download: import('@playwright/test').Download;

      await test.step("Navigate to /download_modern and register page.waitForEvent('download') before clicking the 'my report 2026.txt' link...", async () => {
        await page.goto('/download_modern');
        link = page
          .locator('#disposition-links')
          .getByRole('link', { name: 'my report 2026.txt', exact: true });

        // expect: The link 'my report 2026.txt' is visible.
        await expect(link).toBeVisible();
        await expect(link).toHaveAttribute('href', '/download_modern/file/spaces');
      });

      await test.step('Click the link and await the download event.', async () => {
        const downloadPromise = page.waitForEvent('download');
        await link.click();
        download = await downloadPromise;

        // expect: A download event fires.
        expect(download).toBeTruthy();

        // expect: download.suggestedFilename() is exactly 'my report 2026.txt' (spaces preserved, no URL encoding).
        expect(download.suggestedFilename()).toBe('my report 2026.txt');
      });

      await test.step('Save the download and read its bytes.', async () => {
        const filePath = await download.path();
        expect(filePath).not.toBeNull();
        const buffer = readFileSync(filePath!);

        // expect: The saved file is 30 bytes and contains 'A file whose name has spaces.\n'.
        expect(buffer).toHaveLength(30);
        expect(buffer.toString('utf8')).toBe('A file whose name has spaces.\n');

        // expect: The page URL remains /download_modern.
        await expect(page).toHaveURL('/download_modern');
      });
    });
  });
});

// From unknown-endpoint-404.spec.ts
test.describe('unknown-endpoint-404', () => {
  test.describe('State, repeated downloads and errors', () => {
    test('@regression Unknown file endpoint returns 404 (negative)', async ({ page, request }) => {
      await test.step('Using the request fixture (or page.goto), request https://the-internet.herokuapp.com/download_modern/file/does-not-ex...', async () => {
        const response = await request.get('/download_modern/file/does-not-exist');

        // expect: The response status is 404.
        expect(response.status()).toBe(404);

        // expect: The response body is empty (0 bytes) and has no Content-Disposition header.
        const body = await response.body();
        expect(body).toHaveLength(0);
        expect(response.headers()['content-disposition']).toBeUndefined();
      });

      await test.step('Navigate to the page /download_modern again.', async () => {
        await page.goto('/download_modern');

        // expect: Heading 'Modern File Download' is visible and #download-status shows 'Nothing downloaded yet' (the failed request does not affect the page).
        await expect(
          page.getByRole('heading', { level: 3, name: 'Modern File Download' }),
        ).toBeVisible();
        await expect(page.locator('#download-status')).toHaveText('Nothing downloaded yet');
      });
    });
  });
});

// From utf8-filename-download.spec.ts
test.describe('utf8-filename-download', () => {
  test.describe('Content-Disposition from the server', () => {
    test('@regression UTF-8 filename from filename* is used for the saved file', async ({
      page,
    }) => {
      let link: import('@playwright/test').Locator;
      let download: import('@playwright/test').Download;

      await test.step("Navigate to /download_modern and register page.waitForEvent('download') before clicking the 'résumé.txt' link (href /...", async () => {
        await page.goto('/download_modern');
        link = page
          .locator('#disposition-links')
          .getByRole('link', { name: 'résumé.txt', exact: true });

        // expect: The link 'résumé.txt' is visible.
        await expect(link).toBeVisible();
        await expect(link).toHaveAttribute('href', '/download_modern/file/utf8');
      });

      await test.step('Click the link and await the download event.', async () => {
        const downloadPromise = page.waitForEvent('download');
        await link.click();
        download = await downloadPromise;

        // expect: A download event fires.
        expect(download).toBeTruthy();

        // expect: download.suggestedFilename() is 'résumé.txt' on Chromium (decoded from filename*=UTF-8''r%C3%A9sum%C3%A9.txt; the plain fallback value is 'resume.txt').
        expect(download.suggestedFilename()).toBe('résumé.txt');
      });

      await test.step('Save the download and read its bytes.', async () => {
        const filePath = await download.path();
        expect(filePath).not.toBeNull();
        const buffer = readFileSync(filePath!);

        // expect: The saved file is 44 bytes and contains the text 'A file whose name has accents: résumé.txt\n'.
        expect(buffer).toHaveLength(44);
        expect(buffer.toString('utf8')).toBe('A file whose name has accents: résumé.txt\n');

        // expect: The page remains at /download_modern (attachment downloads do not navigate).
        await expect(page).toHaveURL('/download_modern');
      });
    });
  });
});
