// spec: specs/context-menu.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From hot-spot-markup.spec.ts
test.describe('hot-spot-markup', () => {
  test.describe('Page Structure and Initial State', () => {
    test('@regression Hot-spot box geometry, styling, and markup', async ({ page }) => {
      // 1. Navigate to https://the-internet.herokuapp.com/context_menu and inspect div#hot-spot.
      await page.goto('/context_menu');
      const hotSpot = page.locator('div#hot-spot');

      // expect: div#hot-spot is visible and its bounding box is 250 wide by 150 high.
      await expect(hotSpot).toBeVisible();
      const box = await hotSpot.boundingBox();
      expect(box).not.toBeNull();
      expect(Math.round(box!.width)).toBe(250);
      expect(Math.round(box!.height)).toBe(150);

      // expect: Its inline style contains border-style: dashed, border-width: 5px, width: 250px, and height: 150px; computed box-sizing is border-box.
      const inlineStyle = await hotSpot.getAttribute('style');
      expect(inlineStyle).not.toBeNull();
      expect(inlineStyle!).toContain('border-style: dashed');
      expect(inlineStyle!).toContain('border-width: 5px');
      expect(inlineStyle!).toContain('width: 250px');
      expect(inlineStyle!).toContain('height: 150px');
      const boxSizing = await hotSpot.evaluate((el) => getComputedStyle(el).boxSizing);
      expect(boxSizing).toBe('border-box');

      // expect: The element has no child elements and its text content is whitespace only.
      const markup = await hotSpot.evaluate((el) => ({
        childCount: el.children.length,
        text: el.textContent ?? '',
      }));
      expect(markup.childCount).toBe(0);
      expect(markup.text.trim()).toBe('');

      // expect: The element has an oncontextmenu attribute calling displayMessage() and no tabindex or role attribute.
      const oncontextmenu = await hotSpot.getAttribute('oncontextmenu');
      expect(oncontextmenu).not.toBeNull();
      expect(oncontextmenu!).toContain('displayMessage()');
      await expect(hotSpot).not.toHaveAttribute('tabindex');
      await expect(hotSpot).not.toHaveAttribute('role');

      // expect: The box is positioned below the two instruction paragraphs.
      const paragraphs = page.locator('.example > p');
      const firstParagraphBox = await paragraphs.nth(0).boundingBox();
      const secondParagraphBox = await paragraphs.nth(1).boundingBox();
      expect(firstParagraphBox).not.toBeNull();
      expect(secondParagraphBox).not.toBeNull();
      expect(box!.y).toBeGreaterThan(firstParagraphBox!.y);
      expect(box!.y).toBeGreaterThan(secondParagraphBox!.y);
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Page Structure and Initial State', () => {
    test('@regression Initial page state and instruction paragraphs', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/context_menu.', async () => {
        await page.goto('/context_menu');

        // expect: The page URL is https://the-internet.herokuapp.com/context_menu and the page title is 'The Internet'.
        await expect(page).toHaveURL('/context_menu');
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Context Menu' is visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Context Menu' })).toBeVisible();

        // expect: The first paragraph has the exact text 'Context menu items are custom additions that appear in the right-click menu.'.
        const paragraphs = page.locator('.example > p');
        await expect(paragraphs.nth(0)).toHaveText(
          'Context menu items are custom additions that appear in the right-click menu.',
        );

        // expect: The second paragraph has the exact text "Right-click in the box below to see one called 'the-internet'. When you click it, it will trigger a JavaScript alert.".
        await expect(paragraphs.nth(1)).toHaveText(
          "Right-click in the box below to see one called 'the-internet'. When you click it, it will trigger a JavaScript alert.",
        );

        // expect: The footer text 'Powered by Elemental Selenium and Sauce Labs' is visible.
        await expect(page.locator('#page-footer')).toContainText(
          'Powered by Elemental Selenium and Sauce Labs',
        );
      });

      await test.step('Inspect the header and footer links.', async () => {
        // expect: Link 'Skip to content' has href '#content'.
        const skipLink = page.getByRole('link', { name: 'Skip to content' });
        await expect(skipLink).toBeVisible();
        await expect(skipLink).toHaveAttribute('href', '#content');

        // expect: Link 'The Internet: home' has href '/' and aria-label 'The Internet: home'.
        const homeLink = page.getByRole('link', { name: 'The Internet: home' });
        await expect(homeLink).toHaveAttribute('href', '/');
        await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');

        // expect: Link 'Elemental Selenium' has href 'https://elementalselenium.com/' and target '_blank'.
        const elementalLink = page.getByRole('link', { name: 'Elemental Selenium' });
        await expect(elementalLink).toHaveAttribute('href', 'https://elementalselenium.com/');
        await expect(elementalLink).toHaveAttribute('target', '_blank');

        // expect: Link 'Sauce Labs' has href 'https://saucelabs.com/' and target '_blank'.
        const sauceLink = page.getByRole('link', { name: 'Sauce Labs' });
        await expect(sauceLink).toHaveAttribute('href', 'https://saucelabs.com/');
        await expect(sauceLink).toHaveAttribute('target', '_blank');
      });
    });
  });
});

