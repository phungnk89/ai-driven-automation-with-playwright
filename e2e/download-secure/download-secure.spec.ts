// spec: specs/download-secure.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { httpAuth, httpAuthWrong } from '../../data/users';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { pickNonEmptyTextFile } from '../../utils/downloads';

// From direct-file-requires-auth.spec.ts
test.describe('direct-file-requires-auth', () => {
  test.describe('Edge cases and error handling', () => {
    test('@regression Direct file URLs also require authentication', async ({
      openPage,
      request,
    }) => {
      await test.step('In a fresh browser context without httpCredentials, navigate directly to https://the-internet.herokuapp.com/download_...', async () => {
        {
          const { page } = await openPage();
          const response = await page.goto('/download_secure/sample.txt');

          // expect: The response status is 401.
          expect(response).not.toBeNull();
          expect(response!.status()).toBe(401);

          // expect: The page shows 'Not authorized' and does NOT show the file content.
          const bodyText = (await page.locator('body').innerText()).trim();
          expect(bodyText).toBe('Not authorized');
        }
      });

      await test.step('With the request fixture without credentials, GET /download_secure/sample.txt and /download_secure/sample.pdf.', async () => {
        const txtResponse = await request.get('/download_secure/sample.txt');
        const pdfResponse = await request.get('/download_secure/sample.pdf');

        // expect: Both responses have status 401 and body 'Not authorized\n' (15 bytes).
        for (const response of [txtResponse, pdfResponse]) {
          expect(response.status()).toBe(401);
          const body = await response.body();
          expect(body).toHaveLength(15);
          expect(body.toString('utf8')).toBe('Not authorized\n');

          // expect: Neither response has a Content-Disposition header or file payload.
          expect(response.headers()['content-disposition']).toBeUndefined();
        }
      });
    });
  });
});

// From download-data-files.spec.ts
test.describe('download-data-files', () => {
  test.describe('File list and downloads', () => {
    test('@regression Download structured data files (sample.csv and sample.json)', async ({
      openPage,
      tempDownloadDir: downloadDir,
    }) => {
      {
        let page: import('@playwright/test').Page;

        await test.step("With httpCredentials admin/admin, navigate to /download_secure and click 'sample.csv' while awaiting the download event.", async () => {
          ({ page } = await openPage({ httpCredentials: httpAuth }));
          await page.goto('/download_secure');
          const csvLink = page
            .locator('#content')
            .getByRole('link', { name: 'sample.csv', exact: true });
          const csvDownloadPromise = page.waitForEvent('download');
          await csvLink.click();
          const csvDownload = await csvDownloadPromise;

          // expect: A download event fires with suggestedFilename() 'sample.csv'.
          expect(csvDownload.suggestedFilename()).toBe('sample.csv');

          // expect: The saved file is non-empty (96 bytes at exploration time) and contains at least one comma and a newline (CSV text).
          const csvPath = path.join(downloadDir, 'sample.csv');
          await csvDownload.saveAs(csvPath);
          expect(statSync(csvPath).size).toBeGreaterThan(0);
          const csvText = readFileSync(csvPath, 'utf8');
          expect(csvText.length).toBeGreaterThan(0);
          expect(csvText).toContain(',');
          expect(csvText).toContain('\n');
        });

        await test.step("Click 'sample.json' while awaiting a second download event.", async () => {
          const jsonLink = page
            .locator('#content')
            .getByRole('link', { name: 'sample.json', exact: true });
          const jsonDownloadPromise = page.waitForEvent('download');
          await jsonLink.click();
          const jsonDownload = await jsonDownloadPromise;

          // expect: A second download event fires with suggestedFilename() 'sample.json'.
          expect(jsonDownload.suggestedFilename()).toBe('sample.json');

          // expect: The saved file is non-empty (95 bytes at exploration time) and its content parses as valid JSON.
          const jsonPath = path.join(downloadDir, 'sample.json');
          await jsonDownload.saveAs(jsonPath);
          expect(statSync(jsonPath).size).toBeGreaterThan(0);
          const jsonText = readFileSync(jsonPath, 'utf8');
          expect(jsonText.length).toBeGreaterThan(0);
          expect(() => JSON.parse(jsonText)).not.toThrow();

          // expect: The page is still at /download_secure with heading 'Secure File Downloader' visible.
          await expect(page).toHaveURL('/download_secure');
          await expect(
            page.getByRole('heading', { level: 3, name: 'Secure File Downloader' }),
          ).toBeVisible();
        });
      }
    });
  });
});

