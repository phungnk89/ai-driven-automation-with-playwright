// spec: specs/inputs.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Validation and edge cases', () => {
  test('Arrow key stepping and mouse wheel changes', async ({ page }) => {
    let input: import('@playwright/test').Locator;

    await test.step('Navigate to /inputs, focus the empty input and press ArrowUp, ArrowUp, ArrowDown.', async () => {
      await page.goto('/inputs');
      input = page.locator('input[type="number"]');
      await input.focus();
      await page.keyboard.press('ArrowUp');

      // expect: First ArrowUp sets value '1'; second ArrowUp sets value '2'; ArrowDown sets value '1'.
      await expect(input).toHaveValue('1');
      await page.keyboard.press('ArrowUp');
      await expect(input).toHaveValue('2');
      await page.keyboard.press('ArrowDown');
      await expect(input).toHaveValue('1');
    });

    await test.step("Fill '2.5' and press ArrowUp; then fill '2.5' and press ArrowDown.", async () => {
      await input.fill('2.5');
      await page.keyboard.press('ArrowUp');

      // expect: ArrowUp yields '3' (rounded up to the next step).
      await expect(input).toHaveValue('3');

      await input.fill('2.5');
      await page.keyboard.press('ArrowDown');

      // expect: ArrowDown yields '2' (rounded down to the step).
      await expect(input).toHaveValue('2');
    });

    await test.step("Fill '1e2' and press ArrowUp.", async () => {
      await input.fill('1e2');
      await page.keyboard.press('ArrowUp');

      // expect: Value becomes '101'.
      await expect(input).toHaveValue('101');
    });

    await test.step("Fill '0' and press ArrowDown; fill '0.5' and press ArrowUp; fill '-1' and press ArrowDown.", async () => {
      await input.fill('0');
      await page.keyboard.press('ArrowDown');

      // expect: Values become '-1', '1' and '-2' respectively.
      await expect(input).toHaveValue('-1');

      await input.fill('0.5');
      await page.keyboard.press('ArrowUp');
      await expect(input).toHaveValue('1');

      await input.fill('-1');
      await page.keyboard.press('ArrowDown');
      await expect(input).toHaveValue('-2');
    });

    await test.step("Fill '5' (input remains focused), move the mouse over the input and call `page.mouse.wheel(0, 100)`.", async () => {
      await input.fill('5');
      await expect(input).toHaveValue('5');
      const box = await input.boundingBox();
      expect(box).not.toBeNull();
      await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
      await page.mouse.wheel(0, 100);

      // expect: The value changes to '4' (wheel over the focused number input steps the value).
      await expect(input).toHaveValue('4');
    });
  });
});
