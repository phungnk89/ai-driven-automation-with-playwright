// spec: specs/download.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';

// From download-1mb-file.spec.ts
test.describe('download-1mb-file', () => {
  test.describe('File Downloader', () => {
    test('@regression Download a 1 MB binary file (size boundary)', async ({
      page,
      tempDownloadDir: downloadDir,
    }) => {
      // Self-contained setup: the shared /download list only shows recently uploaded files,
      // so upload an exact 1 MB binary file first via /upload.
      await page.goto('/upload');
      await page.locator('#file-upload').setInputFiles({
        name: '1Mb.dat',
        mimeType: 'application/octet-stream',
        buffer: Buffer.alloc(1048576, 0x61),
      });
      const [uploadResponse] = await Promise.all([
        page.waitForResponse(
          (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
        ),
        page.locator('#file-submit').click(),
      ]);
      expect(uploadResponse.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

      let download: import('@playwright/test').Download;

      await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
        await page.goto('/download');
        await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
      });

      await test.step('Click the link with text "1Mb.dat" and verify a download is initiated with the suggested file name "1Mb.dat".', async () => {
        const link = page.getByRole('link', { name: '1Mb.dat' });
        await expect(link).toBeVisible();
        const downloadPromise = page.waitForEvent('download');
        await link.click();
        download = await downloadPromise;
        expect(download.suggestedFilename()).toBe('1Mb.dat');
      });

      await test.step('Save the download to a temporary directory and verify the saved file exists with exactly 1,048,576 bytes (1 MB).', async () => {
        const savedPath = path.join(downloadDir, '1Mb.dat');
        await download.saveAs(savedPath);
        expect(statSync(savedPath).size).toBe(1048576);
      });
    });
  });
});

// From download-audio-file.spec.ts
test.describe('download-audio-file', () => {
  test.describe('File Downloader', () => {
    test('@regression Download an audio file', async ({ page, tempDownloadDir: downloadDir }) => {
      // Self-contained setup: the shared /download list only shows recently uploaded files,
      // so upload the audio file first via /upload.
      await page.goto('/upload');
      await page.locator('#file-upload').setInputFiles({
        name: 'testing.mp3',
        mimeType: 'audio/mpeg',
        buffer: Buffer.from('ID3-test-audio-content'),
      });
      const [uploadResponse] = await Promise.all([
        page.waitForResponse(
          (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
        ),
        page.locator('#file-submit').click(),
      ]);
      expect(uploadResponse.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

      let download: import('@playwright/test').Download;

      await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
        await page.goto('/download');
        await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
      });

      await test.step('Click the link with text "testing.mp3" and verify a download is initiated with the suggested file name "testing.mp3".', async () => {
        const link = page.getByRole('link', { name: 'testing.mp3' });
        await expect(link).toBeVisible();
        const downloadPromise = page.waitForEvent('download');
        await link.click();
        download = await downloadPromise;
        expect(download.suggestedFilename()).toBe('testing.mp3');
      });

      await test.step('Save the download to a temporary directory and verify the saved file exists and is not empty.', async () => {
        const savedPath = path.join(downloadDir, 'testing.mp3');
        await download.saveAs(savedPath);
        expect(statSync(savedPath).size).toBeGreaterThan(0);
      });
    });
  });
});

// From download-hostile-html.spec.ts
test.describe('download-hostile-html', () => {
  test.describe('File Downloader', () => {
    test('@regression Hostile HTML file is downloaded, not rendered', async ({ page }) => {
      // Self-contained setup: the shared /download list only shows recently uploaded files,
      // so upload an HTML file containing active markup first via /upload.
      await page.goto('/upload');
      await page.locator('#file-upload').setInputFiles({
        name: 'hostile.html',
        mimeType: 'text/html',
        buffer: Buffer.from(
          '<!DOCTYPE html><html><body><script>document.body.innerHTML="executed"</script><h1>Hostile</h1></body></html>',
        ),
      });
      const [uploadResponse] = await Promise.all([
        page.waitForResponse(
          (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
        ),
        page.locator('#file-submit').click(),
      ]);
      expect(uploadResponse.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

      await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
        await page.goto('/download');
        await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
      });

      await test.step('Click the link with text "hostile.html" and verify a download is initiated with the suggested file name "hostile.html".', async () => {
        const link = page.getByRole('link', { name: 'hostile.html' });
        await expect(link).toBeVisible();
        const downloadPromise = page.waitForEvent('download');
        await link.click();
        const download = await downloadPromise;
        expect(download.suggestedFilename()).toBe('hostile.html');
      });

      await test.step('Inspect the page after the click and verify it is still on the download page with the "File Downloader" heading visib...', async () => {
        await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
        await expect(page).toHaveURL(/\/download$/);
        await expect(page.getByText('executed')).toHaveCount(0);
      });
    });
  });
});

