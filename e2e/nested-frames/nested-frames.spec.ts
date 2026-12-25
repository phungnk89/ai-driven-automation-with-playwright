// spec: specs/nested-frames.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From bottom-frame-sibling.spec.ts
test.describe('bottom-frame-sibling', () => {
  test.describe('Frameset structure and frame content', () => {
    test('@regression The bottom frame is a sibling of frame-top, not its child', async ({
      page,
    }) => {
      await test.step('Navigate to /nested_frames.', async () => {
        await page.goto('/nested_frames');

        // expect: The page is loaded.
        await expect(page).toHaveURL(/\/nested_frames$/);
      });

      await test.step('Check the parent relationship of `frame-bottom` using the Frame API.', async () => {
        const bottom = page.frame({ name: 'frame-bottom' });
        const top = page.frame({ name: 'frame-top' });
        expect(bottom).not.toBeNull();
        expect(top).not.toBeNull();

        // expect: `page.frame({ name: 'frame-bottom' }).parentFrame()` is the main frame.
        expect(bottom!.parentFrame()).toBe(page.mainFrame());

        // expect: `page.frame({ name: 'frame-top' }).childFrames()` contains only `frame-left`, `frame-middle`, and `frame-right`, not `frame-bottom`.
        const topChildren = top!.childFrames().map((frame) => frame.name());
        expect(topChildren).toEqual(['frame-left', 'frame-middle', 'frame-right']);
        expect(topChildren).not.toContain('frame-bottom');
      });

      await test.step('Try to find the bottom frame inside `frame-top` with a frameLocator.', async () => {
        // expect: `page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-bottom"]').locator('body').count()` is 0.
        await expect(
          page
            .frameLocator('frame[name="frame-top"]')
            .frameLocator('frame[name="frame-bottom"]')
            .locator('body'),
        ).toHaveCount(0);

        // expect: The bottom frame content is reachable directly from the main document via `page.frameLocator('frame[name="frame-bottom"]').locator('body')` as `BOTTOM`.
        await expect(page.frameLocator('frame[name="frame-bottom"]').locator('body')).toHaveText(
          'BOTTOM',
        );
      });
    });
  });
});

// From chained-frame-locator.spec.ts
test.describe('chained-frame-locator', () => {
  test.describe('Frameset structure and frame content', () => {
    test('@regression Chained frameLocator reaches each nested frame', async ({ page }) => {
      await test.step('Navigate to /nested_frames.', async () => {
        await page.goto('/nested_frames');

        // expect: The page is loaded and frame locators are available.
        await expect(page).toHaveURL(/\/nested_frames$/);
        const frameTop = page.frameLocator('frame[name="frame-top"]');
        await expect(frameTop.locator('frame')).toHaveCount(3);
      });

      await test.step('Use a chained frameLocator from the top document to each nested frame.', async () => {
        // expect: `page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-middle"]').locator('#content')` contains `MIDDLE`.
        await expect(
          page
            .frameLocator('frame[name="frame-top"]')
            .frameLocator('frame[name="frame-middle"]')
            .locator('#content'),
        ).toContainText('MIDDLE');

        // expect: `page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-left"]').locator('body')` contains `LEFT`.
        await expect(
          page
            .frameLocator('frame[name="frame-top"]')
            .frameLocator('frame[name="frame-left"]')
            .locator('body'),
        ).toContainText('LEFT');

        // expect: `page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-right"]').locator('body')` contains `RIGHT`.
        await expect(
          page
            .frameLocator('frame[name="frame-top"]')
            .frameLocator('frame[name="frame-right"]')
            .locator('body'),
        ).toContainText('RIGHT');
      });

      await test.step('Use a single-level frameLocator for the bottom frame.', async () => {
        // expect: `page.frameLocator('frame[name="frame-bottom"]').locator('body')` contains `BOTTOM`.
        await expect(page.frameLocator('frame[name="frame-bottom"]').locator('body')).toContainText(
          'BOTTOM',
        );
      });
    });
  });
});

