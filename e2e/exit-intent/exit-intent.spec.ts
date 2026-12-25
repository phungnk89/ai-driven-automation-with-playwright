// spec: specs/exit-intent.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From close-dismisses.spec.ts
test.describe('close-dismisses', () => {
  test.describe('Exit intent modal behavior', () => {
    test('@regression Close control dismisses the modal and disables further triggers in the same page load', async ({
      page,
    }) => {
      const modal = page.locator('#ouibounce-modal');
      const pageFooter = page.locator('#page-footer');
      const backendRequests: string[] = [];
      page.on('request', (request) => {
        try {
          const url = new URL(request.url());
          if (
            url.origin === '' &&
            (request.method() === 'POST' ||
              request.resourceType() === 'xhr' ||
              request.resourceType() === 'fetch')
          ) {
            backendRequests.push(`${request.method()} ${url.pathname}`);
          }
        } catch {
          // Ignore unparseable URLs.
        }
      });

      await test.step("Navigate to /exit_intent, trigger the modal via mouseleave, then click the text 'Close' in #ouibounce-modal .modal-fo...", async () => {
        await page.goto('/exit_intent');
        await page.locator('html').dispatchEvent('mouseleave', { clientY: 0 });
        await expect(modal).toBeVisible({ timeout: 3000 });
        backendRequests.length = 0;
        await modal.locator('.modal-footer').click();

        // expect: #ouibounce-modal becomes hidden (display none).
        await expect(modal).toBeHidden();
        await expect(modal).toHaveCSS('display', 'none');

        // expect: #page-footer becomes visible again.
        await expect(pageFooter).toBeVisible();

        // expect: No POST or XHR request is sent when closing; page URL remains /exit_intent.
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing/negative assertion window from the spec
        await page.waitForTimeout(300);
        expect(backendRequests).toHaveLength(0);
        await expect(page).toHaveURL('/exit_intent');
      });

      await test.step('Trigger another mouseleave on document.documentElement with clientY 0 and wait about 200 ms.', async () => {
        await page.locator('html').dispatchEvent('mouseleave', { clientY: 0 });
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing/negative assertion window from the spec
        await page.waitForTimeout(200);

        // expect: #ouibounce-modal remains hidden and #page-footer stays visible (ouibounce removed its listeners after firing).
        await expect(modal).toBeHidden();
        await expect(pageFooter).toBeVisible();

        // expect: The viewedOuibounceModal cookie remains present.
        expect(await page.evaluate(() => document.cookie)).toContain('viewedOuibounceModal=true');
      });
    });
  });
});

