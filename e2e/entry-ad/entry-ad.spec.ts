// spec: specs/entry-ad.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From close-dismisses.spec.ts
test.describe('close-dismisses', () => {
  test.describe('Entry ad modal behavior', () => {
    test('@regression Close control dismisses the modal and restores the footer', async ({
      page,
    }) => {
      const modal = page.locator('#modal');
      const pageFooter = page.locator('#page-footer');

      await test.step('Navigate to /entry_ad and wait for the modal to be visible.', async () => {
        await page.goto('/entry_ad');
        await expect(modal).toBeVisible({ timeout: 3000 });

        // expect: #modal is visible and #page-footer is hidden.
        await expect(modal).toBeVisible();
        await expect(pageFooter).toBeHidden();
      });

      await test.step("Click the 'Close' text inside #modal .modal-footer while listening for the POST /entry_ad response.", async () => {
        const responsePromise = page.waitForResponse(
          (response) =>
            response.url().endsWith('/entry_ad') && response.request().method() === 'POST',
        );
        await modal.locator('.modal-footer').click();
        const response = await responsePromise;

        // expect: A POST request to /entry_ad is sent and returns HTTP 200.
        expect(response.status()).toBe(200);

        // expect: #modal becomes hidden (display none).
        await expect(modal).toBeHidden();

        // expect: #page-footer becomes visible again.
        await expect(pageFooter).toBeVisible();

        // expect: URL remains https://the-internet.herokuapp.com/entry_ad and heading 'Entry Ad' is visible.
        await expect(page).toHaveURL('/entry_ad');
        await expect(page.getByRole('heading', { name: 'Entry Ad', level: 3 })).toBeVisible();
      });
    });
  });
});

// From dismissal-persists.spec.ts
test.describe('dismissal-persists', () => {
  test.describe('Entry ad modal behavior', () => {
    test('@regression Dismissal persists across page reloads', async ({ page }) => {
      const modal = page.locator('#modal');
      const pageFooter = page.locator('#page-footer');
      const inlineScripts = async () => (await page.locator('script').allTextContents()).join('\n');
      const showAdTimerPattern =
        /setTimeout\s*\(\s*\(\)\s*=>\s*\{\s*showAd\(\);\s*\}\s*,\s*500\s*\)/;

      await test.step("Navigate to /entry_ad, wait for the modal, click 'Close', and wait for the modal to hide.", async () => {
        await page.goto('/entry_ad');
        await expect(modal).toBeVisible({ timeout: 3000 });
        const responsePromise = page.waitForResponse(
          (response) =>
            response.url().endsWith('/entry_ad') && response.request().method() === 'POST',
        );
        await modal.locator('.modal-footer').click();
        const response = await responsePromise;

        // expect: POST /entry_ad returns 200 and #page-footer is visible.
        expect(response.status()).toBe(200);
        await expect(modal).toBeHidden();
        await expect(pageFooter).toBeVisible();
      });

      await test.step('Reload the page and wait about 1 second.', async () => {
        await page.reload();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: modal must not reappear after reload/click
        await page.waitForTimeout(1000);

        // expect: #modal stays hidden and #page-footer is visible.
        await expect(modal).toBeHidden();
        await expect(pageFooter).toBeVisible();

        // expect: The inline script does not include the 500 ms showAd timer (server sees dismissed_ad truthy).
        expect(await inlineScripts()).not.toMatch(showAdTimerPattern);

        // expect: Page title remains 'The Internet' and heading 'Entry Ad' is visible.
        await expect(page).toHaveTitle('The Internet');
        await expect(page.getByRole('heading', { name: 'Entry Ad', level: 3 })).toBeVisible();
      });

      await test.step('Reload the page a second time and wait about 1 second.', async () => {
        await page.reload();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: modal must not reappear after reload/click
        await page.waitForTimeout(1000);

        // expect: The modal still does not appear and the footer remains visible.
        await expect(modal).toBeHidden();
        await expect(pageFooter).toBeVisible();
      });
    });
  });
});