// From download-dynamic-links.spec.ts
test.describe('download-dynamic-links', () => {
  test.describe('File list and downloads', () => {
    test('@regression Download files chosen dynamically from the list', async ({
      openPage,
      tempDownloadDir: downloadDir,
    }) => {
      {
        let page: import('@playwright/test').Page;
        let labels: string[];

        await test.step("With httpCredentials admin/admin, navigate to /download_secure and read the first three file links' labels (at explor...", async () => {
          ({ page } = await openPage({ httpCredentials: httpAuth }));
          await page.goto('/download_secure');
          const fileLinks = page.locator('#content a');

          // expect: At least three file links are listed with non-empty labels.
          await expect.poll(() => fileLinks.count()).toBeGreaterThanOrEqual(3);
          labels = (await fileLinks.allTextContents()).slice(0, 3).map((label) => label.trim());
          expect(labels).toHaveLength(3);
          for (const label of labels) {
            expect(label.length).toBeGreaterThan(0);
          }
        });

        await test.step("For each of the three labels, register page.waitForEvent('download'), click the link, await the download event and sa...", async () => {
          for (let i = 0; i < labels.length; i++) {
            const label = labels[i];
            const link = page.locator('#content').getByRole('link', { name: label, exact: true });
            const downloadPromise = page.waitForEvent('download');
            await link.click();
            const download = await downloadPromise;

            // expect: Each click fires a download event whose suggestedFilename() equals the clicked link's label exactly (including punctuation/underscores and long names).
            expect(download.suggestedFilename()).toBe(label);

            // expect: Each saved file exists and is non-empty.
            const savedPath = path.join(downloadDir, `download-${i}.bin`);
            await download.saveAs(savedPath);
            expect(statSync(savedPath).size).toBeGreaterThan(0);

            // expect: All three downloads succeed from the same page without navigation.
            await expect(page).toHaveURL('/download_secure');
          }
        });
      }
    });
  });
});

// From download-pdf-file.spec.ts
test.describe('download-pdf-file', () => {
  test.describe('File list and downloads', () => {
    test('@regression Download a PDF file (sample.pdf)', async ({
      openPage,
      apiClient,
      tempDownloadDir: downloadDir,
    }) => {
      {
        let page: import('@playwright/test').Page;
        let link: import('@playwright/test').Locator;
        let download: import('@playwright/test').Download;

        await test.step("With httpCredentials admin/admin, navigate to /download_secure and register page.waitForEvent('download') before clic...", async () => {
          ({ page } = await openPage({ httpCredentials: httpAuth }));
          await page.goto('/download_secure');
          link = page.locator('#content').getByRole('link', { name: 'sample.pdf', exact: true });

          // expect: The 'sample.pdf' link is visible.
          await expect(link).toBeVisible();
        });

        await test.step("Click the 'sample.pdf' link and await the download event.", async () => {
          const downloadPromise = page.waitForEvent('download');
          await link.click();
          download = await downloadPromise;

          // expect: A download event fires with suggestedFilename() 'sample.pdf'.
          expect(download).toBeTruthy();
          expect(download.suggestedFilename()).toBe('sample.pdf');
        });

        await test.step('Save the download and inspect its bytes.', async () => {
          const savedPath = path.join(downloadDir, 'sample.pdf');
          await download.saveAs(savedPath);

          // expect: The saved file exists and is non-empty (616 bytes at exploration time).
          const size = statSync(savedPath).size;
          expect(size).toBeGreaterThan(0);
          const buffer = readFileSync(savedPath);

          // expect: The file begins with the PDF magic bytes '%PDF'.
          expect(buffer.subarray(0, 4).toString('ascii')).toBe('%PDF');

          // expect: A request with the same credentials to /download_secure/sample.pdf returns 200 with content-type 'application/pdf' and Content-Disposition 'attachment; filename="sample.pdf"'.
          const api = await apiClient({ httpCredentials: httpAuth });
          const response = await api.get('/download_secure/sample.pdf');
          expect(response.status()).toBe(200);
          expect(response.headers()['content-type']).toBe('application/pdf');
          expect(response.headers()['content-disposition']).toBe(
            'attachment; filename="sample.pdf"',
          );
        });
      }
    });
  });
});

