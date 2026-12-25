// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From both-examples-sequential-flow.spec.ts
test.describe('both-examples-sequential-flow', () => {
  test.describe('Cross-example flow and routing errors', () => {
    test('@regression Complete both examples sequentially starting from the index', async ({
      page,
    }) => {
      let example1Link: import('@playwright/test').Locator;
      let example2Link: import('@playwright/test').Locator;
      let startButton: import('@playwright/test').Locator;
      let helloHeading: import('@playwright/test').Locator;
      let loading: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading.', async () => {
        await page.goto('/dynamic_loading');
        example1Link = page.getByRole('link', {
          name: 'Example 1: Element on page that is hidden',
        });
        example2Link = page.getByRole('link', {
          name: 'Example 2: Element rendered after the fact',
        });
        await expect(example1Link).toBeVisible();
        await expect(example2Link).toBeVisible();
      });

      await test.step("Click the link 'Example 1: Element on page that is hidden'.", async () => {
        await example1Link.click();
        await expect(page).toHaveURL('/dynamic_loading/1');
        startButton = page.getByRole('button', { name: 'Start' });
        helloHeading = page.getByRole('heading', {
          name: 'Hello World!',
          level: 4,
        });
        await expect(startButton).toBeVisible();
        await expect(helloHeading).toBeHidden();
      });

      await test.step("Click the 'Start' button and wait for the 'Hello World!' heading to become visible (timeout 10 seconds).", async () => {
        await startButton.click();
        loading = page.locator('#loading');
        await expect(helloHeading).toBeVisible({ timeout: 10000 });
        await expect(loading).toBeHidden();
        await expect(startButton).toBeHidden();
      });

      await test.step('Go back to the index in browser history (page.goBack()).', async () => {
        await page.goBack();
        await expect(page).toHaveURL('/dynamic_loading');
        await expect(example2Link).toBeVisible();
      });

      await test.step("Click the link 'Example 2: Element rendered after the fact'.", async () => {
        await example2Link.click();
        await expect(page).toHaveURL('/dynamic_loading/2');
        await expect(startButton).toBeVisible();
        await expect(page.locator('#finish')).toHaveCount(0);
        await expect(helloHeading).toHaveCount(0);
      });

      await test.step("Click the 'Start' button and wait for the 'Hello World!' heading to become visible (timeout 10 seconds).", async () => {
        await startButton.click();
        await expect(helloHeading).toBeVisible({ timeout: 10000 });
        await expect(page.locator('#finish')).toHaveCount(1);
        await expect(page.locator('#finish h4')).toHaveCount(1);
        await expect(loading).toBeHidden();
        await expect(startButton).toBeHidden();
      });
    });
  });
});

// From example1-initial-state.spec.ts
test.describe('example1-initial-state', () => {
  test.describe('Example 1: Element on page that is hidden', () => {
    test('@regression Example 1 initial state', async ({ page }) => {
      // 1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/1.
      await page.goto('/dynamic_loading/1');
      await expect(page).toHaveTitle('The Internet');
      await expect(page).toHaveURL('/dynamic_loading/1');
      await expect(
        page.getByRole('heading', {
          name: 'Dynamically Loaded Page Elements',
          level: 3,
        }),
      ).toBeVisible();
      await expect(
        page.getByRole('heading', {
          name: 'Example 1: Element on page that is hidden',
          level: 4,
        }),
      ).toBeVisible();
      const startButton = page.getByRole('button', { name: 'Start' });
      await expect(startButton).toBeVisible();
      await expect(startButton).toBeEnabled();

      // The result container #finish exists in the DOM but is hidden.
      const finish = page.locator('#finish');
      await expect(finish).toHaveCount(1);
      await expect(finish).toHaveCSS('display', 'none');
      await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toBeHidden();
      await expect(finish.locator('h4')).toBeHidden();

      await expect(page.getByText('Loading...')).toHaveCount(0);
      await expect(page.locator('#loading')).toHaveCount(0);
    });
  });
});

