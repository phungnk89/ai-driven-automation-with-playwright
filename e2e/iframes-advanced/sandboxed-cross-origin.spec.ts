// spec: specs/iframes-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page and frame structure', () => {
  test('Sandboxed iframe is cross-origin to the page', async ({ page }) => {
    await test.step('Navigate to /iframes_advanced and read the sandboxed iframe document from the parent page.', async () => {
      await page.goto('/iframes_advanced');
      const parentView = await page.evaluate(() => {
        const frame = document.querySelector('#sandboxed-frame') as HTMLIFrameElement;
        return {
          contentDocument: frame.contentDocument,
          canQueryFrame: !!frame.contentDocument?.querySelector('h4'),
          parentAccess: document.querySelector('#parent-access')?.textContent,
        };
      });

      // expect: #sandboxed-frame.contentDocument is null.
      expect(parentView.contentDocument).toBeNull();

      // expect: #parent-access text is exactly 'The page can't read the sandboxed frame'.
      expect(parentView.parentAccess).toBe("The page can't read the sandboxed frame");

      // expect: The parent cannot query any element inside the sandboxed frame.
      expect(parentView.canQueryFrame).toBe(false);
    });

    await test.step('Use a Playwright frame locator for #sandboxed-frame.', async () => {
      const frame = page.frameLocator('#sandboxed-frame');

      // expect: The frame shows heading level 4 'Frame: sandboxed'.
      await expect(
        frame.getByRole('heading', { level: 4, name: 'Frame: sandboxed' }),
      ).toBeVisible();

      // expect: The frame shows a button 'Send a message to the page'.
      const button = frame.getByRole('button', { name: 'Send a message to the page' });
      await expect(button).toBeVisible();

      // expect: The frame is still interactive through Playwright even though the parent cannot read it.
      await expect(button).toBeEnabled();
    });
  });
});
