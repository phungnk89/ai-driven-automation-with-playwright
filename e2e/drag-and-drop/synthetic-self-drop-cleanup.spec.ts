// spec: specs/drag-and-drop.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Drag events and visual feedback', () => {
  test('Synthetic drop onto the same tile leaves content unchanged and dragend cleans up', async ({
    page,
  }) => {
    await page.goto('/drag_and_drop');

    await test.step("Navigate to /drag_and_drop and in page.evaluate dispatch 'dragstart' then 'dragenter' then 'drop' on #column-a with t...", async () => {
      const beforeDragend = await page.evaluate(() => {
        const dt = new DataTransfer();
        const a = document.querySelector('#column-a') as HTMLElement;
        a.dispatchEvent(
          new DragEvent('dragstart', {
            bubbles: true,
            cancelable: true,
            dataTransfer: dt,
          }),
        );
        a.dispatchEvent(
          new DragEvent('dragenter', {
            bubbles: true,
            cancelable: true,
            dataTransfer: dt,
          }),
        );
        a.dispatchEvent(
          new DragEvent('drop', {
            bubbles: true,
            cancelable: true,
            dataTransfer: dt,
          }),
        );
        (window as unknown as { __dragDataTransfer?: DataTransfer }).__dragDataTransfer = dt;
        return {
          aText: (document.querySelector('#column-a header')?.textContent ?? '').trim(),
          bText: (document.querySelector('#column-b header')?.textContent ?? '').trim(),
          opacity: a.style.opacity,
          className: a.className,
        };
      });

      // expect: The content is NOT swapped: #column-a still shows 'A' and #column-b still shows 'B' (handleDrop ignores drops where dragSrcEl is the target).
      expect(beforeDragend.aText).toBe('A');
      expect(beforeDragend.bText).toBe('B');

      // expect: Before dragend, #column-a still has inline opacity '0.4' and class 'over' (cleanup only happens on dragend).
      expect(beforeDragend.opacity).toBe('0.4');
      expect(beforeDragend.className.split(/\s+/)).toContain('over');
    });

    await test.step("Dispatch 'dragend' on #column-a.", async () => {
      const afterDragend = await page.evaluate(() => {
        const dt = (window as unknown as { __dragDataTransfer: DataTransfer }).__dragDataTransfer;
        const a = document.querySelector('#column-a') as HTMLElement;
        a.dispatchEvent(
          new DragEvent('dragend', {
            bubbles: true,
            cancelable: true,
            dataTransfer: dt,
          }),
        );
        return {
          opacity: a.style.opacity,
          overCount: document.querySelectorAll('.over').length,
        };
      });

      // expect: #column-a inline opacity becomes '1'.
      expect(afterDragend.opacity).toBe('1');

      // expect: No tile has the 'over' class.
      expect(afterDragend.overCount).toBe(0);
    });
  });
});