// From example1-keyboard-start.spec.ts
test.describe('example1-keyboard-start', () => {
  test.describe('Example 1: Element on page that is hidden', () => {
    test('@regression Start can be activated with the keyboard', async ({ page }) => {
      let startButton: import('@playwright/test').Locator;
      let loading: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/1.', async () => {
        await page.goto('/dynamic_loading/1');
        startButton = page.getByRole('button', { name: 'Start' });
        await expect(startButton).toBeVisible();
      });

      await test.step("Move keyboard focus to the 'Start' button (Tab or focus) and verify it is focused.", async () => {
        await startButton.focus();
        await expect(startButton).toBeFocused();
      });

      await test.step('Press the Enter key.', async () => {
        await page.keyboard.press('Enter');
        loading = page.locator('#loading');
        await expect(loading).toBeVisible();
        await expect(loading).toContainText('Loading...');
        await expect(startButton).toBeHidden();
        await expect(page.locator('#finish h4')).toBeHidden();
      });

      await test.step("Wait for the 'Hello World!' heading to become visible (timeout 10 seconds).", async () => {
        const helloHeading = page.getByRole('heading', {
          name: 'Hello World!',
          level: 4,
        });
        await expect(helloHeading).toBeVisible({ timeout: 10000 });
        await expect(loading).toBeHidden();
        await expect(startButton).toBeHidden();
      });
    });
  });
});

// From example1-loading-happy-path.spec.ts
test.describe('example1-loading-happy-path', () => {
  test.describe('Example 1: Element on page that is hidden', () => {
    test('@regression Start shows the loading indicator then reveals the hidden result', async ({
      page,
    }) => {
      let startButton: import('@playwright/test').Locator;
      let helloHeading: import('@playwright/test').Locator;
      let loading: import('@playwright/test').Locator;
      let start: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/1.', async () => {
        await page.goto('/dynamic_loading/1');
        startButton = page.getByRole('button', { name: 'Start' });
        await expect(startButton).toBeVisible();
        helloHeading = page.getByRole('heading', {
          name: 'Hello World!',
          level: 4,
        });
        await expect(helloHeading).toBeHidden();
        loading = page.locator('#loading');
        await expect(loading).toHaveCount(0);
      });

      await test.step("Click the 'Start' button.", async () => {
        await startButton.click();
        start = page.locator('#start');
        await expect(start).toHaveCSS('display', 'none');
        await expect(startButton).toBeHidden();

        await expect(loading).toBeVisible();
        await expect(loading).toContainText('Loading...');
        const spinner = loading.locator('img');
        await expect(spinner).toBeVisible();
        await expect(spinner).toHaveAttribute('src', '/img/ajax-loader.gif');
        await expect(page.locator('#finish h4')).toBeHidden();
      });

      await test.step("Wait for the heading 'Hello World!' to become visible (allow up to 10 seconds for the ~5-second delay).", async () => {
        await expect(helloHeading).toBeVisible({ timeout: 10000 });
        await expect(helloHeading).toHaveCount(1);
        await expect(loading).toBeHidden();
        await expect(page.getByText('Loading...')).toBeHidden();
        await expect(start).toHaveCSS('display', 'none');
        await expect(startButton).toBeHidden();
      });
    });
  });
});

// From example1-loading-timing-boundary.spec.ts
test.describe('example1-loading-timing-boundary', () => {
  test.describe('Example 1: Element on page that is hidden', () => {
    test('@regression Loading indicator remains visible until the delay completes (timing boundary)', async ({
      page,
    }) => {
      let startButton: import('@playwright/test').Locator;
      let finishHeading: import('@playwright/test').Locator;
      let loading: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/1.', async () => {
        await page.goto('/dynamic_loading/1');
        startButton = page.getByRole('button', { name: 'Start' });
        await expect(startButton).toBeVisible();
        finishHeading = page.locator('#finish h4');
        await expect(finishHeading).toBeHidden();
      });

      await test.step("Click the 'Start' button.", async () => {
        await startButton.click();
        loading = page.locator('#loading');
        await expect(loading).toBeVisible();
        await expect(loading).toContainText('Loading...');
        await expect(startButton).toBeHidden();
      });

      await test.step('Wait about 1 second (well below the 5-second simulated delay).', async () => {
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing boundary from the spec (5s simulated delay)
        await page.waitForTimeout(1000);
        await expect(loading).toBeVisible();
        await expect(loading).toContainText('Loading...');
        await expect(finishHeading).toBeHidden();
      });

      await test.step("Wait for the heading 'Hello World!' to become visible (allow up to 10 seconds).", async () => {
        const helloHeading = page.getByRole('heading', {
          name: 'Hello World!',
          level: 4,
        });
        await expect(helloHeading).toBeVisible({ timeout: 10000 });
        await expect(loading).toBeHidden();
        await expect(page.getByText('Loading...')).toBeHidden();
        await expect(startButton).toBeHidden();
      });
    });
  });
});

