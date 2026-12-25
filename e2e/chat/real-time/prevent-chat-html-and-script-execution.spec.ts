// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../../fixtures/baseTest';

test.describe('Real-Time, Rooms, and Persistence', () => {
  test('Prevent HTML and script content from executing', async ({ page }) => {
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
