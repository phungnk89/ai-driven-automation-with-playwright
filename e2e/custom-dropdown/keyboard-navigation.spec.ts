// spec: specs/custom-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Custom Dropdown', () => {
  test('Arrow navigation skips the disabled option and wraps', async ({ page }) => {
    const combo = page.getByRole('combobox', { name: 'Fruit' });
    const result = page.locator('#result');
    const optionIds = [
      'fruit-apple',
      'fruit-banana',
      'fruit-cherry',
      'fruit-mango',
      'fruit-orange',
    ];

    const expectCurrent = async (currentId: string | null) => {
      for (const id of optionIds) {
        const option = page.locator(`#${id}`);
        if (id === currentId) {
          await expect(option).toHaveClass(/\bcurrent\b/);
        } else {
          await expect(option).not.toHaveClass(/\bcurrent\b/);
        }
      }
    };

    const expectNoSelection = async () => {
      for (const id of optionIds) {
        await expect(page.locator(`#${id}`)).toHaveAttribute('aria-selected', 'false');
      }
    };

    await test.step('Navigate to /custom_dropdown, focus the combobox, and press ArrowDown to open the listbox.', async () => {
      await page.goto('/custom_dropdown');
      await combo.focus();
      await page.keyboard.press('ArrowDown');

      // expect: The combobox has aria-activedescendant="fruit-apple" and Apple has class current.
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');
      await expectCurrent('fruit-apple');
    });

    await test.step('Press ArrowDown six times, checking aria-activedescendant after each press.', async () => {
      const downSequence = [
        'fruit-banana',
        'fruit-mango',
        'fruit-orange',
        'fruit-apple',
        'fruit-banana',
        'fruit-mango',
      ];
      const recordedDown: string[] = [];
      for (const expectedId of downSequence) {
        await page.keyboard.press('ArrowDown');
        recordedDown.push((await combo.getAttribute('aria-activedescendant')) ?? '');

        // expect: The six active options in order are fruit-banana, fruit-mango, fruit-orange, fruit-apple, fruit-banana, fruit-mango (Cherry is skipped and navigation wraps from Orange back to Apple).
        await expect(combo).toHaveAttribute('aria-activedescendant', expectedId);

        // expect: After each press, the active option (and only that option) has class current.
        await expectCurrent(expectedId);

        // expect: fruit-cherry never becomes aria-activedescendant and never has class current.
        await expect(combo).not.toHaveAttribute('aria-activedescendant', 'fruit-cherry');
        await expect(page.locator('#fruit-cherry')).not.toHaveClass(/\bcurrent\b/);

        // expect: No option has aria-selected="true", the combobox text stays "Choose a fruit", and #result stays "Selected: nothing".
        await expectNoSelection();
        await expect(combo).toHaveText('Choose a fruit');
        await expect(result).toHaveText('Selected: nothing');
      }
      expect(recordedDown).toEqual(downSequence);
      expect(recordedDown).not.toContain('fruit-cherry');
    });

    await test.step('With aria-activedescendant="fruit-mango", press ArrowUp three times.', async () => {
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-mango');
      const upSequence = ['fruit-banana', 'fruit-apple', 'fruit-orange'];
      const recordedUp: string[] = [];
      for (const expectedId of upSequence) {
        await page.keyboard.press('ArrowUp');
        const active = await combo.getAttribute('aria-activedescendant');
        recordedUp.push(active ?? '');

        // expect: The three active options in order are fruit-banana, fruit-apple, fruit-orange (Cherry is skipped and navigation wraps from Apple back to Orange).
        await expect(combo).toHaveAttribute('aria-activedescendant', expectedId);
        await expectCurrent(expectedId);

        // expect: No option has aria-selected="true", the combobox text stays "Choose a fruit", and #result stays "Selected: nothing".
        await expectNoSelection();
        await expect(combo).toHaveText('Choose a fruit');
        await expect(result).toHaveText('Selected: nothing');
      }
      expect(recordedUp).toEqual(upSequence);
    });

    await test.step('Press ArrowDown twenty more times, recording aria-activedescendant after each press.', async () => {
      const recordedMore: string[] = [];
      for (let i = 0; i < 20; i++) {
        await page.keyboard.press('ArrowDown');
        const active = await combo.getAttribute('aria-activedescendant');
        recordedMore.push(active ?? '');

        // expect: fruit-cherry is never recorded as aria-activedescendant and never gains class current.
        await expect(combo).not.toHaveAttribute('aria-activedescendant', 'fruit-cherry');
        await expect(page.locator('#fruit-cherry')).not.toHaveClass(/\bcurrent\b/);
      }

      // expect: Every recorded value is one of fruit-apple, fruit-banana, fruit-mango, fruit-orange.
      expect(recordedMore).toHaveLength(20);
      for (const active of recordedMore) {
        expect(['fruit-apple', 'fruit-banana', 'fruit-mango', 'fruit-orange']).toContain(active);
      }
      expect(recordedMore).not.toContain('fruit-cherry');
      await expect(page.locator('#fruit-cherry')).not.toHaveClass(/\bcurrent\b/);
    });
  });
});