// From example1-reload-after-completion.spec.ts
test.describe('example1-reload-after-completion', () => {
  test.describe('Example 1: Element on page that is hidden', () => {
    test('@regression Reloading after completion resets the page and allows a second run', async ({
      page,
    }) => {
      let startButton: import('@playwright/test').Locator;
      let finishHeading: import('@playwright/test').Locator;
      let helloHeading: import('@playwright/test').Locator;
      let loading: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/1.', async () => {
        await page.goto('/dynamic_loading/1');
        startButton = page.getByRole('button', { name: 'Start' });
        finishHeading = page.locator('#finish h4');
        await expect(startButton).toBeVisible();
        await expect(finishHeading).toBeHidden();
      });

      await test.step("Click the 'Start' button and wait for the 'Hello World!' heading to become visible (timeout 10 seconds).", async () => {
        await startButton.click();
        helloHeading = page.getByRole('heading', {
          name: 'Hello World!',
          level: 4,
        });
        await expect(helloHeading).toBeVisible({ timeout: 10000 });
        await expect(startButton).toBeHidden();
      });

      await test.step('Reload the page.', async () => {
        await page.reload();
        await expect(startButton).toBeVisible();
        await expect(finishHeading).toBeHidden();
        await expect(helloHeading).toBeHidden();
        await expect(page.getByText('Loading...')).toHaveCount(0);
      });

      await test.step("Click the 'Start' button again.", async () => {
        await startButton.click();
        loading = page.locator('#loading');
        await expect(loading).toBeVisible();
        await expect(loading).toContainText('Loading...');
        await expect(startButton).toBeHidden();
        await expect(finishHeading).toBeHidden();
      });

      await test.step("Wait for the 'Hello World!' heading to become visible again (timeout 10 seconds).", async () => {
        await expect(helloHeading).toBeVisible({ timeout: 10000 });
        await expect(page.locator('#finish h4')).toHaveCount(1);
        await expect(loading).toBeHidden();
        await expect(startButton).toBeHidden();
      });
    });
  });
});

// From example1-reload-during-loading.spec.ts
test.describe('example1-reload-during-loading', () => {
  test.describe('Example 1: Element on page that is hidden', () => {
    test('@regression Reloading while loading cancels the pending load and resets the page', async ({
      page,
    }) => {
      let startButton: import('@playwright/test').Locator;
      let finishHeading: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/1.', async () => {
        await page.goto('/dynamic_loading/1');
        startButton = page.getByRole('button', { name: 'Start' });
        finishHeading = page.locator('#finish h4');
        await expect(startButton).toBeVisible();
        await expect(finishHeading).toBeHidden();
      });

      await test.step("Click the 'Start' button.", async () => {
        await startButton.click();
        const loading = page.locator('#loading');
        await expect(loading).toBeVisible();
        await expect(loading).toContainText('Loading...');
        await expect(startButton).toBeHidden();
      });

      await test.step('Reload the page immediately, before the 5-second delay elapses (page.reload()).', async () => {
        await page.reload();
        await expect(page).toHaveURL('/dynamic_loading/1');
        await expect(startButton).toBeVisible();
        await expect(startButton).toBeEnabled();
        await expect(page.getByText('Loading...')).toHaveCount(0);
        await expect(page.locator('#loading')).toHaveCount(0);
        await expect(finishHeading).toBeHidden();
      });

      await test.step('Wait 6 seconds (longer than the original 5-second delay).', async () => {
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing boundary from the spec (5s simulated delay)
        await page.waitForTimeout(6000);
        await expect(startButton).toBeVisible();
        await expect(page.locator('#loading')).toHaveCount(0);
        await expect(page.getByText('Loading...')).toHaveCount(0);
        await expect(finishHeading).toBeHidden();
        await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toBeHidden();
      });
    });
  });
});

