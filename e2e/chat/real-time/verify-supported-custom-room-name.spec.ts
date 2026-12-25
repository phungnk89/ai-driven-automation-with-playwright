// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../../fixtures/baseTest';

test.describe('Real-Time, Rooms, and Persistence', () => {
  test('Verify supported custom room names', async ({ page }) => {
    await test.step('Open /chat?room=room-1_Test and wait for Connected.', async () => {
      await page.goto('/chat?room=room-1_Test');
      await expect(page.getByRole('status')).toHaveText('Connected');
      await expect(page.getByText('room-1_Test', { exact: true })).toBeVisible();
      await expect(page.getByRole('textbox', { name: 'Name' })).toBeEnabled();
    });

    await test.step('Join as "RoomTester" and send "Room works".', async () => {
      await page.getByRole('textbox', { name: 'Name' }).fill('RoomTester');
      await page.getByRole('button', { name: 'Join' }).click();
      await page.getByRole('textbox', { name: 'Message' }).fill('Room works');
      await page.getByRole('button', { name: 'Send' }).click();
      await expect(page.getByRole('log', { name: 'Messages' })).toContainText(
        'RoomTester: Room works',
      );
      await expect(page.getByText('room-1_Test', { exact: true })).toBeVisible();
    });
  });
});