// From inside-box-points.spec.ts
test.describe('inside-box-points', () => {
  test.describe('Right-Click Alert Behavior', () => {
    test('@regression Right-clicking any point inside the box, including its dashed border, triggers the alert', async ({
      page,
    }) => {
      let records: Array<{ type: string; message: string }>;
      let hotSpot: import('@playwright/test').Locator;
      let box: { x: number; y: number; width: number; height: number } | null;

      await test.step('Navigate to https://the-internet.herokuapp.com/context_menu, attach a dialog handler that records and accepts dialogs...', async () => {
        records = [];
        page.on('dialog', async (dialog) => {
          records.push({ type: dialog.type(), message: dialog.message() });
          await dialog.accept();
        });

        await page.goto('/context_menu');
        hotSpot = page.locator('#hot-spot');
        box = await hotSpot.boundingBox();

        // expect: div#hot-spot has a bounding box of width 250 and height 150.
        expect(box).not.toBeNull();
        expect(Math.round(box!.width)).toBe(250);
        expect(Math.round(box!.height)).toBe(150);

        // expect: No dialog has appeared yet.
        expect(records).toHaveLength(0);
      });

      await test.step('Right-click via page.mouse.click at the border top-left (box.x + 1, box.y + 1), the border bottom-right (box.x + 249,...', async () => {
        const points: Array<[number, number]> = [
          [box!.x + 1, box!.y + 1],
          [box!.x + 249, box!.y + 149],
          [box!.x + 6, box!.y + 6],
          [box!.x + box!.width / 2, box!.y + box!.height / 2],
        ];
        for (let i = 0; i < points.length; i += 1) {
          const [x, y] = points[i];
          await page.mouse.click(x, y, { button: 'right' });
          await expect.poll(() => records.length).toBe(i + 1);
        }

        // expect: Each of the four right-clicks emits one dialog with type 'alert' and message 'You selected a context menu' (four dialogs total).
        expect(records).toHaveLength(4);
        for (const record of records) {
          expect(record).toEqual({
            type: 'alert',
            message: 'You selected a context menu',
          });
        }

        // expect: Right-click on the dashed border itself (1px inside the outer edge) triggers the alert just like the interior.
        expect(records).toHaveLength(4);
      });

      await test.step('Right-click using locator position { x: 10, y: 10 } inside div#hot-spot.', async () => {
        await hotSpot.click({ button: 'right', position: { x: 10, y: 10 } });
        await expect.poll(() => records.length).toBe(5);

        // expect: One more dialog is emitted with message 'You selected a context menu' (five total), completing without an actionability timeout.
        expect(records).toHaveLength(5);
        expect(records[4]).toEqual({
          type: 'alert',
          message: 'You selected a context menu',
        });
      });
    });
  });
});

