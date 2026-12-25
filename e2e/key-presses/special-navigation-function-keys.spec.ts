// spec: specs/key-presses.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Special keys, modifiers and arrows', () => {
  test('Non-printing, navigation, arrow and function keys report mapped names', async ({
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
