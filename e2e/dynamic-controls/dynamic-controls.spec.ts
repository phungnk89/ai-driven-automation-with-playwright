// spec: specs/dynamic-controls.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From add-checkbox.spec.ts
test.describe('add-checkbox', () => {
  test.describe('Dynamic controls behavior', () => {
    test('@regression Add checkbox when removed shows loading then restores it unchecked', async ({
      page,
    }) => {
      const checkboxExample = page.locator('#checkbox-example');
      const button = checkboxExample.locator('button');
      const loading = checkboxExample.locator('#loading');
      const checkboxes = checkboxExample.locator('input[type="checkbox"]');
      const message = checkboxExample.locator('#message');

      await test.step("Navigate to /dynamic_controls and click 'Remove' in #checkbox-example.", async () => {
        await page.goto('/dynamic_controls');
        await button.click();

        // expect: The loading indicator is shown and the button is disabled during the wait.
        await expect(loading).toBeVisible();
        await expect(button).toBeDisabled();
      });

      await test.step("Wait until the button reads 'Add' and the message 'It's gone!' is visible, then click 'Add'.", async () => {
        await expect(button).toHaveText('Add', { timeout: 6000 });
        await expect(message).toHaveText("It's gone!", { timeout: 6000 });
        await button.click();

        // expect: Immediately the 'Add' button becomes disabled.
        await expect(button).toBeDisabled();
        await expect(button).toHaveText('Add');

        // expect: The old 'It's gone!' message is removed.
        await expect(message).toHaveCount(0);

        // expect: A visible #loading element with 'Wait for it...' appears again.
        await expect(loading).toBeVisible();
        await expect(loading).toContainText('Wait for it...');
      });

      await test.step('Wait for the add operation to complete.', async () => {
        // expect: Exactly one checkbox input is present in #checkbox-example and it is unchecked.
        await expect(checkboxes).toHaveCount(1, { timeout: 6000 });
        await expect(checkboxes.first()).not.toBeChecked();

        // expect: Text 'A checkbox' is visible.
        await expect(checkboxExample.getByText('A checkbox')).toBeVisible();

        // expect: The button is re-enabled and reads 'Remove'.
        await expect(button).toBeEnabled({ timeout: 6000 });
        await expect(button).toHaveText('Remove');

        // expect: #message shows 'It's back!' and #loading is hidden.
        await expect(message).toHaveText("It's back!", { timeout: 6000 });
        await expect(loading).toBeHidden();
      });
    });
  });
});

// From checkbox-repeated-cycles.spec.ts
test.describe('checkbox-repeated-cycles', () => {
  test.describe('Dynamic controls behavior', () => {
    test('@regression Checkbox state is not preserved and repeated cycles keep working', async ({
      page,
    }) => {
      const checkboxExample = page.locator('#checkbox-example');
      const button = checkboxExample.locator('button');
      const checkboxes = checkboxExample.locator('input[type="checkbox"]');
      const message = checkboxExample.locator('#message');

      await test.step("Navigate to /dynamic_controls, check the checkbox, then click 'Remove' and wait for completion.", async () => {
        await page.goto('/dynamic_controls');
        await checkboxes.first().check();
        await expect(checkboxes.first()).toBeChecked();
        await button.click();

        // expect: No checkbox input remains and button reads 'Add' with message 'It's gone!'.
        await expect(checkboxes).toHaveCount(0, { timeout: 6000 });
        await expect(button).toHaveText('Add', { timeout: 6000 });
        await expect(message).toHaveText("It's gone!", { timeout: 6000 });
      });

      await test.step("Click 'Add' and wait for completion.", async () => {
        await button.click();

        // expect: Exactly one checkbox input is present and it is unchecked (the previously checked state was lost).
        await expect(checkboxes).toHaveCount(1, { timeout: 6000 });
        await expect(checkboxes.first()).not.toBeChecked();

        // expect: Button reads 'Remove' with message 'It's back!'.
        await expect(button).toHaveText('Remove', { timeout: 6000 });
        await expect(message).toHaveText("It's back!", { timeout: 6000 });
      });

      await test.step('Repeat the Remove then Add cycle once more, waiting for each operation to complete.', async () => {
        await button.click();

        // expect: After Remove: zero checkbox inputs in #checkbox-example, button reads 'Add', message 'It's gone!' (orphan 'A checkbox' text may remain; do not assert its absence).
        await expect(checkboxes).toHaveCount(0, { timeout: 6000 });
        await expect(button).toHaveText('Add', { timeout: 6000 });
        await expect(message).toHaveText("It's gone!", { timeout: 6000 });

        await button.click();

        // expect: After Add: exactly one unchecked checkbox input, button reads 'Remove', message 'It's back!'.
        await expect(checkboxes).toHaveCount(1, { timeout: 6000 });
        await expect(checkboxes.first()).not.toBeChecked();
        await expect(button).toHaveText('Remove', { timeout: 6000 });
        await expect(message).toHaveText("It's back!", { timeout: 6000 });
      });
    });
  });
});