// From left-and-double-click.spec.ts
test.describe('left-and-double-click', () => {
  test.describe('Right-Click Alert Behavior', () => {
    test('@regression Left-click and double-click inside the box do not trigger an alert', async ({
      page,
    }) => {
      let records: Array<{ type: string; message: string }>;
      let hotSpot: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/context_menu, attach a dialog listener, then left-click the center of...', async () => {
        records = [];
        page.on('dialog', async (dialog) => {
          records.push({ type: dialog.type(), message: dialog.message() });
          await dialog.accept();
        });

        await page.goto('/context_menu');
        hotSpot = page.locator('#hot-spot');
        await expect(hotSpot).toBeVisible();

        await hotSpot.click();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- negative assertion: no dialog should fire
        await page.waitForTimeout(200);

        // expect: No dialog event is emitted.
        expect(records).toHaveLength(0);

        // expect: The page URL remains https://the-internet.herokuapp.com/context_menu.
        await expect(page).toHaveURL('/context_menu');
      });

      await test.step('Double-click the center of div#hot-spot.', async () => {
        await hotSpot.dblclick();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- negative assertion: no dialog should fire
        await page.waitForTimeout(200);

        // expect: No dialog event is emitted and the page URL is unchanged.
        expect(records).toHaveLength(0);
        await expect(page).toHaveURL('/context_menu');

        // expect: heading 'Context Menu' and div#hot-spot remain visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Context Menu' })).toBeVisible();
        await expect(hotSpot).toBeVisible();
      });
    });
  });
});