// From direct-frame-top.spec.ts
test.describe('direct-frame-top', () => {
  test.describe('Frameset structure and frame content', () => {
    test('@regression Direct navigation to /frame_top renders its three child frames', async ({
      page,
    }) => {
      await test.step('Navigate directly to https://the-internet.herokuapp.com/frame_top.', async () => {
        const response = await page.goto('/frame_top');

        // expect: The response status is 200.
        expect(response?.status()).toBe(200);

        // expect: The document title is empty.
        expect(await page.title()).toBe('');

        // expect: `page.frames()` returns 4 frames (the main frameset document plus `frame-left`, `frame-middle`, `frame-right`).
        expect(page.frames()).toHaveLength(4);
      });

      await test.step('Inspect the child frames of this directly loaded frameset.', async () => {
        // expect: Child frame names are `frame-left`, `frame-middle`, and `frame-right`.
        expect(
          page
            .mainFrame()
            .childFrames()
            .map((frame) => frame.name()),
        ).toEqual(['frame-left', 'frame-middle', 'frame-right']);

        // expect: `frame-left` body text is `LEFT`, `frame-middle` `#content` text is `MIDDLE`, and `frame-right` body text is `RIGHT`.
        const frameLeft = page.frame({ name: 'frame-left' });
        const frameMiddle = page.frame({ name: 'frame-middle' });
        const frameRight = page.frame({ name: 'frame-right' });
        expect(frameLeft).not.toBeNull();
        expect(frameMiddle).not.toBeNull();
        expect(frameRight).not.toBeNull();
        await expect(frameLeft!.locator('body')).toHaveText('LEFT');
        await expect(frameMiddle!.locator('#content')).toHaveText('MIDDLE');
        await expect(frameRight!.locator('body')).toHaveText('RIGHT');

        // expect: No frame named `frame-top` or `frame-bottom` exists on this page.
        expect(page.frame({ name: 'frame-top' })).toBeNull();
        expect(page.frame({ name: 'frame-bottom' })).toBeNull();
        expect(page.frames().map((frame) => frame.name())).not.toContain('frame-top');
        expect(page.frames().map((frame) => frame.name())).not.toContain('frame-bottom');
      });
    });
  });
});

// From initial-frameset.spec.ts
test.describe('initial-frameset', () => {
  test.describe('Frameset structure and frame content', () => {
    test('@regression Initial frameset structure and frame inventory', async ({ page }) => {
      let frameTop: import('@playwright/test').Frame | null;

      await test.step('Navigate to https://the-internet.herokuapp.com/nested_frames.', async () => {
        const response = await page.goto('/nested_frames');

        // expect: The response status is 200.
        expect(response?.status()).toBe(200);

        // expect: The document title is empty (`page.title()` is `""`).
        expect(await page.title()).toBe('');

        // expect: `page.frames()` returns 6 frames.
        const frames = page.frames();
        expect(frames).toHaveLength(6);
      });

      await test.step('Inspect the names, URLs and parents of all frames.', async () => {
        const mainFrame = page.mainFrame();
        frameTop = page.frame({ name: 'frame-top' });
        const frameBottom = page.frame({ name: 'frame-bottom' });
        const frameLeft = page.frame({ name: 'frame-left' });
        const frameMiddle = page.frame({ name: 'frame-middle' });
        const frameRight = page.frame({ name: 'frame-right' });

        // expect: The main frame has name `""` and URL `https://the-internet.herokuapp.com/nested_frames`.
        expect(mainFrame.name()).toBe('');
        expect(mainFrame.url()).toBe(fullUrl('/nested_frames'));

        // expect: `frame-top` has URL `https://the-internet.herokuapp.com/frame_top` and its parent is the main frame.
        expect(frameTop).not.toBeNull();
        expect(frameTop!.url()).toBe(fullUrl('/frame_top'));
        expect(frameTop!.parentFrame()).toBe(mainFrame);

        // expect: `frame-bottom` has URL `https://the-internet.herokuapp.com/frame_bottom` and its parent is the main frame.
        expect(frameBottom).not.toBeNull();
        expect(frameBottom!.url()).toBe(fullUrl('/frame_bottom'));
        expect(frameBottom!.parentFrame()).toBe(mainFrame);

        // expect: `frame-left`, `frame-middle`, and `frame-right` have URLs `/frame_left`, `/frame_middle`, and `/frame_right` and their parent is the `frame-top` frame.
        expect(frameLeft).not.toBeNull();
        expect(frameLeft!.url()).toBe(fullUrl('/frame_left'));
        expect(frameLeft!.parentFrame()).toBe(frameTop);
        expect(frameMiddle).not.toBeNull();
        expect(frameMiddle!.url()).toBe(fullUrl('/frame_middle'));
        expect(frameMiddle!.parentFrame()).toBe(frameTop);
        expect(frameRight).not.toBeNull();
        expect(frameRight!.url()).toBe(fullUrl('/frame_right'));
        expect(frameRight!.parentFrame()).toBe(frameTop);
      });

      await test.step('Count `<frame>` elements in the main document and in `frame-top`.', async () => {
        // expect: The main frame contains exactly 2 `<frame>` elements (`frame-top` and `frame-bottom`).
        const mainFrameEls = page.locator('frame');
        await expect(mainFrameEls).toHaveCount(2);
        expect(
          await mainFrameEls.evaluateAll((els) => els.map((el) => el.getAttribute('name'))),
        ).toEqual(['frame-top', 'frame-bottom']);

        // expect: The `frame-top` frame contains exactly 3 `<frame>` elements (`frame-left`, `frame-middle`, `frame-right`).
        const topFrameEls = frameTop!.locator('frame');
        await expect(topFrameEls).toHaveCount(3);
        expect(
          await topFrameEls.evaluateAll((els) => els.map((el) => el.getAttribute('name'))),
        ).toEqual(['frame-left', 'frame-middle', 'frame-right']);

        // expect: The main frame has no `<body>` element (`page.locator('body').count()` is 0).
        await expect(page.locator('body')).toHaveCount(0);
      });
    });
  });
});

