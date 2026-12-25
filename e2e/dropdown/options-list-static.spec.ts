// spec: specs/dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page structure and state', () => {
  test('Option list stays static and unchanged by selection', async ({ page }) => {
    let readOptions: () => Promise<{ value: string; text: string; disabled: boolean }[]>;
    let options: { value: string; text: string; disabled: boolean }[];

    await test.step('Navigate to /dropdown and record all option values, texts and disabled flags.', async () => {
      await page.goto('/dropdown');
      readOptions = () =>
        page.locator('#dropdown option').evaluateAll((els) =>
          els.map((el) => ({
            value: (el as HTMLOptionElement).value,
            text: el.textContent?.trim(),
            disabled: (el as HTMLOptionElement).disabled,
          })),
        );

      options = await readOptions();
      // expect: Exactly 3 options exist: ('', 'Please select an option', disabled), ('1', 'Option 1', enabled), ('2', 'Option 2', enabled).
      expect(options).toEqual([
        { value: '', text: 'Please select an option', disabled: true },
        { value: '1', text: 'Option 1', disabled: false },
        { value: '2', text: 'Option 2', disabled: false },
      ]);
    });

    await test.step('Select Option 1, then Option 2, then reload and record the options again.', async () => {
      await page.selectOption('#dropdown', '1');
      options = await readOptions();
      // expect: After each action the option count is still 3 and the values, texts and disabled flags are unchanged.
      expect(options).toHaveLength(3);
      expect(options).toEqual([
        { value: '', text: 'Please select an option', disabled: true },
        { value: '1', text: 'Option 1', disabled: false },
        { value: '2', text: 'Option 2', disabled: false },
      ]);

      await page.selectOption('#dropdown', '2');
      options = await readOptions();
      expect(options).toHaveLength(3);
      expect(options).toEqual([
        { value: '', text: 'Please select an option', disabled: true },
        { value: '1', text: 'Option 1', disabled: false },
        { value: '2', text: 'Option 2', disabled: false },
      ]);

      await page.reload();
      options = await readOptions();
      expect(options).toHaveLength(3);
      expect(options).toEqual([
        { value: '', text: 'Please select an option', disabled: true },
        { value: '1', text: 'Option 1', disabled: false },
        { value: '2', text: 'Option 2', disabled: false },
      ]);

      // expect: No new options are added and the placeholder stays disabled throughout.
      await expect(page.locator('#dropdown option')).toHaveCount(3);
      await expect(page.locator('#dropdown option[value=""]')).toBeDisabled();
    });
  });
});
