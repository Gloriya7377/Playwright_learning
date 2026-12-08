import { test, expect } from '../../fixtures/test';

test('C1: adding a book updates the cart item count in the header', async ({
  booksPage,
  apiLoggedInCustomer,
}) => {
  await booksPage.navigate();
  await expect(booksPage.currentUser).toHaveText(`Hello, ${apiLoggedInCustomer.account.name}`);
  await expect(booksPage.cartCount).toHaveText('0');

  await expect(booksPage.addButton('The Silent Harbor')).toBeEnabled();

  await booksPage.addToCart('The Silent Harbor');
  await expect(booksPage.cartCount).toHaveText('1');
});
