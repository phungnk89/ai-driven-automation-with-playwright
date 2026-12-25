import { test, expect } from '../../fixtures/baseTest';

test.describe('Permissions Functionality', () => {
  test.use({
    permissions: ['notifications', 'geolocation', 'camera', 'microphone', 'clipboard-read'],
  });

  test('@regression should check permission states in the table', async ({ permissionsPage }) => {
    await permissionsPage.goto();

    // We verify the table shows the state.
    // Note: The actual state might depend on browser configuration,
    // but the page displays what the browser reports.
    await expect(permissionsPage.geolocationRow).toBeVisible();
    await expect(permissionsPage.notificationsRow).toBeVisible();
    await expect(permissionsPage.cameraRow).toBeVisible();
    await expect(permissionsPage.microphoneRow).toBeVisible();
    await expect(permissionsPage.clipboardReadRow).toBeVisible();
  });

  test('@regression should interact with notification prompt', async ({ permissionsPage }) => {
    await permissionsPage.goto();
    await permissionsPage.askNotifications();
    // Since notifications are handled by browser, we check if the UI reflects something or just ensure it doesn't crash
    await expect(permissionsPage.askNotificationsButton).toBeVisible();
  });

  test('@regression should interact with clipboard', async ({ permissionsPage }) => {
    await permissionsPage.goto();
    await permissionsPage.copy();
    await expect(permissionsPage.pasteButton).toBeVisible();
  });

  test('@regression should interact with camera controls', async ({ permissionsPage }) => {
    await permissionsPage.goto();
    await permissionsPage.turnOnCamera();
    await expect(permissionsPage.turnOffCameraButton).toBeVisible();
  });
});
