import { test, expect } from '../../fixtures/test';
import { createAccountData } from '../../api/accounts';

test('A1: a visitor can register and then log in', async ({
  page,
  registrationPage,
  loginPage,
  booksPage,
}) => {
  // Unique credentials keep this flow independent across parallel runs.
  const account = createAccountData();
  await registrationPage.navigate();
  await registrationPage.register(account.name, account.email, account.password);

  await expect(page).toHaveURL(/\/login\?registered=1$/);
  await expect(loginPage.message).toHaveText('Account created. You can log in now.');
  await loginPage.login(account.email, account.password);

  await expect(page).toHaveURL(/\/\?search=&genre=&sort=title$/);
  await expect(booksPage.currentUser).toHaveText(`Hello, ${account.name}`);
});

test('A4: incorrect credentials show an error and do not log the visitor in', async ({
  page,
  loginPage,
}) => {
  await loginPage.navigate();
  await loginPage.login('unknown-customer@example.test', 'WrongPassword123');

  await expect(loginPage.message).toHaveText('Invalid email or password');
  await expect(page).toHaveURL(/\/login$/);
});
