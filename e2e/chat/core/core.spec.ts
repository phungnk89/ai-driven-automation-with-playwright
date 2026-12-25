// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../../fixtures/baseTest';

// From enforce-30-character-name-boundary.spec.ts
test.describe('enforce-30-character-name-boundary', () => {
  test.describe('Chat Page Core and Validation', () => {
    test('@regression Enforce 30-character name boundary', async ({ page }) => {
      await test.step('Enter exactly 30 characters in Name and attempt to join.', async () => {
        await page.goto('/chat?room=name-boundary');
        await expect(page.getByRole('status')).toHaveText('Connected');
        const exactly30 = '123456789012345678901234567890';
        await page.getByRole('textbox', { name: 'Name' }).fill(exactly30);
        await page.getByRole('button', { name: 'Join' }).click();
        await expect(page.getByRole('log', { name: 'Messages' })).toContainText(
          `${exactly30} joined`,
        );
      });

      await test.step('Use a separate fresh session and enter 31 characters, then attempt to join.', async () => {
        await page.goto('/chat?room=name-over-boundary');
        await expect(page.getByRole('status')).toHaveText('Connected');
        const over30 = '1234567890123456789012345678901';
        const name = page.getByRole('textbox', { name: 'Name' });
        await name.fill(over30);
        expect((await name.inputValue()).length).toBeLessThanOrEqual(31);
        await page.getByRole('button', { name: 'Join' }).click();
        await expect(page.getByRole('log', { name: 'Messages' })).not.toContainText(' joined');
      });
    });
  });
});

// From enforce-500-character-message-boundary.spec.ts
test.describe('enforce-500-character-message-boundary', () => {
  test.describe('Chat Page Core and Validation', () => {
    test('@regression Enforce 500-character message boundary', async ({ page }) => {
      let message: import('@playwright/test').Locator;

      await test.step('Join a fresh lobby session.', async () => {
        await page.goto('/chat?room=message-boundary');
        await expect(page.getByRole('status')).toHaveText('Connected');
        await page.getByRole('textbox', { name: 'Name' }).fill('BoundaryUser');
        await page.getByRole('button', { name: 'Join' }).click();
      });

      await test.step('Enter exactly 500 characters and send.', async () => {
        message = page.getByRole('textbox', { name: 'Message' });
        const exactly500 = 'x'.repeat(500);
        await message.fill(exactly500);
        await page.getByRole('button', { name: 'Send' }).click();
        await expect(page.getByRole('log', { name: 'Messages' })).toContainText(
          `BoundaryUser: ${exactly500}`,
        );
      });

      await test.step('Use a separate fresh session and enter 501 characters, then attempt to send.', async () => {
        await page.goto('/chat?room=message-over-boundary');
        await expect(page.getByRole('status')).toHaveText('Connected');
        await page.getByRole('textbox', { name: 'Name' }).fill('OverBoundary');
        await page.getByRole('button', { name: 'Join' }).click();
        await message.fill('y'.repeat(501));
        await page.getByRole('button', { name: 'Send' }).click();
        await expect(page.getByRole('log', { name: 'Messages' })).not.toContainText(
          'OverBoundary: ' + 'y'.repeat(501),
        );
      });
    });
  });
});

// From fresh-page-and-connection-status.spec.ts
test.describe('fresh-page-and-connection-status', () => {
  test.describe('Chat Page Core and Validation', () => {
    test('@regression Fresh page and connection status', async ({ page }) => {
      await test.step('Navigate directly to https://the-internet.herokuapp.com/chat.', async () => {
        await page.goto('/chat');
        await expect(page.getByRole('heading', { name: 'Chat' })).toBeVisible();
        await expect(page.locator('#room')).toHaveText('lobby');
        await expect(page.getByRole('status')).toHaveText('Connected');
        await expect(page.getByRole('textbox', { name: 'Name' })).toBeEnabled();
        await expect(page.getByRole('button', { name: 'Join' })).toBeEnabled();
        await expect(page.getByRole('textbox', { name: 'Message' })).toBeDisabled();
        await expect(page.getByRole('button', { name: 'Send' })).toBeDisabled();
      });

      await test.step('Wait for the connection status and refresh the page once.', async () => {
        await page.reload();
        await expect(page.getByRole('status')).toHaveText('Connected');
        await expect(page.getByRole('textbox', { name: 'Name' })).toBeEnabled();
        await expect(page.getByRole('button', { name: 'Join' })).toBeEnabled();
        await expect(page.getByRole('log', { name: 'Messages' })).not.toContainText(/joined|: /);
      });
    });
  });
});

// From join-with-a-valid-name.spec.ts
test.describe('join-with-a-valid-name', () => {
  test.describe('Chat Page Core and Validation', () => {
    test('@regression Join with a valid name', async ({ page }) => {
      let name: 'abcdefghijklmnopqrstuvwxyzABCD';

      await test.step('On a fresh lobby page, enter 30-character name "abcdefghijklmnopqrstuvwxyzABCD" in Name.', async () => {
        await page.goto('/chat');
        await expect(page.getByRole('status')).toHaveText('Connected');
        name = 'abcdefghijklmnopqrstuvwxyzABCD';
        await page.getByRole('textbox', { name: 'Name' }).fill(name);
        await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue(name);
      });

      await test.step('Click Join.', async () => {
        await page.getByRole('button', { name: 'Join' }).click();
        await expect(page.getByRole('textbox', { name: 'Name' })).toBeDisabled();
        await expect(page.getByRole('button', { name: 'Join' })).toBeDisabled();
        await expect(page.getByRole('textbox', { name: 'Message' })).toBeEnabled();
        await expect(page.getByRole('button', { name: 'Send' })).toBeEnabled();
        await expect(page.getByRole('log', { name: 'Messages' })).toContainText(`${name} joined`);
      });
    });
  });
});