// From escape-and-semantics.spec.ts
test.describe('escape-and-semantics', () => {
  test.describe('Entry ad modal behavior', () => {
    test('@regression Escape key does not close the modal and Close has no button semantics', async ({
      page,
    }) => {
      const modal = page.locator('#modal');
      const pageFooter = page.locator('#page-footer');
      const dismissalRequests: string[] = [];
      page.on('request', (request) => {
        if (request.method() === 'POST' && request.url().endsWith('/entry_ad')) {
          dismissalRequests.push(request.url());
        }
      });

      await test.step('Navigate to /entry_ad and wait for the modal to be visible.', async () => {
        await page.goto('/entry_ad');
        await expect(modal).toBeVisible({ timeout: 3000 });

        // expect: #modal is visible.
        await expect(modal).toBeVisible();
      });

      await test.step('Press the Escape key.', async () => {
        await page.keyboard.press('Escape');

        // expect: #modal remains visible.
        await expect(modal).toBeVisible();

        // expect: #page-footer remains hidden and no POST /entry_ad is sent.
        await expect(pageFooter).toBeHidden();
        expect(dismissalRequests).toHaveLength(0);
      });

      await test.step("Inspect the 'Close' control.", async () => {
        const closeControl = modal.locator('.modal-footer p');
        const closeTagName = await closeControl.evaluate((el) => el.tagName);

        // expect: The element is a <p> inside #modal .modal-footer, not a button or link, with no role attribute and no tabindex.
        expect(closeTagName).toBe('P');
        await expect(closeControl).toHaveText('Close');
        expect(await closeControl.getAttribute('role')).toBeNull();
        expect(await closeControl.getAttribute('tabindex')).toBeNull();

        // expect: The modal container has no role='dialog' or aria-modal attributes and page scrolling is not locked.
        expect(await modal.getAttribute('role')).toBeNull();
        expect(await modal.getAttribute('aria-modal')).toBeNull();
        const overflow = await modal.evaluate(() => ({
          body: getComputedStyle(document.body).overflow,
          html: getComputedStyle(document.documentElement).overflow,
        }));
        expect(overflow.body).not.toBe('hidden');
        expect(overflow.html).not.toBe('hidden');
      });
    });
  });
});

// From initial-modal.spec.ts
test.describe('initial-modal', () => {
  test.describe('Entry ad modal behavior', () => {
    test('@regression Fresh page auto-shows the modal after a short delay', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/entry_ad.', async () => {
        await page.goto('/entry_ad');

        // expect: Page title is 'The Internet' and heading 'Entry Ad' is visible.
        await expect(page).toHaveTitle('The Internet');
        await expect(page.getByRole('heading', { name: 'Entry Ad', level: 3 })).toBeVisible();

        // expect: Paragraphs 'Displays an ad on page load.', 'If closed, it will not appear on subsequent page loads.', and 'To re-enable it, click here.' are visible with link 'click here' (id 'restart-ad').
        await expect(page.getByText('Displays an ad on page load.')).toBeVisible();
        await expect(
          page.getByText('If closed, it will not appear on subsequent page loads.'),
        ).toBeVisible();
        await expect(page.getByText('To re-enable it, click here.')).toBeVisible();
        const restartLink = page.getByRole('link', { name: 'click here' });
        await expect(restartLink).toBeVisible();
        await expect(restartLink).toHaveId('restart-ad');

        // expect: Header home link and footer links 'Elemental Selenium' and 'Sauce Labs' exist in the DOM.
        await expect(page.getByRole('link', { name: 'The Internet: home' })).toBeAttached();
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeAttached();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeAttached();
      });

      await test.step('Wait for the modal to become visible (expect #modal toBeVisible with a timeout of about 3 seconds).', async () => {
        const modal = page.locator('#modal');
        await expect(modal).toBeVisible({ timeout: 3000 });

        // expect: #modal becomes visible (display block) via the 500 ms showAd timer.
        await expect(modal).toHaveCSS('display', 'block');

        // expect: Modal title shows 'This is a modal window' (an h3).
        const modalTitle = modal.locator('.modal-title h3');
        await expect(modalTitle).toBeVisible();
        await expect(modalTitle).toHaveText('This is a modal window');

        // expect: Modal body contains the text about encouraging a user to take an action.
        await expect(modal.locator('.modal-body')).toContainText(
          "It's commonly used to encourage a user to take an action (e.g., give their e-mail address to sign up for something or disable their ad blocker).",
        );

        // expect: Modal footer shows the text 'Close'.
        await expect(modal.locator('.modal-footer')).toHaveText('Close');

        // expect: The .underlay backdrop is present inside #modal.
        await expect(modal.locator('.underlay')).toHaveCount(1);

        // expect: #page-footer is hidden (display none) while the modal is open.
        await expect(page.locator('#page-footer')).toBeHidden();
      });
    });
  });
});

