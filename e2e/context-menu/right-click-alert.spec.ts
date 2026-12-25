// spec: specs/context-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { type Dialog } from '@playwright/test';

test.describe('Right-Click Alert Behavior', () => {
  test('Right-click inside the box triggers an alert with the expected message', async ({
    page,
  }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/context_menu and wait for the page to be ready, with a dialog listener attached.
    const observedDialogs: Dialog[] = [];
    page.on('dialog', (dialog) => {
      observedDialogs.push(dialog);
    });

    await page.goto('/context_menu');
    const hotSpot = page.locator('#hot-spot');

    // expect: div#hot-spot is visible and no dialog has appeared yet.
    await expect(hotSpot).toBeVisible();
    expect(observedDialogs).toHaveLength(0);

    // 2. Right-click in the center of div#hot-spot (`locator('#hot-spot').click({ button: 'right' })`) and inspect the dialog before accepting it.
    const dialogPromise = page.waitForEvent('dialog');
    const clickPromise = hotSpot.click({ button: 'right' });
    const dialog = await dialogPromise;

    // expect: A dialog event is emitted.
    expect(observedDialogs).toHaveLength(1);

    // expect: The dialog type is 'alert' and its message is exactly 'You selected a context menu'.
    expect(dialog.type()).toBe('alert');
    expect(dialog.message()).toBe('You selected a context menu');

    await dialog.accept();
    await clickPromise;

    // expect: After accepting the dialog, the page URL is still https://the-internet.herokuapp.com/context_menu and heading 'Context Menu' remains visible.
    await expect(page).toHaveURL('/context_menu');
    await expect(page.getByRole('heading', { level: 3, name: 'Context Menu' })).toBeVisible();
  });
});
