// spec: specs/upload.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { Page } from '@playwright/test';

// From blocked-extensions.spec.ts
test.describe('blocked-extensions', () => {
  async function upload(page: Page, name: string, content = 'sample content') {
    await page.goto('/upload');
    await page.locator('#file-upload').setInputFiles({
      name,
      mimeType: 'application/octet-stream',
      buffer: Buffer.from(content),
    });
    const [response] = await Promise.all([
      page.waitForResponse(
        (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
      ),
      page.locator('#file-submit').click(),
    ]);
    return response;
  }

  test.describe('File upload behavior', () => {
    test('@regression Blocked extensions are rejected case-insensitively', async ({ page }) => {
      await test.step("Navigate to /upload and submit a file named 'malware.EXE'.", async () => {
        const response = await upload(page, 'malware.EXE');

        // expect: POST /upload returns HTTP 422.
        expect(response.status()).toBe(422);

        // expect: Heading 'File type not allowed' is visible.
        await expect(
          page.getByRole('heading', { level: 3, name: 'File type not allowed' }),
        ).toBeVisible();

        // expect: #upload-error reads '.exe files can't be uploaded.' (extension lowercased).
        await expect(page.locator('#upload-error')).toHaveText(".exe files can't be uploaded.");

        // expect: 'Back to the File Uploader' link to /upload is visible.
        const back = page.getByRole('link', { name: 'Back to the File Uploader' });
        await expect(back).toBeVisible();
        await expect(back).toHaveAttribute('href', '/upload');
      });

      await test.step("Navigate to /upload and submit a file named 'script.js', then another named 'foo.js.txt'.", async () => {
        const scriptResponse = await upload(page, 'script.js', 'alert(1)');

        // expect: 'script.js' returns HTTP 422 with heading 'File type not allowed' and #upload-error '.js files can't be uploaded.'.
        expect(scriptResponse.status()).toBe(422);
        await expect(
          page.getByRole('heading', { level: 3, name: 'File type not allowed' }),
        ).toBeVisible();
        await expect(page.locator('#upload-error')).toHaveText(".js files can't be uploaded.");

        const txtResponse = await upload(page, 'foo.js.txt', 'plain text');

        // expect: 'foo.js.txt' is allowed: HTTP 200 with heading 'File Uploaded!' and #uploaded-files 'foo.js.txt'.
        expect(txtResponse.status()).toBe(200);
        await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();
        await expect(page.locator('#uploaded-files')).toHaveText('foo.js.txt');
      });
    });
  });
});

// From drag-drop-upload.spec.ts
test.describe('drag-drop-upload', () => {
  test.describe('File upload behavior', () => {
    test('@regression Drag-and-drop area uploads via Dropzone without navigating', async ({
      page,
    }) => {
      await test.step('Navigate to /upload and trigger a drop on #drag-drop-upload by dispatching dragover and drop DragEvents with a DataTr...', async () => {
        await page.goto('/upload');
        const responsePromise = page.waitForResponse(
          (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
          { timeout: 15000 },
        );
        await page.evaluate(() => {
          const dt = new DataTransfer();
          dt.items.add(new File(['dropped content'], 'dropped-file.txt', { type: 'text/plain' }));
          const target = document.querySelector('#drag-drop-upload')!;
          for (const type of ['dragenter', 'dragover', 'drop']) {
            target.dispatchEvent(
              new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: dt }),
            );
          }
        });
        const response = await responsePromise;

        // expect: A POST /upload XHR is sent with multipart data and returns HTTP 200.
        expect(response.status()).toBe(200);
        const contentType = response.request().headers()['content-type'] ?? '';
        expect(contentType).toContain('multipart/form-data');
      });

      await test.step('Wait for the Dropzone preview to finish processing.', async () => {
        const dropzone = page.locator('#drag-drop-upload');
        const preview = dropzone.locator('.dz-preview');

        // expect: Page URL remains https://the-internet.herokuapp.com/upload (no navigation to the File Uploaded results page).
        await expect(page).toHaveURL('/upload');

        // expect: A .dz-preview element is rendered inside #drag-drop-upload showing the filename 'dropped-file.txt' and a '✔' success mark.
        await expect(preview).toHaveCount(1, { timeout: 10000 });
        await expect(preview.locator('.dz-filename')).toContainText('dropped-file.txt');
        await expect(preview.locator('.dz-success-mark')).toContainText('✔');

        // expect: The preview has classes dz-processing, dz-success and dz-complete.
        await expect(preview).toHaveClass(/\bdz-processing\b/);
        await expect(preview).toHaveClass(/\bdz-success\b/);
        await expect(preview).toHaveClass(/\bdz-complete\b/);

        // expect: The original form with #file-upload and #file-submit is still visible on the page.
        await expect(page.locator('#file-upload')).toBeVisible();
        await expect(page.locator('#file-submit')).toBeVisible();
      });
    });
  });
});