// From download-text-file.spec.ts
test.describe('download-text-file', () => {
  test.describe('File list and downloads', () => {
    test('@regression Download a plain text file (sample.txt)', async ({
      openPage,
      tempDownloadDir: downloadDir,
    }) => {
      {
        let page: import('@playwright/test').Page;
        let fileName: string;
        let link: import('@playwright/test').Locator;
        let download: import('@playwright/test').Download;

        await test.step("With httpCredentials admin/admin, navigate to /download_secure and register page.waitForEvent('download') before clic...", async () => {
          ({ page } = await openPage({ httpCredentials: httpAuth }));
          await page.goto('/download_secure');
          fileName = await pickNonEmptyTextFile(page);
          link = page.locator('#content').getByRole('link', { name: fileName, exact: true });

          // expect: Heading 'Secure File Downloader' and the 'sample.txt' link are visible.
          await expect(
            page.getByRole('heading', { level: 3, name: 'Secure File Downloader' }),
          ).toBeVisible();
          await expect(link).toBeVisible();
        });

        await test.step("Click the 'sample.txt' link and await the download event.", async () => {
          const downloadPromise = page.waitForEvent('download');
          await link.click();
          download = await downloadPromise;

          // expect: A download event fires.
          expect(download).toBeTruthy();

          // expect: download.suggestedFilename() is 'sample.txt'.
          expect(download.suggestedFilename()).toBe(fileName);

          // expect: The page URL remains https://the-internet.herokuapp.com/download_secure.
          await expect(page).toHaveURL('/download_secure');
        });

        await test.step('Save the download to a temporary directory and inspect it.', async () => {
          const savedPath = path.join(downloadDir, path.basename(fileName));
          await download.saveAs(savedPath);

          // expect: The saved file exists, is non-empty (16 bytes at exploration time) and its contents are readable text.
          const size = statSync(savedPath).size;
          expect(size).toBeGreaterThan(0);
          const text = readFileSync(savedPath, 'utf8');
          expect(text.trim().length).toBeGreaterThan(0);
          // eslint-disable-next-line no-control-regex -- printable ASCII + tab/LF/CR
          expect(text).toMatch(/^[\x09\x0A\x0D\x20-\x7E]+$/);
        });
      }
    });
  });
});

// From file-links-well-formed.spec.ts
test.describe('file-links-well-formed', () => {
  test.describe('File list and downloads', () => {
    test.use({ httpCredentials: httpAuth });

    test('@regression Authorized page lists well-formed unique file links', async ({ page }) => {
      let links: Array<{ href: string; label: string }>;

      // 1. With httpCredentials admin/admin, navigate to /download_secure.
      await test.step('With httpCredentials admin/admin, navigate to /download_secure.', async () => {
        await page.goto('/download_secure');

        // expect: Heading 'Secure File Downloader' is visible.
        await expect(
          page.getByRole('heading', { level: 3, name: 'Secure File Downloader' }),
        ).toBeVisible();
      });

      // 2. Collect every file link in #content (href attribute and visible text).
      await test.step('Collect every file link in #content (href attribute and visible text).', async () => {
        links = await page.locator('#content a').evaluateAll((anchors) =>
          anchors.map((anchor) => ({
            href: anchor.getAttribute('href') ?? '',
            label: (anchor.textContent ?? '').trim(),
          })),
        );

        // expect: At least one file link exists.
        expect(links.length).toBeGreaterThan(0);

        // expect: Every link's href starts with 'download_secure/' and has no leading slash.
        for (const link of links) {
          expect(link.href.startsWith('download_secure/')).toBe(true);
          expect(link.href.startsWith('/')).toBe(false);
        }

        // expect: Every link's visible label equals the file name portion of its href (text after 'download_secure/') and is non-empty.
        for (const link of links) {
          expect(link.label.length).toBeGreaterThan(0);
          expect(link.label).toBe(link.href.slice('download_secure/'.length));
        }

        // expect: No two links share the same href.
        const uniqueHrefs = new Set(links.map((link) => link.href));
        expect(uniqueHrefs.size).toBe(links.length);

        // The shared /download_secure list is dynamic: user-uploaded files appear and
        // previously observed sample files can be rotated out. Assert only the stable
        // structural invariants above (non-empty, relative, label-matching, unique links)
        // instead of hardcoding vanished sample file names.
      });
    });
  });
});

