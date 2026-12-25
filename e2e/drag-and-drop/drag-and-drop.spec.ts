// spec: specs/drag-and-drop.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From click-does-not-swap.spec.ts
test.describe('click-does-not-swap', () => {
  test.describe('Real drag and drop interactions', () => {
    test('@regression Clicking or double-clicking tiles does not swap them (negative)', async ({
      page,
    }) => {
      await test.step('Navigate to /drag_and_drop and click #column-a, then double-click #column-b.', async () => {
        await page.goto('/drag_and_drop');
        await page.locator('#column-a').click();
        await page.locator('#column-b').dblclick();

        // expect: No letters change: column-a is 'A' and column-b is 'B'.
        await expect(page.locator('#column-a header')).toHaveText('A');
        await expect(page.locator('#column-b header')).toHaveText('B');

        // expect: No drag state is applied: neither tile has class 'over' and no inline opacity is set.
        const stateAfterClicks = await page.evaluate(() => {
          const a = document.querySelector('#column-a') as HTMLElement;
          const b = document.querySelector('#column-b') as HTMLElement;
          return {
            aOver: a.classList.contains('over'),
            bOver: b.classList.contains('over'),
            aOpacity: a.style.opacity,
            bOpacity: b.style.opacity,
          };
        });
        expect(stateAfterClicks.aOver).toBe(false);
        expect(stateAfterClicks.bOver).toBe(false);
        expect(stateAfterClicks.aOpacity).toBe('');
        expect(stateAfterClicks.bOpacity).toBe('');
      });

      await test.step('Click and hold #column-a, move the pointer a few pixels (less than a drag) and release, still inside #column-a.', async () => {
        const aBox = await page.locator('#column-a').boundingBox();
        expect(aBox).not.toBeNull();
        const aCenterX = aBox!.x + aBox!.width / 2;
        const aCenterY = aBox!.y + aBox!.height / 2;
        await page.mouse.move(aCenterX, aCenterY);
        await page.mouse.down();
        await page.mouse.move(aCenterX + 10, aCenterY, { steps: 5 });
        await page.mouse.up();

        // expect: No swap occurs (dropping on the same tile does not swap); letters remain 'A' and 'B'.
        await expect(page.locator('#column-a header')).toHaveText('A');
        await expect(page.locator('#column-b header')).toHaveText('B');

        // expect: Any transient opacity from starting a drag is restored to '1' by dragend.
        const opacityAfter = await page
          .locator('#column-a')
          .evaluate((el) => (el as HTMLElement).style.opacity);
        expect(opacityAfter).toBe('1');
        await expect(page.locator('.over')).toHaveCount(0);
      });
    });
  });
});

// From consecutive-swaps.spec.ts
test.describe('consecutive-swaps', () => {
  test.describe('Real drag and drop interactions', () => {
    test('@regression Consecutive swaps alternate and then restore the letters', async ({
      page,
    }) => {
      await page.goto('/drag_and_drop');

      await test.step('Navigate to /drag_and_drop and drag #column-a onto #column-b.', async () => {
        await page.locator('#column-a').dragTo(page.locator('#column-b'));

        // expect: #column-a shows 'B' and #column-b shows 'A'.
        await expect(page.locator('#column-a header')).toHaveText('B');
        await expect(page.locator('#column-b header')).toHaveText('A');
      });

      await test.step("Drag #column-b (currently showing 'A') onto #column-a.", async () => {
        await page.locator('#column-b').dragTo(page.locator('#column-a'));

        // expect: #column-a shows 'A' and #column-b shows 'B' again (swap is reversible).
        await expect(page.locator('#column-a header')).toHaveText('A');
        await expect(page.locator('#column-b header')).toHaveText('B');

        // expect: No 'over' class remains and no navigation happens.
        await expect(page.locator('.over')).toHaveCount(0);
        await expect(page).toHaveURL('/drag_and_drop');
      });

      await test.step('Drag #column-a onto #column-b once more.', async () => {
        await page.locator('#column-a').dragTo(page.locator('#column-b'));

        // expect: #column-a shows 'B' and #column-b shows 'A'.
        await expect(page.locator('#column-a header')).toHaveText('B');
        await expect(page.locator('#column-b header')).toHaveText('A');

        // expect: Both tiles remain visible, same size and responsive (drag events still attached).
        const aBox = await page.locator('#column-a').boundingBox();
        const bBox = await page.locator('#column-b').boundingBox();
        await expect(page.locator('#column-a')).toBeVisible();
        await expect(page.locator('#column-b')).toBeVisible();
        expect(aBox).not.toBeNull();
        expect(bBox).not.toBeNull();
        expect(aBox!.width).toBeGreaterThan(0);
        expect(aBox!.height).toBeGreaterThan(0);
        expect(aBox!.width).toBe(bBox!.width);
        expect(aBox!.height).toBe(bBox!.height);
      });
    });
  });
});

