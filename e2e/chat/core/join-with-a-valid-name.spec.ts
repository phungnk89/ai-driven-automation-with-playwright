// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../../fixtures/baseTest';

test.describe('Chat Page Core and Validation', () => {
  test('Join with a valid name', async ({ page }) => {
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
