// spec: specs/network-console.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Console messages, JavaScript errors, CSP and reset', () => {
  test('Log to the console emits log, warning and error messages', async ({ page }) => {
    // 1. Navigate to /network_console and attach a `page.on('console')` listener before clicking.
    const consoleMessages: { type: string; text: string }[] = [];
    page.on('console', (message) =>
      consoleMessages.push({ type: message.type(), text: message.text() }),
    );
    await page.goto('/network_console');

    // expect: The "Log to the console" button is visible.
    const button = page.locator('#log-console');
    await expect(button).toBeVisible();

    // 2. Click `#log-console`.
    await button.click();

    // expect: The page appends one item with class `log-console` and exact text `Logged a message, a warning and an error`.
    const item = page.locator('#event-log li.log-console');
    await expect(item).toHaveCount(1);
    await expect(item).toHaveText('Logged a message, a warning and an error');

    // 3. Filter the captured console messages to those starting with `the-internet:` and assert their order and types.
    await expect
      .poll(() => consoleMessages.filter((msg) => msg.text.startsWith('the-internet:')).length)
      .toBe(3);
    const relevant = consoleMessages.filter((msg) => msg.text.startsWith('the-internet:'));

    // expect: There are exactly three such messages.
    expect(relevant).toHaveLength(3);

    // expect: First: type `log`, text `the-internet: a log message`.
    expect(relevant[0]).toEqual({ type: 'log', text: 'the-internet: a log message' });

    // expect: Second: type `warning`, text `the-internet: a warning`.
    expect(relevant[1]).toEqual({ type: 'warning', text: 'the-internet: a warning' });

    // expect: Third: type `error`, text `the-internet: an error message`.
    expect(relevant[2]).toEqual({ type: 'error', text: 'the-internet: an error message' });
  });
});