// From drag-a-onto-b.spec.ts
test.describe('drag-a-onto-b', () => {
  test.describe('Real drag and drop interactions', () => {
    test('@regression Drag column A onto column B swaps the letters', async ({ page }) => {
      await test.step("Navigate to /drag_and_drop and confirm the initial letters are column-a = 'A' and column-b = 'B'.", async () => {
        await page.goto('/drag_and_drop');

        // expect: Both tiles are visible with headers 'A' and 'B'.
        await expect(page.locator('#column-a')).toBeVisible();
        await expect(page.locator('#column-b')).toBeVisible();
        await expect(page.locator('#column-a header')).toHaveText('A');
        await expect(page.locator('#column-b header')).toHaveText('B');
      });

      await test.step("Drag #column-a onto #column-b (page.locator('#column-a').dragTo(page.locator('#column-b'))).", async () => {
        await page.locator('#column-a').dragTo(page.locator('#column-b'));

        // expect: #column-a now displays 'B' and #column-b displays 'A' (the innerHTML headers were swapped).
        await expect(page.locator('#column-a header')).toHaveText('B');
        await expect(page.locator('#column-b header')).toHaveText('A');

        // expect: The page URL is still https://the-internet.herokuapp.com/drag_and_drop (no navigation).
        await expect(page).toHaveURL('/drag_and_drop');

        // expect: No element has the 'over' class after the drag ends and the dragged tile #column-a has inline opacity '1'.
        await expect(page.locator('.over')).toHaveCount(0);
        const opacity = await page
          .locator('#column-a')
          .evaluate((el) => (el as HTMLElement).style.opacity);
        expect(opacity).toBe('1');
      });
    });
  });
});

// From drag-onto-self.spec.ts
test.describe('drag-onto-self', () => {
  test.describe('Real drag and drop interactions', () => {
    test('@regression Dropping a column onto itself does nothing', async ({ page }) => {
      await test.step('Navigate to /drag_and_drop and drag #column-a onto #column-a (dragTo with the same source and target).', async () => {
        await page.goto('/drag_and_drop');
        await page.locator('#column-a').dragTo(page.locator('#column-a'));

        // expect: #column-a still displays 'A' and #column-b still displays 'B'.
        await expect(page.locator('#column-a header')).toHaveText('A');
        await expect(page.locator('#column-b header')).toHaveText('B');

        // expect: No navigation occurs.
        await expect(page).toHaveURL('/drag_and_drop');
      });

      await test.step('Drag #column-b onto #column-b.', async () => {
        await page.locator('#column-b').dragTo(page.locator('#column-b'));

        // expect: The letters remain column-a = 'A' and column-b = 'B'.
        await expect(page.locator('#column-a header')).toHaveText('A');
        await expect(page.locator('#column-b header')).toHaveText('B');

        // expect: No 'over' class remains and the dragged tile's opacity is restored to '1'.
        // (A same-element dragTo does not start an HTML5 drag in Chromium, so inline opacity stays unset and the tile remains undimmed.)
        await expect(page.locator('.over')).toHaveCount(0);
        const opacity = await page
          .locator('#column-b')
          .evaluate((el) => (el as HTMLElement).style.opacity);
        expect(['', '1']).toContain(opacity);
      });
    });
  });
});