// From example2-initial-state.spec.ts
test.describe('example2-initial-state', () => {
  test.describe('Example 2: Element rendered after the fact', () => {
    test('@regression Example 2 initial state', async ({ page }) => {
      // 1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/2.
      await page.goto('/dynamic_loading/2');
      await expect(page).toHaveTitle('The Internet');
      await expect(page).toHaveURL('/dynamic_loading/2');
      await expect(
        page.getByRole('heading', {
          name: 'Dynamically Loaded Page Elements',
          level: 3,
        }),
      ).toBeVisible();
      await expect(
        page.getByRole('heading', {
          name: 'Example 2: Element rendered after the fact',
          level: 4,
        }),
      ).toBeVisible();
      const startButton = page.getByRole('button', { name: 'Start' });
      await expect(startButton).toBeVisible();
      await expect(startButton).toBeEnabled();

      await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
      await expect(page.locator('#finish')).toHaveCount(0);
      await expect(page.getByText('Loading...')).toHaveCount(0);
      await expect(page.locator('#loading')).toHaveCount(0);
    });
  });
});

// From example2-keyboard-start.spec.ts
test.describe('example2-keyboard-start', () => {
  test.describe('Example 2: Element rendered after the fact', () => {
    test('@regression Start can be activated with the keyboard', async ({ page }) => {
      let startButton: import('@playwright/test').Locator;
      let loading: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/2.', async () => {
        await page.goto('/dynamic_loading/2');
        startButton = page.getByRole('button', { name: 'Start' });
        await expect(startButton).toBeVisible();
      });

      await test.step("Move keyboard focus to the 'Start' button (Tab or focus) and verify it is focused.", async () => {
        await startButton.focus();
        await expect(startButton).toBeFocused();
      });

      await test.step('Press the Enter key.', async () => {
        await page.keyboard.press('Enter');
        loading = page.locator('#loading');
        await expect(loading).toBeVisible();
        await expect(loading).toContainText('Loading...');
        await expect(startButton).toBeHidden();
        await expect(page.locator('#finish')).toHaveCount(0);
      });

      await test.step("Wait for the 'Hello World!' heading to become visible (timeout 10 seconds).", async () => {
        const helloHeading = page.getByRole('heading', {
          name: 'Hello World!',
          level: 4,
        });
        await expect(helloHeading).toBeVisible({ timeout: 10000 });
        await expect(loading).toBeHidden();
        await expect(startButton).toBeHidden();
      });
    });
  });
});

// From example2-loading-happy-path.spec.ts
test.describe('example2-loading-happy-path', () => {
  test.describe('Example 2: Element rendered after the fact', () => {
    test('@regression Start shows the loading indicator then renders the result after the fact', async ({
      page,
    }) => {
      let startButton: import('@playwright/test').Locator;
      let helloHeading: import('@playwright/test').Locator;
      let loading: import('@playwright/test').Locator;
      let start: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/2.', async () => {
        await page.goto('/dynamic_loading/2');
        startButton = page.getByRole('button', { name: 'Start' });
        await expect(startButton).toBeVisible();
        helloHeading = page.getByRole('heading', {
          name: 'Hello World!',
          level: 4,
        });
        loading = page.locator('#loading');
        await expect(helloHeading).toHaveCount(0);
        await expect(page.locator('#finish')).toHaveCount(0);
        await expect(loading).toHaveCount(0);
      });

      await test.step("Click the 'Start' button.", async () => {
        await startButton.click();
        start = page.locator('#start');
        await expect(start).toHaveCSS('display', 'none');
        await expect(startButton).toBeHidden();
        await expect(loading).toBeVisible();
        await expect(loading).toContainText('Loading...');
        const spinner = loading.locator('img');
        await expect(spinner).toBeVisible();
        await expect(spinner).toHaveAttribute('src', '/img/ajax-loader.gif');
        await expect(helloHeading).toHaveCount(0);
        await expect(page.locator('#finish')).toHaveCount(0);
      });

      await test.step("Wait for the heading 'Hello World!' to become visible (allow up to 10 seconds for the ~5-second delay).", async () => {
        await expect(helloHeading).toBeVisible({ timeout: 10000 });
        await expect(page.locator('#finish')).toHaveCount(1);
        await expect(page.locator('#finish h4')).toHaveCount(1);
        await expect(loading).toBeHidden();
        await expect(page.locator('#loading')).toHaveCSS('display', 'none');
        await expect(page.getByText('Loading...')).toBeHidden();
        await expect(start).toHaveCSS('display', 'none');
        await expect(startButton).toBeHidden();
      });
    });
  });
});

