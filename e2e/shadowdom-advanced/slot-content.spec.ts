// spec: specs/shadowdom-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Slots', () => {
  test('Slots render light DOM content and fallback content', async ({ page }) => {
    await test.step('Navigate to /shadowdom_advanced and inspect the slot-card shadow root.', async () => {
      await page.goto('/shadowdom_advanced');
      const slots = await page.locator('#slot-card').evaluate((el) => {
        const root = el.shadowRoot;
        if (!root) return [];
        return Array.from(root.querySelectorAll('slot')).map((slot) => ({
          name: slot.name,
          assignedCount: slot.assignedNodes().length,
          assignedText: slot
            .assignedNodes()
            .map((node: Node) => node.textContent?.trim() ?? '')
            .join(''),
          fallback: slot.textContent?.trim() ?? '',
        }));
      });

      // expect: The shadow root contains exactly three slot elements with names 'title', 'body' and 'footer'.
      expect(slots.map((slot) => slot.name)).toEqual(['title', 'body', 'footer']);

      // expect: The title slot has one assigned node with text 'Title from the light DOM' and fallback 'Default title'.
      expect(slots[0]).toEqual({
        name: 'title',
        assignedCount: 1,
        assignedText: 'Title from the light DOM',
        fallback: 'Default title',
      });

      // expect: The body slot has one assigned node with text 'Body from the light DOM' and fallback 'Default body'.
      expect(slots[1]).toEqual({
        name: 'body',
        assignedCount: 1,
        assignedText: 'Body from the light DOM',
        fallback: 'Default body',
      });

      // expect: The footer slot has no assigned nodes and fallback 'Default footer (nothing is slotted here)'.
      expect(slots[2]).toEqual({
        name: 'footer',
        assignedCount: 0,
        assignedText: '',
        fallback: 'Default footer (nothing is slotted here)',
      });
    });

    await test.step('Read the rendered text of the slot card.', async () => {
      const rendered = await page.locator('#slot-card').evaluate((el) => {
        const wrapper = el.shadowRoot?.querySelector('div');
        const lightText = (el as HTMLElement).innerText;
        const shadowText = wrapper ? (wrapper as HTMLElement).innerText : '';
        return `${lightText}\n${shadowText}`;
      });

      // expect: The rendered card shows 'Title from the light DOM', 'Body from the light DOM' and 'Default footer (nothing is slotted here)'.
      expect(rendered).toContain('Title from the light DOM');
      expect(rendered).toContain('Body from the light DOM');
      expect(rendered).toContain('Default footer (nothing is slotted here)');
      await expect(page.getByText('Title from the light DOM')).toBeVisible();
      await expect(page.getByText('Body from the light DOM')).toBeVisible();
      await expect(page.getByText('Default footer (nothing is slotted here)')).toBeVisible();

      // expect: The light-DOM spans with slot='title' and slot='body' are still present as children of slot-card.
      const lightChildren = await page.locator('#slot-card').evaluate((el) =>
        Array.from(el.children).map((child) => ({
          tag: child.tagName,
          slot: child.getAttribute('slot'),
          text: child.textContent?.trim(),
        })),
      );
      expect(lightChildren).toEqual([
        { tag: 'SPAN', slot: 'title', text: 'Title from the light DOM' },
        { tag: 'SPAN', slot: 'body', text: 'Body from the light DOM' },
      ]);

      // expect: No 'Default title' or 'Default body' fallback text is visible.
      expect(rendered).not.toContain('Default title');
      expect(rendered).not.toContain('Default body');
      await expect(page.getByText('Default title')).toBeHidden();
      await expect(page.getByText('Default body')).toBeHidden();
    });
  });
});
