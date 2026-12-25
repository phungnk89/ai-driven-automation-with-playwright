// spec: specs/toasts.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From duration-url-auto-dismiss.spec.ts
test.describe('duration-url-auto-dismiss', () => {
  test.describe('Dismissal and duration control', () => {
    test('@regression Custom duration from the URL auto-dismisses toasts', async ({ page }) => {
      let toast1: import('@playwright/test').Locator;
      let toast2: import('@playwright/test').Locator;

      await test.step("Navigate to https://the-internet.herokuapp.com/toasts?duration=1000 (same target as the page's example link).", async () => {
        await page.goto('/toasts?duration=1000');

        // expect: `#duration` value is "1000".
        await expect(page.locator('#duration')).toHaveValue('1000');

        // expect: `#toast-count` text is "Toasts shown: 0".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 0');
      });

      await test.step('Click "Show success toast" (#success-toast) and then "Show error toast" (#error-toast) immediately.', async () => {
        await page.locator('#success-toast').click();
        await page.locator('#error-toast').click();
        toast1 = page.locator('#toast-1');
        toast2 = page.locator('#toast-2');

        // expect: `#toast-1` (toast-success, role status) and `#toast-2` (toast-error, role alert) are both visible.
        await expect(toast1).toBeVisible();
        await expect(toast1).toHaveClass('toast toast-success');
        await expect(toast1).toHaveAttribute('role', 'status');
        await expect(toast2).toBeVisible();
        await expect(toast2).toHaveClass('toast toast-error');
        await expect(toast2).toHaveAttribute('role', 'alert');

        // expect: `#toast-count` text is "Toasts shown: 2".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
      });

      await test.step('Wait for the 1000ms timers to elapse (use an expect timeout of ~3000ms).', async () => {
        // expect: Both `#toast-1` and `#toast-2` are removed from the DOM.
        await expect(toast1).toHaveCount(0, { timeout: 3500 });
        await expect(toast2).toHaveCount(0, { timeout: 3500 });

        // expect: `#toasts` is empty.
        await expect(page.locator('#toasts > *')).toHaveCount(0);

        // expect: `#toast-count` still reads "Toasts shown: 2".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
      });
    });
  });
});

// From duration-zero-and-change.spec.ts
test.describe('duration-zero-and-change', () => {
  test.describe('Dismissal and duration control', () => {
    test('@regression Duration zero keeps toasts open and later duration changes apply only to new toasts', async ({
      page,
    }) => {
      let toast1: import('@playwright/test').Locator;
      let toast2: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/toasts?duration=0.', async () => {
        await page.goto('/toasts?duration=0');

        // expect: `#duration` value is "0".
        await expect(page.locator('#duration')).toHaveValue('0');
      });

      await test.step('Click "Show success toast" (#success-toast) and wait 3500ms.', async () => {
        await page.locator('#success-toast').click();
        toast1 = page.locator('#toast-1');
        await expect(toast1).toBeVisible();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: toast must stay visible past the auto-dismiss threshold
        await page.waitForTimeout(3500);

        // expect: `#toast-1` remains visible after the wait (no auto-dismiss for duration 0).
        await expect(toast1).toBeVisible();

        // expect: `#toast-count` text is "Toasts shown: 1".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 1');
      });

      await test.step('Fill `#duration` with "500", then click "Show info toast" (#info-toast).', async () => {
        await page.locator('#duration').fill('500');
        await page.locator('#info-toast').click();
        toast2 = page.locator('#toast-2');

        // expect: `#toast-2` is immediately visible with classes "toast toast-info".
        await expect(toast2).toBeVisible();
        await expect(toast2).toHaveClass('toast toast-info');

        // expect: `#toast-count` text is "Toasts shown: 2".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
      });

      await test.step('Wait for the 500ms timer of the new toast.', async () => {
        // expect: `#toast-2` is removed from the DOM (expect timeout ~2500ms).
        await expect(toast2).toHaveCount(0, { timeout: 2500 });

        // expect: The earlier `#toast-1` is still visible because its timer was 0 when it was created.
        await expect(toast1).toBeVisible();
      });

      await test.step('Click the close button inside `#toast-1`.', async () => {
        await toast1.locator('button.toast-close').click();

        // expect: `#toast-1` is removed and `#toasts` is empty.
        await expect(toast1).toHaveCount(0);
        await expect(page.locator('#toasts > *')).toHaveCount(0);

        // expect: `#toast-count` still reads "Toasts shown: 2".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
      });
    });
  });
});