// From example2-loading-timing-boundary.spec.ts
test.describe('example2-loading-timing-boundary', () => {
  test.describe('Example 2: Element rendered after the fact', () => {
    test('@regression Result does not exist before the delay completes (timing boundary)', async ({
      page,
    }) => {
      let startButton: import('@playwright/test').Locator;
      let helloHeading: import('@playwright/test').Locator;
      let loading: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/2.', async () => {
        await page.goto('/dynamic_loading/2');
        startButton = page.getByRole('button', { name: 'Start' });
        helloHeading = page.getByRole('heading', {
          name: 'Hello World!',
          level: 4,
        });
        await expect(startButton).toBeVisible();
        await expect(helloHeading).toHaveCount(0);
      });

      await test.step("Click the 'Start' button.", async () => {
        await startButton.click();
        loading = page.locator('#loading');
        await expect(loading).toBeVisible();
        await expect(loading).toContainText('Loading...');
        await expect(startButton).toBeHidden();
      });

      await test.step('Wait about 1 second (well below the 5-second simulated delay).', async () => {
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing boundary from the spec (5s simulated delay)
        await page.waitForTimeout(1000);
        await expect(loading).toBeVisible();
        await expect(loading).toContainText('Loading...');
        await expect(helloHeading).toHaveCount(0);
        await expect(page.locator('#finish')).toHaveCount(0);
      });

      await test.step("Wait for the heading 'Hello World!' to become visible (allow up to 10 seconds).", async () => {
        await expect(helloHeading).toBeVisible({ timeout: 10000 });
        await expect(loading).toBeHidden();
        await expect(page.getByText('Loading...')).toBeHidden();
        await expect(startButton).toBeHidden();
      });
    });
  });
});

// From example2-reload-after-completion.spec.ts
test.describe('example2-reload-after-completion', () => {
  test.describe('Example 2: Element rendered after the fact', () => {
    test('@regression Reloading after completion resets the page and allows a second run', async ({
      page,
    }) => {
      let startButton: import('@playwright/test').Locator;
      let helloHeading: import('@playwright/test').Locator;
      let loading: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/2.', async () => {
        await page.goto('/dynamic_loading/2');
        startButton = page.getByRole('button', { name: 'Start' });
        helloHeading = page.getByRole('heading', {
          name: 'Hello World!',
          level: 4,
        });
        await expect(startButton).toBeVisible();
        await expect(helloHeading).toHaveCount(0);
      });

      await test.step("Click the 'Start' button and wait for the 'Hello World!' heading to become visible (timeout 10 seconds).", async () => {
        await startButton.click();
        await expect(helloHeading).toBeVisible({ timeout: 10000 });
        await expect(startButton).toBeHidden();
      });

      await test.step('Reload the page.', async () => {
        await page.reload();
        await expect(page).toHaveURL('/dynamic_loading/2');
        await expect(startButton).toBeVisible();
        await expect(page.locator('#finish')).toHaveCount(0);
        await expect(helloHeading).toHaveCount(0);
        await expect(page.getByText('Loading...')).toHaveCount(0);
      });

      await test.step("Click the 'Start' button again.", async () => {
        await startButton.click();
        loading = page.locator('#loading');
        await expect(loading).toBeVisible();
        await expect(loading).toContainText('Loading...');
        await expect(startButton).toBeHidden();
        await expect(page.locator('#finish')).toHaveCount(0);
        await expect(helloHeading).toHaveCount(0);
      });

      await test.step("Wait for the 'Hello World!' heading to become visible again (timeout 10 seconds).", async () => {
        await expect(helloHeading).toBeVisible({ timeout: 10000 });
        await expect(page.locator('#finish')).toHaveCount(1);
        await expect(page.locator('#finish h4')).toHaveCount(1);
        await expect(loading).toBeHidden();
        await expect(startButton).toBeHidden();
      });
    });
  });
});