// From disable-input.spec.ts
test.describe('disable-input', () => {
  test.describe('Dynamic controls behavior', () => {
    test('@regression Disable input shows loading then disables it while preserving its value', async ({
      page,
    }) => {
      const inputExample = page.locator('#input-example');
      const button = inputExample.locator('button');
      const loading = inputExample.locator('#loading');
      const message = inputExample.locator('#message');
      const textInput = inputExample.locator('input[type="text"]');

      await test.step("Navigate to /dynamic_controls, click 'Enable' and wait until the input is enabled and the button reads 'Disable'.", async () => {
        await page.goto('/dynamic_controls');
        await button.click();

        // expect: Input is enabled and message 'It's enabled!' is visible.
        await expect(textInput).toBeEnabled({ timeout: 6000 });
        await expect(message).toHaveText("It's enabled!", { timeout: 6000 });
        await expect(button).toHaveText('Disable');
      });

      await test.step("Type 'saved text' into the input, then click 'Disable'.", async () => {
        await textInput.fill('saved text');
        await button.click();

        // expect: Immediately the button becomes disabled and still reads 'Disable'.
        await expect(button).toBeDisabled();
        await expect(button).toHaveText('Disable');

        // expect: The previous message is removed.
        await expect(message).toHaveCount(0);

        // expect: A visible #loading element appears and the input remains enabled during the wait.
        await expect(loading).toBeVisible();
        await expect(textInput).toBeEnabled();
      });

      await test.step('Wait for the disable operation to complete.', async () => {
        // expect: The text input becomes disabled again.
        await expect(textInput).toBeDisabled({ timeout: 6000 });

        // expect: The input value is still 'saved text'.
        await expect(textInput).toHaveValue('saved text');

        // expect: The button is re-enabled and reads 'Enable'.
        await expect(button).toBeEnabled({ timeout: 6000 });
        await expect(button).toHaveText('Enable');

        // expect: #message shows 'It's disabled!' and #loading is hidden.
        await expect(message).toHaveText("It's disabled!", { timeout: 6000 });
        await expect(loading).toBeHidden();
      });
    });
  });
});

// From disabled-during-wait.spec.ts
test.describe('disabled-during-wait', () => {
  test.describe('Dynamic controls behavior', () => {
    test('@regression Buttons are disabled during the wait and ignore repeated clicks', async ({
      page,
    }) => {
      const checkboxExample = page.locator('#checkbox-example');
      const checkboxButton = checkboxExample.locator('button');
      const checkboxLoading = checkboxExample.locator('#loading');
      const inputExample = page.locator('#input-example');
      const inputButton = inputExample.locator('button');
      const textInput = inputExample.locator('input[type="text"]');

      await test.step("Navigate to /dynamic_controls and click 'Remove' in #checkbox-example.", async () => {
        await page.goto('/dynamic_controls');
        await checkboxButton.click();

        // expect: The button is disabled immediately after the click.
        await expect(checkboxButton).toBeDisabled();

        // expect: The visible #loading element appears exactly once.
        await expect(checkboxLoading).toBeVisible();
        await expect(checkboxExample.locator('#loading')).toHaveCount(1);
      });

      await test.step('Attempt to activate the disabled button again immediately (for example via a forced click or keyboard Enter) while th...', async () => {
        // eslint-disable-next-line playwright/no-force-option -- spec explicitly tests forced interaction with a disabled element
        await checkboxButton.click({ force: true });

        // expect: The button remains disabled and the form shows only one #loading element.
        await expect(checkboxButton).toBeDisabled();
        await expect(checkboxExample.locator('#loading')).toHaveCount(1);

        // expect: No additional message or duplicate loading indicator is added.
        await expect(checkboxExample.locator('#message')).toHaveCount(0);
      });

      await test.step('Wait for completion, then verify the final state.', async () => {
        // expect: Checkbox is removed, button reads 'Add' and is enabled, message is 'It's gone!' (only one cycle was performed).
        await expect(checkboxButton).toHaveText('Add', { timeout: 6000 });
        await expect(checkboxButton).toBeEnabled();
        await expect(checkboxExample.locator('input[type="checkbox"]')).toHaveCount(0);
        await expect(checkboxExample.locator('#message')).toHaveText("It's gone!", {
          timeout: 6000,
        });
        await expect(checkboxExample.locator('#loading')).toHaveCount(1);
      });

      await test.step("Click 'Enable' in #input-example and immediately check the button.", async () => {
        await inputButton.click();

        // expect: The 'Enable' button is disabled during the wait and the input stays disabled until the operation completes.
        await expect(inputButton).toBeDisabled();
        await expect(textInput).toBeDisabled();
      });
    });
  });
});