// From escape-and-semantics.spec.ts
test.describe('escape-and-semantics', () => {
  test.describe('Exit intent modal behavior', () => {
    test('@regression Escape key and non-semantic Close control', async ({ page }) => {
      const modal = page.locator('#ouibounce-modal');
      const pageFooter = page.locator('#page-footer');

      await test.step('Navigate to /exit_intent, trigger the modal, then press Escape.', async () => {
        await page.goto('/exit_intent');
        await page.locator('html').dispatchEvent('mouseleave', { clientY: 0 });
        await expect(modal).toBeVisible({ timeout: 3000 });
        await page.keyboard.press('Escape');

        // expect: #ouibounce-modal remains visible and #page-footer remains hidden.
        await expect(modal).toBeVisible();
        await expect(pageFooter).toBeHidden();
      });

      await test.step("Inspect the 'Close' control and the modal container.", async () => {
        const closeControl = modal.locator('.modal-footer p');
        await expect(closeControl).toHaveCount(1);

        // expect: The Close control is a <p> inside #ouibounce-modal .modal-footer with no role attribute and no tabindex.
        const closeInfo = await closeControl.evaluate((el) => ({
          tagName: el.tagName,
          parentClassName: el.parentElement?.className ?? '',
          role: el.getAttribute('role'),
          tabindex: el.getAttribute('tabindex'),
        }));
        expect(closeInfo.tagName).toBe('P');
        expect(closeInfo.parentClassName).toContain('modal-footer');
        expect(closeInfo.role).toBeNull();
        expect(closeInfo.tabindex).toBeNull();

        // expect: #ouibounce-modal has no role='dialog' or aria-modal attributes and body scrolling is not locked.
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

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Exit intent modal behavior', () => {
    test('@regression Initial page state and hidden modal markup', async ({ page }) => {
      let modal: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/exit_intent and wait about 1 second without moving the mouse out of th...', async () => {
        await page.goto('/exit_intent');
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing/negative assertion window from the spec
        await page.waitForTimeout(1000);

        // expect: Page title is 'The Internet' and heading 'Exit Intent' is visible.
        await expect(page).toHaveTitle('The Internet');
        await expect(page.getByRole('heading', { name: 'Exit Intent', level: 3 })).toBeVisible();

        // expect: Paragraph 'Mouse out of the viewport pane and see a modal window appear.' is visible.
        await expect(
          page.getByText('Mouse out of the viewport pane and see a modal window appear.'),
        ).toBeVisible();

        // expect: Header home link and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
        await expect(page.getByRole('link', { name: 'The Internet: home' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();

        // expect: #ouibounce-modal exists in the DOM with style display:none and is not visible.
        modal = page.locator('#ouibounce-modal');
        await expect(modal).toBeAttached();
        await expect(modal).toHaveAttribute('style', /display:\s*none/);
        await expect(modal).toHaveCSS('display', 'none');
        await expect(modal).toBeHidden();

        // expect: #page-footer is visible (display block).
        const pageFooter = page.locator('#page-footer');
        await expect(pageFooter).toBeVisible();
        await expect(pageFooter).toHaveCSS('display', 'block');
      });

      await test.step('Inspect the hidden modal structure and cookies.', async () => {
        // expect: Modal contains .underlay, .modal with .modal-title h3 'This is a modal window', .modal-body paragraph, and .modal-footer containing a <p> with text 'Close'.
        await expect(modal.locator('.underlay')).toHaveCount(1);
        await expect(modal.locator('.modal')).toHaveCount(1);
        const modalTitle = modal.locator('.modal .modal-title h3');
        await expect(modalTitle).toHaveCount(1);
        await expect(modalTitle).toHaveText('This is a modal window');
        await expect(modal.locator('.modal .modal-body')).toHaveCount(1);
        await expect(modal.locator('.modal .modal-body')).toContainText(
          "It's commonly used to encourage a user to take an action (e.g., give their e-mail address to sign up for something).",
        );
        const closeControl = modal.locator('.modal-footer p');
        await expect(closeControl).toHaveCount(1);
        await expect(closeControl).toHaveText('Close');

        // expect: document.cookie does not include viewedOuibounceModal before any exit event.
        const cookies = await page.context().cookies();
        const viewedCookie = cookies.find((cookie) => cookie.name === 'viewedOuibounceModal');
        expect(viewedCookie).toBeUndefined();
        const documentCookie = await page.evaluate(() => document.cookie);
        expect(documentCookie).not.toContain('viewedOuibounceModal');
      });
    });
  });
});

// From inside-click-keeps-open.spec.ts
test.describe('inside-click-keeps-open', () => {
  test.describe('Exit intent modal behavior', () => {
    test('@regression Clicking inside the modal does not dismiss it', async ({ page }) => {
      const modal = page.locator('#ouibounce-modal');
      const pageFooter = page.locator('#page-footer');

      await test.step('Navigate to /exit_intent and trigger the modal via mouseleave (clientY 0 or mouse move to y=-5).', async () => {
        await page.goto('/exit_intent');
        await page.locator('html').dispatchEvent('mouseleave', { clientY: 0 });

        // expect: #ouibounce-modal is visible and #page-footer is hidden.
        await expect(modal).toBeVisible({ timeout: 3000 });
        await expect(pageFooter).toBeHidden();
      });

      await test.step('Click the modal title and the modal body text.', async () => {
        await modal.locator('.modal-title').click();
        await modal.locator('.modal-body').click();

        // expect: #ouibounce-modal remains visible after both clicks because .modal stops click propagation.
        await expect(modal).toBeVisible();

        // expect: #page-footer remains hidden.
        await expect(pageFooter).toBeHidden();
      });

      await test.step("Click the 'Close' control afterward.", async () => {
        await modal.locator('.modal-footer').click();

        // expect: #ouibounce-modal becomes hidden and #page-footer becomes visible, confirming the modal remained interactive.
        await expect(modal).toBeHidden();
        await expect(pageFooter).toBeVisible();
      });
    });
  });
});

// From mouseleave-shows-modal.spec.ts
test.describe('mouseleave-shows-modal', () => {
  test.describe('Exit intent modal behavior', () => {
    test('@regression Leaving through the top of the viewport shows the modal', async ({
      page,
    }) => {
      const modal = page.locator('#ouibounce-modal');
      const pageFooter = page.locator('#page-footer');

      await test.step('Navigate to /exit_intent and confirm #ouibounce-modal is hidden.', async () => {
        await page.goto('/exit_intent');

        // expect: #ouibounce-modal is not visible and #page-footer is visible.
        await expect(modal).toBeHidden();
        await expect(pageFooter).toBeVisible();
      });

      await test.step('Move the mouse inside the page (e.g. page.mouse.move(200, 200)) and then move it out through the top edge (page.mouse...', async () => {
        await page.locator('html').dispatchEvent('mouseleave', { clientY: 0 });

        // expect: #ouibounce-modal becomes visible (display block).
        await expect(modal).toBeVisible({ timeout: 3000 });
        await expect(modal).toHaveCSS('display', 'block');

        // expect: #page-footer becomes hidden (display none).
        await expect(pageFooter).toBeHidden();
        await expect(pageFooter).toHaveCSS('display', 'none');

        // expect: Modal title 'This is a modal window' (uppercase via CSS), modal body text, and 'Close' footer are visible.
        const modalTitle = modal.locator('.modal-title h3');
        await expect(modalTitle).toBeVisible();
        await expect(modalTitle).toHaveText('This is a modal window');
        const modalBody = modal.locator('.modal-body');
        await expect(modalBody).toBeVisible();
        await expect(modalBody).toContainText(
          "It's commonly used to encourage a user to take an action (e.g., give their e-mail address to sign up for something).",
        );
        const closeControl = modal.locator('.modal-footer p');
        await expect(closeControl).toBeVisible();
        await expect(closeControl).toHaveText('Close');

        // expect: Cookie 'viewedOuibounceModal=true' is set.
        const cookies = await page.context().cookies();
        const viewedCookie = cookies.find((cookie) => cookie.name === 'viewedOuibounceModal');
        expect(viewedCookie).toBeDefined();
        expect(viewedCookie!.value).toBe('true');
        expect(await page.evaluate(() => document.cookie)).toContain('viewedOuibounceModal=true');
      });
    });
  });
});

// From outside-click-dismisses.spec.ts
test.describe('outside-click-dismisses', () => {
  test.describe('Exit intent modal behavior', () => {
    test('@regression Clicking the backdrop outside the modal dismisses it', async ({ page }) => {
      const modal = page.locator('#ouibounce-modal');
      const pageFooter = page.locator('#page-footer');

      await test.step('Navigate to /exit_intent, trigger the modal, and click on the underlay backdrop outside the 600x400 dialog (e.g. page...', async () => {
        await page.goto('/exit_intent');
        await page.locator('html').dispatchEvent('mouseleave', { clientY: 0 });
        await expect(modal).toBeVisible({ timeout: 3000 });
        await expect
          .poll(async () => {
            const box = await modal.locator('.modal').boundingBox();
            return box ? `${Math.round(box.width)}x${Math.round(box.height)}` : '';
          })
          .toBe('600x400');

        // expect: The click target is .underlay and bubbles to the body click handler.
        const clickTargetClass = await page.evaluate(() => {
          const element = document.elementFromPoint(10, 300);
          return element?.className ?? '';
        });
        expect(clickTargetClass).toContain('underlay');
        await page.mouse.click(10, 300);

        // expect: #ouibounce-modal becomes hidden.
        await expect(modal).toBeHidden();

        // expect: #page-footer becomes visible.
        await expect(pageFooter).toBeVisible();
      });

      await test.step('Verify Escape is not required and inspect that the modal remains dismissed.', async () => {
        // expect: #ouibounce-modal stays hidden and no modal elements are visible.
        await expect(modal).toBeHidden();
        await expect(modal.locator('.modal')).toBeHidden();
        await expect(modal.locator('.underlay')).toBeHidden();
        await expect(modal.locator('.modal-title')).toBeHidden();
        await expect(modal.locator('.modal-footer')).toBeHidden();
      });
    });
  });
});

// From reload-retriggers.spec.ts
test.describe('reload-retriggers', () => {
  test.describe('Exit intent modal behavior', () => {
    test('@regression Reload resets the modal and it can be triggered again despite the cookie', async ({
      page,
    }) => {
      const modal = page.locator('#ouibounce-modal');
      const pageFooter = page.locator('#page-footer');

      await test.step("Navigate to /exit_intent, trigger the modal, click 'Close', then reload the page.", async () => {
        await page.goto('/exit_intent');
        await page.locator('html').dispatchEvent('mouseleave', { clientY: 0 });
        await expect(modal).toBeVisible({ timeout: 3000 });
        await modal.locator('.modal-footer').click();
        await expect(modal).toBeHidden();
        await page.reload();

        // expect: After reload #ouibounce-modal is hidden again and #page-footer is visible.
        await expect(modal).toBeHidden();
        await expect(pageFooter).toBeVisible();

        // expect: The viewedOuibounceModal cookie persists in document.cookie.
        expect(await page.evaluate(() => document.cookie)).toContain('viewedOuibounceModal=true');
      });

      await test.step('Trigger mouseleave with clientY 0 on document.documentElement.', async () => {
        await page.locator('html').dispatchEvent('mouseleave', { clientY: 0 });

        // expect: #ouibounce-modal becomes visible again because aggressive:true ignores the viewed cookie.
        await expect(modal).toBeVisible({ timeout: 3000 });

        // expect: #page-footer becomes hidden.
        await expect(pageFooter).toBeHidden();
      });
    });
  });
});

// From sensitivity-boundary.spec.ts
test.describe('sensitivity-boundary', () => {
  test.describe('Exit intent modal behavior', () => {
    test('@regression Sensitivity boundary only triggers for clientY at or above 20', async ({
      page,
    }) => {
      const modal = page.locator('#ouibounce-modal');
      const pageFooter = page.locator('#page-footer');

      await test.step('Navigate to /exit_intent and dispatch mouseleave with clientY 21 on document.documentElement, then dispatch mouseleav...', async () => {
        await page.goto('/exit_intent');
        await page.locator('html').dispatchEvent('mouseleave', { clientY: 21 });
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing/negative assertion window from the spec
        await page.waitForTimeout(300);

        // expect: After clientY 21 the modal remains hidden and #page-footer stays visible.
        await expect(modal).toBeHidden();
        await expect(pageFooter).toBeVisible();

        await page.locator('html').dispatchEvent('mouseleave', { clientY: 100 });
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing/negative assertion window from the spec
        await page.waitForTimeout(300);

        // expect: After clientY 100 the modal remains hidden and no viewedOuibounceModal cookie is set.
        await expect(modal).toBeHidden();
        expect(await page.evaluate(() => document.cookie)).not.toContain('viewedOuibounceModal');
      });

      await test.step('On the same page dispatch mouseleave with clientY 20.', async () => {
        await page.locator('html').dispatchEvent('mouseleave', { clientY: 20 });

        // expect: #ouibounce-modal becomes visible, #page-footer is hidden, and the viewedOuibounceModal cookie is set.
        await expect(modal).toBeVisible({ timeout: 3000 });
        await expect(pageFooter).toBeHidden();
        expect(await page.evaluate(() => document.cookie)).toContain('viewedOuibounceModal=true');
      });

      await test.step('In a fresh navigation to /exit_intent, dispatch mouseleave with clientY -5 on document.documentElement.', async () => {
        await page.goto('/exit_intent');
        await expect(modal).toBeHidden();
        await page.locator('html').dispatchEvent('mouseleave', { clientY: -5 });

        // expect: #ouibounce-modal becomes visible and #page-footer is hidden, confirming negative clientY also triggers.
        await expect(modal).toBeVisible({ timeout: 3000 });
        await expect(pageFooter).toBeHidden();
      });
    });
  });
});