// From dragenter-dragleave-over-class.spec.ts
test.describe('dragenter-dragleave-over-class', () => {
  test.describe('Drag events and visual feedback', () => {
    test('@regression Dragenter adds and dragleave removes the over highlight', async ({
      page,
    }) => {
      await page.goto('/drag_and_drop');

      await test.step("Navigate to /drag_and_drop, create a DataTransfer and dispatch 'dragstart' on #column-a.", async () => {
        const dragstartResult = await page.evaluate(() => {
          const dt = new DataTransfer();
          const a = document.querySelector('#column-a') as HTMLElement;
          a.dispatchEvent(
            new DragEvent('dragstart', {
              bubbles: true,
              cancelable: true,
              dataTransfer: dt,
            }),
          );
          (window as unknown as { __dragDataTransfer?: DataTransfer }).__dragDataTransfer = dt;
          return {
            opacity: a.style.opacity,
            data: dt.getData('text/html'),
          };
        });

        // expect: #column-a opacity is '0.4' and dt contains '<header>A</header>' as 'text/html'.
        expect(dragstartResult.opacity).toBe('0.4');
        expect(dragstartResult.data).toBe('<header>A</header>');
      });

      await test.step("Dispatch 'dragenter' on #column-b.", async () => {
        const afterDragenter = await page.evaluate(() => {
          const dt = (window as unknown as { __dragDataTransfer: DataTransfer }).__dragDataTransfer;
          const a = document.querySelector('#column-a') as HTMLElement;
          const b = document.querySelector('#column-b') as HTMLElement;
          b.dispatchEvent(
            new DragEvent('dragenter', {
              bubbles: true,
              cancelable: true,
              dataTransfer: dt,
            }),
          );
          return { bClass: b.className, aClass: a.className };
        });

        // expect: #column-b has class 'column over' (added highlight).
        expect(afterDragenter.bClass).toBe('column over');

        // expect: #column-a does not have class 'over'.
        expect(afterDragenter.aClass.split(/\s+/)).not.toContain('over');
      });

      await test.step("Dispatch 'dragleave' on #column-b.", async () => {
        const afterDragleave = await page.evaluate(() => {
          const dt = (window as unknown as { __dragDataTransfer: DataTransfer }).__dragDataTransfer;
          const b = document.querySelector('#column-b') as HTMLElement;
          b.dispatchEvent(
            new DragEvent('dragleave', {
              bubbles: true,
              cancelable: true,
              dataTransfer: dt,
            }),
          );
          return {
            bClass: b.className,
            aText: (document.querySelector('#column-a header')?.textContent ?? '').trim(),
            bText: (document.querySelector('#column-b header')?.textContent ?? '').trim(),
          };
        });

        // expect: #column-b class is back to 'column' (over removed).
        expect(afterDragleave.bClass).toBe('column');

        // expect: No swap has occurred: column-a is still 'A' and column-b is still 'B'.
        expect(afterDragleave.aText).toBe('A');
        expect(afterDragleave.bText).toBe('B');
      });

      await test.step("Dispatch 'dragenter' then 'drop' on #column-b, then 'dragend' on #column-a.", async () => {
        const afterDrop = await page.evaluate(() => {
          const dt = (window as unknown as { __dragDataTransfer: DataTransfer }).__dragDataTransfer;
          const b = document.querySelector('#column-b') as HTMLElement;
          b.dispatchEvent(
            new DragEvent('dragenter', {
              bubbles: true,
              cancelable: true,
              dataTransfer: dt,
            }),
          );
          b.dispatchEvent(
            new DragEvent('drop', {
              bubbles: true,
              cancelable: true,
              dataTransfer: dt,
            }),
          );
          return {
            aText: (document.querySelector('#column-a header')?.textContent ?? '').trim(),
            bText: (document.querySelector('#column-b header')?.textContent ?? '').trim(),
          };
        });

        // expect: After drop, the letters are swapped: column-a shows 'B' and column-b shows 'A'.
        expect(afterDrop.aText).toBe('B');
        expect(afterDrop.bText).toBe('A');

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

        // expect: After dragend, #column-a opacity is '1' and no tile has the 'over' class (dragend removes 'over' from all columns).
        expect(afterDragend.opacity).toBe('1');
        expect(afterDragend.overCount).toBe(0);
      });
    });
  });
});