// From enable-input.spec.ts
test.describe('enable-input', () => {
  test.describe('Dynamic controls behavior', () => {
    test('@regression Enable input shows loading then enables the text field', async ({ page }) => {
      const inputExample = page.locator('#input-example');
      const button = inputExample.locator('button');
      const loading = inputExample.locator('#loading');
      const textInput = inputExample.locator('input[type="text"]');

      await test.step("Navigate to /dynamic_controls and click 'Enable' in #input-example.", async () => {
        await page.goto('/dynamic_controls');
        await button.click();

        // expect: Immediately the button becomes disabled and still reads 'Enable'.
        await expect(button).toBeDisabled();
        await expect(button).toHaveText('Enable');

        // expect: A visible #loading element with text 'Wait for it...' and the ajax loader image appears after the button.
        await expect(loading).toBeVisible();
        await expect(loading).toContainText('Wait for it...');
        await expect(loading.locator('img')).toHaveAttribute('src', '/img/ajax-loader.gif');

        // expect: The text input remains disabled during the wait.
        await expect(textInput).toBeDisabled();

        // expect: No #message is shown.
        await expect(inputExample.locator('#message')).toHaveCount(0);
      });

      await test.step('Wait for the enable operation to complete.', async () => {
        // expect: The text input becomes enabled.
        await expect(textInput).toBeEnabled({ timeout: 6000 });

        // expect: The button is re-enabled and reads 'Disable'.
        await expect(button).toBeEnabled({ timeout: 6000 });
        await expect(button).toHaveText('Disable');

        // expect: #message appears with text 'It's enabled!' and #loading is hidden.
        await expect(inputExample.locator('#message')).toHaveText("It's enabled!", {
          timeout: 6000,
        });
        await expect(loading).toBeHidden();
      });

      await test.step("Type 'hello world' into the enabled input.", async () => {
        await textInput.fill('hello world');

        // expect: The input accepts and displays 'hello world'.
        await expect(textInput).toHaveValue('hello world');
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Dynamic controls behavior', () => {
    test('@regression Initial state of both asynchronous forms', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_controls.', async () => {
        await page.goto('/dynamic_controls');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 4 'Dynamic Controls' is visible with the intro paragraph about elements changed asynchronously.
        await expect(
          page.getByRole('heading', { name: 'Dynamic Controls', level: 4 }),
        ).toBeVisible();
        await expect(
          page.getByText(
            'This example demonstrates when elements (e.g., checkbox, input field, etc.) are changed asynchronously.',
          ),
        ).toBeVisible();

        // expect: Subheaders 'Remove/add' and 'Enable/disable' are visible.
        await expect(page.getByRole('heading', { name: 'Remove/add', level: 4 })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Enable/disable', level: 4 })).toBeVisible();

        // expect: Header home link and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
        // The home link on this page is an empty zero-size overlay anchor, so assert it is present with the expected target.
        await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
          'href',
          '/',
        );
        await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
          'aria-label',
          'The Internet: home',
        );
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
      });

      await test.step('Inspect #checkbox-example.', async () => {
        const checkboxExample = page.locator('#checkbox-example');

        // expect: Exactly one checkbox input is present and unchecked.
        const checkbox = checkboxExample.locator('input[type="checkbox"]');
        await expect(checkbox).toHaveCount(1);
        await expect(checkbox).not.toBeChecked();

        // expect: Text 'A checkbox' is visible next to the checkbox.
        await expect(checkboxExample.getByText('A checkbox')).toBeVisible();

        // expect: Button reads 'Remove' and is enabled.
        const removeButton = checkboxExample.getByRole('button', { name: 'Remove' });
        await expect(removeButton).toBeVisible();
        await expect(removeButton).toBeEnabled();

        // expect: No #message and no visible #loading element are present.
        await expect(checkboxExample.locator('#message')).toHaveCount(0);
        await expect(checkboxExample.locator('#loading')).toBeHidden();
      });

      await test.step('Inspect #input-example.', async () => {
        const inputExample = page.locator('#input-example');

        // expect: The text input is present, empty, and disabled.
        const textInput = inputExample.locator('input[type="text"]');
        await expect(textInput).toBeVisible();
        await expect(textInput).toHaveValue('');
        await expect(textInput).toBeDisabled();

        // expect: Button reads 'Enable' and is enabled.
        const enableButton = inputExample.getByRole('button', { name: 'Enable' });
        await expect(enableButton).toBeVisible();
        await expect(enableButton).toBeEnabled();

        // expect: No #message and no visible #loading element are present.
        await expect(inputExample.locator('#message')).toHaveCount(0);
        await expect(inputExample.locator('#loading')).toBeHidden();
      });
    });
  });
});