// From navigation.spec.ts
test.describe('navigation', () => {
  test.describe('Navigation and Page Chrome', () => {
    test('@regression Header navigation works and returning to the page preserves the alert behavior', async ({
      page,
    }) => {
      const records: Array<{ type: string; message: string }> = [];
      const mode: 'accept' | 'dismiss' = 'accept';
      page.on('dialog', async (dialog) => {
        records.push({ type: dialog.type(), message: dialog.message() });
        if (mode === 'accept') {
          await dialog.accept();
        } else {
          await dialog.dismiss();
        }
      });

      await test.step("Navigate to https://the-internet.herokuapp.com/context_menu and click the 'Skip to content' link.", async () => {
        await page.goto('/context_menu');
        // The skip link is visually hidden until focused, so focus it with the keyboard first.
        await page.getByRole('link', { name: 'Skip to content' }).focus();
        await page.keyboard.press('Enter');

        // expect: The page URL becomes https://the-internet.herokuapp.com/context_menu#content.
        await expect(page).toHaveURL('/context_menu#content');

        // expect: Heading 'Context Menu' remains visible and no dialog appears.
        await expect(page.getByRole('heading', { level: 3, name: 'Context Menu' })).toBeVisible();
        expect(records).toHaveLength(0);
      });

      await test.step("Click the 'The Internet: home' link.", async () => {
        await page.getByRole('link', { name: 'The Internet: home' }).click();

        // expect: The page URL is https://the-internet.herokuapp.com/ and heading level 1 'Welcome to the-internet' is visible.
        await expect(page).toHaveURL('/');
        await expect(
          page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
        ).toBeVisible();
      });

      await test.step('Go back in history (page.goBack()) to /context_menu, attach a dialog handler, and right-click the center of div#hot-s...', async () => {
        await page.goBack();

        // expect: The page URL is https://the-internet.herokuapp.com/context_menu and heading 'Context Menu' is visible.
        // (The skip-link step added a #content fragment, so history may restore it.)
        await expect(page).toHaveURL(/\/context_menu(#content)?$/);
        await expect(page.getByRole('heading', { level: 3, name: 'Context Menu' })).toBeVisible();

        await page.locator('#hot-spot').click({ button: 'right' });
        await expect.poll(() => records.length).toBe(1);

        // expect: The right-click emits an alert dialog with message 'You selected a context menu'.
        expect(records[0]).toEqual({
          type: 'alert',
          message: 'You selected a context menu',
        });
      });
    });
  });
});

// From no-dialog-on-load.spec.ts
test.describe('no-dialog-on-load', () => {
  test.describe('Page Structure and Initial State', () => {
    test('@regression No dialog fires on load or reload and the box is not keyboard-focusable', async ({
      page,
    }) => {
      // 1. Register a dialog listener, navigate to https://the-internet.herokuapp.com/context_menu, then reload the page and wait for load.
      const dialogs: string[] = [];
      page.on('dialog', async (dialog) => {
        dialogs.push(dialog.message());
        await dialog.dismiss();
      });

      await page.goto('/context_menu');
      await page.reload();

      // Give any unexpected dialog a chance to surface before asserting none occurred.
      // eslint-disable-next-line playwright/no-wait-for-timeout -- negative assertion: no dialog should fire
      await page.waitForTimeout(300);

      // expect: No dialog event is emitted during the initial load or during the reload.
      expect(dialogs).toHaveLength(0);

      // expect: Heading 'Context Menu' and div#hot-spot are visible after the reload.
      await expect(page.getByRole('heading', { level: 3, name: 'Context Menu' })).toBeVisible();
      const hotSpot = page.locator('div#hot-spot');
      await expect(hotSpot).toBeVisible();

      // expect: div#hot-spot has no tabindex attribute and is a plain div with no interactive role.
      await expect(hotSpot).not.toHaveAttribute('tabindex');
      await expect(hotSpot).not.toHaveAttribute('role');
      const info = await hotSpot.evaluate((el) => ({
        tag: el.tagName,
        tabIndex: el.getAttribute('tabindex'),
      }));
      expect(info.tag).toBe('DIV');
      expect(info.tabIndex).toBeNull();
    });
  });
});

// From repeated-right-clicks.spec.ts
test.describe('repeated-right-clicks', () => {
  test.describe('Right-Click Alert Behavior', () => {
    test('@regression Accepting or dismissing the alert leaves the page unchanged and alerts repeat', async ({
      page,
    }) => {
      let records: Array<{ type: string; message: string }>;
      let mode: 'accept' | 'dismiss';
      let hotSpot: import('@playwright/test').Locator;

      await test.step("Navigate to https://the-internet.herokuapp.com/context_menu, set a JavaScript marker `window.__ctxMarker = 'kept'`, a...", async () => {
        records = [];
        mode = 'accept';
        page.on('dialog', async (dialog) => {
          records.push({ type: dialog.type(), message: dialog.message() });
          if (mode === 'accept') {
            await dialog.accept();
          } else {
            await dialog.dismiss();
          }
        });

        await page.goto('/context_menu');
        await page.evaluate(() => {
          (window as unknown as { __ctxMarker: string }).__ctxMarker = 'kept';
        });
        hotSpot = page.locator('#hot-spot');

        // expect: div#hot-spot is visible and `window.__ctxMarker` equals 'kept'.
        await expect(hotSpot).toBeVisible();
        expect(
          await page.evaluate(() => (window as unknown as { __ctxMarker: string }).__ctxMarker),
        ).toBe('kept');
      });

      await test.step('Right-click inside div#hot-spot twice in a row.', async () => {
        await hotSpot.click({ button: 'right' });
        await expect.poll(() => records.length).toBe(1);
        await hotSpot.click({ button: 'right' });
        await expect.poll(() => records.length).toBe(2);

        // expect: Two dialog events are emitted, each with type 'alert' and message 'You selected a context menu'.
        expect(records).toEqual([
          { type: 'alert', message: 'You selected a context menu' },
          { type: 'alert', message: 'You selected a context menu' },
        ]);

        // expect: After both are accepted, `window.__ctxMarker` is still 'kept' (the page was not reloaded) and the URL is unchanged.
        expect(
          await page.evaluate(() => (window as unknown as { __ctxMarker: string }).__ctxMarker),
        ).toBe('kept');
        await expect(page).toHaveURL('/context_menu');
      });

      await test.step('Right-click inside div#hot-spot a third time and dismiss the dialog instead of accepting it.', async () => {
        mode = 'dismiss';
        await hotSpot.click({ button: 'right' });
        await expect.poll(() => records.length).toBe(3);

        // expect: A third dialog event is emitted with the same type and message.
        expect(records[2]).toEqual({
          type: 'alert',
          message: 'You selected a context menu',
        });

        // expect: After dismissal, heading 'Context Menu' is visible, the URL is unchanged, and `window.__ctxMarker` is still 'kept'.
        await expect(page.getByRole('heading', { level: 3, name: 'Context Menu' })).toBeVisible();
        await expect(page).toHaveURL('/context_menu');
        expect(
          await page.evaluate(() => (window as unknown as { __ctxMarker: string }).__ctxMarker),
        ).toBe('kept');
      });
    });
  });
});

// From right-click-alert.spec.ts
test.describe('right-click-alert', () => {
  test.describe('Right-Click Alert Behavior', () => {
    test('@regression Right-click inside the box triggers an alert with the expected message', async ({
      page,
    }) => {
      let observedDialogs: import('@playwright/test').Dialog[];
      let hotSpot: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/context_menu and wait for the page to be ready, with a dialog listener...', async () => {
        observedDialogs = [];
        page.on('dialog', (dialog) => {
          observedDialogs.push(dialog);
        });

        await page.goto('/context_menu');
        hotSpot = page.locator('#hot-spot');

        // expect: div#hot-spot is visible and no dialog has appeared yet.
        await expect(hotSpot).toBeVisible();
        expect(observedDialogs).toHaveLength(0);
      });

      await test.step("Right-click in the center of div#hot-spot (`locator('#hot-spot').click({ button: 'right' })`) and inspect the dialog...", async () => {
        const dialogPromise = page.waitForEvent('dialog');
        const clickPromise = hotSpot.click({ button: 'right' });
        const dialog = await dialogPromise;

        // expect: A dialog event is emitted.
        expect(observedDialogs).toHaveLength(1);

        // expect: The dialog type is 'alert' and its message is exactly 'You selected a context menu'.
        expect(dialog.type()).toBe('alert');
        expect(dialog.message()).toBe('You selected a context menu');

        await dialog.accept();
        await clickPromise;

        // expect: After accepting the dialog, the page URL is still https://the-internet.herokuapp.com/context_menu and heading 'Context Menu' remains visible.
        await expect(page).toHaveURL('/context_menu');
        await expect(page.getByRole('heading', { level: 3, name: 'Context Menu' })).toBeVisible();
      });
    });
  });
});

