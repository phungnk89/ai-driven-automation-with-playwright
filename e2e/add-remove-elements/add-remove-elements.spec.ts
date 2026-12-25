// spec: specs/add-remove-elements.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From add-after-delete.spec.ts
test.describe('add-after-delete', () => {
  test.describe('Add/Remove Elements', () => {
    test('@regression Add again after deleting all elements', async ({ page }) => {
      let addButton: import('@playwright/test').Locator;
      let deleteButtons: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/add_remove_elements/ and verify "Add Element" is visible with no "Dele...', async () => {
        await page.goto('/add_remove_elements/');
        addButton = page.getByRole('button', { name: 'Add Element' });
        deleteButtons = page.getByRole('button', { name: 'Delete' });
        await expect(addButton).toBeVisible();
        await expect(deleteButtons).toHaveCount(0);
      });

      await test.step('Click "Add Element" once, then click the resulting "Delete" button; verify no "Delete" buttons remain.', async () => {
        await addButton.click();
        await expect(deleteButtons).toHaveCount(1);
        await deleteButtons.click();
        await expect(deleteButtons).toHaveCount(0);
      });

      await test.step('Click "Add Element" again and verify exactly one new "Delete" button is visible and "Add Element" remains available.', async () => {
        await addButton.click();
        await expect(deleteButtons).toHaveCount(1);
        await expect(addButton).toBeVisible();
      });
    });
  });
});

// From add-remove-initial-state.spec.ts
test.describe('add-remove-initial-state', () => {
  test.describe('Add/Remove Elements', () => {
    test('@regression Initial page state', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/add_remove_elements/.', async () => {
        await page.goto('/add_remove_elements/');
      });

      await test.step('Verify the page heading "Add/Remove Elements" is visible.', async () => {
        await expect(page.getByRole('heading', { name: 'Add/Remove Elements' })).toBeVisible();
      });

      await test.step('Verify the "Add Element" button is visible.', async () => {
        await expect(page.getByRole('button', { name: 'Add Element' })).toBeVisible();
      });

      await test.step('Verify no "Delete" buttons are present.', async () => {
        await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(0);
      });
    });
  });
});

// From add-remove-multiple-elements.spec.ts
test.describe('add-remove-multiple-elements', () => {
  test.describe('Add/Remove Elements', () => {
    test('@regression Add multiple elements', async ({ page }) => {
      let addButton: import('@playwright/test').Locator;
      let deleteButtons: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/add_remove_elements/ and verify the "Add Element" button is visible an...', async () => {
        await page.goto('/add_remove_elements/');
        addButton = page.getByRole('button', { name: 'Add Element' });
        deleteButtons = page.getByRole('button', { name: 'Delete' });
        await expect(addButton).toBeVisible();
        await expect(deleteButtons).toHaveCount(0);
      });

      await test.step('Click "Add Element" three times.', async () => {
        await addButton.click();
        await addButton.click();
        await addButton.click();
      });

      await test.step('Verify exactly three "Delete" buttons are visible and the "Add Element" button remains visible.', async () => {
        await expect(deleteButtons).toHaveCount(3);
        await expect(addButton).toBeVisible();
      });
    });
  });
});

// From add-remove-reload.spec.ts
test.describe('add-remove-reload', () => {
  test.describe('Add/Remove Elements', () => {
    test('@regression Reload clears generated elements', async ({ page }) => {
      let addButton: import('@playwright/test').Locator;
      let deleteButtons: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/add_remove_elements/ and verify no "Delete" buttons are present.', async () => {
        await page.goto('/add_remove_elements/');
        addButton = page.getByRole('button', { name: 'Add Element' });
        deleteButtons = page.getByRole('button', { name: 'Delete' });
        await expect(deleteButtons).toHaveCount(0);
      });

      await test.step('Click "Add Element" twice and verify exactly two "Delete" buttons are visible.', async () => {
        await addButton.click();
        await addButton.click();
        await expect(deleteButtons).toHaveCount(2);
      });

      await test.step('Reload the page and verify the heading and "Add Element" button are visible and no "Delete" buttons remain.', async () => {
        await page.reload();
        await expect(page.getByRole('heading', { name: 'Add/Remove Elements' })).toBeVisible();
        await expect(addButton).toBeVisible();
        await expect(deleteButtons).toHaveCount(0);
      });
    });
  });
});