// From left-right-frames.spec.ts
test.describe('left-right-frames', () => {
  test.describe('Frameset structure and frame content', () => {
    test('@regression Read the left and right frames', async ({ page }) => {
      await test.step("Navigate to /nested_frames and resolve `page.frame({ name: 'frame-left' })`.", async () => {
        await page.goto('/nested_frames');
        const frameLeft = page.frame({ name: 'frame-left' });

        // expect: The frame resolves and its URL is `https://the-internet.herokuapp.com/frame_left`.
        expect(frameLeft).not.toBeNull();
        expect(frameLeft!.url()).toBe(fullUrl('/frame_left'));

        // expect: The body text of `frame-left` is `LEFT`.
        await expect(frameLeft!.locator('body')).toHaveText('LEFT');

        // expect: No `#content` element exists in `frame-left`.
        await expect(frameLeft!.locator('#content')).toHaveCount(0);
      });

      await test.step("Resolve `page.frame({ name: 'frame-right' })`.", async () => {
        const frameRight = page.frame({ name: 'frame-right' });

        // expect: The frame URL is `https://the-internet.herokuapp.com/frame_right`.
        expect(frameRight).not.toBeNull();
        expect(frameRight!.url()).toBe(fullUrl('/frame_right'));

        // expect: The body text of `frame-right` is `RIGHT`.
        await expect(frameRight!.locator('body')).toHaveText('RIGHT');

        // expect: No `#content` element exists in `frame-right`.
        await expect(frameRight!.locator('#content')).toHaveCount(0);
      });
    });
  });
});

// From main-page-does-not-pierce-frames.spec.ts
test.describe('main-page-does-not-pierce-frames', () => {
  test.describe('Frameset structure and frame content', () => {
    test('@regression Locators on the main page do not cross frame boundaries', async ({
      page,
    }) => {
      await test.step('Navigate to /nested_frames.', async () => {
        await page.goto('/nested_frames');

        // expect: The page URL is https://the-internet.herokuapp.com/nested_frames.
        await expect(page).toHaveURL('/nested_frames');
      });

      await test.step('Query for body content and frame text using ordinary page locators.', async () => {
        // expect: `page.locator('body').count()` is 0 (the main document is a frameset).
        await expect(page.locator('body')).toHaveCount(0);

        // expect: `page.getByText('MIDDLE').count()` is 0.
        await expect(page.getByText('MIDDLE')).toHaveCount(0);

        // expect: `page.getByText('LEFT').count()` is 0.
        await expect(page.getByText('LEFT')).toHaveCount(0);

        // expect: `page.getByText('RIGHT').count()` is 0.
        await expect(page.getByText('RIGHT')).toHaveCount(0);

        // expect: `page.getByText('BOTTOM').count()` is 0.
        await expect(page.getByText('BOTTOM')).toHaveCount(0);
      });

      await test.step('Confirm the same texts are found when searching the child frames.', async () => {
        // expect: `MIDDLE` is found in `frame-middle`, `LEFT` in `frame-left`, `RIGHT` in `frame-right`, and `BOTTOM` in `frame-bottom`.
        const frameMiddle = page.frame({ name: 'frame-middle' });
        const frameLeft = page.frame({ name: 'frame-left' });
        const frameRight = page.frame({ name: 'frame-right' });
        const frameBottom = page.frame({ name: 'frame-bottom' });
        expect(frameMiddle).not.toBeNull();
        expect(frameLeft).not.toBeNull();
        expect(frameRight).not.toBeNull();
        expect(frameBottom).not.toBeNull();
        await expect(frameMiddle!.getByText('MIDDLE')).toHaveCount(1);
        await expect(frameLeft!.getByText('LEFT')).toHaveCount(1);
        await expect(frameRight!.getByText('RIGHT')).toHaveCount(1);
        await expect(frameBottom!.getByText('BOTTOM')).toHaveCount(1);
      });
    });
  });
});

