// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../../fixtures/baseTest';

test.describe('Chat Page Core and Validation', () => {
  test('Prevent joining with an empty name', async ({ page }) => {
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