// From prevent-empty-whitespace-messages.spec.ts
test.describe('prevent-empty-whitespace-messages', () => {
  test.describe('Chat Page Core and Validation', () => {
    test('@regression Prevent sending empty or whitespace-only messages', async ({ page }) => {
      let messages: import('@playwright/test').Locator;
      let message: import('@playwright/test').Locator;

      await test.step('Join a fresh lobby session.', async () => {
        await page.goto('/chat?room=message-validation');
        await expect(page.getByRole('status')).toHaveText('Connected');
        await page.getByRole('textbox', { name: 'Name' }).fill('ValidationUser');
        await page.getByRole('button', { name: 'Join' }).click();

        messages = page.getByRole('log', { name: 'Messages' });
        message = page.getByRole('textbox', { name: 'Message' });
      });

      await test.step('Leave Message empty and activate Send.', async () => {
        await page.getByRole('button', { name: 'Send' }).click();
        await expect(messages).not.toContainText('ValidationUser: ');
      });

      await test.step('Enter only spaces and activate Send.', async () => {
        await message.fill('   ');
        await page.getByRole('button', { name: 'Send' }).click();
        await expect(messages).not.toContainText('ValidationUser:    ');
        await expect(message).toBeEnabled();
      });
    });
  });
});

// From prevent-joining-with-empty-name.spec.ts
test.describe('prevent-joining-with-empty-name', () => {
  test.describe('Chat Page Core and Validation', () => {
    test('@regression Prevent joining with an empty name', async ({ page }) => {
      // 1. On a fresh lobby page, leave Name empty and click Join.
      await page.goto('/chat');
      await expect(page.getByRole('status')).toHaveText('Connected');
      const name = page.getByRole('textbox', { name: 'Name' });
      await expect(name).toHaveValue('');
      await page.getByRole('button', { name: 'Join' }).click();

      await expect(page.getByRole('textbox', { name: 'Message' })).toBeDisabled();
      await expect(page.getByRole('button', { name: 'Send' })).toBeDisabled();
      await expect(page.getByRole('log', { name: 'Messages' })).not.toContainText(/joined/);
      await expect(name).toBeEnabled();
    });
  });
});

// From prevent-joining-with-whitespace-name.spec.ts
test.describe('prevent-joining-with-whitespace-name', () => {
  test.describe('Chat Page Core and Validation', () => {
    test('@regression Prevent joining with whitespace-only name', async ({ page }) => {
      // 1. On a fresh lobby page, enter spaces in Name and click Join.
      await page.goto('/chat');
      await expect(page.getByRole('status')).toHaveText('Connected');
      const name = page.getByRole('textbox', { name: 'Name' });
      await name.fill('   ');
      await page.getByRole('button', { name: 'Join' }).click();

      await expect(page.getByRole('textbox', { name: 'Message' })).toBeDisabled();
      await expect(page.getByRole('button', { name: 'Send' })).toBeDisabled();
      await expect(page.getByRole('log', { name: 'Messages' })).not.toContainText(/joined/);
      await expect(name).toBeEnabled();
    });
  });
});

// From send-message-by-keyboard.spec.ts
test.describe('send-message-by-keyboard', () => {
  test.describe('Chat Page Core and Validation', () => {
    test('@regression Send a message by keyboard', async ({ page }) => {
      let message: import('@playwright/test').Locator;

      await test.step('Join with name "KeyboardUser".', async () => {
        await page.goto('/chat?room=keyboard-send');
        await expect(page.getByRole('status')).toHaveText('Connected');
        await page.getByRole('textbox', { name: 'Name' }).fill('KeyboardUser');
        await page.getByRole('button', { name: 'Join' }).click();
        message = page.getByRole('textbox', { name: 'Message' });
        await expect(message).toBeEnabled();
      });

      await test.step('Enter "Sent with Enter" and press Enter.', async () => {
        await message.fill('Sent with Enter');
        await message.press('Enter');
        await expect(page.getByRole('log', { name: 'Messages' })).toContainText(
          'KeyboardUser: Sent with Enter',
        );
        await expect(message).toHaveValue('');
      });
    });
  });
});

// From send-normal-message.spec.ts
test.describe('send-normal-message', () => {
  test.describe('Chat Page Core and Validation', () => {
    test('@regression Send a normal message after joining', async ({ page }) => {
      let message: import('@playwright/test').Locator;

      await test.step('Join a fresh lobby session with name "Alice".', async () => {
        await page.goto('/chat?room=normal-message');
        await expect(page.getByRole('status')).toHaveText('Connected');
        await page.getByRole('textbox', { name: 'Name' }).fill('Alice');
        await page.getByRole('button', { name: 'Join' }).click();
        await expect(page.getByRole('textbox', { name: 'Message' })).toBeEnabled();
      });

      await test.step('Enter "Hello from Alice" and click Send.', async () => {
        message = page.getByRole('textbox', { name: 'Message' });
        await message.fill('Hello from Alice');
        await page.getByRole('button', { name: 'Send' }).click();
        await expect(page.getByRole('log', { name: 'Messages' })).toContainText(
          'Alice: Hello from Alice',
        );
        await expect(message).toHaveValue('');
        await expect(page.getByRole('button', { name: 'Send' })).toBeEnabled();
      });

      await test.step('Send another short message.', async () => {
        await message.fill('Second message');
        await page.getByRole('button', { name: 'Send' }).click();
        const messages = page.getByRole('log', { name: 'Messages' });
        await expect(messages).toContainText('Alice: Hello from Alice');
        await expect(messages).toContainText('Alice: Second message');
      });
    });
  });
});