// From example2-reload-during-loading.spec.ts
test.describe('example2-reload-during-loading', () => {
  test.describe('Example 2: Element rendered after the fact', () => {
    test('@regression Reloading while loading cancels the pending render and resets the page', async ({
      page,
    }) => {
      let startButton: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/2.', async () => {
        await page.goto('/dynamic_loading/2');
        startButton = page.getByRole('button', { name: 'Start' });
        await expect(startButton).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
      });

      await test.step("Click the 'Start' button.", async () => {
        await startButton.click();
        const loading = page.locator('#loading');
        await expect(loading).toBeVisible();
        await expect(loading).toContainText('Loading...');
        await expect(startButton).toBeHidden();
      });

      await test.step('Reload the page immediately, before the 5-second delay elapses (page.reload()).', async () => {
        await page.reload();
        await expect(page).toHaveURL('/dynamic_loading/2');
        await expect(startButton).toBeVisible();
        await expect(startButton).toBeEnabled();
        await expect(page.getByText('Loading...')).toHaveCount(0);
        await expect(page.locator('#loading')).toHaveCount(0);
        await expect(page.locator('#finish')).toHaveCount(0);
        await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
      });

      await test.step('Wait 6 seconds (longer than the original 5-second delay).', async () => {
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing boundary from the spec (5s simulated delay)
        await page.waitForTimeout(6000);
        await expect(startButton).toBeVisible();
        await expect(page.locator('#loading')).toHaveCount(0);
        await expect(page.getByText('Loading...')).toHaveCount(0);
        await expect(page.locator('#finish')).toHaveCount(0);
        await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
      });
    });
  });
});

// From home-link-navigation.spec.ts
test.describe('home-link-navigation', () => {
  test.describe('Dynamic Loading index page and navigation', () => {
    test('@regression Header home link leads back to the Dynamic Loading index', async ({
      page,
    }) => {
      await test.step('Navigate directly to https://the-internet.herokuapp.com/dynamic_loading/1.', async () => {
        await page.goto('/dynamic_loading/1');
        await expect(page).toHaveURL('/dynamic_loading/1');
        await expect(page.getByRole('button', { name: 'Start' })).toBeVisible();
        await expect(page.locator('a[href="/dynamic_loading"]')).toHaveCount(0);
      });

      await test.step("Click the header link 'The Internet: home'.", async () => {
        await page.getByRole('link', { name: 'The Internet: home' }).click();
        await expect(page).toHaveURL('/');
        await expect(
          page.getByRole('heading', { name: 'Welcome to the-internet', level: 1 }),
        ).toBeVisible();
      });

      await test.step("Click the link 'Dynamic Loading' in the list of examples.", async () => {
        await page.locator('a[href="/dynamic_loading"]').click();
        await expect(page).toHaveURL('/dynamic_loading');
        await expect(
          page.getByRole('heading', {
            name: 'Dynamically Loaded Page Elements',
            level: 3,
          }),
        ).toBeVisible();
        await expect(
          page.getByRole('link', {
            name: 'Example 1: Element on page that is hidden',
          }),
        ).toBeVisible();
        await expect(
          page.getByRole('link', {
            name: 'Example 2: Element rendered after the fact',
          }),
        ).toBeVisible();
      });
    });
  });
});

// From index-example1-navigation.spec.ts
test.describe('index-example1-navigation', () => {
  test.describe('Dynamic Loading index page and navigation', () => {
    test('@regression Index to Example 1 navigation and back', async ({ page }) => {
      let example1Link: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading.', async () => {
        await page.goto('/dynamic_loading');
        example1Link = page.getByRole('link', {
          name: 'Example 1: Element on page that is hidden',
        });
        await expect(example1Link).toBeVisible();
      });

      await test.step("Click the link 'Example 1: Element on page that is hidden'.", async () => {
        await example1Link.click();
        await expect(page).toHaveURL('/dynamic_loading/1');
        await expect(
          page.getByRole('heading', {
            name: 'Dynamically Loaded Page Elements',
            level: 3,
          }),
        ).toBeVisible();
        await expect(
          page.getByRole('heading', {
            name: 'Example 1: Element on page that is hidden',
            level: 4,
          }),
        ).toBeVisible();
        const startButton = page.getByRole('button', { name: 'Start' });
        await expect(startButton).toBeVisible();
        await expect(startButton).toBeEnabled();
        await expect(page.getByText('Loading...')).toBeHidden();
        await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toBeHidden();
      });

      await test.step('Go back in browser history (page.goBack()).', async () => {
        await page.goBack();
        await expect(page).toHaveURL('/dynamic_loading');
        await expect(
          page.getByRole('heading', {
            name: 'Dynamically Loaded Page Elements',
            level: 3,
          }),
        ).toBeVisible();
        await expect(example1Link).toBeVisible();
        await expect(
          page.getByRole('link', {
            name: 'Example 2: Element rendered after the fact',
          }),
        ).toBeVisible();
        await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
      });
    });
  });
});

