// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../../fixtures/baseTest';

test.describe('Real-Time, Rooms, and Persistence', () => {
  test('Broadcast a message to all users in the same room', async ({ openPage }) => {
    let page: import('@playwright/test').Page;
    let bobPage: import('@playwright/test').Page;

    await test.step('Open one browser context on /chat?room=shared-room and join as "Alice".', async () => {
      ({ page } = await openPage());
      await page.goto('/chat?room=shared-room');
      await expect(page.getByRole('status')).toHaveText('Connected');
      await page.getByRole('textbox', { name: 'Name' }).fill('Alice');
      await page.getByRole('button', { name: 'Join' }).click();
      await expect(page.getByRole('log', { name: 'Messages' })).toContainText('Alice joined');
    });

    await test.step('Open a second independent browser context on the same room URL and join as "Bob".', async () => {
      ({ page: bobPage } = await openPage());
      await bobPage.goto('/chat?room=shared-room');
      await expect(bobPage.getByRole('status')).toHaveText('Connected');
      await bobPage.getByRole('textbox', { name: 'Name' }).fill('Bob');
      await bobPage.getByRole('button', { name: 'Join' }).click();
      await expect(page.getByRole('log', { name: 'Messages' })).toContainText('Bob joined');
    });

    await test.step('In Alice\'s tab, send "Shared hello".', async () => {
      await page.getByRole('textbox', { name: 'Message' }).fill('Shared hello');
      await page.getByRole('button', { name: 'Send' }).click();
      await expect(page.getByRole('log', { name: 'Messages' })).toContainText(
        'Alice: Shared hello',
      );
      await expect(bobPage.getByRole('log', { name: 'Messages' })).toContainText(
        'Alice: Shared hello',
      );
    });

    await test.step('In Bob\'s tab, send "Shared reply".', async () => {
      await bobPage.getByRole('textbox', { name: 'Message' }).fill('Shared reply');
      await bobPage.getByRole('button', { name: 'Send' }).click();
      await expect(page.getByRole('log', { name: 'Messages' })).toContainText('Bob: Shared reply');
      await expect(bobPage.getByRole('log', { name: 'Messages' })).toContainText(
        'Bob: Shared reply',
      );
    });
  });
});
