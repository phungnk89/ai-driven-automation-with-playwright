// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../../fixtures/baseTest';

// From broadcast-message-to-same-room.spec.ts
test.describe('broadcast-message-to-same-room', () => {
  test.describe('Real-Time, Rooms, and Persistence', () => {
    test('@regression Broadcast a message to all users in the same room', async ({ openPage }) => {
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
        await expect(page.getByRole('log', { name: 'Messages' })).toContainText(
          'Bob: Shared reply',
        );
        await expect(bobPage.getByRole('log', { name: 'Messages' })).toContainText(
          'Bob: Shared reply',
        );
      });
    });
  });
});

// From chat-messages-are-ephemeral.spec.ts
test.describe('chat-messages-are-ephemeral', () => {
  test.describe('Real-Time, Rooms, and Persistence', () => {
    test('@regression Messages are ephemeral and not restored on reload', async ({ page }) => {
      await test.step('Join a fresh isolated room as "EphemeralUser" and send "Temporary message".', async () => {
        await page.goto('/chat?room=ephemeral-room');
        await expect(page.getByRole('status')).toHaveText('Connected');
        await page.getByRole('textbox', { name: 'Name' }).fill('EphemeralUser');
        await page.getByRole('button', { name: 'Join' }).click();
        await page.getByRole('textbox', { name: 'Message' }).fill('Temporary message');
        await page.getByRole('button', { name: 'Send' }).click();
        await expect(page.getByRole('log', { name: 'Messages' })).toContainText(
          'EphemeralUser: Temporary message',
        );
      });

      await test.step('Reload the page.', async () => {
        await page.reload();
        await expect(page.getByRole('status')).toHaveText('Connected');
        await expect(page.getByRole('textbox', { name: 'Name' })).toBeEnabled();
        await expect(page.getByRole('textbox', { name: 'Message' })).toBeDisabled();
        await expect(page.getByRole('log', { name: 'Messages' })).not.toContainText(
          'Temporary message',
        );
      });
    });
  });
});

// From keep-different-rooms-isolated.spec.ts
test.describe('keep-different-rooms-isolated', () => {
  test.describe('Real-Time, Rooms, and Persistence', () => {
    test('@regression Keep different rooms isolated', async ({ openPage }) => {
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
        await expect(betaPage.getByRole('log', { name: 'Messages' })).not.toContainText(
          'Alpha only',
        );
      });

      await test.step('Send "Beta only" from BetaUser.', async () => {
        await betaPage.getByRole('textbox', { name: 'Message' }).fill('Beta only');
        await betaPage.getByRole('button', { name: 'Send' }).click();
        await expect(betaPage.getByRole('log', { name: 'Messages' })).toContainText(
          'BetaUser: Beta only',
        );
        await expect(alphaPage.getByRole('log', { name: 'Messages' })).not.toContainText(
          'Beta only',
        );
      });
    });
  });
});

// From prevent-chat-html-and-script-execution.spec.ts
test.describe('prevent-chat-html-and-script-execution', () => {
  test.describe('Real-Time, Rooms, and Persistence', () => {
    test('@regression Prevent HTML and script content from executing', async ({ page }) => {
      // 1. Join a fresh isolated room and send text such as <script>alert('chat')</script> and <b>bold</b>.
      await page.goto('/chat?room=xss-safety');
      await expect(page.getByRole('status')).toHaveText('Connected');
      await page.getByRole('textbox', { name: 'Name' }).fill('SafetyUser');
      await page.getByRole('button', { name: 'Join' }).click();

      const messages = page.getByRole('log', { name: 'Messages' });
      await page.getByRole('textbox', { name: 'Message' }).fill("<script>alert('chat')</script>");
      await page.getByRole('button', { name: 'Send' }).click();
      await expect(messages).toContainText("SafetyUser: <script>alert('chat')</script>");

      await page.getByRole('textbox', { name: 'Message' }).fill('<b>bold</b>');
      await page.getByRole('button', { name: 'Send' }).click();
      await expect(messages).toContainText('SafetyUser: <b>bold</b>');
      await expect(page.locator('b')).toHaveCount(0);
    });
  });
});

// From show-chat-join-and-leave-notices.spec.ts
test.describe('show-chat-join-and-leave-notices', () => {
  test.describe('Real-Time, Rooms, and Persistence', () => {
    test('@regression Show join and leave notices', async ({ openPage }) => {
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
        await expect(joinPage.getByRole('log', { name: 'Messages' })).toContainText(
          'LeaveUser left',
        );
      });
    });
  });
});

// From support-unicode-and-punctuation.spec.ts
test.describe('support-unicode-and-punctuation', () => {
  test.describe('Real-Time, Rooms, and Persistence', () => {
    test('@regression Support Unicode and punctuation in names and messages', async ({ page }) => {
      await test.step('Join in a fresh isolated room using a 30-character-compatible name containing Unicode or punctuation, such as "Nguyen...', async () => {
        await page.goto('/chat?room=unicode-room');
        await expect(page.getByRole('status')).toHaveText('Connected');
        await page.getByRole('textbox', { name: 'Name' }).fill('Nguyen Phung');
        await page.getByRole('button', { name: 'Join' }).click();
        await expect(page.getByRole('log', { name: 'Messages' })).toContainText(
          'Nguyen Phung joined',
        );
      });

      await test.step('Send a message containing Unicode, emoji, quotes, and punctuation.', async () => {
        const message = 'Xin chào 👋 "hello" — 你好!';
        await page.getByRole('textbox', { name: 'Message' }).fill(message);
        await page.getByRole('button', { name: 'Send' }).click();
        await expect(page.getByRole('log', { name: 'Messages' })).toContainText(
          `Nguyen Phung: ${message}`,
        );
      });
    });
  });
});

// From verify-invalid-custom-room-name.spec.ts
test.describe('verify-invalid-custom-room-name', () => {
  test.describe('Real-Time, Rooms, and Persistence', () => {
    test('@regression Verify invalid custom room characters are handled safely', async ({
      page,
    }) => {
      await test.step('Navigate to /chat?room=room with an invalid character such as a space or slash, if the URL permits it.', async () => {
        await page.goto('/chat?room=room%20with%20space');
        await expect(
          page.getByText('Room names are 1 to 64 letters, digits, - or _'),
        ).toBeVisible();
      });

      await test.step('Verify that joining and sending remain controlled by the resulting room.', async () => {
        await expect(page.getByRole('textbox', { name: 'Name' })).toHaveCount(0);
        await expect(page.getByRole('button', { name: 'Join' })).toHaveCount(0);
        await expect(page.getByRole('textbox', { name: 'Message' })).toHaveCount(0);
      });
    });
  });
});

// From verify-supported-custom-room-name.spec.ts
test.describe('verify-supported-custom-room-name', () => {
  test.describe('Real-Time, Rooms, and Persistence', () => {
    test('@regression Verify supported custom room names', async ({ page }) => {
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
});