// From download-image-file.spec.ts
test.describe('download-image-file', () => {
  test.describe('File Downloader', () => {
    test('@regression Download an image file', async ({ page, tempDownloadDir: downloadDir }) => {
      // Self-contained setup: the shared /download list only shows recently uploaded files,
      // so upload a small PNG first via /upload.
      const onePixelPng = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Z1x8AAAAASUVORK5CYII=',
        'base64',
      );
      await page.goto('/upload');
      await page.locator('#file-upload').setInputFiles({
        name: 'meera.png',
        mimeType: 'image/png',
        buffer: onePixelPng,
      });
      const [uploadResponse] = await Promise.all([
        page.waitForResponse(
          (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
        ),
        page.locator('#file-submit').click(),
      ]);
      expect(uploadResponse.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

      let download: import('@playwright/test').Download;

      await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
        await page.goto('/download');
        await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
      });

      await test.step('Click the link with text "meera.png" and verify a download is initiated with the suggested file name "meera.png".', async () => {
        const link = page.getByRole('link', { name: 'meera.png' });
        await expect(link).toBeVisible();
        const downloadPromise = page.waitForEvent('download');
        await link.click();
        download = await downloadPromise;
        expect(download.suggestedFilename()).toBe('meera.png');
      });

      await test.step('Save the download to a temporary directory and verify the saved file exists and is not empty.', async () => {
        const savedPath = path.join(downloadDir, 'meera.png');
        await download.saveAs(savedPath);
        expect(statSync(savedPath).size).toBeGreaterThan(0);
      });
    });
  });
});

// From download-initial-state.spec.ts
test.describe('download-initial-state', () => {
  test.describe('File Downloader', () => {
    test('@regression Initial page state', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the page heading "File Downloader" is visible.', async () => {
        await page.goto('/download');
        await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
      });

      await test.step('Verify the main content area renders a non-empty list of file links, each pointing at a download endpoint.', async () => {
        //    (The shared site's file list is dynamic, so we assert structural properties rather than specific filenames.)
        const fileLinks = page.locator('#content .example a');
        await expect.poll(() => fileLinks.count()).toBeGreaterThan(0);
        const hrefs = (await fileLinks.evaluateAll((links) =>
          links.map((link) => link.getAttribute('href') ?? ''),
        )) as string[];
        for (const href of hrefs) {
          expect(href).toMatch(/^download\//);
        }
      });
    });
  });
});

// From download-json-file.spec.ts
test.describe('download-json-file', () => {
  const SAMPLE_JSON = JSON.stringify({ name: 'sample', ok: true, items: [1, 2, 3] });

  test.describe('File Downloader', () => {
    test('@regression Download a structured data file (JSON)', async ({
      page,
      tempDownloadDir: downloadDir,
    }) => {
      // Self-contained setup: the shared /download list only shows recently uploaded files,
      // so upload a valid JSON file first via /upload.
      await page.goto('/upload');
      await page.locator('#file-upload').setInputFiles({
        name: 'sample.json',
        mimeType: 'application/json',
        buffer: Buffer.from(SAMPLE_JSON),
      });
      const [uploadResponse] = await Promise.all([
        page.waitForResponse(
          (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
        ),
        page.locator('#file-submit').click(),
      ]);
      expect(uploadResponse.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

      let download: import('@playwright/test').Download;

      await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
        await page.goto('/download');
        await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
      });

      await test.step('Click the link with text "sample.json" and verify a download is initiated with the suggested file name "sample.json".', async () => {
        const link = page.getByRole('link', { name: 'sample.json' });
        await expect(link).toBeVisible();
        const downloadPromise = page.waitForEvent('download');
        await link.click();
        download = await downloadPromise;
        expect(download.suggestedFilename()).toBe('sample.json');
      });

      await test.step('Save the download to a temporary directory and verify the saved file exists, is not empty, and its content parses as...', async () => {
        const savedPath = path.join(downloadDir, 'sample.json');
        await download.saveAs(savedPath);
        expect(statSync(savedPath).size).toBeGreaterThan(0);
        const content = readFileSync(savedPath, 'utf-8');
        expect(() => JSON.parse(content)).not.toThrow();
      });
    });
  });
});

