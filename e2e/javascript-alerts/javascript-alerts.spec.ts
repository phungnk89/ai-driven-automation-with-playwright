// spec: specs/javascript-alerts.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From alert-accept.spec.ts
test.describe('alert-accept', () => {
  test.describe('Page state, alert and confirm', () => {
    test('@regression JS Alert shows its message and logs success on accept', async ({ page }) => {
      let result: import('@playwright/test').Locator;
      let dialogCount: 0;
      let dialogInfo: { type: string; message: string; defaultValue: string } | undefined;

      await test.step("Navigate to /javascript_alerts and register `page.once('dialog', ...)` to record dialog properties and call `dialog.a...", async () => {
        await page.goto('/javascript_alerts');
        result = page.locator('#result');
        dialogCount = 0;
        dialogInfo = undefined;
        page.once('dialog', async (dialog) => {
          dialogCount++;
          dialogInfo = {
            type: dialog.type(),
            message: dialog.message(),
            defaultValue: dialog.defaultValue(),
          };
          await dialog.accept();
        });

        // expect: `#result` is initially empty.
        await expect(result).toHaveText('');
      });

      await test.step("Click the 'Click for JS Alert' button.", async () => {
        await page.getByRole('button', { name: 'Click for JS Alert' }).click();

        // expect: Exactly one dialog fires.
        expect(dialogCount).toBe(1);

        // expect: dialog.type() is 'alert'.
        expect(dialogInfo?.type).toBe('alert');

        // expect: dialog.message() is 'I am a JS Alert'.
        expect(dialogInfo?.message).toBe('I am a JS Alert');

        // expect: dialog.defaultValue() is ''.
        expect(dialogInfo?.defaultValue).toBe('');

        // expect: `#result` text becomes exactly 'You successfully clicked an alert'.
        await expect(result).toHaveText('You successfully clicked an alert');

        // expect: Page URL stays https://the-internet.herokuapp.com/javascript_alerts.
        expect(page.url()).toBe(fullUrl('/javascript_alerts'));
      });
    });
  });
});

// From confirm-accept.spec.ts
test.describe('confirm-accept', () => {
  test.describe('Page state, alert and confirm', () => {
    test('@regression JS Confirm accepted returns Ok', async ({ page }) => {
      let result: import('@playwright/test').Locator;
      let dialogCount: 0;
      let dialogInfo: { type: string; message: string; defaultValue: string } | undefined;

      await test.step("Navigate to /javascript_alerts and register `page.once('dialog', ...)` to record properties and call `dialog.accept()`.", async () => {
        await page.goto('/javascript_alerts');
        result = page.locator('#result');
        dialogCount = 0;
        dialogInfo = undefined;
        page.once('dialog', async (dialog) => {
          dialogCount++;
          dialogInfo = {
            type: dialog.type(),
            message: dialog.message(),
            defaultValue: dialog.defaultValue(),
          };
          await dialog.accept();
        });

        // expect: `#result` is initially empty.
        await expect(result).toHaveText('');
      });

      await test.step("Click the 'Click for JS Confirm' button.", async () => {
        await page.getByRole('button', { name: 'Click for JS Confirm' }).click();

        // expect: Exactly one dialog fires with type 'confirm', message 'I am a JS Confirm' and defaultValue ''.
        expect(dialogCount).toBe(1);
        expect(dialogInfo).toEqual({
          type: 'confirm',
          message: 'I am a JS Confirm',
          defaultValue: '',
        });

        // expect: `#result` text becomes exactly 'You clicked: Ok'.
        await expect(result).toHaveText('You clicked: Ok');

        // expect: Page URL stays /javascript_alerts.
        expect(page.url()).toBe(fullUrl('/javascript_alerts'));
      });
    });
  });
});