// From input-repeated-cycles.spec.ts
test.describe('input-repeated-cycles', () => {
  test.describe('Dynamic controls behavior', () => {
    test('@regression Repeated enable/disable cycles preserve the typed value', async ({
      page,
    }) => {
      const inputExample = page.locator('#input-example');
      const button = inputExample.locator('button');
      const message = inputExample.locator('#message');
      const textInput = inputExample.locator('input[type="text"]');

      await test.step("Navigate to /dynamic_controls, enable the input, wait for completion, type 'persist me', disable the input and wait f...", async () => {
        await page.goto('/dynamic_controls');
        await button.click();
        await expect(textInput).toBeEnabled({ timeout: 6000 });
        await textInput.fill('persist me');
        await button.click();

        // expect: Input is disabled with value 'persist me'.
        await expect(textInput).toBeDisabled({ timeout: 6000 });
        await expect(textInput).toHaveValue('persist me');

        // expect: Button reads 'Enable' and message is 'It's disabled!'.
        await expect(button).toHaveText('Enable', { timeout: 6000 });
        await expect(message).toHaveText("It's disabled!", { timeout: 6000 });
      });

      await test.step("Click 'Enable' again and wait for completion.", async () => {
        await button.click();

        // expect: Input is enabled and still contains 'persist me'.
        await expect(textInput).toBeEnabled({ timeout: 6000 });
        await expect(textInput).toHaveValue('persist me');

        // expect: Button reads 'Disable' and message is 'It's enabled!'.
        await expect(button).toHaveText('Disable', { timeout: 6000 });
        await expect(message).toHaveText("It's enabled!", { timeout: 6000 });
      });

      await test.step("Click 'Disable' again and wait for completion.", async () => {
        await button.click();

        // expect: Input is disabled and still contains 'persist me'.
        await expect(textInput).toBeDisabled({ timeout: 6000 });
        await expect(textInput).toHaveValue('persist me');

        // expect: Button reads 'Enable' and message is 'It's disabled!'.
        await expect(button).toHaveText('Enable', { timeout: 6000 });
        await expect(message).toHaveText("It's disabled!", { timeout: 6000 });
      });
    });
  });
});