// From download-links-well-formed.spec.ts
test.describe('download-links-well-formed', () => {
  test.describe('File Downloader', () => {
    test('@regression All file links are well-formed and unique', async ({ page }) => {
      let hrefs: { href: string; text: string }[];

      await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
        await page.goto('/download');
        await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
      });

      await test.step('Collect the href and visible text of every file link in the main content area.', async () => {
        const fileLinks = page.locator('#content .example a');
        hrefs = (await fileLinks.evaluateAll((links) =>
          links.map((link) => ({
            href: link.getAttribute('href') ?? '',
            text: link.textContent?.trim() ?? '',
          })),
        )) as { href: string; text: string }[];

        expect(hrefs.length).toBeGreaterThan(0);
        for (const { href, text } of hrefs) {
          expect(href).toMatch(/^download\//);
          expect(text.length).toBeGreaterThan(0);
          const fileName = href.slice('download/'.length);
          expect(text).toBe(fileName);
        }
      });

      await test.step('Verify no two links share the same href.', async () => {
        expect(new Set(hrefs.map((link) => link.href)).size).toBe(hrefs.length);
      });
    });
  });
});

// From download-long-filename.spec.ts
test.describe('download-long-filename', () => {
  const LONG_FILE_NAME =
    'dummy_test_file_genl_PMOLGeneralNelson_TestFile_new_txt_45031009_GENNEL04_20250617015141173_39873245_20250617015423052.xml';

  test.describe('File Downloader', () => {
    test('@regression Download a file with a very long file name (name boundary)', async ({
      page,
      tempDownloadDir: downloadDir,
    }) => {
      // Self-contained setup: the shared /download list only shows recently uploaded files,
      // so upload the long-named file first via /upload.
      await page.goto('/upload');
      await page.locator('#file-upload').setInputFiles({
        name: LONG_FILE_NAME,
        mimeType: 'application/xml',
        buffer: Buffer.from('<root><item>long filename</item></root>'),
      });
      const [uploadResponse] = await Promise.all([
        page.waitForResponse(
          (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
        ),
        page.locator('#file-submit').click(),
      ]);
      expect(uploadResponse.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

      let download: import('@playwright/test').Download;

      await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
        await page.goto('/download');
        await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
      });

      await test.step('Click the link with text "dummy_test_file_genl_PMOLGeneralNelson_TestFile_new_txt_45031009_GENNEL04_20250617015141173...', async () => {
        const link = page.getByRole('link', { name: LONG_FILE_NAME });
        await expect(link).toBeVisible();
        const downloadPromise = page.waitForEvent('download');
        await link.click();
        download = await downloadPromise;
        expect(download.suggestedFilename()).toBe(LONG_FILE_NAME);
      });

      await test.step('Save the download to a temporary directory and verify the saved file exists and is not empty.', async () => {
        const savedPath = path.join(downloadDir, LONG_FILE_NAME);
        await download.saveAs(savedPath);
        expect(statSync(savedPath).size).toBeGreaterThan(0);
      });
    });
  });
});

// From download-missing-file-404.spec.ts
test.describe('download-missing-file-404', () => {
  test.describe('File Downloader', () => {
    test('@regression Nonexistent download URL returns 404 (negative)', async ({
      page,
      request,
    }) => {
      const url = '/download/this-file-does-not-exist.txt';

      await test.step('Request the nonexistent download URL via the API and verify the response status is 404.', async () => {
        const response = await request.get(url);
        expect(response.status()).toBe(404);
      });

      await test.step('Navigate the browser to the same URL. Because the 404 response still carries', async () => {
        //    `content-disposition: attachment`, the browser treats it as a download attempt,
        //    so `page.goto` rejects with "Download is starting" and no page content loads.
        await expect(page.goto(url)).rejects.toThrow('Download is starting');
      });
    });
  });
});

