// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../../fixtures/baseTest';

test.describe('Chat Page Core and Validation', () => {
  test('Fresh page and connection status', async ({ page }) => {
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