// From middle-frame.spec.ts
test.describe('middle-frame', () => {
  test.describe('Frameset structure and frame content', () => {
    test('@regression Read the middle frame through its content element', async ({ page }) => {
      let frameMiddle: import('@playwright/test').Frame | null;
      let frameLeft: import('@playwright/test').Frame | null;
      let frameRight: import('@playwright/test').Frame | null;

      await test.step("Navigate to /nested_frames and resolve `page.frame({ name: 'frame-middle' })`.", async () => {
        await page.goto('/nested_frames');
        frameMiddle = page.frame({ name: 'frame-middle' });
        frameLeft = page.frame({ name: 'frame-left' });
        frameRight = page.frame({ name: 'frame-right' });

        // expect: The frame URL is `https://the-internet.herokuapp.com/frame_middle`.
        expect(frameMiddle).not.toBeNull();
        expect(frameMiddle!.url()).toBe(fullUrl('/frame_middle'));
      });

      await test.step('Locate `#content` inside the middle frame.', async () => {
        const content = frameMiddle!.locator('#content');

        // expect: Exactly one `#content` element is present and visible.
        await expect(content).toHaveCount(1);
        await expect(content).toBeVisible();

        // expect: The `#content` text is `MIDDLE`.
        await expect(content).toHaveText('MIDDLE');

        // expect: The middle frame body text is `MIDDLE`.
        await expect(frameMiddle!.locator('body')).toHaveText('MIDDLE');

        // expect: `frame-left` and `frame-right` do not contain `#content`.
        expect(frameLeft).not.toBeNull();
        expect(frameRight).not.toBeNull();
        await expect(frameLeft!.locator('#content')).toHaveCount(0);
        await expect(frameRight!.locator('#content')).toHaveCount(0);
      });
    });
  });
});

// From top-level-frames.spec.ts
test.describe('top-level-frames', () => {
  test.describe('Frameset structure and frame content', () => {
    test('@regression Top-level frames expose the expected child structure', async ({ page }) => {
      let frameTop: import('@playwright/test').Frame | null;
      let frameBottom: import('@playwright/test').Frame | null;

      await test.step("Navigate to /nested_frames and resolve `page.frame({ name: 'frame-top' })` and `page.frame({ name: 'frame-bottom' })`.", async () => {
        await page.goto('/nested_frames');
        frameTop = page.frame({ name: 'frame-top' });
        frameBottom = page.frame({ name: 'frame-bottom' });

        // expect: Both frames resolve to non-null frames.
        expect(frameTop).not.toBeNull();
        expect(frameBottom).not.toBeNull();

        // expect: `frame-top` has exactly 3 child frames named `frame-left`, `frame-middle`, and `frame-right` in that order.
        expect(frameTop!.childFrames().map((frame) => frame.name())).toEqual([
          'frame-left',
          'frame-middle',
          'frame-right',
        ]);

        // expect: `frame-bottom` has zero child frames.
        expect(frameBottom!.childFrames()).toHaveLength(0);
      });

      await test.step('Inspect the documents of `frame-top` and `frame-bottom`.', async () => {
        // expect: `frame-top` has no `<body>` element.
        await expect(frameTop!.locator('body')).toHaveCount(0);

        // expect: `frame-bottom` has url `https://the-internet.herokuapp.com/frame_bottom`.
        expect(frameBottom!.url()).toBe(fullUrl('/frame_bottom'));

        // expect: Locating `body` in `frame-bottom` yields the text `BOTTOM`.
        await expect(frameBottom!.locator('body')).toHaveText('BOTTOM');
      });
    });
  });
});