// From index-example2-navigation.spec.ts
test.describe('index-example2-navigation', () => {
  test.describe('Dynamic Loading index page and navigation', () => {
    test('@regression Index to Example 2 navigation and back', async ({ page }) => {
      let example2Link: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading.', async () => {
        await page.goto('/dynamic_loading');
        example2Link = page.getByRole('link', {
          name: 'Example 2: Element rendered after the fact',
        });
        await expect(example2Link).toBeVisible();
      });

      await test.step("Click the link 'Example 2: Element rendered after the fact'.", async () => {
        await example2Link.click();
        await expect(page).toHaveURL('/dynamic_loading/2');
        await expect(
          page.getByRole('heading', {
            name: 'Dynamically Loaded Page Elements',
            level: 3,
          }),
        ).toBeVisible();
        await expect(
          page.getByRole('heading', {
            name: 'Example 2: Element rendered after the fact',
            level: 4,
          }),
        ).toBeVisible();
        const startButton = page.getByRole('button', { name: 'Start' });
        await expect(startButton).toBeVisible();
        await expect(startButton).toBeEnabled();
        await expect(page.getByText('Loading...')).toHaveCount(0);
        await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
      });

      await test.step('Go back in browser history (page.goBack()).', async () => {
        await page.goBack();
        await expect(page).toHaveURL('/dynamic_loading');
        await expect(
          page.getByRole('heading', {
            name: 'Dynamically Loaded Page Elements',
            level: 3,
          }),
        ).toBeVisible();
        await expect(
          page.getByRole('link', {
            name: 'Example 1: Element on page that is hidden',
          }),
        ).toBeVisible();
        await expect(example2Link).toBeVisible();
        await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
      });
    });
  });
});

// From index-initial-state.spec.ts
test.describe('index-initial-state', () => {
  test.describe('Dynamic Loading index page and navigation', () => {
    test('@regression Index initial state and links', async ({ page }) => {
      // 1. Navigate to https://the-internet.herokuapp.com/dynamic_loading.
      await page.goto('/dynamic_loading');
      await expect(page).toHaveTitle('The Internet');
      await expect(page).toHaveURL('/dynamic_loading');
      await expect(
        page.getByRole('heading', {
          name: 'Dynamically Loaded Page Elements',
          level: 3,
        }),
      ).toBeVisible();

      const paragraphs = page.locator('#content p');
      await expect(paragraphs).toHaveCount(2);
      await expect(paragraphs.nth(0)).toBeVisible();
      await expect(paragraphs.nth(1)).toBeVisible();

      const example1Link = page.getByRole('link', {
        name: 'Example 1: Element on page that is hidden',
      });
      await expect(example1Link).toBeVisible();
      await expect(example1Link).toHaveAttribute('href', '/dynamic_loading/1');

      const example2Link = page.getByRole('link', {
        name: 'Example 2: Element rendered after the fact',
      });
      await expect(example2Link).toBeVisible();
      await expect(example2Link).toHaveAttribute('href', '/dynamic_loading/2');

      const skipLink = page.getByRole('link', { name: 'Skip to content' });
      await expect(skipLink).toBeVisible();
      await expect(skipLink).toHaveAttribute('href', '#content');

      const homeLink = page.getByRole('link', { name: 'The Internet: home' });
      await expect(homeLink).toBeVisible();
      await expect(homeLink).toHaveAttribute('href', '/');

      const elementalSeleniumLink = page.getByRole('link', {
        name: 'Elemental Selenium',
      });
      await expect(elementalSeleniumLink).toBeVisible();
      await expect(elementalSeleniumLink).toHaveAttribute('href', 'https://elementalselenium.com/');

      const sauceLabsLink = page.getByRole('link', { name: 'Sauce Labs' });
      await expect(sauceLabsLink).toBeVisible();
      await expect(sauceLabsLink).toHaveAttribute('href', 'https://saucelabs.com/');

      await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
      await expect(page.getByText('Loading...')).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
    });
  });
});

