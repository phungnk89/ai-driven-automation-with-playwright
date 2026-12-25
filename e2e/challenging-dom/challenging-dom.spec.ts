// spec: specs/challenging-dom.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From alert-success-buttons-reload.spec.ts
test.describe('alert-success-buttons-reload', () => {
  const LABELS = ['foo', 'bar', 'baz', 'qux'];

  test.describe('Action Button Behavior', () => {
    test('@regression The alert and success action buttons also reload the page', async ({
      page,
    }) => {
      let buttons: import('@playwright/test').Locator;
      let idsAfterAlert: string[];

      await test.step('Navigate to https://the-internet.herokuapp.com/challenging_dom and click `a.button.alert` (the second action button),...', async () => {
        await page.goto('/challenging_dom');
        buttons = page.locator('.large-2.columns a');
        const idsBefore = await buttons.evaluateAll((els) => els.map((el) => el.id));

        await Promise.all([page.waitForEvent('load'), page.locator('a.button.alert').click()]);

        // expect: The navigation performs a full page load; the URL remains https://the-internet.herokuapp.com/challenging_dom.
        await expect(page).toHaveURL('/challenging_dom');

        // expect: All three button ids changed compared with the values before the click, and heading 'Challenging DOM' is visible.
        idsAfterAlert = await buttons.evaluateAll((els) => els.map((el) => el.id));
        for (let i = 0; i < 3; i += 1) {
          expect(idsAfterAlert[i]).not.toBe(idsBefore[i]);
        }
        await expect(
          page.getByRole('heading', { level: 3, name: 'Challenging DOM' }),
        ).toBeVisible();
      });

      await test.step('Record the new ids, click `a.button.success` (the third action button), and wait for navigation.', async () => {
        await Promise.all([page.waitForEvent('load'), page.locator('a.button.success').click()]);

        // expect: The page reloads again; the URL remains https://the-internet.herokuapp.com/challenging_dom.
        await expect(page).toHaveURL('/challenging_dom');

        // expect: All three button ids are different from the values recorded before this second click.
        const idsAfterSuccess = await buttons.evaluateAll((els) => els.map((el) => el.id));
        for (let i = 0; i < 3; i += 1) {
          expect(idsAfterSuccess[i]).not.toBe(idsAfterAlert[i]);
        }

        // expect: Each button label remains one of 'foo', 'bar', 'baz', or 'qux'.
        const labels = await buttons.evaluateAll((els) =>
          els.map((el) => (el.textContent ?? '').trim()),
        );
        for (const label of labels) {
          expect(LABELS).toContain(label);
        }
      });
    });
  });
});

// From button-click-clears-hash.spec.ts
test.describe('button-click-clears-hash', () => {
  test.describe('Action Button Behavior', () => {
    test('@regression Clicking an action button while a hash is present reloads the clean URL', async ({
      page,
    }) => {
      let buttons: import('@playwright/test').Locator;
      let idsAfterEdit: string[];

      await test.step('Navigate to https://the-internet.herokuapp.com/challenging_dom and click the edit link in the first row.', async () => {
        await page.goto('/challenging_dom');
        buttons = page.locator('.large-2.columns a');
        const idsBeforeEdit = await buttons.evaluateAll((els) => els.map((el) => el.id));

        await page.locator('table tbody tr:nth-child(1) a[href="#edit"]').click();

        // expect: The URL becomes https://the-internet.herokuapp.com/challenging_dom#edit.
        await expect(page).toHaveURL('/challenging_dom#edit');

        // expect: No reload occurs (button ids stay identical to those captured before the click).
        idsAfterEdit = await buttons.evaluateAll((els) => els.map((el) => el.id));
        expect(idsAfterEdit).toEqual(idsBeforeEdit);
      });

      await test.step('Record the button ids, then click the plain action button and wait for navigation.', async () => {
        await Promise.all([
          page.waitForEvent('load'),
          page.locator('a.button:not(.alert):not(.success)').click(),
        ]);

        // expect: The resulting URL is https://the-internet.herokuapp.com/challenging_dom with no '#edit' fragment and no query string.
        await expect(page).toHaveURL('/challenging_dom');

        // expect: All three button ids are different from the recorded ids.
        const idsAfterReload = await buttons.evaluateAll((els) => els.map((el) => el.id));
        for (let i = 0; i < 3; i += 1) {
          expect(idsAfterReload[i]).not.toBe(idsAfterEdit[i]);
        }

        // expect: Heading 'Challenging DOM' and the table with ten rows are visible.
        await expect(
          page.getByRole('heading', { level: 3, name: 'Challenging DOM' }),
        ).toBeVisible();
        await expect(page.locator('table tbody tr')).toHaveCount(10);
      });
    });
  });
});

