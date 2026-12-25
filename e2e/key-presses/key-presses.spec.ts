// spec: specs/key-presses.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From digit-and-symbol-keys.spec.ts
test.describe('digit-and-symbol-keys', () => {
  test.describe('Letters, digits and symbols', () => {
    test('@regression Digit, symbol and empty-mapping keys', async ({ page }) => {
      const target = page.locator('#target');
      const result = page.locator('#result');

      await test.step('Navigate to /key_presses and focus `#target`.', async () => {
        await page.goto('/key_presses');
        await target.focus();
      });

      await test.step('Press `0`, then `9`.', async () => {
        await page.keyboard.press('0');

        // expect: After `0`, `#result` shows 'You entered: 0' and `#target` value is '0'.
        await expect(result).toHaveText('You entered: 0');
        await expect(target).toHaveValue('0');

        await page.keyboard.press('9');

        // expect: After `9`, `#result` shows 'You entered: 9' and `#target` value is '09'.
        await expect(result).toHaveText('You entered: 9');
        await expect(target).toHaveValue('09');
      });

      await test.step('Press `Shift+1` and then `$`.', async () => {
        await page.keyboard.press('Shift+1');

        // expect: After `Shift+1`, `#result` shows 'You entered: 1' and `#target` value is '091' (observed behavior in this environment).
        await expect(result).toHaveText('You entered: 1');
        await expect(target).toHaveValue('091');

        await page.keyboard.press('$');

        // expect: After `$`, `#result` shows 'You entered: 4' and `#target` value is '091$'.
        await expect(result).toHaveText('You entered: 4');
        await expect(target).toHaveValue('091$');
      });

      await test.step('Press Space, Comma, Period, Slash, Quote, Backquote, BracketLeft, Backslash and NumpadAdd one at a time.', async () => {
        await page.keyboard.press('Space');

        // expect: Space shows 'You entered: SPACE' and inserts a space in `#target`.
        await expect(result).toHaveText('You entered: SPACE');
        await expect(target).toHaveValue('091$ ');

        await page.keyboard.press('Comma');
        // expect: `#result` shows 'You entered: COMMA' for Comma.
        await expect(result).toHaveText('You entered: COMMA');

        await page.keyboard.press('Period');
        // expect: `#result` shows 'You entered: PERIOD' for Period.
        await expect(result).toHaveText('You entered: PERIOD');

        await page.keyboard.press('Slash');
        // expect: `#result` shows 'You entered: SLASH' for Slash.
        await expect(result).toHaveText('You entered: SLASH');

        await page.keyboard.press('Quote');
        // expect: `#result` shows 'You entered: QUOTE' for Quote.
        await expect(result).toHaveText('You entered: QUOTE');

        await page.keyboard.press('Backquote');
        // expect: `#result` shows 'You entered: BACK_QUOTE' for Backquote.
        await expect(result).toHaveText('You entered: BACK_QUOTE');

        await page.keyboard.press('BracketLeft');
        // expect: `#result` shows 'You entered: OPEN_BRACKET' for BracketLeft.
        await expect(result).toHaveText('You entered: OPEN_BRACKET');

        await page.keyboard.press('Backslash');
        // expect: `#result` shows 'You entered: BACK_SLASH' for Backslash.
        await expect(result).toHaveText('You entered: BACK_SLASH');

        await page.keyboard.press('NumpadAdd');
        // expect: `#result` shows 'You entered: ADD' for NumpadAdd.
        await expect(result).toHaveText('You entered: ADD');
      });

      await test.step("Clear `#target` with `fill('')`, then press `Semicolon`, `Minus` and `Equal` one at a time.", async () => {
        await target.fill('');
        await page.keyboard.press('Semicolon');

        // expect: After Semicolon, `#result` text is exactly 'You entered: ' (trailing space, empty mapped name) and `#target` value is ';'.
        await expect(result).toHaveText('You entered: ');
        await expect(result).toHaveText('You entered: ');
        await expect(target).toHaveValue(';');

        await page.keyboard.press('Minus');

        // expect: After Minus, `#result` text is exactly 'You entered: ' and `#target` value is ';-'.
        await expect(result).toHaveText('You entered: ');
        await expect(result).toHaveText('You entered: ');
        await expect(target).toHaveValue(';-');

        await page.keyboard.press('Equal');

        // expect: After Equal, `#result` text is exactly 'You entered: ' and `#target` value is ';-='.
        await expect(result).toHaveText('You entered: ');
        await expect(result).toHaveText('You entered: ');
        await expect(target).toHaveValue(';-=');
      });
    });
  });
});

