// spec: specs/notification-message.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { Page } from '@playwright/test';

// From click-here-loads-new-message.spec.ts
test.describe('click-here-loads-new-message', () => {
  const NOTICE_PATTERN = /^(Action successful|Action unsuccesful, please try again)$/;

  async function flashMessage(page: Page): Promise<string> {
    return page.locator('#flash').evaluate((el) => {
      const clone = el.cloneNode(true) as HTMLElement;
      clone.querySelector('a.close')?.remove();
      return clone.textContent?.trim() ?? '';
    });
  }

  test.describe('Loading new notices', () => {
    test('@regression Clicking "Click here" loads a new notification', async ({ page }) => {
      await test.step('Navigate to /notification_message and confirm one notice is visible.', async () => {
        await page.goto('/notification_message');
        await expect(page).toHaveURL('/notification_message_rendered');
        await expect(page.locator('#flash-messages .flash')).toHaveCount(1);
        const flash = page.locator('#flash');
        await expect(flash).toHaveCount(1);
        await expect(flash).toBeVisible();
        await expect(flash).toHaveClass(/\bflash\b/);
        await expect(flash).toHaveClass(/\bnotice\b/);
        expect(await flashMessage(page)).toMatch(NOTICE_PATTERN);
      });

      await test.step('Click the "Click here" link and wait for the page to finish loading.', async () => {
        await Promise.all([
          page.waitForEvent('load'),
          page.getByRole('link', { name: 'Click here' }).click(),
        ]);

        // expect: The URL remains https://the-internet.herokuapp.com/notification_message_rendered.
        await expect(page).toHaveURL('/notification_message_rendered');

        // expect: Heading "Notification Message" is visible.
        await expect(
          page.getByRole('heading', { name: 'Notification Message', level: 3 }),
        ).toBeVisible();

        // expect: Exactly one #flash.flash.notice is visible and its message is again one of the two expected notices.
        await expect(page.locator('#flash-messages .flash')).toHaveCount(1);
        await expect(page.locator('#flash')).toHaveCount(1);
        await expect(page.locator('#flash')).toBeVisible();
        await expect(page.locator('#flash')).toHaveClass(/\bflash\b/);
        await expect(page.locator('#flash')).toHaveClass(/\bnotice\b/);
        expect(await flashMessage(page)).toMatch(NOTICE_PATTERN);

        // expect: The close link #flash a.close is present.
        await expect(page.locator('#flash a.close')).toHaveCount(1);
      });
    });
  });
});

// From close-dismisses-notice.spec.ts
test.describe('close-dismisses-notice', () => {
  test.describe('Dismissing the notification', () => {
    test('@regression Close link dismisses the notification without leaving the page', async ({
      page,
    }) => {
      let close: import('@playwright/test').Locator;

      await test.step('Navigate to /notification_message.', async () => {
        await page.goto('/notification_message');

        // expect: One visible #flash notice is shown with the close link a.close (aria-label="Close", text ×).
        const flash = page.locator('#flash');
        await expect(page.locator('#flash-messages .flash')).toHaveCount(1);
        await expect(flash).toBeVisible();
        close = page.locator('#flash a.close');
        await expect(close).toHaveCount(1);
        await expect(close).toHaveAttribute('aria-label', 'Close');
        await expect(close).toHaveText('×');

        // expect: The URL is /notification_message_rendered.
        await expect(page).toHaveURL('/notification_message_rendered');
      });

      await test.step('Click the close link #flash a.close.', async () => {
        await close.click();

        // expect: After the fade-out animation completes, #flash is removed from the DOM.
        await expect(page.locator('#flash')).toHaveCount(0);

        // expect: #flash-messages has zero .flash children and its text is empty.
        await expect(page.locator('#flash-messages .flash')).toHaveCount(0);
        await expect(page.locator('#flash-messages')).toHaveText('');

        // expect: The URL stays https://the-internet.herokuapp.com/notification_message_rendered and no hash fragment is added.
        await expect(page).toHaveURL('/notification_message_rendered');
        expect(new URL(page.url()).hash).toBe('');

        // expect: Heading "Notification Message" and the "Click here" link remain visible.
        await expect(
          page.getByRole('heading', { name: 'Notification Message', level: 3 }),
        ).toBeVisible();
        await expect(page.getByRole('link', { name: 'Click here' })).toBeVisible();
      });
    });
  });
});