// From missing-file-404.spec.ts
test.describe('missing-file-404', () => {
  test.describe('Edge cases and error handling', () => {
    test('@regression Nonexistent file returns 404 after authentication', async ({
      openPage,
      apiClient,
    }) => {
      await test.step('Using the request fixture with httpCredentials admin/admin, GET https://the-internet.herokuapp.com/download_secure/do...', async () => {
        {
          const api = await apiClient({ httpCredentials: httpAuth });
          const response = await api.get('/download_secure/does-not-exist.txt');

          // expect: The response status is 404.
          expect(response.status()).toBe(404);

          // expect: The Content-Disposition header is 'attachment; filename="does-not-exist.txt"'.
          expect(response.headers()['content-disposition']).toBe(
            'attachment; filename="does-not-exist.txt"',
          );

          // expect: The response body is empty (0 bytes).
          const body = await response.body();
          expect(body).toHaveLength(0);
        }
      });

      await test.step('Navigate to /download_secure with the same credentials.', async () => {
        {
          const { page } = await openPage({ httpCredentials: httpAuth });
          const response = await page.goto('/download_secure');

          // expect: The page still loads with status 200 and heading 'Secure File Downloader' visible; the missing-file request does not affect the listing.
          expect(response).not.toBeNull();
          expect(response!.status()).toBe(200);
          await expect(
            page.getByRole('heading', { level: 3, name: 'Secure File Downloader' }),
          ).toBeVisible();
          await expect.poll(() => page.locator('#content a').count()).toBeGreaterThan(0);
        }
      });
    });
  });
});

// From reload-preserves-session.spec.ts
test.describe('reload-preserves-session', () => {
  test.describe('Edge cases and error handling', () => {
    test('@regression Reload preserves authentication and downloads keep working', async ({
      openPage,
      tempDownloadDir: downloadDir,
    }) => {
      {
        let page: import('@playwright/test').Page;
        let fileLinks: import('@playwright/test').Locator;
        let initialCount: number;

        await test.step('With httpCredentials admin/admin, navigate to /download_secure and record the number of file links inside #content.', async () => {
          ({ page } = await openPage({ httpCredentials: httpAuth }));
          const response = await page.goto('/download_secure');
          fileLinks = page.locator('#content a');

          // expect: Status is 200, heading 'Secure File Downloader' is visible and at least one file link is listed.
          expect(response).not.toBeNull();
          expect(response!.status()).toBe(200);
          await expect(
            page.getByRole('heading', { level: 3, name: 'Secure File Downloader' }),
          ).toBeVisible();
          initialCount = await fileLinks.count();
          expect(initialCount).toBeGreaterThan(0);
        });

        await test.step('Reload the page (page.reload()).', async () => {
          const reloadResponse = await page.reload();

          // expect: The reload succeeds without another 401 challenge (heading and file list remain visible).
          expect(reloadResponse).not.toBeNull();
          expect(reloadResponse!.status()).toBe(200);
          await expect(
            page.getByRole('heading', { level: 3, name: 'Secure File Downloader' }),
          ).toBeVisible();
          await expect(fileLinks.first()).toBeVisible();

          // expect: The number of file links is unchanged from before the reload.
          await expect(fileLinks).toHaveCount(initialCount);
        });

        await test.step("After the reload, register page.waitForEvent('download') and click 'sample.txt'.", async () => {
          const fileName = await pickNonEmptyTextFile(page);
          const link = page.locator('#content').getByRole('link', { name: fileName, exact: true });
          const downloadPromise = page.waitForEvent('download');
          await link.click();
          const download = await downloadPromise;

          // expect: A download event fires with suggestedFilename() 'sample.txt' and the saved file is non-empty.
          expect(download).toBeTruthy();
          expect(download.suggestedFilename()).toBe(fileName);
          const savedPath = path.join(downloadDir, path.basename(fileName));
          await download.saveAs(savedPath);
          expect(statSync(savedPath).size).toBeGreaterThan(0);

          // expect: The page remains at /download_secure.
          await expect(page).toHaveURL('/download_secure');
        });
      }
    });
  });
});