// From canvas-answer.spec.ts
test.describe('canvas-answer', () => {
  const ANSWER_PATTERN = /strokeText\('Answer: \d+',90,112\)/;

  async function countPaintedPixels(canvas: import('@playwright/test').Locator): Promise<number> {
    return canvas.evaluate((el) => {
      const ctx = (el as HTMLCanvasElement).getContext('2d')!;
      const { data } = ctx.getImageData(
        0,
        0,
        (el as HTMLCanvasElement).width,
        (el as HTMLCanvasElement).height,
      );
      let painted = 0;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] > 0) painted += 1;
      }
      return painted;
    });
  }

  test.describe('Page Structure and Dynamically Generated Values', () => {
    test('@regression Canvas renders a randomly generated Answer value', async ({ page }) => {
      let canvas: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/challenging_dom and inspect canvas#canvas and the inline script that d...', async () => {
        await page.goto('/challenging_dom');
        canvas = page.locator('canvas#canvas');

        // expect: The canvas has width attribute 599 and height attribute 200, a 1px dotted border, and a bounding box of 601x202.
        await expect(canvas).toHaveAttribute('width', '599');
        await expect(canvas).toHaveAttribute('height', '200');
        const borderStyle = await canvas.evaluate((el) => {
          const computed = getComputedStyle(el);
          return {
            width: computed.borderTopWidth,
            style: computed.borderTopStyle,
          };
        });
        expect(borderStyle.width).toBe('1px');
        expect(borderStyle.style).toBe('dotted');
        const box = await canvas.boundingBox();
        expect(box).not.toBeNull();
        expect(Math.round(box!.width)).toBe(601);
        expect(Math.round(box!.height)).toBe(202);

        // expect: The inline script contains a call matching strokeText('Answer: <digits>',90,112) with a numeric answer and sets font '60px Arial'.
        const scriptText = await page.locator('#content script').last().textContent();
        expect(scriptText).toMatch(ANSWER_PATTERN);
        expect(scriptText).toMatch(/font\s*=\s*'60px Arial'/);

        // expect: canvas.getContext('2d').getImageData over the full 599x200 surface contains more than 0 pixels with alpha greater than 0.
        expect(await countPaintedPixels(canvas)).toBeGreaterThan(0);
      });

      await test.step('Reload the page and inspect the canvas script again.', async () => {
        await page.reload();

        // expect: The script again contains a strokeText('Answer: <digits>',90,112) call with a numeric answer in the same format.
        const scriptTextAfterReload = await page.locator('#content script').last().textContent();
        expect(scriptTextAfterReload).toMatch(ANSWER_PATTERN);

        // expect: The canvas pixels are painted again (alpha > 0 pixels exist).
        expect(await countPaintedPixels(canvas)).toBeGreaterThan(0);
      });
    });
  });
});

