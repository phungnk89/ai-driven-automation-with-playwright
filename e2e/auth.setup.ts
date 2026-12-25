import { test as setup } from '../fixtures/baseTest';
import { LoginPage } from '../pages/LoginPage';
import { validUser } from '../data/users';

const authFile = 'playwright/.auth/user.json';

setup('authenticate', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(validUser);
  await page.waitForURL('/secure');
  await page.context().storageState({ path: authFile });
});