// From inside-click-keeps-open.spec.ts
test.describe('inside-click-keeps-open', () => {
  test.describe('Entry ad modal behavior', () => {
    test('@regression Clicking inside the modal does not dismiss it', async ({ page }) => {
      const modal = page.locator('#modal');
      const pageFooter = page.locator('#page-footer');
      const dismissalRequests: string[] = [];
      page.on('request', (request) => {
        if (request.method() === 'POST' && request.url().endsWith('/entry_ad')) {
          dismissalRequests.push(request.url());
        }
      });

      await test.step('Navigate to /entry_ad and wait for the modal to be visible.', async () => {
        await page.goto('/entry_ad');
        await expect(modal).toBeVisible({ timeout: 3000 });

        // expect: #modal is visible and #page-footer is hidden.
        await expect(modal).toBeVisible();
        await expect(pageFooter).toBeHidden();
      });

      await test.step('Click on the modal title and on the modal body paragraph.', async () => {
        await modal.locator('.modal-title').click();
        await modal.locator('.modal-body').click();

        // expect: #modal remains visible after both clicks.
        await expect(modal).toBeVisible();

        // expect: #page-footer remains hidden.
        await expect(pageFooter).toBeHidden();

        // expect: No POST /entry_ad request is sent.
        expect(dismissalRequests).toHaveLength(0);
      });

      await test.step("Click the 'Close' control afterward.", async () => {
        await modal.locator('.modal-footer').click();

        // expect: #modal hides and #page-footer becomes visible, confirming the modal was still interactive.
        await expect(modal).toBeHidden();
        await expect(pageFooter).toBeVisible();
      });
    });
  });
});

// From manual-post-restores-ad.spec.ts
test.describe('manual-post-restores-ad', () => {
  test.describe('Entry ad modal behavior', () => {
    test('@regression Awaited POST /entry_ad toggles the dismissed state and restores the ad on reload', async ({
      page,
    }) => {
      const modal = page.locator('#modal');
      const pageFooter = page.locator('#page-footer');
      const inlineScripts = async () => (await page.locator('script').allTextContents()).join('\n');
      const showAdTimerPattern =
        /setTimeout\s*\(\s*\(\)\s*=>\s*\{\s*showAd\(\);\s*\}\s*,\s*500\s*\)/;

      await test.step("Navigate to /entry_ad, wait for the modal, click 'Close', wait for dismissal, then reload and confirm the modal is su...", async () => {
        await page.goto('/entry_ad');
        await expect(modal).toBeVisible({ timeout: 3000 });
        const dismissResponse = page.waitForResponse(
          (response) =>
            new URL(response.url()).pathname === '/entry_ad' &&
            response.request().method() === 'POST',
        );
        await modal.locator('.modal-footer').click();
        expect((await dismissResponse).status()).toBe(200);
        await expect(modal).toBeHidden();
        await page.reload();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: modal must not reappear after reload/click
        await page.waitForTimeout(1000);

        // expect: Modal hidden and footer visible with no showAd timer.
        await expect(modal).toBeHidden();
        await expect(pageFooter).toBeVisible();
        expect(await inlineScripts()).not.toMatch(showAdTimerPattern);
      });

      await test.step("From the page execute an awaited fetch('/entry_ad', { method: 'POST' }) and verify the response status.", async () => {
        const status = await page.evaluate(async () => {
          const response = await fetch('/entry_ad', { method: 'POST' });
          return response.status;
        });

        // expect: The response status is 200.
        expect(status).toBe(200);
      });

      await test.step('Reload the page and wait for the modal.', async () => {
        await page.reload();

        // expect: The server now emits the showAd timer again and #modal becomes visible after ~500 ms.
        await expect(modal).toBeVisible({ timeout: 3000 });
        expect(await inlineScripts()).toMatch(showAdTimerPattern);

        // expect: #page-footer is hidden while the modal is visible.
        await expect(pageFooter).toBeHidden();
      });
    });
  });
});