// From direct-rendered-no-notice.spec.ts
test.describe('direct-rendered-no-notice', () => {
  test.describe('Initial notification display', () => {
    test('@regression Direct visit to /notification_message_rendered without a flash shows no notice', async ({
      page,
    }) => {
      // 1. In a fresh browser context, navigate directly to https://the-internet.herokuapp.com/notification_message_rendered.
      const response = await page.goto('/notification_message_rendered');

      // expect: The response status is 200 and the URL is https://the-internet.herokuapp.com/notification_message_rendered.
      expect(response?.status()).toBe(200);
      await expect(page).toHaveURL('/notification_message_rendered');

      // expect: Heading level 3 "Notification Message" is visible.
      await expect(
        page.getByRole('heading', { name: 'Notification Message', level: 3 }),
      ).toBeVisible();

      // expect: There are zero #flash elements and zero .flash elements.
      await expect(page.locator('#flash')).toHaveCount(0);
      await expect(page.locator('.flash')).toHaveCount(0);

      // expect: #flash-messages text is empty.
      await expect(page.locator('#flash-messages')).toHaveText('');

      // expect: The "Click here" link is still present.
      await expect(page.getByRole('link', { name: 'Click here' })).toBeVisible();
    });
  });
});

// From dismiss-then-new-message.spec.ts
test.describe('dismiss-then-new-message', () => {
  const NOTICE_PATTERN = /^(Action successful|Action unsuccesful, please try again)$/;

  async function flashMessage(page: Page): Promise<string> {
    return page.locator('#flash').evaluate((el) => {
      const clone = el.cloneNode(true) as HTMLElement;
      clone.querySelector('a.close')?.remove();
      return clone.textContent?.trim() ?? '';
    });
  }

  test.describe('Dismissing the notification', () => {
    test('@regression After dismissing, clicking "Click here" shows a new notification', async ({
      page,
    }) => {
      await test.step('Navigate to /notification_message and dismiss the notice by clicking #flash a.close.', async () => {
        await page.goto('/notification_message');
        await page.locator('#flash a.close').click();

        // expect: #flash is removed from the DOM (count 0).
        await expect(page.locator('#flash')).toHaveCount(0);
      });

      await test.step('Click the "Click here" link and wait for the page to load.', async () => {
        await Promise.all([
          page.waitForEvent('load'),
          page.getByRole('link', { name: 'Click here' }).click(),
        ]);

        // expect: The URL is /notification_message_rendered.
        await expect(page).toHaveURL('/notification_message_rendered');

        // expect: Exactly one #flash.flash.notice is visible again.
        await expect(page.locator('#flash-messages .flash')).toHaveCount(1);
        await expect(page.locator('#flash')).toHaveCount(1);
        await expect(page.locator('#flash')).toBeVisible();
        await expect(page.locator('#flash')).toHaveClass(/\bflash\b/);
        await expect(page.locator('#flash')).toHaveClass(/\bnotice\b/);

        // expect: Its text is one of Action successful or Action unsuccesful, please try again.
        expect(await flashMessage(page)).toMatch(NOTICE_PATTERN);

        // expect: Its close link is present.
        await expect(page.locator('#flash a.close')).toHaveCount(1);
      });
    });
  });
});

// From dismiss-then-reload.spec.ts
test.describe('dismiss-then-reload', () => {
  test.describe('Dismissing the notification', () => {
    test('@regression Dismissal remains cleared across a reload', async ({ page }) => {
      await test.step('Navigate to /notification_message and click #flash a.close, then wait until #flash is removed from the DOM.', async () => {
        await page.goto('/notification_message');
        await page.locator('#flash a.close').click();

        // expect: #flash count is 0 and #flash-messages is empty.
        await expect(page.locator('#flash')).toHaveCount(0);
        await expect(page.locator('#flash-messages .flash')).toHaveCount(0);
        await expect(page.locator('#flash-messages')).toHaveText('');
      });

      await test.step('Reload the page.', async () => {
        await page.reload();

        // expect: The page stays on /notification_message_rendered with heading "Notification Message" visible.
        await expect(page).toHaveURL('/notification_message_rendered');
        await expect(
          page.getByRole('heading', { name: 'Notification Message', level: 3 }),
        ).toBeVisible();

        // expect: #flash count remains 0 and #flash-messages text is empty.
        await expect(page.locator('#flash')).toHaveCount(0);
        await expect(page.locator('#flash-messages .flash')).toHaveCount(0);
        await expect(page.locator('#flash-messages')).toHaveText('');

        // expect: The "Click here" link is visible.
        await expect(page.getByRole('link', { name: 'Click here' })).toBeVisible();
      });
    });
  });
});