// From invalid-example-path-not-found.spec.ts
test.describe('invalid-example-path-not-found', () => {
  test.describe('Cross-example flow and routing errors', () => {
    test('@regression Non-numeric example path returns HTTP 404', async ({ page }) => {
      // 1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/abc and capture the response.
      const response = await page.goto('/dynamic_loading/abc');
      expect(response?.status()).toBe(404);
      await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
      await expect(page.locator('body')).toHaveText('Not Found');
      await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
      await expect(
        page.getByRole('heading', {
          name: 'Dynamically Loaded Page Elements',
          level: 3,
        }),
      ).toHaveCount(0);
      await expect(page.getByText('Loading...')).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
    });
  });
});

// From skip-to-content.spec.ts
test.describe('skip-to-content', () => {
  test.describe('Dynamic Loading index page and navigation', () => {
    test('@regression Skip to content link is the first Tab stop and jumps to main content', async ({
      page,
    }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading.', async () => {
        await page.goto('/dynamic_loading');
        await expect(page).toHaveURL('/dynamic_loading');
        await expect(
          page.getByRole('heading', {
            name: 'Dynamically Loaded Page Elements',
            level: 3,
          }),
        ).toBeVisible();
      });

      await test.step('Press Tab once.', async () => {
        await page.keyboard.press('Tab');
        await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
      });

      await test.step('Press Enter.', async () => {
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL('/dynamic_loading#content');
        await expect(
          page.getByRole('heading', {
            name: 'Dynamically Loaded Page Elements',
            level: 3,
          }),
        ).toBeVisible();
        await expect(
          page.getByRole('link', {
            name: 'Example 1: Element on page that is hidden',
          }),
        ).toBeVisible();
        await expect(
          page.getByRole('link', {
            name: 'Example 2: Element rendered after the fact',
          }),
        ).toBeVisible();
        await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
      });
    });
  });
});

// From trailing-slash-not-found.spec.ts
test.describe('trailing-slash-not-found', () => {
  test.describe('Cross-example flow and routing errors', () => {
    test('@regression Trailing-slash URLs return HTTP 404', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/ and capture the response.', async () => {
        const responseIndex = await page.goto('/dynamic_loading/');
        expect(responseIndex?.status()).toBe(404);
        await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
        await expect(page.locator('body')).toHaveText('Not Found');
        await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
        await expect(
          page.getByRole('heading', {
            name: 'Dynamically Loaded Page Elements',
            level: 3,
          }),
        ).toHaveCount(0);
        await expect(
          page.getByRole('link', {
            name: 'Example 1: Element on page that is hidden',
          }),
        ).toHaveCount(0);
        await expect(
          page.getByRole('link', {
            name: 'Example 2: Element rendered after the fact',
          }),
        ).toHaveCount(0);
        await expect(page.locator('a')).toHaveCount(0);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/1/ and capture the response.', async () => {
        const responseExample1 = await page.goto('/dynamic_loading/1/');
        expect(responseExample1?.status()).toBe(404);
        await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
        await expect(page.getByText('Loading...')).toHaveCount(0);
        await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/2/ and capture the response.', async () => {
        const responseExample2 = await page.goto('/dynamic_loading/2/');
        expect(responseExample2?.status()).toBe(404);
        await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
        await expect(page.getByText('Loading...')).toHaveCount(0);
        await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
      });
    });
  });
});

// From unknown-example-not-found.spec.ts
test.describe('unknown-example-not-found', () => {
  test.describe('Cross-example flow and routing errors', () => {
    test('@regression Out-of-range example numbers return HTTP 404', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/3 and capture the response.', async () => {
        const response3 = await page.goto('/dynamic_loading/3');
        expect(response3?.status()).toBe(404);
        await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
        await expect(page.locator('body')).toHaveText('Not Found');
        await expect(page.locator('h1')).toHaveText('Not Found');
        await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
        await expect(
          page.getByRole('heading', {
            name: 'Dynamically Loaded Page Elements',
            level: 3,
          }),
        ).toHaveCount(0);
        await expect(page.getByText('Loading...')).toHaveCount(0);
        await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/0 and capture the response.', async () => {
        const response0 = await page.goto('/dynamic_loading/0');
        expect(response0?.status()).toBe(404);
        await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
        await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/12 and capture the response.', async () => {
        const response12 = await page.goto('/dynamic_loading/12');
        expect(response12?.status()).toBe(404);
        await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
        await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
      });
    });
  });
});
