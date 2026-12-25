// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../../fixtures/baseTest';

test.describe('Real-Time, Rooms, and Persistence', () => {
  test('Show join and leave notices', async ({ openPage }) => {
    let joinPage: import('@playwright/test').Page;
    let leaveContext: import('@playwright/test').BrowserContext;
    let leavePage: import('@playwright/test').Page;

    await test.step('Open two independent contexts in the same isolated room and join as "JoinUser" then "LeaveUser".', async () => {
      ({ page: joinPage } = await openPage());
      await joinPage.goto('/chat?room=leave-notice');
      await expect(joinPage.getByRole('status')).toHaveText('Connected');
      await joinPage.getByRole('textbox', { name: 'Name' }).fill('JoinUser');
      await joinPage.getByRole('button', { name: 'Join' }).click();

      ({ context: leaveContext, page: leavePage } = await openPage());
      await leavePage.goto('/chat?room=leave-notice');
      await expect(leavePage.getByRole('status')).toHaveText('Connected');
      await leavePage.getByRole('textbox', { name: 'Name' }).fill('LeaveUser');
      await leavePage.getByRole('button', { name: 'Join' }).click();
      await expect(joinPage.getByRole('log', { name: 'Messages' })).toContainText(
        'LeaveUser joined',
      );
    });

    await test.step("In LeaveUser's context, reload or close the tab to end that user's session.", async () => {
      await leaveContext.close();
      await expect(joinPage.getByRole('log', { name: 'Messages' })).toContainText('LeaveUser left');
    });
  });
});
