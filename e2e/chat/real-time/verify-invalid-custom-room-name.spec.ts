// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../../fixtures/baseTest';

test.describe('Real-Time, Rooms, and Persistence', () => {
  test('Verify invalid custom room characters are handled safely', async ({ page }) => {
    await test.step('Navigate to /chat?room=room with an invalid character such as a space or slash, if the URL permits it.', async () => {
      await page.goto('/chat?room=room%20with%20space');
      await expect(page.getByText('Room names are 1 to 64 letters, digits, - or _')).toBeVisible();
    });

    await test.step('Verify that joining and sending remain controlled by the resulting room.', async () => {
      await expect(page.getByRole('textbox', { name: 'Name' })).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Join' })).toHaveCount(0);
      await expect(page.getByRole('textbox', { name: 'Message' })).toHaveCount(0);
    });
  });
});