// From outside-click-dismisses.spec.ts
test.describe('outside-click-dismisses', () => {
  test.describe('Entry ad modal behavior', () => {
    test('@regression Clicking the backdrop outside the modal dismisses it', async ({ page }) => {
      const modal = page.locator('#modal');
      const modalDialog = modal.locator('.modal');
      const underlay = modal.locator('.underlay');
      const pageFooter = page.locator('#page-footer');

      await test.step('Navigate to /entry_ad and wait for the modal to be visible.', async () => {
        await page.goto('/entry_ad');
        await expect(modal).toBeVisible({ timeout: 3000 });

        // expect: #modal is visible with the 600x400 .modal centered and the .underlay backdrop covering the viewport.
        await expect(modal).toBeVisible();
        await expect
          .poll(async () => {
            const box = await modalDialog.boundingBox();
            return box ? `${Math.round(box.width)}x${Math.round(box.height)}` : '';
          })
          .toBe('600x400');
        const viewport = page.viewportSize();
        expect(viewport).not.toBeNull();
        const dialogBox = await modalDialog.boundingBox();
        expect(dialogBox).not.toBeNull();
        expect(
          Math.abs(dialogBox!.x + dialogBox!.width / 2 - viewport!.width / 2),
        ).toBeLessThanOrEqual(2);
        expect(
          Math.abs(dialogBox!.y + dialogBox!.height / 2 - viewport!.height / 2),
        ).toBeLessThanOrEqual(2);
        const underlayBox = await underlay.boundingBox();
        expect(underlayBox).not.toBeNull();
        expect(Math.round(underlayBox!.width)).toBe(viewport!.width);
        expect(Math.round(underlayBox!.height)).toBe(viewport!.height);
      });

      await test.step('Click outside the modal dialog on the underlay backdrop, e.g. page.mouse.click(10, 300) (avoid the top-left home-link...', async () => {
        const clickTargetClass = await page.evaluate(() => {
          const element = document.elementFromPoint(10, 300);
          return element?.className ?? '';
        });
        expect(clickTargetClass).toContain('underlay');

        const responsePromise = page.waitForResponse(
          (response) =>
            response.url().endsWith('/entry_ad') && response.request().method() === 'POST',
        );
        await page.mouse.click(10, 300);

        // expect: The click targets .underlay and bubbles to body, sending POST /entry_ad (HTTP 200).
        const response = await responsePromise;
        expect(response.status()).toBe(200);

        // expect: #modal becomes hidden.
        await expect(modal).toBeHidden();

        // expect: #page-footer becomes visible again.
        await expect(pageFooter).toBeVisible();
      });
    });
  });
});

// From restart-link-observed.spec.ts
test.describe('restart-link-observed', () => {
  test.describe('Entry ad modal behavior', () => {
    test('@regression Restart link reloads the page but leaves the ad suppressed (observed behavior)', async ({
      page,
    }) => {
      const modal = page.locator('#modal');
      const pageFooter = page.locator('#page-footer');
      const inlineScripts = async () => (await page.locator('script').allTextContents()).join('\n');
      const showAdTimerPattern =
        /setTimeout\s*\(\s*\(\)\s*=>\s*\{\s*showAd\(\);\s*\}\s*,\s*500\s*\)/;
      const recordedResponses: Array<{
        path: string;
        method: string;
        status: number;
      }> = [];
      page.on('response', (response) => {
        const path = new URL(response.url()).pathname;
        if (path === '/entry-ad' || path === '/entry_ad') {
          recordedResponses.push({
            path,
            method: response.request().method(),
            status: response.status(),
          });
        }
      });

      await test.step("Navigate to /entry_ad, wait for the modal, click 'Close', then reload and confirm the modal stays hidden.", async () => {
        await page.goto('/entry_ad');
        await expect(modal).toBeVisible({ timeout: 3000 });
        const dismissResponse = page.waitForResponse(
          (response) =>
            new URL(response.url()).pathname === '/entry_ad' &&
            response.request().method() === 'POST',
        );
        await modal.locator('.modal-footer').click();
        expect((await dismissResponse).status()).toBe(200);
        await expect(modal).toBeHidden();
        await page.reload();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: modal must not reappear after reload/click
        await page.waitForTimeout(1000);

        // expect: Modal is hidden and footer visible after reload.
        await expect(modal).toBeHidden();
        await expect(pageFooter).toBeVisible();
      });

      await test.step("Click the 'click here' link (#restart-ad) while recording network responses.", async () => {
        recordedResponses.length = 0;
        await page.locator('#restart-ad').click();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: modal must not reappear after reload/click
        await page.waitForTimeout(2000);

        // expect: The click sends POST /entry-ad which returns HTTP 404, and a POST /entry_ad which returns HTTP 200.
        const failedRestartResponse = recordedResponses.find(
          (entry) => entry.path === '/entry-ad' && entry.method === 'POST',
        );
        const toggledResponse = recordedResponses.find(
          (entry) => entry.path === '/entry_ad' && entry.method === 'POST',
        );
        expect(failedRestartResponse).toBeDefined();
        expect(failedRestartResponse!.status).toBe(404);
        expect(toggledResponse).toBeDefined();
        expect(toggledResponse!.status).toBe(200);

        // expect: The page reloads (or attempts to reload) /entry_ad.
        await expect(page).toHaveURL('/entry_ad');
      });

      await test.step('Wait about 2 seconds after the click, then reload once more and wait about 1 second.', async () => {
        await page.reload();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: modal must not reappear after reload/click
        await page.waitForTimeout(1000);

        // expect: In the current application the modal does not reappear: #modal remains hidden and #page-footer remains visible.
        await expect(modal).toBeHidden();
        await expect(pageFooter).toBeVisible();

        // expect: The inline script does not contain the showAd timer.
        expect(await inlineScripts()).not.toMatch(showAdTimerPattern);
      });
    });
  });
});