// From delete-link-hash.spec.ts
test.describe('delete-link-hash', () => {
  test.describe('Table Action Links', () => {
    test('@regression Delete links update the URL hash to #delete and leave all rows intact', async ({
      page,
    }) => {
      let dialogMessages: string[];
      let buttons: import('@playwright/test').Locator;
      let rows: import('@playwright/test').Locator;
      let idsBefore: string[];
      let rowTextsBefore: string[];

      await test.step('Navigate to https://the-internet.herokuapp.com/challenging_dom and record the three button ids and the text of all te...', async () => {
        dialogMessages = [];
        page.on('dialog', async (dialog) => {
          dialogMessages.push(dialog.message());
          await dialog.accept();
        });

        await page.goto('/challenging_dom');
        buttons = page.locator('.large-2.columns a');
        rows = page.locator('table tbody tr');
        idsBefore = await buttons.evaluateAll((els) => els.map((el) => el.id));
        rowTextsBefore = await rows.evaluateAll((els) =>
          els.map((el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim()),
        );

        // expect: Ten rows exist, row 1 begins with 'Iuvaret0' and row 10 begins with 'Iuvaret9'.
        await expect(rows).toHaveCount(10);
        expect(rowTextsBefore[0].startsWith('Iuvaret0')).toBe(true);
        expect(rowTextsBefore[9].startsWith('Iuvaret9')).toBe(true);
      });

      await test.step('Click the delete link in the last row (`table tbody tr:nth-child(10) a[href="#delete"]`).', async () => {
        await page.locator('table tbody tr:nth-child(10) a[href="#delete"]').click();

        // expect: The page URL becomes https://the-internet.herokuapp.com/challenging_dom#delete.
        await expect(page).toHaveURL('/challenging_dom#delete');

        // expect: The table still has exactly 10 rows with the same text content as recorded (the row is not deleted).
        await expect(rows).toHaveCount(10);
        const rowTextsAfter = await rows.evaluateAll((els) =>
          els.map((el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim()),
        );
        expect(rowTextsAfter).toEqual(rowTextsBefore);

        // expect: No reload occurs: all three button ids are identical to the recorded ids, and no dialog appears.
        const idsAfter = await buttons.evaluateAll((els) => els.map((el) => el.id));
        expect(idsAfter).toEqual(idsBefore);
        expect(dialogMessages).toHaveLength(0);
      });

      await test.step('Focus the delete link in row 2 and press Enter.', async () => {
        await page.locator('table tbody tr:nth-child(2) a[href="#delete"]').focus();
        await page.keyboard.press('Enter');

        // expect: The URL still ends with '#delete' and the table still has 10 rows.
        await expect.poll(() => page.url().endsWith('#delete')).toBe(true);
        await expect(rows).toHaveCount(10);

        // expect: Button ids remain identical to the recorded ids, confirming only the URL fragment changed.
        const idsAfterKeyboard = await buttons.evaluateAll((els) => els.map((el) => el.id));
        expect(idsAfterKeyboard).toEqual(idsBefore);
      });
    });
  });
});

// From edit-link-hash.spec.ts
test.describe('edit-link-hash', () => {
  const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

  test.describe('Table Action Links', () => {
    test('@regression Edit links update the URL hash to #edit without reloading or changing generated values', async ({
      page,
    }) => {
      let dialogMessages: string[];
      let buttons: import('@playwright/test').Locator;
      let idsBefore: string[];
      let labelsBefore: string[];
      let scriptBefore: string;

      await test.step('Navigate to https://the-internet.herokuapp.com/challenging_dom and record the three button ids, labels, and the canva...', async () => {
        dialogMessages = [];
        page.on('dialog', async (dialog) => {
          dialogMessages.push(dialog.message());
          await dialog.accept();
        });

        await page.goto('/challenging_dom');
        buttons = page.locator('.large-2.columns a');
        idsBefore = await buttons.evaluateAll((els) => els.map((el) => el.id));
        labelsBefore = await buttons.evaluateAll((els) =>
          els.map((el) => (el.textContent ?? '').trim()),
        );
        scriptBefore = (await page.locator('#content script').last().textContent()) ?? '';

        // expect: The three button ids are UUIDs and the URL has no fragment.
        for (const id of idsBefore) {
          expect(id).toMatch(UUID_PATTERN);
        }
        expect(page.url()).toBe(fullUrl('/challenging_dom'));
      });

      await test.step('Click the edit link in the first table row (`table tbody tr:nth-child(1) a[href="#edit"]`).', async () => {
        await page.locator('table tbody tr:nth-child(1) a[href="#edit"]').click();

        // expect: The page URL becomes https://the-internet.herokuapp.com/challenging_dom#edit.
        await expect(page).toHaveURL('/challenging_dom#edit');

        // expect: No reload occurs: all three button ids, labels, and the canvas script text are identical to the recorded values.
        const idsAfter = await buttons.evaluateAll((els) => els.map((el) => el.id));
        const labelsAfter = await buttons.evaluateAll((els) =>
          els.map((el) => (el.textContent ?? '').trim()),
        );
        const scriptAfter = page.locator('#content script').last();
        expect(idsAfter).toEqual(idsBefore);
        expect(labelsAfter).toEqual(labelsBefore);
        await expect.poll(() => scriptAfter.textContent()).toBe(scriptBefore);

        // expect: No dialog appears and the table still has 10 rows.
        expect(dialogMessages).toHaveLength(0);
        await expect(page.locator('table tbody tr')).toHaveCount(10);
      });

      await test.step('Focus the edit link in row 5 and press Enter.', async () => {
        await page.locator('table tbody tr:nth-child(5) a[href="#edit"]').focus();
        await page.keyboard.press('Enter');

        // expect: The URL still ends with '#edit' after keyboard activation.
        await expect.poll(() => page.url().endsWith('#edit')).toBe(true);

        // expect: Button ids, labels, and the canvas script text remain unchanged (fragment navigation only).
        const idsAfterKeyboard = await buttons.evaluateAll((els) => els.map((el) => el.id));
        const labelsAfterKeyboard = await buttons.evaluateAll((els) =>
          els.map((el) => (el.textContent ?? '').trim()),
        );
        const scriptAfterKeyboard = page.locator('#content script').last();
        expect(idsAfterKeyboard).toEqual(idsBefore);
        expect(labelsAfterKeyboard).toEqual(labelsBefore);
        await expect.poll(() => scriptAfterKeyboard.textContent()).toBe(scriptBefore);
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  const INTRO =
    "The hardest part in automated web testing is finding the best locators (e.g., ones that well named, unique, and unlikely to change). It's more often than not that the application you're testing was not built with this concept in mind. This example demonstrates that with unique IDs, a table with no helpful locators, and a canvas element.";

  test.describe('Page Structure and Dynamically Generated Values', () => {
    test('@regression Initial page structure and static content', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/challenging_dom.', async () => {
        await page.goto('/challenging_dom');

        // expect: The page URL is https://the-internet.herokuapp.com/challenging_dom and the page title is 'The Internet'.
        await expect(page).toHaveURL('/challenging_dom');
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Challenging DOM' is visible.
        await expect(
          page.getByRole('heading', { level: 3, name: 'Challenging DOM' }),
        ).toBeVisible();

        // expect: The intro paragraph contains the exact text '...'.
        await expect(page.locator('.example > p').first()).toHaveText(INTRO);

        // expect: A horizontal separator (hr) is visible between the intro paragraph and the interactive content.
        await expect(page.locator('.example > hr').first()).toBeVisible();
      });

      await test.step('Inspect the interactive regions.', async () => {
        // expect: Exactly three action links exist in `.large-2.columns`.
        await expect(page.locator('.large-2.columns a')).toHaveCount(3);

        // expect: A table with one header row and ten body rows exists in `.large-10.columns`.
        await expect(page.locator('.large-10.columns table')).toHaveCount(1);
        await expect(page.locator('table thead tr')).toHaveCount(1);
        await expect(page.locator('table tbody tr')).toHaveCount(10);

        // expect: The canvas#canvas element is present with width attribute 599 and height attribute 200, and is visible.
        const canvas = page.locator('canvas#canvas');
        await expect(canvas).toHaveCount(1);
        await expect(canvas).toHaveAttribute('width', '599');
        await expect(canvas).toHaveAttribute('height', '200');
        await expect(canvas).toBeVisible();

        // expect: The footer text 'Powered by Elemental Selenium and Sauce Labs' is visible.
        await expect(page.locator('#page-footer')).toContainText(
          'Powered by Elemental Selenium and Sauce Labs',
        );
      });
    });
  });
});

// From plain-button-reloads.spec.ts
test.describe('plain-button-reloads', () => {
  const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  const LABELS = ['foo', 'bar', 'baz', 'qux'];

  test.describe('Action Button Behavior', () => {
    test('@regression Clicking the plain action button reloads the page and regenerates ids and labels', async ({
      page,
    }) => {
      let buttons: import('@playwright/test').Locator;
      let firstIds: string[];
      let firstRowText: string;
      let plainButton: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/challenging_dom and record the three button ids, labels, and the first...', async () => {
        await page.goto('/challenging_dom');
        buttons = page.locator('.large-2.columns a');

        // expect: The page URL is https://the-internet.herokuapp.com/challenging_dom and the ids match the UUID pattern.
        await expect(page).toHaveURL('/challenging_dom');
        firstIds = await buttons.evaluateAll((els) => els.map((el) => el.id));
        for (const id of firstIds) {
          expect(id).toMatch(UUID_PATTERN);
        }
        firstRowText = await page.locator('table tbody tr').first().innerText();

        // expect: The plain button is `a.button:not(.alert):not(.success)` with href ''.
        plainButton = page.locator('a.button:not(.alert):not(.success)');
        await expect(plainButton).toHaveCount(1);
        await expect(plainButton).toHaveAttribute('href', '');
      });

      await test.step('Click the plain action button and wait for the navigation/reload to finish.', async () => {
        await Promise.all([page.waitForEvent('load'), plainButton.click()]);

        // expect: The page URL is still https://the-internet.herokuapp.com/challenging_dom with no hash.
        await expect(page).toHaveURL('/challenging_dom');

        // expect: All three button ids are different from the recorded ids and the labels are again within {foo, bar, baz, qux}.
        const secondIds = await buttons.evaluateAll((els) => els.map((el) => el.id));
        for (let i = 0; i < 3; i += 1) {
          expect(secondIds[i]).not.toBe(firstIds[i]);
        }
        const secondLabels = await buttons.evaluateAll((els) =>
          els.map((el) => (el.textContent ?? '').trim()),
        );
        for (const label of secondLabels) {
          expect(LABELS).toContain(label);
        }

        // expect: The class order 'button', 'button alert', 'button success' is preserved.
        const classes = await buttons.evaluateAll((els) =>
          els.map((el) => el.getAttribute('class')),
        );
        expect(classes).toEqual(['button', 'button alert', 'button success']);

        // expect: The first table row still reads the same text and heading 'Challenging DOM' is visible.
        const firstRowAfter = page.locator('table tbody tr').first();
        await expect(firstRowAfter).toHaveText(
          'Iuvaret0 Apeirian0 Adipisci0 Definiebas0 Consequuntur0 Phaedrum0 edit delete',
        );
        expect(firstRowText.replace(/\s+/g, ' ').trim()).toBe(
          'Iuvaret0 Apeirian0 Adipisci0 Definiebas0 Consequuntur0 Phaedrum0 edit delete',
        );
        await expect(
          page.getByRole('heading', { level: 3, name: 'Challenging DOM' }),
        ).toBeVisible();
      });
    });
  });
});

// From random-button-identifiers.spec.ts
test.describe('random-button-identifiers', () => {
  const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  const LABELS = ['foo', 'bar', 'baz', 'qux'];
  const EXPECTED_CLASSES = ['button', 'button alert', 'button success'];

  test.describe('Page Structure and Dynamically Generated Values', () => {
    test('@regression Action buttons use random UUID ids and labels from foo/bar/baz/qux that change on reload', async ({
      page,
    }) => {
      let buttons: import('@playwright/test').Locator;
      let firstIds: string[];

      await test.step('Navigate to https://the-internet.herokuapp.com/challenging_dom and inspect the three `.large-2.columns a` elements.', async () => {
        await page.goto('/challenging_dom');
        buttons = page.locator('.large-2.columns a');
        await expect(buttons).toHaveCount(3);

        // expect: There are exactly three links, with class attributes 'button', 'button alert', and 'button success' in that order.
        const classes = await buttons.evaluateAll((els) =>
          els.map((el) => el.getAttribute('class')),
        );
        expect(classes).toEqual(EXPECTED_CLASSES);

        // expect: Each link has href '' and a text label that is one of 'foo', 'bar', 'baz', or 'qux'.
        const hrefs = await buttons.evaluateAll((els) => els.map((el) => el.getAttribute('href')));
        expect(hrefs).toEqual(['', '', '']);

        const labels = await buttons.evaluateAll((els) =>
          els.map((el) => (el.textContent ?? '').trim()),
        );
        for (const label of labels) {
          expect(LABELS).toContain(label);
        }

        // expect: Each link has an id matching the UUID pattern and all three ids are distinct.
        firstIds = await buttons.evaluateAll((els) => els.map((el) => el.id));
        for (const id of firstIds) {
          expect(id).toMatch(UUID_PATTERN);
        }
        expect(new Set(firstIds).size).toBe(3);
      });

      await test.step('Record the three ids and labels, reload the page, and inspect the three links again.', async () => {
        await page.reload();
        await expect(buttons).toHaveCount(3);

        // expect: All three ids are different from the ids recorded before the reload.
        const secondIds = await buttons.evaluateAll((els) => els.map((el) => el.id));
        for (let i = 0; i < 3; i += 1) {
          expect(secondIds[i]).not.toBe(firstIds[i]);
        }
        for (const id of secondIds) {
          expect(id).toMatch(UUID_PATTERN);
        }

        // expect: The class attributes remain 'button', 'button alert', and 'button success' in the same order.
        const classesAfterReload = await buttons.evaluateAll((els) =>
          els.map((el) => el.getAttribute('class')),
        );
        expect(classesAfterReload).toEqual(EXPECTED_CLASSES);

        // expect: Every new label is still one of 'foo', 'bar', 'baz', or 'qux' (labels may repeat within a load).
        const labelsAfterReload = await buttons.evaluateAll((els) =>
          els.map((el) => (el.textContent ?? '').trim()),
        );
        for (const label of labelsAfterReload) {
          expect(LABELS).toContain(label);
        }
      });
    });
  });
});

// From table-structure.spec.ts
test.describe('table-structure', () => {
  const HEADERS = ['Lorem', 'Ipsum', 'Dolor', 'Sit', 'Amet', 'Diceret', 'Action'];
  const CELL_PREFIXES = [
    'Iuvaret',
    'Apeirian',
    'Adipisci',
    'Definiebas',
    'Consequuntur',
    'Phaedrum',
  ];

  test.describe('Page Structure and Dynamically Generated Values', () => {
    test('@regression Table has seven fixed headers and ten deterministic rows with edit/delete links', async ({
      page,
    }) => {
      await test.step("Navigate to https://the-internet.herokuapp.com/challenging_dom and read the table's header cells.", async () => {
        await page.goto('/challenging_dom');
        const headers = page.locator('table thead th');

        // expect: The header row has exactly seven columnheader cells with texts 'Lorem', 'Ipsum', 'Dolor', 'Sit', 'Amet', 'Diceret', 'Action' in that order.
        await expect(headers).toHaveCount(7);
        await expect(headers).toHaveText(HEADERS);
      });

      await test.step('Inspect every body row of the table.', async () => {
        const rows = page.locator('table tbody tr');

        // expect: The table body has exactly 10 rows (indices 0 through 9).
        await expect(rows).toHaveCount(10);

        // expect: Row i (for each i in 0..9) has the deterministic cell texts followed by an Action cell containing link 'edit' with href '#edit' and link 'delete' with href '#delete'.
        for (let i = 0; i < 10; i += 1) {
          const cells = rows.nth(i).locator('td');
          await expect(cells).toHaveCount(7);
          for (let c = 0; c < CELL_PREFIXES.length; c += 1) {
            await expect(cells.nth(c)).toHaveText(`${CELL_PREFIXES[c]}${i}`);
          }
          const actionCell = cells.nth(6);
          const edit = actionCell.locator('a[href="#edit"]');
          const del = actionCell.locator('a[href="#delete"]');
          await expect(edit).toHaveText('edit');
          await expect(del).toHaveText('delete');
        }

        // expect: Row 0 reads 'Iuvaret0, Apeirian0, Adipisci0, Definiebas0, Consequuntur0, Phaedrum0, edit, delete' and row 9 reads 'Iuvaret9, Apeirian9, Adipisci9, Definiebas9, Consequuntur9, Phaedrum9, edit, delete'.
        await expect(rows.nth(0)).toHaveText(
          'Iuvaret0 Apeirian0 Adipisci0 Definiebas0 Consequuntur0 Phaedrum0 edit delete',
        );
        await expect(rows.nth(9)).toHaveText(
          'Iuvaret9 Apeirian9 Adipisci9 Definiebas9 Consequuntur9 Phaedrum9 edit delete',
        );

        // expect: There are exactly 10 edit links and 10 delete links in the table body.
        await expect(page.locator('table tbody a[href="#edit"]')).toHaveCount(10);
        await expect(page.locator('table tbody a[href="#delete"]')).toHaveCount(10);
      });
    });
  });
});