// From download-multiple-files.spec.ts
test.describe('download-multiple-files', () => {
  const FILES = [
    { name: 'hello.txt', mimeType: 'text/plain', body: 'Hello from the File Downloader test.\n' },
    { name: 'sample.pdf', mimeType: 'application/pdf', body: '%PDF-1.4\n%%EOF\n' },
    { name: 'sample.csv', mimeType: 'text/csv', body: 'name,value\nalpha,1\nbeta,2\n' },
  ];

  test.describe('File Downloader', () => {
    test('@regression Multiple sequential downloads of different files', async ({ page }) => {
      // Self-contained setup: the shared /download list only shows recently uploaded files,
      // so upload the three files first via /upload.
      for (const file of FILES) {
        await page.goto('/upload');
        await page.locator('#file-upload').setInputFiles({
          name: file.name,
          mimeType: file.mimeType,
          buffer: Buffer.from(file.body),
        });
        const [uploadResponse] = await Promise.all([
          page.waitForResponse(
            (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
          ),
          page.locator('#file-submit').click(),
        ]);
        expect(uploadResponse.status()).toBe(200);
        await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();
      }

      let helloLink: import('@playwright/test').Locator;
      let downloadPromise: Promise<import('@playwright/test').Download>;
      let download: import('@playwright/test').Download;
      let pdfLink: import('@playwright/test').Locator;
      let csvLink: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
        await page.goto('/download');
        await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
      });

      await test.step('Click the link with text "hello.txt" and verify a download is initiated and completes with the suggested file name "h...', async () => {
        helloLink = page.getByRole('link', { name: 'hello.txt' });
        await expect(helloLink).toBeVisible();
        downloadPromise = page.waitForEvent('download');
        await helloLink.click();
        download = await downloadPromise;
        expect(download.suggestedFilename()).toBe('hello.txt');
      });

      await test.step('Click the link with text "sample.pdf" and verify a second download is initiated and completes with the suggested file...', async () => {
        pdfLink = page.getByRole('link', { name: 'sample.pdf' });
        await expect(pdfLink).toBeVisible();
        downloadPromise = page.waitForEvent('download');
        await pdfLink.click();
        download = await downloadPromise;
        expect(download.suggestedFilename()).toBe('sample.pdf');
      });

      await test.step('Click the link with text "sample.csv" and verify a third download is initiated and completes with the suggested file...', async () => {
        csvLink = page.getByRole('link', { name: 'sample.csv' });
        await expect(csvLink).toBeVisible();
        downloadPromise = page.waitForEvent('download');
        await csvLink.click();
        download = await downloadPromise;
        expect(download.suggestedFilename()).toBe('sample.csv');
      });

      await test.step('Inspect the page after all downloads and verify it is still on the download page with the "File Downloader" heading v...', async () => {
        await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
        await expect(helloLink).toBeVisible();
        await expect(pdfLink).toBeVisible();
        await expect(csvLink).toBeVisible();
      });
    });
  });
});

// From download-pdf-file.spec.ts
test.describe('download-pdf-file', () => {
  const SAMPLE_PDF =
    '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n';

  test.describe('File Downloader', () => {
    test('@regression Download a PDF file', async ({ page, tempDownloadDir: downloadDir }) => {
      // Self-contained setup: the shared /download list only shows recently uploaded files,
      // so upload a PDF first via /upload.
      await page.goto('/upload');
      await page.locator('#file-upload').setInputFiles({
        name: 'sample.pdf',
        mimeType: 'application/pdf',
        buffer: Buffer.from(SAMPLE_PDF),
      });
      const [uploadResponse] = await Promise.all([
        page.waitForResponse(
          (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
        ),
        page.locator('#file-submit').click(),
      ]);
      expect(uploadResponse.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

      let requestPromise: Promise<import('@playwright/test').Request>;
      let download: import('@playwright/test').Download;

      await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
        await page.goto('/download');
        await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
      });

      await test.step('Click the link with text "sample.pdf" and verify a download is initiated with the suggested file name "sample.pdf".', async () => {
        const link = page.getByRole('link', { name: 'sample.pdf' });
        await expect(link).toBeVisible();
        requestPromise = page.waitForRequest((req) => req.url().includes('/download/sample.pdf'));
        const downloadPromise = page.waitForEvent('download');
        await link.click();
        download = await downloadPromise;
        expect(download.suggestedFilename()).toBe('sample.pdf');
      });

      await test.step('Save the download to a temporary directory and verify the saved file exists, is not empty, and the response content t...', async () => {
        const savedPath = path.join(downloadDir, 'sample.pdf');
        await download.saveAs(savedPath);
        expect(statSync(savedPath).size).toBeGreaterThan(0);
        const request = await requestPromise;
        const response = await request.response();
        expect(response).not.toBeNull();
        expect(response!.headers()['content-type'].startsWith('application/pdf')).toBe(true);
      });
    });
  });
});