// From unauthenticated-401.spec.ts
test.describe('unauthenticated-401', () => {
  test.describe('Authentication', () => {
    test('@regression Unauthenticated access is rejected with 401 and a Basic challenge', async ({
      openPage,
      request,
    }) => {
      await test.step('In a fresh browser context without httpCredentials, navigate to https://the-internet.herokuapp.com/download_secure.', async () => {
        {
          const { page } = await openPage();
          const response = await page.goto('/download_secure');

          // expect: page.goto resolves (no hang on the authentication prompt) with HTTP response status 401.
          expect(response).not.toBeNull();
          expect(response!.status()).toBe(401);

          // expect: The page body shows 'Not authorized' and the heading 'Secure File Downloader' is NOT present.
          await expect(page.locator('body')).toContainText('Not authorized');
          await expect(page.getByRole('heading', { name: 'Secure File Downloader' })).toHaveCount(
            0,
          );

          // expect: No file links are visible.
          await expect(page.locator('#content a')).toHaveCount(0);
        }
      });

      await test.step('Using the Playwright request fixture without credentials, GET https://the-internet.herokuapp.com/download_secure.', async () => {
        const apiResponse = await request.get('/download_secure');

        // expect: The response status is 401.
        expect(apiResponse.status()).toBe(401);

        // expect: The WWW-Authenticate response header is exactly 'Basic realm="Restricted Area"'.
        expect(apiResponse.headers()['www-authenticate']).toBe('Basic realm="Restricted Area"');

        // expect: The response body is 'Not authorized\n' (15 bytes).
        const body = await apiResponse.body();
        expect(body).toHaveLength(15);
        expect(body.toString('utf8')).toBe('Not authorized\n');
      });
    });
  });
});

// From valid-credentials-access.spec.ts
test.describe('valid-credentials-access', () => {
  test.describe('Authentication', () => {
    test.use({ httpCredentials: httpAuth });

    test('@regression Correct credentials admin/admin open the file list', async ({ page }) => {
      // 1. Create a browser context with httpCredentials { username: 'admin', password: 'admin' } and navigate to /download_secure.
      {
        const response = await page.goto('/download_secure');

        // expect: The response status is 200.
        expect(response).not.toBeNull();
        expect(response!.status()).toBe(200);

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Secure File Downloader' is visible.
        await expect(
          page.getByRole('heading', { level: 3, name: 'Secure File Downloader' }),
        ).toBeVisible();

        // expect: At least one file link is visible inside #content (30 links were listed at exploration time).
        const fileLinks = page.locator('#content a');
        await expect.poll(() => fileLinks.count()).toBeGreaterThan(0);
        await expect(fileLinks.first()).toBeVisible();

        // expect: Header/home and footer links are present ('The Internet: home' -> '/', footer 'Elemental Selenium' and 'Sauce Labs').
        const homeLink = page.getByRole('link', { name: 'The Internet: home' });
        await expect(homeLink).toHaveAttribute('href', '/');
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
      }
    });
  });
});

// From wrong-credentials-401.spec.ts
test.describe('wrong-credentials-401', () => {
  test.describe('Authentication', () => {
    test('@regression Wrong credentials are rejected', async ({ openPage, apiClient }) => {
      await test.step("Create a browser context with httpCredentials { username: 'admin', password: 'wrong' } and navigate to /download_secure.", async () => {
        {
          const { page } = await openPage({ httpCredentials: httpAuthWrong });
          const response = await page.goto('/download_secure');

          // expect: The response status is 401.
          expect(response).not.toBeNull();
          expect(response!.status()).toBe(401);

          // expect: The page body shows 'Not authorized'; heading 'Secure File Downloader' is not visible and no file links are present.
          await expect(page.locator('body')).toContainText('Not authorized');
          await expect(page.getByRole('heading', { name: 'Secure File Downloader' })).toHaveCount(
            0,
          );
          await expect(page.locator('#content a')).toHaveCount(0);
        }
      });

      await test.step('Using the request fixture with the same wrong credentials, GET /download_secure/sample.txt.', async () => {
        {
          const api = await apiClient({ httpCredentials: httpAuthWrong });
          const apiResponse = await api.get('/download_secure/sample.txt');

          // expect: The response status is 401 and the body is 'Not authorized\n' (the file content is not leaked).
          expect(apiResponse.status()).toBe(401);
          const body = await apiResponse.body();
          expect(body).toHaveLength(15);
          expect(body.toString('utf8')).toBe('Not authorized\n');
        }
      });
    });
  });
});