// From reload-resets-state.spec.ts
test.describe('reload-resets-state', () => {
  test.describe('Dynamic controls behavior', () => {
    test('@regression Reloading the page resets both forms', async ({ page }) => {
      const checkboxExample = page.locator('#checkbox-example');
      const checkboxButton = checkboxExample.locator('button');
      const checkboxMessage = checkboxExample.locator('#message');
      const checkboxes = checkboxExample.locator('input[type="checkbox"]');
      const inputExample = page.locator('#input-example');
      const inputButton = inputExample.locator('button');
      const inputMessage = inputExample.locator('#message');
      const textInput = inputExample.locator('input[type="text"]');

      await test.step("Navigate to /dynamic_controls, remove the checkbox and wait for 'It's gone!', then enable the input, wait for 'It's e...", async () => {
        await page.goto('/dynamic_controls');
        await checkboxButton.click();
        await expect(checkboxMessage).toHaveText("It's gone!", { timeout: 6000 });

        // expect: Checkbox is absent with button 'Add' and message 'It's gone!'.
        await expect(checkboxes).toHaveCount(0);
        await expect(checkboxButton).toHaveText('Add');
        await expect(checkboxMessage).toHaveText("It's gone!");

        await inputButton.click();
        await expect(inputMessage).toHaveText("It's enabled!", { timeout: 6000 });
        await expect(textInput).toBeEnabled({ timeout: 6000 });
        await textInput.fill('temporary');

        // expect: Input is enabled with value 'temporary', button 'Disable' and message 'It's enabled!'.
        await expect(textInput).toBeEnabled();
        await expect(textInput).toHaveValue('temporary');
        await expect(inputButton).toHaveText('Disable');
        await expect(inputMessage).toHaveText("It's enabled!");
      });

      await test.step('Reload the page (page.reload()).', async () => {
        await page.reload();

        // expect: Checkbox input is present again, unchecked, with text 'A checkbox' and button 'Remove'.
        await expect(checkboxes).toHaveCount(1);
        await expect(checkboxes.first()).not.toBeChecked();
        await expect(checkboxExample.getByText('A checkbox')).toBeVisible();
        await expect(checkboxButton).toHaveText('Remove');

        // expect: Input is empty, disabled, with button 'Enable'.
        await expect(textInput).toHaveValue('');
        await expect(textInput).toBeDisabled();
        await expect(inputButton).toHaveText('Enable');

        // expect: No #message is present and no #loading element is visible in either form.
        await expect(page.locator('#message')).toHaveCount(0);
        await expect(page.locator('#loading:visible')).toHaveCount(0);
      });
    });
  });
});

// From remove-checkbox.spec.ts
test.describe('remove-checkbox', () => {
  test.describe('Dynamic controls behavior', () => {
    test('@regression Remove checkbox shows loading then removes it', async ({ page }) => {
      const checkboxExample = page.locator('#checkbox-example');
      const button = checkboxExample.locator('button');
      const loading = checkboxExample.locator('#loading');
      const checkboxes = checkboxExample.locator('input[type="checkbox"]');

      await test.step("Navigate to /dynamic_controls and click the 'Remove' button in #checkbox-example.", async () => {
        await page.goto('/dynamic_controls');
        await button.click();

        // expect: Immediately the button becomes disabled and still reads 'Remove'.
        await expect(button).toBeDisabled();
        await expect(button).toHaveText('Remove');

        // expect: A visible #loading element appears after the button containing text 'Wait for it...' and an img[src='/img/ajax-loader.gif'].
        await expect(loading).toBeVisible();
        await expect(loading).toContainText('Wait for it...');
        await expect(loading.locator('img')).toHaveAttribute('src', '/img/ajax-loader.gif');

        // expect: The checkbox is still present during the wait.
        await expect(checkboxes).toHaveCount(1);

        // expect: No #message is shown.
        await expect(checkboxExample.locator('#message')).toHaveCount(0);
      });

      await test.step('Wait for the asynchronous change to complete (within ~3 seconds).', async () => {
        // expect: The checkbox input is removed from the form (zero checkbox inputs in #checkbox-example).
        await expect(checkboxes).toHaveCount(0, { timeout: 6000 });

        // expect: The button is re-enabled and now reads 'Add'.
        await expect(button).toBeEnabled({ timeout: 6000 });
        await expect(button).toHaveText('Add');

        // expect: A #message element appears with text 'It's gone!'.
        await expect(checkboxExample.locator('#message')).toHaveText("It's gone!", {
          timeout: 6000,
        });

        // expect: #loading is hidden (not visible).
        await expect(loading).toBeHidden();
      });
    });
  });
});