// From dragstart-data-and-opacity.spec.ts
test.describe('dragstart-data-and-opacity', () => {
  test.describe('Drag events and visual feedback', () => {
    test('@regression Dragstart dims the source and stores its HTML in dataTransfer', async ({
      page,
    }) => {
      await page.goto('/drag_and_drop');

      await test.step("Navigate to /drag_and_drop and, in page.evaluate, create a new DataTransfer() and dispatch a 'dragstart' DragEvent (b...", async () => {
        const dragstartResult = await page.evaluate(() => {
          const dt = new DataTransfer();
          const a = document.querySelector('#column-a') as HTMLElement;
          a.dispatchEvent(
            new DragEvent('dragstart', {
              bubbles: true,
              cancelable: true,
              dataTransfer: dt,
            }),
          );
          return {
            opacity: a.style.opacity,
            types: Array.from(dt.types),
            data: dt.getData('text/html'),
          };
        });

        // expect: #column-a inline style opacity becomes '0.4'.
        expect(dragstartResult.opacity).toBe('0.4');

        // expect: dt.types contains 'text/html'.
        expect(dragstartResult.types).toContain('text/html');

        // expect: dt.getData('text/html') equals '<header>A</header>'.
        expect(dragstartResult.data).toBe('<header>A</header>');
      });

      await test.step("Dispatch a 'dragend' DragEvent on #column-a.", async () => {
        const dragendResult = await page.evaluate(() => {
          const dt = new DataTransfer();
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
            aText: (document.querySelector('#column-a header')?.textContent ?? '').trim(),
            bText: (document.querySelector('#column-b header')?.textContent ?? '').trim(),
          };
        });

        // expect: #column-a inline opacity returns to '1'.
        expect(dragendResult.opacity).toBe('1');

        // expect: The letters are unchanged (column-a 'A', column-b 'B').
        expect(dragendResult.aText).toBe('A');
        expect(dragendResult.bText).toBe('B');
      });
    });
  });
});