// From confirm-dismiss.spec.ts
test.describe('confirm-dismiss', () => {
  test.describe('Page state, alert and confirm', () => {
    test('@regression JS Confirm dismissed returns Cancel', async ({ page }) => {
      let result: import('@playwright/test').Locator;
      let dialogCount: 0;
      let dialogInfo: { type: string; message: string; defaultValue: string } | undefined;

      await test.step("Navigate to /javascript_alerts and register `page.once('dialog', ...)` to record properties and call `dialog.dismiss()`.", async () => {
        await page.goto('/javascript_alerts');
        result = page.locator('#result');
        dialogCount = 0;
        dialogInfo = undefined;
        page.once('dialog', async (dialog) => {
          dialogCount++;
          dialogInfo = {
            type: dialog.type(),
            message: dialog.message(),
            defaultValue: dialog.defaultValue(),
          };
          await dialog.dismiss();
        });

        // expect: `#result` is initially empty.
        await expect(result).toHaveText('');
      });

      await test.step("Click the 'Click for JS Confirm' button.", async () => {
        await page.getByRole('button', { name: 'Click for JS Confirm' }).click();

        // expect: Exactly one dialog fires with type 'confirm', message 'I am a JS Confirm' and defaultValue ''.
        expect(dialogCount).toBe(1);
        expect(dialogInfo).toEqual({
          type: 'confirm',
          message: 'I am a JS Confirm',
          defaultValue: '',
        });

        // expect: `#result` text becomes exactly 'You clicked: Cancel'.
        await expect(result).toHaveText('You clicked: Cancel');

        // expect: Page URL stays /javascript_alerts and the page remains interactive.
        expect(page.url()).toBe(fullUrl('/javascript_alerts'));
        await expect(page.getByRole('button', { name: 'Click for JS Confirm' })).toBeEnabled();
        await expect(page.getByRole('button', { name: 'Click for JS Alert' })).toBeEnabled();
        await expect(page.getByRole('button', { name: 'Click for JS Prompt' })).toBeEnabled();
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Page state, alert and confirm', () => {
    test('@regression Initial page state', async ({ page }) => {
      let dialogCount = 0;
      page.on('dialog', async (dialog) => {
        dialogCount++;
        await dialog.dismiss();
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/javascript_alerts (baseURL + /javascript_alerts).', async () => {
        await page.goto('/javascript_alerts');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'JavaScript Alerts' is visible.
        await expect(
          page.getByRole('heading', { level: 3, name: 'JavaScript Alerts' }),
        ).toBeVisible();

        // expect: Paragraph 'Here are some examples of different JavaScript alerts which can be troublesome for automation' is visible.
        await expect(
          page.getByText(
            'Here are some examples of different JavaScript alerts which can be troublesome for automation',
            { exact: true },
          ),
        ).toBeVisible();

        // expect: Header 'Skip to content' (#content), home link and footer links 'Elemental Selenium' and 'Sauce Labs' are present.
        await expect(page.getByRole('link', { name: 'Skip to content' })).toBeVisible();
        await expect(page.locator('#content')).toBeAttached();
        const homeLink = page.getByRole('link', { name: 'The Internet: home' });
        await expect(homeLink).toBeVisible();
        await expect(homeLink).toHaveAttribute('href', '/');
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeAttached();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeAttached();
      });

      await test.step('Inspect the buttons.', async () => {
        const buttons = page.locator('.example ul button');

        // expect: Exactly three buttons are visible and enabled with texts 'Click for JS Alert', 'Click for JS Confirm' and 'Click for JS Prompt' in that order.
        await expect(buttons).toHaveCount(3);
        await expect(buttons).toHaveText([
          'Click for JS Alert',
          'Click for JS Confirm',
          'Click for JS Prompt',
        ]);
        for (let i = 0; i < 3; i++) {
          await expect(buttons.nth(i)).toBeVisible();
          await expect(buttons.nth(i)).toBeEnabled();
        }

        // expect: Each button is inside its own list item.
        const listItems = page.locator('.example ul li');
        await expect(listItems).toHaveCount(3);
        for (let i = 0; i < 3; i++) {
          await expect(listItems.nth(i).locator('button')).toHaveCount(1);
        }
      });

      await test.step('Inspect the result area.', async () => {
        const result = page.locator('#result');

        // expect: Heading level 4 'Result:' is visible.
        await expect(page.getByRole('heading', { level: 4, name: 'Result:' })).toBeVisible();

        // expect: `#result` exists directly after the heading, has text '' and innerHTML ''.
        await expect(page.locator('h4 + #result')).toHaveCount(1);
        expect(await result.evaluate((el) => el.previousElementSibling?.tagName)).toBe('H4');
        expect(await result.evaluate((el) => el.previousElementSibling?.textContent)).toBe(
          'Result:',
        );
        await expect(result).toHaveText('');
        expect(await result.evaluate((el) => el.innerHTML)).toBe('');

        // expect: `#result` computed color is 'rgb(0, 128, 0)' and its rendered height is 0 (empty, yet attached to the DOM).
        const resultStyle = await result.evaluate((el) => ({
          color: getComputedStyle(el).color,
          height: el.getBoundingClientRect().height,
        }));
        expect(resultStyle.color).toBe('rgb(0, 128, 0)');
        expect(resultStyle.height).toBe(0);

        // expect: No dialog has fired (no `dialog` event was observed).
        expect(dialogCount).toBe(0);
      });
    });
  });
});

// From no-handler-auto-dismiss.spec.ts
test.describe('no-handler-auto-dismiss', () => {
  test.describe('Sequential dialogs, overwriting and default handling', () => {
    test('@regression Without a dialog listener Playwright auto-dismisses each dialog', async ({
      page,
    }) => {
      let result: import('@playwright/test').Locator;

      await test.step('Navigate to /javascript_alerts without registering any `dialog` listener.', async () => {
        await page.goto('/javascript_alerts');
        result = page.locator('#result');

        // expect: `#result` is initially empty.
        await expect(result).toHaveText('');
      });

      await test.step("Click 'Click for JS Alert' and wait for the click to resolve.", async () => {
        await page.getByRole('button', { name: 'Click for JS Alert' }).click();

        // expect: The click resolves without hanging (Playwright auto-dismisses the dialog).
        // expect: `#result` text becomes 'You successfully clicked an alert' (alert result text is the same on dismiss).
        await expect(result).toHaveText('You successfully clicked an alert');
      });

      await test.step("Click 'Click for JS Confirm'.", async () => {
        await page.getByRole('button', { name: 'Click for JS Confirm' }).click();

        // expect: The click resolves and `#result` text becomes 'You clicked: Cancel' (auto-dismiss treated as Cancel).
        await expect(result).toHaveText('You clicked: Cancel');
      });

      await test.step("Click 'Click for JS Prompt'.", async () => {
        await page.getByRole('button', { name: 'Click for JS Prompt' }).click();

        // expect: The click resolves and `#result` text becomes 'You entered: null' (auto-dismiss returns null).
        await expect(result).toHaveText('You entered: null');

        // expect: Page URL stays /javascript_alerts and all three buttons remain clickable.
        expect(page.url()).toBe(fullUrl('/javascript_alerts'));
        for (const name of ['Click for JS Alert', 'Click for JS Confirm', 'Click for JS Prompt']) {
          const button = page.getByRole('button', { name });
          await expect(button).toBeVisible();
          await expect(button).toBeEnabled();
        }
      });
    });
  });
});

// From prompt-accept-empty-whitespace.spec.ts
test.describe('prompt-accept-empty-whitespace', () => {
  test.describe('Prompt handling', () => {
    test('@regression JS Prompt accepted with empty and whitespace text preserves the raw value', async ({
      page,
    }) => {
      let result: import('@playwright/test').Locator;
      let dialogInfo: { type: string; message: string; defaultValue: string } | undefined;

      await test.step("Navigate to /javascript_alerts and register `page.once('dialog', ...)` to call `dialog.accept('')`.", async () => {
        await page.goto('/javascript_alerts');
        result = page.locator('#result');
        dialogInfo = undefined;
        page.once('dialog', async (dialog) => {
          dialogInfo = {
            type: dialog.type(),
            message: dialog.message(),
            defaultValue: dialog.defaultValue(),
          };
          await dialog.accept('');
        });

        // expect: `#result` is initially empty.
        await expect(result).toHaveText('');
      });

      await test.step("Click 'Click for JS Prompt'.", async () => {
        await page.getByRole('button', { name: 'Click for JS Prompt' }).click();

        // expect: The dialog has type 'prompt', message 'I am a JS prompt', defaultValue ''.
        expect(dialogInfo).toEqual({
          type: 'prompt',
          message: 'I am a JS prompt',
          defaultValue: '',
        });

        // expect: `#result` text becomes exactly 'You entered: ' (with one trailing space and no extra text).
        expect(await result.evaluate((el) => el.textContent)).toBe('You entered: ');
      });

      await test.step("Register another `page.once('dialog', ...)` to call `dialog.accept(' spaced ')` and click 'Click for JS Prompt' again.", async () => {
        let spacedDialogInfo: { type: string; message: string; defaultValue: string } | undefined;
        page.once('dialog', async (dialog) => {
          spacedDialogInfo = {
            type: dialog.type(),
            message: dialog.message(),
            defaultValue: dialog.defaultValue(),
          };
          await dialog.accept('  spaced  ');
        });
        await page.getByRole('button', { name: 'Click for JS Prompt' }).click();

        // expect: `#result` text becomes exactly 'You entered:   spaced  ' (three spaces after the colon and two trailing spaces; the entered text is not trimmed).
        expect(spacedDialogInfo).toEqual({
          type: 'prompt',
          message: 'I am a JS prompt',
          defaultValue: '',
        });
        expect(await result.evaluate((el) => el.textContent)).toBe('You entered:   spaced  ');
      });
    });
  });
});

// From prompt-accept-text.spec.ts
test.describe('prompt-accept-text', () => {
  test.describe('Prompt handling', () => {
    test('@regression JS Prompt accepted with text logs the entered value', async ({ page }) => {
      let result: import('@playwright/test').Locator;
      let dialogCount: 0;
      let dialogInfo: { type: string; message: string; defaultValue: string } | undefined;

      await test.step("Navigate to /javascript_alerts and register `page.once('dialog', ...)` to record properties and call `dialog.accept('...", async () => {
        await page.goto('/javascript_alerts');
        result = page.locator('#result');
        dialogCount = 0;
        dialogInfo = undefined;
        page.once('dialog', async (dialog) => {
          dialogCount++;
          dialogInfo = {
            type: dialog.type(),
            message: dialog.message(),
            defaultValue: dialog.defaultValue(),
          };
          await dialog.accept('hello');
        });

        // expect: `#result` is initially empty.
        await expect(result).toHaveText('');
      });

      await test.step("Click the 'Click for JS Prompt' button.", async () => {
        await page.getByRole('button', { name: 'Click for JS Prompt' }).click();

        // expect: Exactly one dialog fires with type 'prompt', message 'I am a JS prompt' and defaultValue ''.
        expect(dialogCount).toBe(1);
        expect(dialogInfo).toEqual({
          type: 'prompt',
          message: 'I am a JS prompt',
          defaultValue: '',
        });

        // expect: `#result` text becomes exactly 'You entered: hello'.
        await expect(result).toHaveText('You entered: hello');

        // expect: Page URL stays https://the-internet.herokuapp.com/javascript_alerts.
        expect(page.url()).toBe(fullUrl('/javascript_alerts'));
      });
    });
  });
});

// From prompt-dismiss.spec.ts
test.describe('prompt-dismiss', () => {
  test.describe('Prompt handling', () => {
    test('@regression JS Prompt dismissed logs null', async ({ page }) => {
      let result: import('@playwright/test').Locator;
      let dialogCount: 0;
      let dialogInfo: { type: string; message: string; defaultValue: string } | undefined;

      await test.step("Navigate to /javascript_alerts and register `page.once('dialog', ...)` to record properties and call `dialog.dismiss()`.", async () => {
        await page.goto('/javascript_alerts');
        result = page.locator('#result');
        dialogCount = 0;
        dialogInfo = undefined;
        page.once('dialog', async (dialog) => {
          dialogCount++;
          dialogInfo = {
            type: dialog.type(),
            message: dialog.message(),
            defaultValue: dialog.defaultValue(),
          };
          await dialog.dismiss();
        });

        // expect: `#result` is initially empty.
        await expect(result).toHaveText('');
      });

      await test.step("Click the 'Click for JS Prompt' button.", async () => {
        await page.getByRole('button', { name: 'Click for JS Prompt' }).click();

        // expect: Exactly one dialog fires with type 'prompt', message 'I am a JS prompt' and defaultValue ''.
        expect(dialogCount).toBe(1);
        expect(dialogInfo).toEqual({
          type: 'prompt',
          message: 'I am a JS prompt',
          defaultValue: '',
        });

        // expect: `#result` text becomes exactly 'You entered: null'.
        await expect(result).toHaveText('You entered: null');

        // expect: Page URL stays /javascript_alerts.
        expect(page.url()).toBe(fullUrl('/javascript_alerts'));
      });
    });
  });
});

// From prompt-html-markup.spec.ts
test.describe('prompt-html-markup', () => {
  test.describe('Prompt handling', () => {
    test('@regression JS Prompt value is rendered as HTML via innerHTML', async ({ page }) => {
      let result: import('@playwright/test').Locator;
      let dialogInfo: { type: string; message: string; defaultValue: string } | undefined;

      await test.step("Navigate to /javascript_alerts and register `page.once('dialog', ...)` to call `dialog.accept('<b>hi</b> & \"q\"')`.", async () => {
        await page.goto('/javascript_alerts');
        result = page.locator('#result');
        dialogInfo = undefined;
        page.once('dialog', async (dialog) => {
          dialogInfo = {
            type: dialog.type(),
            message: dialog.message(),
            defaultValue: dialog.defaultValue(),
          };
          await dialog.accept('<b>hi</b> & "q"');
        });

        // expect: `#result` is initially empty.
        await expect(result).toHaveText('');
      });

      await test.step("Click the 'Click for JS Prompt' button.", async () => {
        await page.getByRole('button', { name: 'Click for JS Prompt' }).click();

        // expect: The dialog type is 'prompt' with message 'I am a JS prompt' and defaultValue ''.
        expect(dialogInfo).toEqual({
          type: 'prompt',
          message: 'I am a JS prompt',
          defaultValue: '',
        });

        // expect: `#result` textContent is exactly 'You entered: hi & "q"'.
        expect(await result.evaluate((el) => el.textContent)).toBe('You entered: hi & "q"');

        // expect: `#result` innerHTML is exactly `You entered: <b>hi</b> &amp; "q"`.
        expect(await result.evaluate((el) => el.innerHTML)).toBe(
          'You entered: <b>hi</b> &amp; "q"',
        );

        // expect: `#result b` matches exactly one element with text 'hi' (the tags were interpreted, not escaped as text).
        const bold = result.locator('b');
        await expect(bold).toHaveCount(1);
        await expect(bold).toHaveText('hi');
      });
    });
  });
});

// From sequential-dialogs-reload.spec.ts
test.describe('sequential-dialogs-reload', () => {
  test.describe('Sequential dialogs, overwriting and default handling', () => {
    test('@regression Sequential dialogs overwrite the result and reload clears it', async ({
      page,
    }) => {
      let result: import('@playwright/test').Locator;
      let handledTypes: string[];

      await test.step("Navigate to /javascript_alerts and register a persistent `page.on('dialog', ...)` handler that accepts alerts, dismis...", async () => {
        await page.goto('/javascript_alerts');
        result = page.locator('#result');
        handledTypes = [];
        page.on('dialog', async (dialog) => {
          handledTypes.push(dialog.type());
          if (dialog.type() === 'alert') {
            await dialog.accept();
          } else if (dialog.type() === 'confirm') {
            await dialog.dismiss();
          } else {
            await dialog.accept('42');
          }
        });

        // expect: `#result` is initially empty.
        await expect(result).toHaveText('');
      });

      await test.step("Click 'Click for JS Alert'.", async () => {
        await page.getByRole('button', { name: 'Click for JS Alert' }).click();

        // expect: `#result` text is 'You successfully clicked an alert'.
        await expect(result).toHaveText('You successfully clicked an alert');
      });

      await test.step("Click 'Click for JS Confirm'.", async () => {
        await page.getByRole('button', { name: 'Click for JS Confirm' }).click();

        // expect: `#result` text is overwritten to 'You clicked: Cancel'.
        await expect(result).toHaveText('You clicked: Cancel');
      });

      await test.step("Click 'Click for JS Prompt'.", async () => {
        await page.getByRole('button', { name: 'Click for JS Prompt' }).click();

        // expect: `#result` text is overwritten to 'You entered: 42'.
        await expect(result).toHaveText('You entered: 42');
        expect(handledTypes).toEqual(['alert', 'confirm', 'prompt']);
      });

      await test.step('Reload the page (`page.reload()`).', async () => {
        await page.reload();

        // expect: `#result` text is '' and innerHTML is ''.
        await expect(result).toHaveText('');
        expect(await result.evaluate((el) => el.innerHTML)).toBe('');

        // expect: All three buttons are still visible and enabled.
        for (const name of ['Click for JS Alert', 'Click for JS Confirm', 'Click for JS Prompt']) {
          const button = page.getByRole('button', { name });
          await expect(button).toBeVisible();
          await expect(button).toBeEnabled();
        }
      });
    });
  });
});
