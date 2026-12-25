// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../../fixtures/baseTest';

test.describe('Chat Page Core and Validation', () => {
  test('Enforce 30-character name boundary', async ({ page }) => {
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