// From right-click-outside.spec.ts
test.describe('right-click-outside', () => {
  test.describe('Right-Click Alert Behavior', () => {
    test('@regression Right-clicking outside the box does not trigger an alert', async ({
      page,
    }) => {
      let records: Array<{ type: string; message: string }>;
      let box: { x: number; y: number; width: number; height: number } | null;

      await test.step('Navigate to https://the-internet.herokuapp.com/context_menu, attach a dialog listener, and read the bounding box of d...', async () => {
        records = [];
        page.on('dialog', async (dialog) => {
          records.push({ type: dialog.type(), message: dialog.message() });
          await dialog.accept();
        });

        await page.goto('/context_menu');
        const hotSpot = page.locator('#hot-spot');

        // expect: div#hot-spot is visible and the listener has recorded no dialogs.
        await expect(hotSpot).toBeVisible();
        expect(records).toHaveLength(0);
        box = await hotSpot.boundingBox();
        expect(box).not.toBeNull();
      });

      await test.step("Right-click the heading 'Context Menu', the first instruction paragraph, and with page.mouse.click at points just out...", async () => {
        await page
          .getByRole('heading', { level: 3, name: 'Context Menu' })
          .click({ button: 'right' });
        await page.locator('.example > p').first().click({ button: 'right' });
        await page.mouse.click(box!.x - 2, box!.y + 50, { button: 'right' });
        await page.mouse.click(box!.x + 50, box!.y + box!.height + 2, {
          button: 'right',
        });
        // eslint-disable-next-line playwright/no-wait-for-timeout -- negative assertion: no dialog should fire
        await page.waitForTimeout(300);

        // expect: No dialog event is emitted for any of these clicks.
        expect(records).toHaveLength(0);

        // expect: The page URL remains https://the-internet.herokuapp.com/context_menu and heading 'Context Menu' remains visible.
        await expect(page).toHaveURL('/context_menu');
        await expect(page.getByRole('heading', { level: 3, name: 'Context Menu' })).toBeVisible();
      });
    });
  });
});