// From document-listener-and-fill.spec.ts
test.describe('document-listener-and-fill', () => {
  test.describe('Focus, typing and edge behavior', () => {
    test('@regression Document-level listener fires without focus, and programmatic fill does not', async ({
      page,
    }) => {
      const target = page.locator('#target');
      const result = page.locator('#result');

      await test.step('Navigate to /key_presses.', async () => {
        await page.goto('/key_presses');
      });

      await test.step('Click the page heading (`h3`) so focus leaves any form control, then press `a`.', async () => {
        await page.getByRole('heading', { name: 'Key Presses', level: 3 }).click();
        await page.keyboard.press('a');

        // expect: `#result` shows 'You entered: A'.
        await expect(result).toHaveText('You entered: A');

        // expect: `#target` value remains empty (the key was not typed into the input).
        await expect(target).toHaveValue('');
      });

      await test.step('Press `ArrowDown` with the heading still focused, then press `a` and `b`.', async () => {
        await page.keyboard.press('ArrowDown');

        // expect: After ArrowDown, `#result` shows 'You entered: DOWN'.
        await expect(result).toHaveText('You entered: DOWN');

        await page.keyboard.press('a');
        await page.keyboard.press('b');

        // expect: After `a` then `b`, `#result` shows 'You entered: B' (only the last key is displayed).
        await expect(result).toHaveText('You entered: B');

        // expect: `#target` value is still empty.
        await expect(target).toHaveValue('');
      });

      await test.step("Set `#target` value to 'abc' with `fill('abc')`.", async () => {
        await target.fill('abc');

        // expect: `#target` value is 'abc'.
        await expect(target).toHaveValue('abc');

        // expect: `#result` remains 'You entered: B' because `fill()` does not dispatch keydown events.
        await expect(result).toHaveText('You entered: B');
      });

      await test.step('Focus `#target` and press `x`.', async () => {
        await target.focus();
        await page.keyboard.press('x');

        // expect: `#target` value is 'abcx'.
        await expect(target).toHaveValue('abcx');

        // expect: `#result` shows 'You entered: X'.
        await expect(result).toHaveText('You entered: X');
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Initial state', () => {
    test('@regression Fresh page shows empty input and empty result', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/key_presses.', async () => {
        await page.goto('/key_presses');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Key Presses' is visible.
        await expect(page.getByRole('heading', { name: 'Key Presses', level: 3 })).toBeVisible();

        // expect: The explanatory paragraph about pressing a key is visible.
        await expect(
          page.locator('p', { hasText: 'Press a key and see what you inputted' }),
        ).toBeVisible();

        // expect: Text input `#target` is visible, enabled and has an empty value.
        const target = page.locator('#target');
        await expect(target).toBeVisible();
        await expect(target).toBeEnabled();
        await expect(target).toHaveValue('');

        // expect: `#target` has type 'text'.
        await expect(target).toHaveAttribute('type', 'text');
      });

      await test.step('Read `#result` before any key is pressed.', async () => {
        const result = page.locator('#result');

        // expect: `#result` exists and its text is exactly empty ('').
        await expect(result).toHaveCount(1);
        await expect(result).toHaveText('');
        await expect(result).toHaveText('');

        // expect: The computed color of `#result` is 'rgb(0, 128, 0)'.
        await expect(result).toHaveCSS('color', 'rgb(0, 128, 0)');

        // expect: No text 'You entered:' is visible on the page.
        await expect(page.getByText('You entered:')).toHaveCount(0);
      });

      await test.step('Inspect focus after load.', async () => {
        // expect: The active element is the document body (no input focused by default).
        expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BODY');
      });
    });
  });
});

// From letter-keys.spec.ts
test.describe('letter-keys', () => {
  test.describe('Letters, digits and symbols', () => {
    test('@regression Pressing letter keys reports uppercase key names', async ({ page }) => {
      const target = page.locator('#target');
      const result = page.locator('#result');

      await test.step('Navigate to /key_presses and focus `#target`.', async () => {
        await page.goto('/key_presses');
        await target.focus();
      });

      await test.step('Press the `a` key once.', async () => {
        await page.keyboard.press('a');

        // expect: `#result` shows 'You entered: A'.
        await expect(result).toHaveText('You entered: A');

        // expect: `#target` value is 'a'.
        await expect(target).toHaveValue('a');
      });

      await test.step('Press `Shift+A`.', async () => {
        await page.keyboard.press('Shift+A');

        // expect: `#result` shows 'You entered: A'.
        await expect(result).toHaveText('You entered: A');

        // expect: `#target` value is 'aA'.
        await expect(target).toHaveValue('aA');
      });

      await test.step('Press `b` and then `z`.', async () => {
        await page.keyboard.press('b');

        // expect: After `b`, `#result` shows 'You entered: B' and `#target` value is 'aAb'.
        await expect(result).toHaveText('You entered: B');
        await expect(target).toHaveValue('aAb');

        await page.keyboard.press('z');

        // expect: After `z`, `#result` shows 'You entered: Z' (last key replaces the previous result) and `#target` value is 'aAbz'.
        await expect(result).toHaveText('You entered: Z');
        await expect(target).toHaveValue('aAbz');
      });
    });
  });
});

// From modifier-combos.spec.ts
test.describe('modifier-combos', () => {
  test.describe('Special keys, modifiers and arrows', () => {
    test('@regression Modifiers alone and modifier combinations', async ({ page }) => {
      const target = page.locator('#target');
      const result = page.locator('#result');

      await test.step('Navigate to /key_presses and focus `#target`.', async () => {
        await page.goto('/key_presses');
        await target.focus();
      });

      await test.step('Press `Control`, `Shift`, `Alt` and `Meta` one at a time.', async () => {
        await page.keyboard.press('Control');
        // expect: `#result` shows 'You entered: CONTROL' after Control.
        await expect(result).toHaveText('You entered: CONTROL');

        await page.keyboard.press('Shift');
        // expect: `#result` shows 'You entered: SHIFT' after Shift.
        await expect(result).toHaveText('You entered: SHIFT');

        await page.keyboard.press('Alt');
        // expect: `#result` shows 'You entered: ALT' after Alt.
        await expect(result).toHaveText('You entered: ALT');

        await page.keyboard.press('Meta');
        // expect: `#result` shows 'You entered: WIN' after Meta.
        await expect(result).toHaveText('You entered: WIN');
      });

      await test.step("Clear `#target` with `fill('')` and press `Control+a`.", async () => {
        await target.fill('');
        await page.keyboard.press('Control+a');

        // expect: `#result` shows 'You entered: A' (only the letter is reported, not the combo).
        await expect(result).toHaveText('You entered: A');

        // expect: `#target` value stays empty.
        await expect(target).toHaveValue('');
      });

      await test.step('Clear `#target` before each press, then press `Control+c`, `Control+v`, `Control+z` and `Control+Shift+A` one at a time.', async () => {
        await target.fill('');
        await page.keyboard.press('Control+c');
        // expect: `#result` shows 'You entered: C' after Control+c.
        await expect(result).toHaveText('You entered: C');
        await expect(target).toHaveValue('');

        await target.fill('');
        await page.keyboard.press('Control+v');
        // expect: `#result` shows 'You entered: V' after Control+v.
        await expect(result).toHaveText('You entered: V');
        await expect(target).toHaveValue('');

        await target.fill('');
        await page.keyboard.press('Control+z');
        // expect: `#result` shows 'You entered: Z' after Control+z.
        await expect(result).toHaveText('You entered: Z');
        await expect(target).toHaveValue('');

        await target.fill('');
        await page.keyboard.press('Control+Shift+A');
        // expect: `#result` shows 'You entered: A' after Control+Shift+A.
        await expect(result).toHaveText('You entered: A');
        // expect: `#target` value stays empty after each combo.
        await expect(target).toHaveValue('');
      });

      await test.step('Clear `#target` before each press, then press `Meta+a`, `Alt+a` and `Shift+Tab`.', async () => {
        await target.fill('');
        await page.keyboard.press('Meta+a');
        // expect: `#result` shows 'You entered: A' after Meta+a.
        await expect(result).toHaveText('You entered: A');
        await expect(target).toHaveValue('');

        await target.fill('');
        await page.keyboard.press('Alt+a');
        // expect: `#result` shows 'You entered: A' after Alt+a.
        await expect(result).toHaveText('You entered: A');
        await expect(target).toHaveValue('');

        await target.fill('');
        await page.keyboard.press('Shift+Tab');
        // expect: `#result` shows 'You entered: TAB' after Shift+Tab.
        await expect(result).toHaveText('You entered: TAB');
        // expect: `#target` value stays empty after each combo.
        await expect(target).toHaveValue('');
      });
    });
  });
});

// From reload-resets-state.spec.ts
test.describe('reload-resets-state', () => {
  test.describe('Reload', () => {
    test('@regression Reload clears result and input value', async ({ page }) => {
      const target = page.locator('#target');
      const result = page.locator('#result');

      await test.step('Navigate to /key_presses and press `a`, then `Space`.', async () => {
        await page.goto('/key_presses');
        await target.focus();
        await page.keyboard.press('a');
        await page.keyboard.press('Space');

        // expect: `#result` shows 'You entered: SPACE'.
        await expect(result).toHaveText('You entered: SPACE');

        // expect: `#target` value is 'a '.
        await expect(target).toHaveValue('a ');
      });

      await test.step('Reload the page.', async () => {
        await page.reload();

        // expect: `#result` text is empty.
        await expect(result).toHaveText('');
        await expect(result).toHaveText('');

        // expect: `#target` value is empty.
        await expect(target).toHaveValue('');
      });

      await test.step('Press `F1` after reload.', async () => {
        await page.keyboard.press('F1');

        // expect: `#result` shows 'You entered: F1'.
        await expect(result).toHaveText('You entered: F1');

        // expect: `#target` value remains empty.
        await expect(target).toHaveValue('');
      });
    });
  });
});

// From special-navigation-function-keys.spec.ts
test.describe('special-navigation-function-keys', () => {
  test.describe('Special keys, modifiers and arrows', () => {
    test('@regression Non-printing, navigation, arrow and function keys report mapped names', async ({
      page,
    }) => {
      const target = page.locator('#target');
      const result = page.locator('#result');

      await test.step('Navigate to /key_presses and focus `#target`.', async () => {
        await page.goto('/key_presses');
        await target.focus();
      });

      await test.step('Press `Escape`, `Tab`, `Backspace`, `Delete` and `Insert`.', async () => {
        await page.keyboard.press('Escape');
        // expect: Escape shows 'You entered: ESCAPE'.
        await expect(result).toHaveText('You entered: ESCAPE');

        await page.keyboard.press('Tab');
        // expect: Tab shows 'You entered: TAB'.
        await expect(result).toHaveText('You entered: TAB');

        await page.keyboard.press('Backspace');
        // expect: Backspace shows 'You entered: BACK_SPACE'.
        await expect(result).toHaveText('You entered: BACK_SPACE');

        await page.keyboard.press('Delete');
        // expect: Delete shows 'You entered: DELETE'.
        await expect(result).toHaveText('You entered: DELETE');

        await page.keyboard.press('Insert');
        // expect: Insert shows 'You entered: INSERT'.
        await expect(result).toHaveText('You entered: INSERT');
      });

      await test.step('Press `CapsLock`, `ContextMenu`, `Pause`, `ScrollLock` and `NumLock`.', async () => {
        await page.keyboard.press('CapsLock');
        await page.keyboard.press('ContextMenu');
        await page.keyboard.press('Pause');
        await page.keyboard.press('ScrollLock');
        await page.keyboard.press('NumLock');

        // expect: Each press updates `#result` respectively to 'You entered: CAPS_LOCK', 'You entered: CONTEXT_MENU', 'You entered: PAUSE', 'You entered: SCROLL_LOCK' and 'You entered: NUM_LOCK'.
        await expect(result).toHaveText('You entered: NUM_LOCK');

        // expect: `#target` value remains empty for these keys.
        await expect(target).toHaveValue('');

        // Verify each of those keys individually updates the result.
        for (const [key, expected] of [
          ['CapsLock', 'You entered: CAPS_LOCK'],
          ['ContextMenu', 'You entered: CONTEXT_MENU'],
          ['Pause', 'You entered: PAUSE'],
          ['ScrollLock', 'You entered: SCROLL_LOCK'],
          ['NumLock', 'You entered: NUM_LOCK'],
        ] as const) {
          await page.keyboard.press(key);
          await expect(result).toHaveText(expected);
        }
      });

      await test.step('Press `ArrowLeft`, `ArrowUp`, `ArrowRight` and `ArrowDown` one at a time.', async () => {
        await page.keyboard.press('ArrowLeft');
        // expect: `#result` shows 'You entered: LEFT' after ArrowLeft.
        await expect(result).toHaveText('You entered: LEFT');

        await page.keyboard.press('ArrowUp');
        // expect: `#result` shows 'You entered: UP' after ArrowUp.
        await expect(result).toHaveText('You entered: UP');

        await page.keyboard.press('ArrowRight');
        // expect: `#result` shows 'You entered: RIGHT' after ArrowRight.
        await expect(result).toHaveText('You entered: RIGHT');

        await page.keyboard.press('ArrowDown');
        // expect: `#result` shows 'You entered: DOWN' after ArrowDown.
        await expect(result).toHaveText('You entered: DOWN');
      });

      await test.step('Press `Home`, `End`, `PageUp` and `PageDown`.', async () => {
        await page.keyboard.press('Home');
        // expect: `#result` shows 'You entered: HOME' after Home.
        await expect(result).toHaveText('You entered: HOME');

        await page.keyboard.press('End');
        // expect: `#result` shows 'You entered: END' after End.
        await expect(result).toHaveText('You entered: END');

        await page.keyboard.press('PageUp');
        // expect: `#result` shows 'You entered: PAGE_UP' after PageUp.
        await expect(result).toHaveText('You entered: PAGE_UP');

        await page.keyboard.press('PageDown');
        // expect: `#result` shows 'You entered: PAGE_DOWN' after PageDown.
        await expect(result).toHaveText('You entered: PAGE_DOWN');
      });

      await test.step('Press `F1`, `F2` and `F12` one at a time.', async () => {
        await page.keyboard.press('F1');
        // expect: `#result` shows 'You entered: F1' after F1.
        await expect(result).toHaveText('You entered: F1');

        await page.keyboard.press('F2');
        // expect: `#result` shows 'You entered: F2' after F2.
        await expect(result).toHaveText('You entered: F2');

        await page.keyboard.press('F12');
        // expect: `#result` shows 'You entered: F12' after F12.
        await expect(result).toHaveText('You entered: F12');

        // expect: `#target` value remains empty for all navigation, arrow and function keys.
        await expect(target).toHaveValue('');
      });

      await test.step('Reload the page, focus `#target` and press `Enter` while waiting for the resulting navigation.', async () => {
        await page.reload();
        await expect(page).toHaveURL('/key_presses');
        await page.evaluate(() => {
          window.name = '';
          const resultElement = document.getElementById('result')!;
          const observer = new MutationObserver(() => {
            if (resultElement.textContent === 'You entered: ENTER') {
              window.name = resultElement.textContent;
            }
          });
          observer.observe(resultElement, { childList: true, characterData: true, subtree: true });
        });
        await target.focus();
        await Promise.all([page.waitForURL('/key_presses?'), page.keyboard.press('Enter')]);

        // expect: Before the navigation completes, `#result` shows 'You entered: ENTER'.
        expect(await page.evaluate(() => window.name)).toBe('You entered: ENTER');

        // expect: URL becomes https://the-internet.herokuapp.com/key_presses? (the form submits as GET with no fields).
        await expect(page).toHaveURL('/key_presses?');

        // expect: After the reload finishes, `#result` is empty and `#target` value is empty (transient state is not persisted in the URL).
        await expect(result).toHaveText('');
        await expect(target).toHaveValue('');
      });
    });
  });
});

// From typing-in-target.spec.ts
test.describe('typing-in-target', () => {
  test.describe('Focus, typing and edge behavior', () => {
    test('@regression Typing into the target input updates the result on each keystroke', async ({
      page,
    }) => {
      const target = page.locator('#target');
      const result = page.locator('#result');

      await test.step('Navigate to /key_presses and click `#target`.', async () => {
        await page.goto('/key_presses');
        await target.click();
      });

      await test.step('Type `hello` with the keyboard.', async () => {
        await page.keyboard.type('hello');

        // expect: `#target` value is 'hello'.
        await expect(target).toHaveValue('hello');

        // expect: `#result` shows 'You entered: O' (the final typed character).
        await expect(result).toHaveText('You entered: O');
      });

      await test.step('Press `Backspace` while `#target` is focused.', async () => {
        await page.keyboard.press('Backspace');

        // expect: `#target` value is 'hell'.
        await expect(target).toHaveValue('hell');

        // expect: `#result` shows 'You entered: BACK_SPACE'.
        await expect(result).toHaveText('You entered: BACK_SPACE');
      });

      await test.step("Press `h` via `keyboard.down('h')` and inspect `#result` before sending keyup.", async () => {
        await page.keyboard.down('h');

        // expect: While the key is still down, `#result` already shows 'You entered: H' (updates on keydown).
        await expect(result).toHaveText('You entered: H');

        await page.keyboard.up('h');

        // expect: After `keyboard.up('h')`, `#target` value is 'hellh' and `#result` remains 'You entered: H'.
        await expect(target).toHaveValue('hellh');
        await expect(result).toHaveText('You entered: H');
      });
    });
  });
});

// From unmapped-key-codes.spec.ts
test.describe('unmapped-key-codes', () => {
  test.describe('Focus, typing and edge behavior', () => {
    test('@regression Keys outside the keyboard map yield blank or undefined names', async ({
      page,
    }) => {
      const result = page.locator('#result');

      let dispatchSyntheticKeydown: (which: number) => Promise<void>;

      await test.step('Navigate to /key_presses.', async () => {
        await page.goto('/key_presses');

        dispatchSyntheticKeydown = async (which: number) => {
          await page.evaluate((keyWhich) => {
            const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true });
            Object.defineProperty(event, 'which', { get: () => keyWhich });
            Object.defineProperty(event, 'keyCode', { get: () => keyWhich });
            document.dispatchEvent(event);
          }, which);
        };
      });

      await test.step('Dispatch a synthetic bubbling `keydown` event on `document` whose `which` property is 0.', async () => {
        await dispatchSyntheticKeydown(0);

        // expect: `#result` text is exactly 'You entered: ' (trailing space).
        await expect(result).toHaveText('You entered: ');
        await expect(result).toHaveText('You entered: ');
      });

      await test.step('Dispatch the same event with `which` set to 255.', async () => {
        await dispatchSyntheticKeydown(255);

        // expect: `#result` text is exactly 'You entered: ' (the array contains an empty string at that index).
        await expect(result).toHaveText('You entered: ');
        await expect(result).toHaveText('You entered: ');
      });

      await test.step('Dispatch the same event with `which` set to 256, then with `which` set to 999.', async () => {
        await dispatchSyntheticKeydown(256);

        // expect: After 256, `#result` shows 'You entered: undefined'.
        await expect(result).toHaveText('You entered: undefined');

        await dispatchSyntheticKeydown(999);

        // expect: After 999, `#result` shows 'You entered: undefined'.
        await expect(result).toHaveText('You entered: undefined');
      });
    });
  });
});
