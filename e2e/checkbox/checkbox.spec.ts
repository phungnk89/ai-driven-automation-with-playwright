import { test, expect } from '../../fixtures/baseTest';

test.describe('Checkbox Functionality', () => {
  test('@smoke @regression should check and uncheck checkboxes', async ({ checkboxPage }) => {
    await test.step('Open the page and verify initial checkbox state', async () => {
      await checkboxPage.goto();
      await expect(checkboxPage.checkbox(0)).not.toBeChecked();
      await expect(checkboxPage.checkbox(1)).toBeChecked();
    });

    await test.step('Check the first checkbox', async () => {
      await checkboxPage.setChecked(0, true);
      await expect(checkboxPage.checkbox(0)).toBeChecked();
    });

    await test.step('Uncheck the first checkbox', async () => {
      await checkboxPage.setChecked(0, false);
      await expect(checkboxPage.checkbox(0)).not.toBeChecked();
    });
  });

  test('@regression should handle multiple checkboxes independently', async ({ checkboxPage }) => {
    await test.step('Open the page and check both checkboxes', async () => {
      await checkboxPage.goto();
      await checkboxPage.setChecked(0, true);
      await checkboxPage.setChecked(1, true);
      await expect(checkboxPage.checkbox(0)).toBeChecked();
      await expect(checkboxPage.checkbox(1)).toBeChecked();
    });

    await test.step('Uncheck only the first checkbox', async () => {
      await checkboxPage.setChecked(0, false);
      await expect(checkboxPage.checkbox(0)).not.toBeChecked();
      await expect(checkboxPage.checkbox(1)).toBeChecked();
    });

    await test.step('Check the already-checked second checkbox', async () => {
      await checkboxPage.setChecked(1, true);
      await expect(checkboxPage.checkbox(1)).toBeChecked();
    });

    await test.step('Uncheck the second checkbox', async () => {
      await checkboxPage.setChecked(1, false);
      await expect(checkboxPage.checkbox(1)).not.toBeChecked();
    });
  });
});