// From initial-notification.spec.ts
test.describe('initial-notification', () => {
  const NOTICE_PATTERN = /^(Action successful|Action unsuccesful, please try again)$/;

  async function flashMessage(page: Page): Promise<string> {
    return page.locator('#flash').evaluate((el) => {
      const clone = el.cloneNode(true) as HTMLElement;
      clone.querySelector('a.close')?.remove();
      return clone.textContent?.trim() ?? '';
    });
  }

  test.describe('Initial notification display', () => {
    test('@regression Navigating to /notification_message redirects and shows a notification', async ({
      page,
    }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/notification_message.', async () => {
        await page.goto('/notification_message');
        await expect(page).toHaveURL('/notification_message_rendered');
        await expect(page).toHaveTitle('The Internet');
        await expect(
          page.getByRole('heading', { name: 'Notification Message', level: 3 }),
        ).toBeVisible();
      });

      await test.step('Inspect the flash region #flash-messages.', async () => {
        const region = page.locator('#flash-messages');
        await expect(region).toBeVisible();
        await expect(region).toHaveAttribute('role', 'region');
        await expect(region).toHaveAttribute('aria-label', 'Messages');
        await expect(region).toHaveAttribute('aria-live', 'polite');

        const flashNotices = page.locator('.flash');
        await expect(flashNotices).toHaveCount(1);
        const flash = page.locator('#flash');
        await expect(flash).toHaveCount(1);
        await expect(flash).toBeVisible();
        await expect(flash).toHaveClass(/\bflash\b/);
        await expect(flash).toHaveClass(/\bnotice\b/);
        expect(await flash.evaluate((el) => el.hasAttribute('data-alert'))).toBe(true);
        expect(await flashMessage(page)).toMatch(NOTICE_PATTERN);
      });

      await test.step('Inspect the close control inside the notice.', async () => {
        const close = page.locator('#flash a.close');
        await expect(close).toHaveCount(1);
        await expect(close).toHaveText('×');
        await expect(close).toHaveAttribute('href', '#');
        await expect(close).toHaveAttribute('aria-label', 'Close');
      });
    });
  });
});

// From message-randomness-set.spec.ts
test.describe('message-randomness-set', () => {
  const NOTICE_PATTERN = /^(Action successful|Action unsuccesful, please try again)$/;

  async function flashMessage(page: Page): Promise<string> {
    return page.locator('#flash').evaluate((el) => {
      const clone = el.cloneNode(true) as HTMLElement;
      clone.querySelector('a.close')?.remove();
      return clone.textContent?.trim() ?? '';
    });
  }

  test.describe('Initial notification display', () => {
    test('@regression Message is always one of the two expected notices across loads', async ({
      page,
    }) => {
      await test.step('Navigate to /notification_message and read the notice text.', async () => {
        await page.goto('/notification_message');
        await expect(page).toHaveURL('/notification_message_rendered');
        const firstMessage = await flashMessage(page);
        expect(firstMessage).toMatch(NOTICE_PATTERN);
        await expect(page.locator('#flash')).toHaveCount(1);
        await expect(page.locator('#flash')).toBeVisible();
      });

      await test.step("Repeat direct page.goto('/notification_message') five more times (fresh server flash on each navigation).", async () => {
        for (let i = 0; i < 5; i++) {
          await page.goto('/notification_message');

          // expect: On every load, the final URL is /notification_message_rendered.
          await expect(page).toHaveURL('/notification_message_rendered');

          // expect: On every load, there is exactly one #flash.flash.notice element with a message from the same two-string set.
          await expect(page.locator('#flash-messages .flash')).toHaveCount(1);
          await expect(page.locator('#flash')).toHaveCount(1);
          await expect(page.locator('#flash')).toHaveClass(/\bflash\b/);
          await expect(page.locator('#flash')).toHaveClass(/\bnotice\b/);
          const message = await flashMessage(page);
          expect(message).toMatch(NOTICE_PATTERN);

          // expect: No load ever shows two notices simultaneously or an empty flash region.
          await expect(page.locator('#flash')).toHaveCount(1);
          await expect(page.locator('#flash-messages .flash')).toHaveCount(1);
          await expect(page.locator('#flash')).toBeVisible();
        }
      });
    });
  });
});

