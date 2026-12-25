// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../../fixtures/baseTest';

test.describe('Real-Time, Rooms, and Persistence', () => {
  test('Keep different rooms isolated', async ({ openPage }) => {
    let alphaPage: import('@playwright/test').Page;
    let betaPage: import('@playwright/test').Page;

    await test.step('Open Context A on /chat?room=room-alpha and join as "AlphaUser".', async () => {
      ({ page: alphaPage } = await openPage());
      await alphaPage.goto('/chat?room=room-alpha');
      await expect(alphaPage.getByRole('status')).toHaveText('Connected');
      await alphaPage.getByRole('textbox', { name: 'Name' }).fill('AlphaUser');
      await alphaPage.getByRole('button', { name: 'Join' }).click();
    });

    await test.step('Open Context B on /chat?room=room-beta and join as "BetaUser".', async () => {
      ({ page: betaPage } = await openPage());
      await betaPage.goto('/chat?room=room-beta');
      await expect(betaPage.getByRole('status')).toHaveText('Connected');
      await betaPage.getByRole('textbox', { name: 'Name' }).fill('BetaUser');
      await betaPage.getByRole('button', { name: 'Join' }).click();
    });

    await test.step('Send "Alpha only" from AlphaUser.', async () => {
      await alphaPage.getByRole('textbox', { name: 'Message' }).fill('Alpha only');
      await alphaPage.getByRole('button', { name: 'Send' }).click();
      await expect(alphaPage.getByRole('log', { name: 'Messages' })).toContainText(
        'AlphaUser: Alpha only',
      );
      await expect(betaPage.getByRole('log', { name: 'Messages' })).not.toContainText('Alpha only');
    });

    await test.step('Send "Beta only" from BetaUser.', async () => {
      await betaPage.getByRole('textbox', { name: 'Message' }).fill('Beta only');
      await betaPage.getByRole('button', { name: 'Send' }).click();
      await expect(betaPage.getByRole('log', { name: 'Messages' })).toContainText(
        'BetaUser: Beta only',
      );
      await expect(alphaPage.getByRole('log', { name: 'Messages' })).not.toContainText('Beta only');
    });
  });
});
