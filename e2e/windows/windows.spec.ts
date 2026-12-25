// spec: specs/windows.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From click-opens-new-window.spec.ts
test.describe('click-opens-new-window', () => {
  test.describe('Opening and managing new windows', () => {
    test('@regression Clicking "Click Here" opens a new window', async ({ page, context }) => {
      let popupPromise: Promise<import('@playwright/test').Page>;
      let newPage: import('@playwright/test').Page;

      await test.step("Navigate to /windows and start waiting for a new page with `context.waitForEvent('page')` (or `page.waitForEvent('pop...", async () => {
        await page.goto('/windows');
        popupPromise = context.waitForEvent('page');

        // expect: The original page is at https://the-internet.herokuapp.com/windows with heading "Opening a new window".
        await expect(page).toHaveURL('/windows');
        await expect(
          page.getByRole('heading', { level: 3, name: 'Opening a new window' }),
        ).toBeVisible();
      });

      await test.step('Click the "Click Here" link and await the new page.', async () => {
        await page.getByRole('link', { name: 'Click Here' }).click();
        newPage = await popupPromise;
        await newPage.waitForLoadState('load');

        // expect: The context now has two pages.
        expect(context.pages()).toHaveLength(2);

        // expect: The new page URL is https://the-internet.herokuapp.com/windows/new.
        await expect(newPage).toHaveURL('/windows/new');

        // expect: The original page URL remains https://the-internet.herokuapp.com/windows.
        expect(page.url()).toBe(fullUrl('/windows'));
      });

      await test.step('Wait for the new page to finish loading and inspect it.', async () => {
        // expect: The new page title is "New Window".
        await expect(newPage).toHaveTitle('New Window');

        // expect: Heading level 3 "New Window" is visible on the new page.
        await expect(newPage.getByRole('heading', { level: 3, name: 'New Window' })).toBeVisible();

        // expect: The new page body text is exactly "New Window".
        expect((await newPage.locator('body').innerText()).trim()).toBe('New Window');

        // expect: The original page still shows its heading "Opening a new window".
        await expect(
          page.getByRole('heading', { level: 3, name: 'Opening a new window' }),
        ).toBeVisible();

        await newPage.close();
      });
    });
  });
});

// From close-and-reopen.spec.ts
test.describe('close-and-reopen', () => {
  test.describe('Opening and managing new windows', () => {
    test('@regression Closing the new window leaves the original page usable and able to reopen', async ({
      page,
      context,
    }) => {
      let opened: import('@playwright/test').Page;

      await test.step('Navigate to /windows, click "Click Here" while waiting for the new page, and await the new page.', async () => {
        await page.goto('/windows');
        const popupPromise = context.waitForEvent('page');
        await page.getByRole('link', { name: 'Click Here' }).click();
        opened = await popupPromise;
        await opened.waitForLoadState('load');

        // expect: Two pages are open.
        expect(context.pages()).toHaveLength(2);

        // expect: The new page URL is https://the-internet.herokuapp.com/windows/new.
        await expect(opened).toHaveURL('/windows/new');
      });

      await test.step('Close the new page with `page.close()`.', async () => {
        await opened.close();

        // expect: Only the original page remains in the context.
        expect(context.pages()).toHaveLength(1);
        expect(context.pages()).toContain(page);

        // expect: The original page URL is still https://the-internet.herokuapp.com/windows.
        expect(page.url()).toBe(fullUrl('/windows'));

        // expect: The "Opening a new window" heading and "Click Here" link remain visible.
        await expect(
          page.getByRole('heading', { level: 3, name: 'Opening a new window' }),
        ).toBeVisible();
        await expect(page.getByRole('link', { name: 'Click Here' })).toBeVisible();
      });

      await test.step('Again wait for a new page, click "Click Here", and await the reopened page.', async () => {
        const reopenPromise = context.waitForEvent('page');
        await page.getByRole('link', { name: 'Click Here' }).click();
        const reopened = await reopenPromise;
        await reopened.waitForLoadState('load');

        // expect: A fresh page opens at https://the-internet.herokuapp.com/windows/new.
        expect(reopened).not.toBe(opened);
        await expect(reopened).toHaveURL('/windows/new');

        // expect: The opened page title is "New Window" and heading "New Window" is visible.
        await expect(reopened).toHaveTitle('New Window');
        await expect(reopened.getByRole('heading', { level: 3, name: 'New Window' })).toBeVisible();

        await reopened.close();
      });
    });
  });
});