// From drop-outside.spec.ts
test.describe('drop-outside', () => {
  test.describe('Real drag and drop interactions', () => {
    test('@regression Dropping outside the tiles does not swap and resets the visual state', async ({
      page,
    }) => {
      await page.goto('/drag_and_drop');

      await test.step('Navigate to /drag_and_drop and perform a manual drag with the mouse: move to the centre of #column-a, mouse.down(), m...', async () => {
        const aBox = await page.locator('#column-a').boundingBox();
        const headingBox = await page
          .getByRole('heading', { level: 3, name: 'Drag and Drop' })
          .boundingBox();
        expect(aBox).not.toBeNull();
        expect(headingBox).not.toBeNull();
        const aCenterX = aBox!.x + aBox!.width / 2;
        const aCenterY = aBox!.y + aBox!.height / 2;
        const headingCenterX = headingBox!.x + headingBox!.width / 2;
        const headingCenterY = headingBox!.y + headingBox!.height / 2;

        await page.mouse.move(aCenterX, aCenterY);
        await page.mouse.down();
        await page.mouse.move(aCenterX + 25, aCenterY, { steps: 5 });
        await page.mouse.move(headingCenterX, headingCenterY, { steps: 5 });

        // expect: Mid-drag, #column-a has inline opacity '0.4' (source is dimmed).
        const opacityMidDrag = await page
          .locator('#column-a')
          .evaluate((el) => (el as HTMLElement).style.opacity);
        expect(opacityMidDrag).toBe('0.4');

        // expect: Neither tile has the 'over' class (the pointer is outside both tiles).
        await expect(page.locator('.over')).toHaveCount(0);

        // expect: The letters are still column-a = 'A' and column-b = 'B'.
        await expect(page.locator('#column-a header')).toHaveText('A');
        await expect(page.locator('#column-b header')).toHaveText('B');
      });

      await test.step('Release the mouse button over the heading.', async () => {
        await page.mouse.up();

        // expect: The drop is not handled: column-a stays 'A' and column-b stays 'B'.
        await expect(page.locator('#column-a header')).toHaveText('A');
        await expect(page.locator('#column-b header')).toHaveText('B');

        // expect: #column-a opacity is restored to '1' and no 'over' class remains (dragend cleanup).
        const opacityAfterDrop = await page
          .locator('#column-a')
          .evaluate((el) => (el as HTMLElement).style.opacity);
        expect(opacityAfterDrop).toBe('1');
        await expect(page.locator('.over')).toHaveCount(0);

        // expect: The page URL is unchanged.
        await expect(page).toHaveURL('/drag_and_drop');
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Real drag and drop interactions', () => {
    test('@regression Initial page state', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/drag_and_drop (baseURL + /drag_and_drop).', async () => {
        await page.goto('/drag_and_drop');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Drag and Drop' is visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Drag and Drop' })).toBeVisible();

        // expect: Container #columns contains exactly two .column tiles: #column-a with header text 'A' and #column-b with header text 'B'.
        await expect(page.locator('#columns .column')).toHaveCount(2);
        await expect(page.locator('#column-a header')).toHaveText('A');
        await expect(page.locator('#column-b header')).toHaveText('B');

        // expect: Both tiles are visible, enabled and have the draggable attribute set to 'true'.
        for (const id of ['#column-a', '#column-b']) {
          const tile = page.locator(id);
          await expect(tile).toBeVisible();
          await expect(tile).toBeEnabled();
          await expect(tile).toHaveAttribute('draggable', 'true');
        }

        // expect: #column-a is positioned to the left of #column-b (bounding box x of A is less than x of B, same vertical position).
        const aBox = await page.locator('#column-a').boundingBox();
        const bBox = await page.locator('#column-b').boundingBox();
        expect(aBox).not.toBeNull();
        expect(bBox).not.toBeNull();
        expect(aBox!.x).toBeLessThan(bBox!.x);
        expect(Math.abs(aBox!.y - bBox!.y)).toBeLessThanOrEqual(1);

        // expect: Neither tile has inline opacity set and neither has the 'over' class.
        const tileState = await page.evaluate(() => {
          const a = document.querySelector('#column-a') as HTMLElement;
          const b = document.querySelector('#column-b') as HTMLElement;
          return {
            aOpacity: a.style.opacity,
            bOpacity: b.style.opacity,
            aOver: a.classList.contains('over'),
            bOver: b.classList.contains('over'),
          };
        });
        expect(tileState.aOpacity).toBe('');
        expect(tileState.bOpacity).toBe('');
        expect(tileState.aOver).toBe(false);
        expect(tileState.bOver).toBe(false);
      });

      await test.step('Inspect the header and footer links.', async () => {
        // expect: 'Skip to content' link targets '#content', home link 'The Internet: home' points to '/', and footer 'Elemental Selenium' / 'Sauce Labs' links are visible.
        await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
          'href',
          '#content',
        );
        await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
          'href',
          '/',
        );
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
      });
    });
  });
});