// From reload-clears-notice.spec.ts
test.describe('reload-clears-notice', () => {
  test.describe('Loading new notices', () => {
    test('@regression Plain reload clears the displayed notification', async ({ page }) => {
      await test.step('Navigate to /notification_message.', async () => {
        await page.goto('/notification_message');
        await expect(page).toHaveURL('/notification_message_rendered');
        await expect(page.locator('#flash-messages .flash')).toHaveCount(1);
        await expect(page.locator('#flash')).toBeVisible();
      });

      await test.step('Reload the page with page.reload().', async () => {
        await page.reload();

        // expect: The URL is still /notification_message_rendered and heading "Notification Message" is visible.
        await expect(page).toHaveURL('/notification_message_rendered');
        await expect(
          page.getByRole('heading', { name: 'Notification Message', level: 3 }),
        ).toBeVisible();

        // expect: #flash is not present (zero #flash / .flash elements), and #flash-messages text is empty.
        await expect(page.locator('#flash')).toHaveCount(0);
        await expect(page.locator('.flash')).toHaveCount(0);
        await expect(page.locator('#flash-messages')).toHaveText('');

        // expect: The "Click here" link remains visible.
        await expect(page.getByRole('link', { name: 'Click here' })).toBeVisible();
      });

      await test.step('Reload once more.', async () => {
        await page.reload();

        // expect: The flash region remains empty with zero .flash elements.
        await expect(page.locator('#flash')).toHaveCount(0);
        await expect(page.locator('.flash')).toHaveCount(0);
        await expect(page.locator('#flash-messages')).toHaveText('');
      });
    });
  });
});

// From repeated-click-here.spec.ts
test.describe('repeated-click-here', () => {
  const NOTICE_PATTERN = /^(Action successful|Action unsuccesful, please try again)$/;

  async function flashMessage(page: Page): Promise<string> {
    return page.locator('#flash').evaluate((el) => {
      const clone = el.cloneNode(true) as HTMLElement;
      clone.querySelector('a.close')?.remove();
      return clone.textContent?.trim() ?? '';
    });
  }

  test.describe('Loading new notices', () => {
    test('@regression Repeated "Click here" clicks always leave a single valid notice', async ({
      page,
    }) => {
      await test.step('Navigate to /notification_message.', async () => {
        await page.goto('/notification_message');
        await expect(page.locator('#flash')).toBeVisible();
      });

      await test.step('Click "Click here" five times in a row, waiting for the reloaded page after each click.', async () => {
        const clickHere = page.getByRole('link', { name: 'Click here' });
        for (let i = 0; i < 5; i++) {
          await Promise.all([page.waitForEvent('load'), clickHere.click()]);

          // expect: After each click the page is on /notification_message_rendered.
          await expect(page).toHaveURL('/notification_message_rendered');

          // expect: After each click there is exactly one #flash.flash.notice element (never zero and never two).
          await expect(page.locator('#flash-messages .flash')).toHaveCount(1);
          await expect(page.locator('#flash')).toHaveCount(1);
          await expect(page.locator('#flash')).toBeVisible();
          await expect(page.locator('#flash')).toHaveClass(/\bflash\b/);
          await expect(page.locator('#flash')).toHaveClass(/\bnotice\b/);

          // expect: After each click the notice text matches one of the two expected strings.
          expect(await flashMessage(page)).toMatch(NOTICE_PATTERN);
        }
      });

      await test.step('Verify the other page content is intact after the clicks.', async () => {
        await expect(
          page.getByRole('heading', { name: 'Notification Message', level: 3 }),
        ).toBeVisible();
        await expect(page.getByRole('link', { name: 'Click here' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Click here' })).toBeEnabled();
      });
    });
  });
});