// From download-reload-list.spec.ts
test.describe('download-reload-list', () => {
  test.describe('File Downloader', () => {
    test('@regression Reload preserves the file list', async ({ page }) => {
      let fileLinks: import('@playwright/test').Locator;
      let countBefore: number;
      let labelsBefore: string[];

      await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
        await page.goto('/download');
        await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
      });

      await test.step('Count the file links on the page and record the set of link labels, verifying at least one file link is visible.', async () => {
        fileLinks = page.locator('#content .example a');
        countBefore = await fileLinks.count();
        expect(countBefore).toBeGreaterThan(0);
        labelsBefore = await fileLinks.allTextContents();
      });

      await test.step('Reload the page and verify the "File Downloader" heading is visible, the file link count is unchanged, and the set of...', async () => {
        await page.reload();
        await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
        const countAfter = fileLinks;
        await expect(countAfter).toHaveCount(countBefore);
        const labelsAfter = await fileLinks.allTextContents();
        expect(labelsAfter.sort()).toEqual([...labelsBefore].sort());
      });
    });
  });
});

// From download-repeat-same-file.spec.ts
test.describe('download-repeat-same-file', () => {
  const HELLO_TXT = 'Hello from the File Downloader test.\n';

  test.describe('File Downloader', () => {
    test('@regression Repeated downloads of the same file are consistent', async ({
      page,
      tempDownloadDir: downloadDir,
    }) => {
      // Self-contained setup: the shared /download list only shows recently uploaded files,
      // so upload hello.txt first via /upload.
      await page.goto('/upload');
      await page.locator('#file-upload').setInputFiles({
        name: 'hello.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from(HELLO_TXT),
      });
      const [uploadResponse] = await Promise.all([
        page.waitForResponse(
          (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
        ),
        page.locator('#file-submit').click(),
      ]);
      expect(uploadResponse.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

      let link: import('@playwright/test').Locator;
      let downloadPromise: Promise<import('@playwright/test').Download>;
      let firstDownload: import('@playwright/test').Download;
      let secondDownload: import('@playwright/test').Download;

      await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
        await page.goto('/download');
        await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
      });

      await test.step('Click the link with text "hello.txt" and verify a download is initiated and completes with the suggested file name "h...', async () => {
        link = page.getByRole('link', { name: 'hello.txt' });
        await expect(link).toBeVisible();
        downloadPromise = page.waitForEvent('download');
        await link.click();
        firstDownload = await downloadPromise;
        expect(firstDownload.suggestedFilename()).toBe('hello.txt');
      });

      await test.step('Click the link with text "hello.txt" again and verify a second download is initiated and completes with the suggested...', async () => {
        downloadPromise = page.waitForEvent('download');
        await link.click();
        secondDownload = await downloadPromise;
        expect(secondDownload.suggestedFilename()).toBe('hello.txt');
      });

      await test.step('Save both downloads and verify they have identical content (same size and bytes).', async () => {
        const firstPath = path.join(downloadDir, 'hello-first.txt');
        const secondPath = path.join(downloadDir, 'hello-second.txt');
        await firstDownload.saveAs(firstPath);
        await secondDownload.saveAs(secondPath);
        expect(readFileSync(firstPath)).toEqual(readFileSync(secondPath));
      });
    });
  });
});

// From download-text-file.spec.ts
test.describe('download-text-file', () => {
  const HELLO_TXT = 'Hello from the File Downloader test.\n';

  test.describe('File Downloader', () => {
    test('@regression Download a plain text file', async ({
      page,
      tempDownloadDir: downloadDir,
    }) => {
      // Self-contained setup: the shared /download list only shows recently uploaded files,
      // so upload hello.txt first via /upload.
      await page.goto('/upload');
      await page.locator('#file-upload').setInputFiles({
        name: 'hello.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from(HELLO_TXT),
      });
      const [uploadResponse] = await Promise.all([
        page.waitForResponse(
          (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
        ),
        page.locator('#file-submit').click(),
      ]);
      expect(uploadResponse.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

      let download: import('@playwright/test').Download;

      await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
        await page.goto('/download');
        await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
      });

      await test.step('Click the link with text "hello.txt" and verify a download is initiated with the suggested file name "hello.txt".', async () => {
        const link = page.getByRole('link', { name: 'hello.txt' });
        await expect(link).toBeVisible();
        const downloadPromise = page.waitForEvent('download');
        await link.click();
        download = await downloadPromise;
        expect(download.suggestedFilename()).toBe('hello.txt');
      });

      await test.step('Save the download to a temporary directory and verify the saved file exists and is not empty.', async () => {
        const savedPath = path.join(downloadDir, 'hello.txt');
        await download.saveAs(savedPath);
        expect(statSync(savedPath).size).toBeGreaterThan(0);
      });
    });
  });
});