// From filename-display.spec.ts
test.describe('filename-display', () => {
  async function upload(page: Page, name: string, content = 'sample content') {
    await page.goto('/upload');
    await page.locator('#file-upload').setInputFiles({
      name,
      mimeType: 'text/plain',
      buffer: Buffer.from(content),
    });
    const [response] = await Promise.all([
      page.waitForResponse(
        (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
      ),
      page.locator('#file-submit').click(),
    ]);
    return response;
  }

  test.describe('File upload behavior', () => {
    test('@regression Original filenames with spaces and HTML characters are displayed safely', async ({
      page,
    }) => {
      await test.step("Navigate to /upload and upload a file named 'space name (1).txt' via #file-upload and #file-submit.", async () => {
        const response = await upload(page, 'space name (1).txt');

        // expect: Response is HTTP 200 and heading 'File Uploaded!' is visible.
        expect(response.status()).toBe(200);
        await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

        // expect: #uploaded-files displays the original name 'space name (1).txt' verbatim (including spaces and parentheses).
        await expect(page.locator('#uploaded-files')).toHaveText('space name (1).txt');
      });

      await test.step("Navigate to /upload again and upload a file named 'angle<name>.txt'.", async () => {
        const response2 = await upload(page, 'angle<name>.txt');

        // expect: Response is HTTP 200 with heading 'File Uploaded!'.
        expect(response2.status()).toBe(200);
        await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

        // expect: #uploaded-files textContent is exactly 'angle<name>.txt'.
        const uploaded = page.locator('#uploaded-files');
        await expect(uploaded).toHaveText('angle<name>.txt');
        expect(await uploaded.evaluate((el) => el.textContent?.trim())).toBe('angle<name>.txt');

        // expect: The innerHTML escapes the angle brackets (contains &lt; and &gt;, no actual <name> element is injected).
        const innerHTML = await uploaded.innerHTML();
        expect(innerHTML).toContain('&lt;');
        expect(innerHTML).toContain('&gt;');
        await expect(uploaded.locator('name')).toHaveCount(0);
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('File upload behavior', () => {
    test('@regression Initial page layout, form and dropzone', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/upload.', async () => {
        await page.goto('/upload');

        // expect: Page title is 'The Internet' and heading 'File Uploader' is visible.
        await expect(page).toHaveTitle('The Internet');
        await expect(page.getByRole('heading', { level: 3, name: 'File Uploader' })).toBeVisible();

        // expect: Instruction paragraph 'Choose a file on your system and then click upload. Or, drag and drop a file into the area below.' is visible.
        await expect(
          page.getByText(
            'Choose a file on your system and then click upload. Or, drag and drop a file into the area below.',
          ),
        ).toBeVisible();

        // expect: Header home link and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
        await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
          'href',
          '/',
        );
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
      });

      await test.step('Inspect the upload form and file input.', async () => {
        const form = page.locator('form').first();

        // expect: Form has method 'POST' and enctype 'multipart/form-data' and no action attribute.
        await expect(form).toHaveAttribute('method', /^post$/i);
        await expect(form).toHaveAttribute('enctype', 'multipart/form-data');
        expect(await form.getAttribute('action')).toBeNull();

        // expect: #file-upload is a visible input[type=file] with name 'file', no accept attribute, and multiple=false.
        const fileInput = page.locator('#file-upload');
        await expect(fileInput).toBeVisible();
        await expect(fileInput).toHaveAttribute('type', 'file');
        await expect(fileInput).toHaveAttribute('name', 'file');
        expect(await fileInput.getAttribute('accept')).toBeNull();
        expect(await fileInput.evaluate((el) => (el as HTMLInputElement).multiple)).toBe(false);

        // expect: #file-submit is an input[type=submit] with value 'Upload' and is visible.
        const submit = page.locator('#file-submit');
        await expect(submit).toBeVisible();
        await expect(submit).toHaveAttribute('type', 'submit');
        await expect(submit).toHaveAttribute('value', 'Upload');
      });

      await test.step('Inspect the drag-and-drop area.', async () => {
        const dropzone = page.locator('#drag-drop-upload');

        // expect: #drag-drop-upload is visible, 400x400 px, with a 5px dashed red border and class including 'dz-clickable'.
        await expect(dropzone).toBeVisible();
        await expect(dropzone).toHaveClass(/\bdz-clickable\b/);
        const dzStyle = await dropzone.evaluate((el) => {
          const cs = getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          return {
            width: Math.round(rect.width),
            height: Math.round(rect.height),
            borderStyle: cs.borderStyle,
            borderWidth: cs.borderWidth,
            borderColor: cs.borderColor,
          };
        });
        expect(dzStyle.width).toBe(400);
        expect(dzStyle.height).toBe(400);
        expect(dzStyle.borderWidth).toBe('5px');
        expect(dzStyle.borderStyle).toBe('dashed');
        // red border
        const rgb = dzStyle.borderColor.match(/\d+/g)!.map(Number);
        expect(rgb[0]).toBeGreaterThan(150);
        expect(rgb[1]).toBeLessThan(100);
        expect(rgb[2]).toBeLessThan(100);

        // expect: A hidden multiple input .dz-hidden-input exists.
        const hiddenInput = page.locator('.dz-hidden-input');
        await expect(hiddenInput).toHaveCount(1);
        expect(await hiddenInput.evaluate((el) => (el as HTMLInputElement).multiple)).toBe(true);

        // expect: Hidden #preview-template contains the .dz-filename span and .dz-success-mark markup.
        await expect(page.locator('#preview-template .dz-filename span[data-dz-name]')).toHaveCount(
          1,
        );
        await expect(page.locator('#preview-template .dz-success-mark')).toHaveCount(1);
      });
    });
  });
});

// From invalid-filename.spec.ts
test.describe('invalid-filename', () => {
  async function upload(page: Page, name: string, content = 'sample content') {
    await page.goto('/upload');
    await page.locator('#file-upload').setInputFiles({
      name,
      mimeType: 'text/plain',
      buffer: Buffer.from(content),
    });
    const [response] = await Promise.all([
      page.waitForResponse(
        (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
      ),
      page.locator('#file-submit').click(),
    ]);
    return response;
  }

  test.describe('File upload behavior', () => {
    test('@regression Filename without any letter or digit is rejected', async ({ page }) => {
      await test.step("Navigate to /upload and submit a file named '-._-' (only dots, dashes and underscores).", async () => {
        const response = await upload(page, '-._-');

        // expect: POST /upload returns HTTP 422.
        expect(response.status()).toBe(422);

        // expect: Heading 'File name not allowed' is visible.
        await expect(
          page.getByRole('heading', { level: 3, name: 'File name not allowed' }),
        ).toBeVisible();

        // expect: #upload-error shows 'The file name needs at least one letter or digit.'.
        await expect(page.locator('#upload-error')).toHaveText(
          'The file name needs at least one letter or digit.',
        );

        // expect: 'Back to the File Uploader' link is visible.
        await expect(page.getByRole('link', { name: 'Back to the File Uploader' })).toBeVisible();
      });

      await test.step("Navigate to /upload and submit a file named '---.txt'.", async () => {
        const txtResponse = await upload(page, '---.txt');

        // expect: The sanitized name still contains letters from the .txt extension, so the server accepts it: HTTP 200 with heading 'File Uploaded!' and #uploaded-files '---.txt'.
        expect(txtResponse.status()).toBe(200);
        await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();
        await expect(page.locator('#uploaded-files')).toHaveText('---.txt');
      });

      // expect: This documents the live validation behavior on the full sanitized filename including extension.
    });
  });
});

// From no-file-selected.spec.ts
test.describe('no-file-selected', () => {
  test.describe('File upload behavior', () => {
    test('@regression Submitting with no file returns a 500 error page and recovery link', async ({
      page,
    }) => {
      let back: import('@playwright/test').Locator;

      await test.step('Navigate to /upload, leave #file-upload empty, and click #file-submit while capturing the POST response.', async () => {
        await page.goto('/upload');
        const [response] = await Promise.all([
          page.waitForResponse(
            (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
          ),
          page.locator('#file-submit').click(),
        ]);

        // expect: POST /upload returns HTTP 500.
        expect(response.status()).toBe(500);

        // expect: Heading 'Internal Server Error' is visible.
        await expect(
          page.getByRole('heading', { level: 3, name: 'Internal Server Error' }),
        ).toBeVisible();

        // expect: #upload-error shows 'No file was chosen. Please choose a file to upload.'
        await expect(page.locator('#upload-error')).toHaveText(
          'No file was chosen. Please choose a file to upload.',
        );

        // expect: Link 'Back to the File Uploader' points to /upload.
        back = page.getByRole('link', { name: 'Back to the File Uploader' });
        await expect(back).toBeVisible();
        await expect(back).toHaveAttribute('href', '/upload');
      });

      await test.step("Click the 'Back to the File Uploader' link.", async () => {
        await back.click();

        // expect: URL is /upload and heading 'File Uploader' with the form and dropzone are visible again.
        expect(new URL(page.url()).pathname).toBe('/upload');
        await expect(page.getByRole('heading', { level: 3, name: 'File Uploader' })).toBeVisible();
        await expect(page.locator('#file-upload')).toBeVisible();
        await expect(page.locator('#drag-drop-upload')).toBeVisible();
      });
    });
  });
});

// From size-boundaries-accepted.spec.ts
test.describe('size-boundaries-accepted', () => {
  test.describe('File upload behavior', () => {
    test('@regression Boundary sizes: empty file and exactly 2 MB are accepted', async ({
      page,
    }) => {
      await test.step("Navigate to /upload and upload a 0-byte file named 'empty-file.txt'.", async () => {
        await page.goto('/upload');
        await page.locator('#file-upload').setInputFiles({
          name: 'empty-file.txt',
          mimeType: 'text/plain',
          buffer: Buffer.alloc(0),
        });
        const [response] = await Promise.all([
          page.waitForResponse(
            (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
          ),
          page.locator('#file-submit').click(),
        ]);

        // expect: POST /upload returns HTTP 200.
        expect(response.status()).toBe(200);

        // expect: Heading 'File Uploaded!' and #uploaded-files 'empty-file.txt' are shown.
        await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();
        await expect(page.locator('#uploaded-files')).toHaveText('empty-file.txt');
      });

      await test.step("Navigate to /upload and upload a file named 'exact-2mb.bin' whose buffer is exactly 2*1024*1024 bytes.", async () => {
        await page.goto('/upload');
        await page.locator('#file-upload').setInputFiles({
          name: 'exact-2mb.bin',
          mimeType: 'application/octet-stream',
          buffer: Buffer.alloc(2 * 1024 * 1024, 0x61),
        });
        const [response2] = await Promise.all([
          page.waitForResponse(
            (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
          ),
          page.locator('#file-submit').click(),
        ]);

        // expect: POST /upload returns HTTP 200.
        expect(response2.status()).toBe(200);

        // expect: Heading 'File Uploaded!' and #uploaded-files 'exact-2mb.bin' are shown.
        await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();
        await expect(page.locator('#uploaded-files')).toHaveText('exact-2mb.bin');
      });
    });
  });
});

// From size-limit-exceeded.spec.ts
test.describe('size-limit-exceeded', () => {
  test.describe('File upload behavior', () => {
    test('@regression File larger than 2 MB is rejected with 413', async ({ page }) => {
      // 1. Navigate to /upload and submit a file named 'too-big.bin' with buffer size 2*1024*1024 + 1 bytes.
      await page.goto('/upload');
      await page.locator('#file-upload').setInputFiles({
        name: 'too-big.bin',
        mimeType: 'application/octet-stream',
        buffer: Buffer.alloc(2 * 1024 * 1024 + 1, 0x61),
      });
      const [response] = await Promise.all([
        page.waitForResponse(
          (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
        ),
        page.locator('#file-submit').click(),
      ]);

      // expect: POST /upload returns HTTP 413.
      expect(response.status()).toBe(413);

      // expect: Heading 'File too large' is visible.
      await expect(page.getByRole('heading', { level: 3, name: 'File too large' })).toBeVisible();

      // expect: #upload-error shows 'Files can be up to 2 MB.'
      await expect(page.locator('#upload-error')).toHaveText('Files can be up to 2 MB.');

      // expect: Link 'Back to the File Uploader' points to /upload and no #uploaded-files element is present.
      const back = page.getByRole('link', { name: 'Back to the File Uploader' });
      await expect(back).toBeVisible();
      await expect(back).toHaveAttribute('href', '/upload');
      await expect(page.locator('#uploaded-files')).toHaveCount(0);
    });
  });
});

// From upload-valid-file.spec.ts
test.describe('upload-valid-file', () => {
  test.describe('File upload behavior', () => {
    test('@regression Upload a valid text file through the form', async ({ page }) => {
      await test.step("Prepare a temp file 'upload-test.txt' containing 'Hello from Playwright upload test' (or use a buffer with that name/...", async () => {
        await page.goto('/upload');
        await page.locator('#file-upload').setInputFiles({
          name: 'upload-test.txt',
          mimeType: 'text/plain',
          buffer: Buffer.from('Hello from Playwright upload test'),
        });

        // expect: #file-upload has one selected file (input value ends with 'upload-test.txt', shown as C:\fakepath\upload-test.txt).
        const value = page.locator('#file-upload');
        expect((await value.inputValue()).endsWith('upload-test.txt')).toBe(true);
        await expect(value).toHaveValue('C:\\fakepath\\upload-test.txt');
      });

      await test.step('Click #file-submit while capturing the POST /upload response.', async () => {
        const [response] = await Promise.all([
          page.waitForResponse(
            (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
          ),
          page.locator('#file-submit').click(),
        ]);

        // expect: POST /upload returns HTTP 200.
        expect(response.status()).toBe(200);

        // expect: The page shows heading 'File Uploaded!'.
        await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

        // expect: #uploaded-files contains exactly 'upload-test.txt'.
        await expect(page.locator('#uploaded-files')).toHaveText('upload-test.txt');

        // expect: URL pathname remains /upload and no upload form/dropzone is present on the result page.
        expect(new URL(page.url()).pathname).toBe('/upload');
        await expect(page.locator('#file-upload')).toHaveCount(0);
        await expect(page.locator('#drag-drop-upload')).toHaveCount(0);
      });
    });
  });
});