// From keyboard-not-supported.spec.ts
test.describe('keyboard-not-supported', () => {
  test.describe('Persistence and accessibility', () => {
    test('@regression Tiles are not keyboard operable (negative)', async ({ page }) => {
      await test.step('Navigate to /drag_and_drop and inspect focusability of the tiles.', async () => {
        await page.goto('/drag_and_drop');
        const focusability = await page.evaluate(() => {
          const inspect = (id: string) => {
            const el = document.querySelector(id) as HTMLElement;
            el.focus();
            return {
              tagName: el.tagName,
              tabIndex: el.tabIndex,
              hasTabindexAttribute: el.hasAttribute('tabindex'),
              role: el.getAttribute('role'),
              focusable: document.activeElement === el,
            };
          };
          return { a: inspect('#column-a'), b: inspect('#column-b') };
        });

        // expect: #column-a and #column-b are <div> elements with tabIndex -1 and no tabindex attribute, no role and no key event handlers (not keyboard focusable).
        for (const tile of [focusability.a, focusability.b]) {
          expect(tile.tagName).toBe('DIV');
          expect(tile.tabIndex).toBe(-1);
          expect(tile.hasTabindexAttribute).toBe(false);
          expect(tile.role).toBeNull();
          expect(tile.focusable).toBe(false);
        }
      });

      await test.step('Press Tab repeatedly, then press Enter and Space, and inspect the state.', async () => {
        for (let i = 0; i < 5; i++) {
          await page.keyboard.press('Tab');
          const activeId = await page.evaluate(() => document.activeElement?.id ?? '');
          expect(activeId).not.toBe('column-a');
          expect(activeId).not.toBe('column-b');
        }
        await page.keyboard.press('Enter');
        await page.keyboard.press('Space');

        // expect: Document focus (document.activeElement) is never #column-a or #column-b.
        const activeId = await page.evaluate(() => document.activeElement?.id ?? '');
        expect(activeId).not.toBe('column-a');
        expect(activeId).not.toBe('column-b');

        // expect: The letters remain column-a = 'A' and column-b = 'B' (no swap can be performed from the keyboard).
        await expect(page.locator('#column-a header')).toHaveText('A');
        await expect(page.locator('#column-b header')).toHaveText('B');
      });
    });
  });
});

// From reload-restores-state.spec.ts
test.describe('reload-restores-state', () => {
  test.describe('Persistence and accessibility', () => {
    test('@regression Reload restores the initial A/B arrangement', async ({ page }) => {
      await test.step('Navigate to /drag_and_drop and drag #column-a onto #column-b.', async () => {
        await page.goto('/drag_and_drop');
        await page.locator('#column-a').dragTo(page.locator('#column-b'));

        // expect: The letters swap: column-a shows 'B' and column-b shows 'A'.
        await expect(page.locator('#column-a header')).toHaveText('B');
        await expect(page.locator('#column-b header')).toHaveText('A');
      });

      await test.step('Reload the page (page.reload()).', async () => {
        await page.reload();

        // expect: Heading 'Drag and Drop' is visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Drag and Drop' })).toBeVisible();

        // expect: #column-a shows 'A' and #column-b shows 'B' again (state is not persisted).
        await expect(page.locator('#column-a header')).toHaveText('A');
        await expect(page.locator('#column-b header')).toHaveText('B');

        // expect: Neither tile has inline opacity or the 'over' class.
        const stateAfterReload = await page.evaluate(() => {
          const a = document.querySelector('#column-a') as HTMLElement;
          const b = document.querySelector('#column-b') as HTMLElement;
          return {
            aOpacity: a.style.opacity,
            bOpacity: b.style.opacity,
            aOver: a.classList.contains('over'),
            bOver: b.classList.contains('over'),
          };
        });
        expect(stateAfterReload.aOpacity).toBe('');
        expect(stateAfterReload.bOpacity).toBe('');
        expect(stateAfterReload.aOver).toBe(false);
        expect(stateAfterReload.bOver).toBe(false);
      });

      await test.step('Drag #column-a onto #column-b again after the reload.', async () => {
        await page.locator('#column-a').dragTo(page.locator('#column-b'));

        // expect: The swap works again: column-a shows 'B' and column-b shows 'A'.
        await expect(page.locator('#column-a header')).toHaveText('B');
        await expect(page.locator('#column-b header')).toHaveText('A');
      });
    });
  });
});

// From synthetic-self-drop-cleanup.spec.ts
test.describe('synthetic-self-drop-cleanup', () => {
  test.describe('Drag events and visual feedback', () => {
    test('@regression Synthetic drop onto the same tile leaves content unchanged and dragend cleans up', async ({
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
});