// From add-remove-repeated-operations.spec.ts
test.describe('add-remove-repeated-operations', () => {
  test.describe('Add/Remove Elements', () => {
    test('@regression Repeated add and delete operations', async ({ page }) => {
      let addButton: import('@playwright/test').Locator;
      let deleteButtons: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/add_remove_elements/ and verify "Add Element" is visible with no "Dele...', async () => {
        await page.goto('/add_remove_elements/');
        addButton = page.getByRole('button', { name: 'Add Element' });
        deleteButtons = page.getByRole('button', { name: 'Delete' });
        await expect(addButton).toBeVisible();
        await expect(deleteButtons).toHaveCount(0);
      });

      await test.step('Click "Add Element" ten times; verify exactly ten "Delete" buttons are visible and "Add Element" remains available.', async () => {
        for (let i = 0; i < 10; i++) {
          await addButton.click();
        }
        await expect(deleteButtons).toHaveCount(10);
        await expect(addButton).toBeVisible();
      });

      await test.step('Click "Delete" ten times, removing each generated button; verify no "Delete" buttons are present and "Add Element" re...', async () => {
        for (let i = 0; i < 10; i++) {
          await deleteButtons.first().click();
        }
        await expect(deleteButtons).toHaveCount(0);
        await expect(addButton).toBeVisible();
      });
    });
  });
});

// From add-remove-single-element.spec.ts
test.describe('add-remove-single-element', () => {
  test.describe('Add/Remove Elements', () => {
    test('@regression Add one element', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/add_remove_elements/ and verify the "Add Element" button is visible.', async () => {
        await page.goto('/add_remove_elements/');
        await expect(page.getByRole('button', { name: 'Add Element' })).toBeVisible();
      });

      await test.step('Click "Add Element" once.', async () => {
        await page.getByRole('button', { name: 'Add Element' }).click();
      });

      await test.step('Verify exactly one "Delete" button is visible and the "Add Element" button remains visible.', async () => {
        await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(1);
        await expect(page.getByRole('button', { name: 'Add Element' })).toBeVisible();
      });
    });
  });
});

// From delete-all-elements.spec.ts
test.describe('delete-all-elements', () => {
  test.describe('Add/Remove Elements', () => {
    test('@regression Delete all added elements', async ({ page }) => {
      let addButton: import('@playwright/test').Locator;
      let deleteButtons: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/add_remove_elements/ and verify no "Delete" buttons are present.', async () => {
        await page.goto('/add_remove_elements/');
        addButton = page.getByRole('button', { name: 'Add Element' });
        deleteButtons = page.getByRole('button', { name: 'Delete' });
        await expect(deleteButtons).toHaveCount(0);
      });

      await test.step('Click "Add Element" three times and verify exactly three "Delete" buttons are visible.', async () => {
        await addButton.click();
        await addButton.click();
        await addButton.click();
        await expect(deleteButtons).toHaveCount(3);
      });

      await test.step('Click the remaining "Delete" buttons one at a time until none remain; verify no "Delete" buttons are present and "Add...', async () => {
        await deleteButtons.first().click();
        await deleteButtons.first().click();
        await deleteButtons.click();
        await expect(deleteButtons).toHaveCount(0);
        await expect(addButton).toBeVisible();
      });
    });
  });
});

// From delete-one-element.spec.ts
test.describe('delete-one-element', () => {
  test.describe('Add/Remove Elements', () => {
    test('@regression Delete one of several elements', async ({ page }) => {
      let addButton: import('@playwright/test').Locator;
      let deleteButtons: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/add_remove_elements/ and verify no "Delete" buttons are present.', async () => {
        await page.goto('/add_remove_elements/');
        addButton = page.getByRole('button', { name: 'Add Element' });
        deleteButtons = page.getByRole('button', { name: 'Delete' });
        await expect(deleteButtons).toHaveCount(0);
      });

      await test.step('Click "Add Element" three times and verify exactly three "Delete" buttons are visible.', async () => {
        await addButton.click();
        await addButton.click();
        await addButton.click();
        await expect(deleteButtons).toHaveCount(3);
      });

      await test.step('Click one "Delete" button and verify exactly two remain while "Add Element" stays visible.', async () => {
        await deleteButtons.first().click();
        await expect(deleteButtons).toHaveCount(2);
        await expect(addButton).toBeVisible();
      });
    });
  });
});