// From error-info-stacking.spec.ts
test.describe('error-info-stacking', () => {
  test.describe('Showing toasts', () => {
    test('@regression Show error and info toasts with roles and vertical stacking', async ({
      page,
    }) => {
      let toast1: import('@playwright/test').Locator;
      let toast2: import('@playwright/test').Locator;
      let box2: { x: number; y: number; width: number; height: number } | null;

      await test.step('Navigate to https://the-internet.herokuapp.com/toasts?duration=0 so toasts stay open.', async () => {
        await page.goto('/toasts?duration=0');

        // expect: `#duration` value is "0" and `#toasts` is empty.
        await expect(page.locator('#duration')).toHaveValue('0');
        await expect(page.locator('#toasts > *')).toHaveCount(0);
      });

      await test.step('Click "Show error toast" (#error-toast).', async () => {
        await page.locator('#error-toast').click();

        // expect: `#toast-1` is visible with classes "toast toast-error" and role "alert".
        toast1 = page.locator('#toast-1');
        await expect(toast1).toBeVisible();
        await expect(toast1).toHaveClass('toast toast-error');
        await expect(toast1).toHaveAttribute('role', 'alert');

        // expect: Its message text is "Something went wrong".
        await expect(toast1.locator('.toast-message')).toHaveText('Something went wrong');

        // expect: `#toast-count` text is "Toasts shown: 1".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 1');
      });

      await test.step('Click "Show info toast" (#info-toast).', async () => {
        await page.locator('#info-toast').click();

        // expect: `#toast-2` is visible with classes "toast toast-info" and role "status".
        toast2 = page.locator('#toast-2');
        await expect(toast2).toBeVisible();
        await expect(toast2).toHaveClass('toast toast-info');
        await expect(toast2).toHaveAttribute('role', 'status');

        // expect: Its message text is "Here is some information".
        await expect(toast2.locator('.toast-message')).toHaveText('Here is some information');

        // expect: `#toast-count` text is "Toasts shown: 2".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
      });

      await test.step('Compare toast geometry.', async () => {
        // expect: `#toasts` contains `#toast-1` followed by `#toast-2` in DOM order.
        const ids = await page.locator('#toasts > *').evaluateAll((els) => els.map((el) => el.id));
        expect(ids).toEqual(['toast-1', 'toast-2']);

        // expect: `#toast-2` has the same width and right edge as `#toast-1`.
        const box1 = await toast1.boundingBox();
        box2 = await toast2.boundingBox();
        expect(box1).not.toBeNull();
        expect(box2).not.toBeNull();
        expect(Math.round(box2!.width)).toBe(Math.round(box1!.width));
        expect(Math.round(box2!.x + box2!.width)).toBe(Math.round(box1!.x + box1!.width));

        // expect: `#toast-2` is positioned below `#toast-1` (observed tops 128px vs 80px, a 48px pitch).
        expect(Math.round(box1!.y)).toBe(80);
        expect(Math.round(box2!.y)).toBe(128);
        expect(Math.round(box2!.y - box1!.y)).toBe(48);
      });

      await test.step('Click "Show success toast" (#success-toast).', async () => {
        await page.locator('#success-toast').click();

        // expect: `#toast-3` is appended below `#toast-2` with classes "toast toast-success" and role "status".
        const toast3 = page.locator('#toast-3');
        await expect(toast3).toBeVisible();
        await expect(toast3).toHaveClass('toast toast-success');
        await expect(toast3).toHaveAttribute('role', 'status');
        const box3 = await toast3.boundingBox();
        expect(box3).not.toBeNull();
        expect(Math.round(box3!.y - box2!.y)).toBe(48);

        // expect: `#toast-3` top is 176px and `#toast-count` text is "Toasts shown: 3".
        expect(Math.round(box3!.y)).toBe(176);
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 3');
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Showing toasts', () => {
    test('@regression Initial page state', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/toasts.', async () => {
        await page.goto('/toasts');

        // expect: Page title is "The Internet".
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 "Toasts" is visible, along with a paragraph linking to `/toasts?duration=1000`.
        await expect(page.getByRole('heading', { level: 3, name: 'Toasts' })).toBeVisible();
        await expect(page.locator('p a[href="/toasts?duration=1000"]')).toBeVisible();
      });

      await test.step('Inspect the duration control.', async () => {
        const duration = page.locator('#duration');
        const durationLabel = page.getByLabel('Time on screen (milliseconds)', { exact: true });

        // expect: Label "Time on screen (milliseconds)" is associated with `#duration`.
        await expect(durationLabel).toBeVisible();
        await expect(page.locator('label[for="duration"]')).toHaveText(
          'Time on screen (milliseconds)',
        );

        // expect: `#duration` is visible and enabled, has type "number", min "0", step "500", no max attribute, and value "3000".
        await expect(duration).toBeVisible();
        await expect(duration).toBeEnabled();
        await expect(duration).toHaveAttribute('type', 'number');
        await expect(duration).toHaveAttribute('min', '0');
        await expect(duration).toHaveAttribute('step', '500');
        expect(await duration.getAttribute('max')).toBeNull();
        await expect(duration).toHaveValue('3000');
      });

      await test.step('Inspect the toast controls and container.', async () => {
        await expect(page.locator('#success-toast')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Show success toast' })).toBeVisible();
        await expect(page.locator('#error-toast')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Show error toast' })).toBeVisible();
        await expect(page.locator('#info-toast')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Show info toast' })).toBeVisible();

        // expect: `#toast-count` text is exactly "Toasts shown: 0".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 0');

        // expect: `#toasts` has aria-live="polite" and contains no children.
        const container = page.locator('#toasts');
        await expect(container).toHaveAttribute('aria-live', 'polite');
        expect(await container.evaluate((el) => el.children.length)).toBe(0);

        // expect: `#toasts` is fixed-positioned near the top-right: computed position "fixed", top "80px", right "16px", width "320px", z-index "100".
        const style = await container.evaluate((el) => {
          const cs = getComputedStyle(el);
          return {
            position: cs.position,
            top: cs.top,
            right: cs.right,
            width: cs.width,
            zIndex: cs.zIndex,
          };
        });
        expect(style).toEqual({
          position: 'fixed',
          top: '80px',
          right: '16px',
          width: '320px',
          zIndex: '100',
        });
      });

      await test.step('Inspect the page chrome.', async () => {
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

// From invalid-duration-url.spec.ts
test.describe('invalid-duration-url', () => {
  test.describe('Edge cases and page state', () => {
    test('@regression Invalid duration query parameters fall back to the default', async ({
      page,
    }) => {
      await test.step('For each query value in ["abc", "-5", "12.5", "1000abc", ""], navigate to `https://the-internet.herokuapp.com/toasts?...', async () => {
        for (const value of ['abc', '-5', '12.5', '1000abc', '']) {
          await page.goto(`/toasts?duration=${value}`);

          // expect: For every value, `#duration` value is the default "3000".
          await expect(page.locator('#duration')).toHaveValue('3000');

          // expect: `#toast-count` text is "Toasts shown: 0" and `#toasts` is empty.
          await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 0');
          await expect(page.locator('#toasts > *')).toHaveCount(0);
        }
      });

      await test.step('Navigate to `https://the-internet.herokuapp.com/toasts?duration=0`.', async () => {
        await page.goto('/toasts?duration=0');

        // expect: `#duration` value is "0" (digits-only values are accepted).
        await expect(page.locator('#duration')).toHaveValue('0');
      });

      await test.step('Navigate to `https://the-internet.herokuapp.com/toasts?duration=1000`.', async () => {
        await page.goto('/toasts?duration=1000');

        // expect: `#duration` value is "1000" (digits-only values other than 0 are also accepted).
        await expect(page.locator('#duration')).toHaveValue('1000');
      });
    });
  });
});

// From keyboard-activation.spec.ts
test.describe('keyboard-activation', () => {
  test.describe('Edge cases and page state', () => {
    test('@regression Keyboard activation and close', async ({ page }) => {
      let toast1: import('@playwright/test').Locator;
      let toast2: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/toasts?duration=0.', async () => {
        await page.goto('/toasts?duration=0');

        // expect: `#toasts` has aria-live="polite" and is empty.
        await expect(page.locator('#toasts')).toHaveAttribute('aria-live', 'polite');
        await expect(page.locator('#toasts > *')).toHaveCount(0);
      });

      await test.step('Focus `#success-toast` and press Enter.', async () => {
        await page.locator('#success-toast').focus();
        await page.keyboard.press('Enter');
        toast1 = page.locator('#toast-1');

        // expect: `#toast-1` is visible with role "status" and message "Saved successfully".
        await expect(toast1).toBeVisible();
        await expect(toast1).toHaveAttribute('role', 'status');
        await expect(toast1.locator('.toast-message')).toHaveText('Saved successfully');

        // expect: `#toast-count` text is "Toasts shown: 1".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 1');
      });

      await test.step('Focus `#info-toast` and press Space.', async () => {
        await page.locator('#info-toast').focus();
        await page.keyboard.press('Space');
        toast2 = page.locator('#toast-2');

        // expect: `#toast-2` is visible with role "status" and message "Here is some information".
        await expect(toast2).toBeVisible();
        await expect(toast2).toHaveAttribute('role', 'status');
        await expect(toast2.locator('.toast-message')).toHaveText('Here is some information');

        // expect: `#toast-count` text is "Toasts shown: 2".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
      });

      await test.step('Focus the close button inside `#toast-1` and press Enter.', async () => {
        await toast1.locator('button.toast-close').focus();
        await page.keyboard.press('Enter');

        // expect: `#toast-1` is removed from the DOM.
        await expect(toast1).toHaveCount(0);

        // expect: `#toast-2` remains visible.
        await expect(toast2).toBeVisible();

        // expect: `#toast-count` still reads "Toasts shown: 2".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
      });
    });
  });
});

// From manual-close-reflow.spec.ts
test.describe('manual-close-reflow', () => {
  test.describe('Dismissal and duration control', () => {
    test('@regression Manual close removes only the selected toast and reflows the stack', async ({
      page,
    }) => {
      let toast1: import('@playwright/test').Locator;
      let toast2: import('@playwright/test').Locator;
      let toast3: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/toasts?duration=0.', async () => {
        await page.goto('/toasts?duration=0');

        // expect: `#duration` value is "0" and no toasts are present.
        await expect(page.locator('#duration')).toHaveValue('0');
        await expect(page.locator('#toasts > *')).toHaveCount(0);
      });

      await test.step('Click "Show success toast", "Show error toast" and "Show info toast" in that order.', async () => {
        await page.locator('#success-toast').click();
        await page.locator('#error-toast').click();
        await page.locator('#info-toast').click();
        toast1 = page.locator('#toast-1');
        toast2 = page.locator('#toast-2');
        toast3 = page.locator('#toast-3');

        // expect: `#toast-1`, `#toast-2` and `#toast-3` are visible in order with tops 80px, 128px and 176px.
        await expect(toast1).toBeVisible();
        await expect(toast2).toBeVisible();
        await expect(toast3).toBeVisible();
        const tops = async () => {
          const boxes = await Promise.all([
            toast1.boundingBox(),
            toast2.boundingBox(),
            toast3.boundingBox(),
          ]);
          return boxes.map((box) => (box ? Math.round(box.y) : null));
        };
        expect(await tops()).toEqual([80, 128, 176]);

        // expect: `#toast-count` text is "Toasts shown: 3".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 3');
      });

      await test.step('Click the close button (`button.toast-close`) inside `#toast-2`.', async () => {
        await toast2.locator('button.toast-close').click();

        // expect: `#toast-2` is removed from the DOM.
        await expect(toast2).toHaveCount(0);

        // expect: `#toast-1` and `#toast-3` remain visible.
        await expect(toast1).toBeVisible();
        await expect(toast3).toBeVisible();

        // expect: `#toast-3` moves up into the second slot (top 128px) while `#toast-1` stays at 80px.
        const box1 = await toast1.boundingBox();
        const box3 = await toast3.boundingBox();
        expect(Math.round(box1!.y)).toBe(80);
        expect(Math.round(box3!.y)).toBe(128);

        // expect: `#toast-count` still reads "Toasts shown: 3".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 3');
      });

      await test.step('Click the close buttons of `#toast-1` and `#toast-3`.', async () => {
        await toast1.locator('button.toast-close').click();
        await toast3.locator('button.toast-close').click();

        // expect: `#toasts` is empty.
        await expect(page.locator('#toasts > *')).toHaveCount(0);

        // expect: `#toast-count` still reads "Toasts shown: 3".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 3');
      });
    });
  });
});

// From non-positive-duration-input.spec.ts
test.describe('non-positive-duration-input', () => {
  test.describe('Edge cases and page state', () => {
    test('@regression Non-positive or blank duration input keeps toasts open', async ({ page }) => {
      let duration: import('@playwright/test').Locator;
      let toast1: import('@playwright/test').Locator;
      let toast2: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/toasts.', async () => {
        await page.goto('/toasts');

        // expect: `#duration` value is "3000".
        await expect(page.locator('#duration')).toHaveValue('3000');
      });

      await test.step('Fill `#duration` with "-1000" and click "Show info toast" (#info-toast).', async () => {
        duration = page.locator('#duration');
        await duration.fill('-1000');
        await page.locator('#info-toast').click();
        toast1 = page.locator('#toast-1');

        // expect: `#duration` value is "-1000" and `validity.rangeUnderflow` is true.
        await expect(duration).toHaveValue('-1000');
        expect(await duration.evaluate((el: HTMLInputElement) => el.validity.rangeUnderflow)).toBe(
          true,
        );

        // expect: `#toast-1` is visible and `#toast-count` text is "Toasts shown: 1".
        await expect(toast1).toBeVisible();
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 1');
      });

      await test.step('Wait 3500ms.', async () => {
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: toast must stay visible past the auto-dismiss threshold
        await page.waitForTimeout(3500);

        // expect: `#toast-1` is still visible (negative duration is treated as no auto-dismiss).
        await expect(toast1).toBeVisible();
      });

      await test.step('Fill `#duration` with "" (empty) and click "Show error toast" (#error-toast).', async () => {
        await duration.fill('');
        await page.locator('#error-toast').click();
        toast2 = page.locator('#toast-2');

        // expect: `#duration` value is "" and `#toast-2` (toast-error, role alert) is visible.
        await expect(duration).toHaveValue('');
        await expect(toast2).toBeVisible();
        await expect(toast2).toHaveClass('toast toast-error');
        await expect(toast2).toHaveAttribute('role', 'alert');

        // expect: `#toast-count` text is "Toasts shown: 2".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
      });

      await test.step('Wait 3500ms.', async () => {
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: toast must stay visible past the auto-dismiss threshold
        await page.waitForTimeout(3500);

        // expect: Both `#toast-1` and `#toast-2` are still visible.
        await expect(toast1).toBeVisible();
        await expect(toast2).toBeVisible();
      });

      await test.step('Close both toasts with their close buttons.', async () => {
        await toast1.locator('button.toast-close').click();
        await toast2.locator('button.toast-close').click();

        // expect: `#toasts` is empty and `#toast-count` still reads "Toasts shown: 2".
        await expect(page.locator('#toasts > *')).toHaveCount(0);
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
      });
    });
  });
});

// From reload-reset.spec.ts
test.describe('reload-reset', () => {
  test.describe('Edge cases and page state', () => {
    test('@regression Reload resets toast state and counter', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/toasts?duration=0.', async () => {
        await page.goto('/toasts?duration=0');

        // expect: `#duration` value is "0".
        await expect(page.locator('#duration')).toHaveValue('0');
      });

      await test.step('Click "Show success toast" and "Show error toast".', async () => {
        await page.locator('#success-toast').click();
        await page.locator('#error-toast').click();

        // expect: Two toasts are visible and `#toast-count` text is "Toasts shown: 2".
        await expect(page.locator('#toasts .toast')).toHaveCount(2);
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
      });

      await test.step('Reload the page.', async () => {
        await page.reload();

        // expect: `#toast-count` text is "Toasts shown: 0".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 0');

        // expect: `#toasts` is empty (no toasts survive reload).
        await expect(page.locator('#toasts > *')).toHaveCount(0);

        // expect: `#duration` value is still "0" because the URL parameter is re-applied.
        await expect(page.locator('#duration')).toHaveValue('0');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/toasts (no query), click "Show info toast", then reload.', async () => {
        await page.goto('/toasts');
        await page.locator('#info-toast').click();

        // expect: Before reload `#toast-1` is visible with count "Toasts shown: 1".
        await expect(page.locator('#toast-1')).toBeVisible();
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 1');
        await page.reload();

        // expect: After reload `#duration` value is the default "3000", `#toast-count` is "Toasts shown: 0" and `#toasts` is empty.
        await expect(page.locator('#duration')).toHaveValue('3000');
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 0');
        await expect(page.locator('#toasts > *')).toHaveCount(0);
      });
    });
  });
});

// From success-toast-default-dismiss.spec.ts
test.describe('success-toast-default-dismiss', () => {
  test.describe('Showing toasts', () => {
    test('@regression Show success toast and default auto-dismiss', async ({ page }) => {
      let toast: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/toasts (no query parameters).', async () => {
        await page.goto('/toasts');

        // expect: `#duration` value is "3000" and `#toasts` is empty.
        await expect(page.locator('#duration')).toHaveValue('3000');
        await expect(page.locator('#toasts > *')).toHaveCount(0);
      });

      await test.step('Click "Show success toast" (#success-toast).', async () => {
        await page.locator('#success-toast').click();
        toast = page.locator('#toast-1');
        const container = page.locator('#toasts');

        // expect: Exactly one toast is visible with id "toast-1".
        await expect(toast).toBeVisible();
        await expect(page.locator('#toasts .toast')).toHaveCount(1);

        // expect: It has classes "toast toast-success" and role "status".
        await expect(toast).toHaveClass('toast toast-success');
        await expect(toast).toHaveAttribute('role', 'status');

        // expect: Its message text is "Saved successfully".
        await expect(toast.locator('.toast-message')).toHaveText('Saved successfully');

        // expect: It contains a close button with aria-label "Close" and text "×".
        const closeButton = toast.locator('button.toast-close');
        await expect(closeButton).toHaveAttribute('aria-label', 'Close');
        await expect(closeButton).toHaveText('×');

        // expect: `#toast-count` text is "Toasts shown: 1".
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 1');

        // expect: The toast is positioned at the top-right within `#toasts` (same right edge as the container, top "80px").
        const toastBox = await toast.boundingBox();
        const containerBox = await container.boundingBox();
        expect(toastBox).not.toBeNull();
        expect(containerBox).not.toBeNull();
        expect(Math.round(toastBox!.y)).toBe(80);
        expect(Math.round(toastBox!.x + toastBox!.width)).toBe(
          Math.round(containerBox!.x + containerBox!.width),
        );
      });

      await test.step('Wait for the default 3000ms timer to elapse.', async () => {
        // expect: `#toast-1` is removed from the DOM (use an expect timeout of at least 5000ms).
        await expect(toast).toHaveCount(0, { timeout: 6000 });

        // expect: `#toasts` is empty again.
        await expect(page.locator('#toasts > *')).toHaveCount(0);

        // expect: `#toast-count` still reads "Toasts shown: 1" (the counter never decrements).
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 1');
      });
    });
  });
});