// From direct-new-page.spec.ts
test.describe('direct-new-page', () => {
  test.describe('Opening and managing new windows', () => {
    test('@regression Direct navigation to /windows/new renders the new window page', async ({
      page,
      context,
    }) => {
      await test.step('Navigate directly to https://the-internet.herokuapp.com/windows/new (baseURL + /windows/new).', async () => {
        const response = await page.goto('/windows/new');

        // expect: The response status is 200.
        expect(response?.status()).toBe(200);

        // expect: The page URL is https://the-internet.herokuapp.com/windows/new.
        await expect(page).toHaveURL('/windows/new');

        // expect: Only one page exists in the context (no popup is triggered by a direct visit).
        expect(context.pages()).toHaveLength(1);
      });

      await test.step('Inspect the page.', async () => {
        // expect: The document title is "New Window".
        await expect(page).toHaveTitle('New Window');

        // expect: Heading level 3 "New Window" is visible.
        await expect(page.getByRole('heading', { level: 3, name: 'New Window' })).toBeVisible();

        // expect: Body text is exactly "New Window".
        expect((await page.locator('body').innerText()).trim()).toBe('New Window');

        // expect: There are zero links on the page.
        await expect(page.locator('a')).toHaveCount(0);
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Opening and managing new windows', () => {
    test('@regression Initial page state', async ({ page, context }) => {
      let link: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/windows.', async () => {
        await page.goto('/windows');

        // expect: The document title is "The Internet".
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 "Opening a new window" is visible.
        await expect(
          page.getByRole('heading', { level: 3, name: 'Opening a new window' }),
        ).toBeVisible();

        // expect: Exactly one link named "Click Here" is visible.
        link = page.getByRole('link', { name: 'Click Here' });
        await expect(link).toHaveCount(1);
        await expect(link).toBeVisible();
      });

      await test.step('Inspect the attributes of the "Click Here" link.', async () => {
        // expect: Its `href` attribute is `/windows/new`.
        await expect(link).toHaveAttribute('href', '/windows/new');

        // expect: Its `target` attribute is `_blank`.
        await expect(link).toHaveAttribute('target', '_blank');

        // expect: It has no `rel` attribute.
        expect(await link.getAttribute('rel')).toBeNull();

        // expect: No new page has been opened yet (one page in the context).
        expect(context.pages()).toHaveLength(1);
      });
    });
  });
});

// From keyboard-opens-new-window.spec.ts
test.describe('keyboard-opens-new-window', () => {
  test.describe('Opening and managing new windows', () => {
    test('@regression Keyboard activation of the link opens a new window', async ({
      page,
      context,
    }) => {
      await test.step('Navigate to /windows and focus the "Click Here" link.', async () => {
        await page.goto('/windows');
        const link = page.getByRole('link', { name: 'Click Here' });
        await link.focus();

        // expect: The link is focused.
        await expect(link).toBeFocused();
      });

      await test.step("Register `context.waitForEvent('page')` before pressing `Enter`, then press `Enter` on the focused link and await the...", async () => {
        const popupPromise = context.waitForEvent('page');
        await page.keyboard.press('Enter');
        const newPage = await popupPromise;
        await newPage.waitForLoadState('load');

        // expect: A new page opens with URL https://the-internet.herokuapp.com/windows/new.
        await expect(newPage).toHaveURL('/windows/new');

        // expect: The context now contains two pages.
        expect(context.pages()).toHaveLength(2);

        // expect: The new page title is "New Window" and heading "New Window" is visible.
        await expect(newPage).toHaveTitle('New Window');
        await expect(newPage.getByRole('heading', { level: 3, name: 'New Window' })).toBeVisible();

        // expect: The original page remains at /windows.
        expect(page.url()).toBe(fullUrl('/windows'));

        await newPage.close();
      });
    });
  });
});

// From multiple-new-windows.spec.ts
test.describe('multiple-new-windows', () => {
  test.describe('Opening and managing new windows', () => {
    test('@regression Multiple clicks open multiple independent windows', async ({
      page,
      context,
    }) => {
      let first: import('@playwright/test').Page;
      let second: import('@playwright/test').Page;

      await test.step('Navigate to /windows.', async () => {
        await page.goto('/windows');

        // expect: One page is open in the context.
        expect(context.pages()).toHaveLength(1);
      });

      await test.step('Prepare `context.waitForEvent(\'page\')`, click "Click Here", and await the first new page.', async () => {
        const firstPromise = context.waitForEvent('page');
        await page.getByRole('link', { name: 'Click Here' }).click();
        first = await firstPromise;
        await first.waitForLoadState('load');

        // expect: The first new page URL is https://the-internet.herokuapp.com/windows/new.
        await expect(first).toHaveURL('/windows/new');

        // expect: The context now has two pages.
        expect(context.pages()).toHaveLength(2);
      });

      await test.step('Prepare `context.waitForEvent(\'page\')` again, click "Click Here" on the original page, and await the second new page.', async () => {
        const secondPromise = context.waitForEvent('page');
        await page.getByRole('link', { name: 'Click Here' }).click();
        second = await secondPromise;
        await second.waitForLoadState('load');

        // expect: The second new page URL is https://the-internet.herokuapp.com/windows/new.
        await expect(second).toHaveURL('/windows/new');

        // expect: The context now has three pages.
        expect(context.pages()).toHaveLength(3);

        // expect: The two opened pages are distinct page objects, both showing heading "New Window".
        expect(first).not.toBe(second);
        await expect(first.getByRole('heading', { level: 3, name: 'New Window' })).toBeVisible();
        await expect(second.getByRole('heading', { level: 3, name: 'New Window' })).toBeVisible();

        // expect: The original page is still at /windows with heading "Opening a new window".
        await expect(page).toHaveURL('/windows');
        await expect(
          page.getByRole('heading', { level: 3, name: 'Opening a new window' }),
        ).toBeVisible();
      });

      await test.step('Close only the first new page.', async () => {
        await first.close();

        // expect: The context has two pages remaining: the original page and the second new page.
        expect(context.pages()).toHaveLength(2);
        expect(context.pages()).toContain(page);
        expect(context.pages()).toContain(second);

        // expect: The original page still shows heading "Opening a new window" and the "Click Here" link.
        await expect(
          page.getByRole('heading', { level: 3, name: 'Opening a new window' }),
        ).toBeVisible();
        await expect(page.getByRole('link', { name: 'Click Here' })).toBeVisible();

        // expect: The second new page is still open and shows heading "New Window".
        await expect(second.getByRole('heading', { level: 3, name: 'New Window' })).toBeVisible();

        await second.close();
      });
    });
  });
});

// From new-window-standalone.spec.ts
test.describe('new-window-standalone', () => {
  test.describe('Opening and managing new windows', () => {
    test('@regression Opened window is standalone with no history or links', async ({
      page,
      context,
    }) => {
      let newPage: import('@playwright/test').Page;

      await test.step('Navigate to /windows, prepare `context.waitForEvent(\'page\')`, click "Click Here", and await the new page.', async () => {
        await page.goto('/windows');
        const popupPromise = context.waitForEvent('page');
        await page.getByRole('link', { name: 'Click Here' }).click();
        newPage = await popupPromise;
        await newPage.waitForLoadState('load');

        // expect: The new page URL is https://the-internet.herokuapp.com/windows/new.
        await expect(newPage).toHaveURL('/windows/new');
      });

      await test.step('Evaluate the new page state in the browser.', async () => {
        // expect: `history.length` is 1 (there is no in-window back entry).
        expect(await newPage.evaluate(() => history.length)).toBe(1);

        // expect: `window.opener` is `null`.
        expect(await newPage.evaluate(() => window.opener === null)).toBe(true);
      });

      await test.step('Inspect the new page DOM.', async () => {
        // expect: It contains zero `<a>` elements.
        await expect(newPage.locator('a')).toHaveCount(0);

        // expect: It contains no "Click Here" link and no "Skip to content" link.
        await expect(newPage.getByRole('link', { name: 'Click Here' })).toHaveCount(0);
        await expect(newPage.getByRole('link', { name: 'Skip to content' })).toHaveCount(0);

        // expect: The only visible text is "New Window".
        expect((await newPage.locator('body').innerText()).trim()).toBe('New Window');

        await newPage.close();
      });
    });
  });
});
