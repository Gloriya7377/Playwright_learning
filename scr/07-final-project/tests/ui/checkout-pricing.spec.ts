import { test, expect } from '../../fixtures/test';

test('D3: a valid promo reduces the price and an invalid promo shows an error', async ({
  checkoutPage,
  booksPage,
  apiLoggedInCustomer,
  freshBook,
  cartApi,
}) => {
  // Seed via API; cart setup is not the behavior under test.
  const cartResponse = await cartApi.addItem(
    { bookId: freshBook.id, quantity: 1 },
    apiLoggedInCustomer.token,
  );
  expect(cartResponse.status).toBe(201);
  expect(cartResponse.body).toEqual(
    expect.objectContaining({ itemCount: 1, subtotal: 18 }),
  );

  await checkoutPage.navigate();
  await expect(booksPage.currentUser).toHaveText(`Hello, ${apiLoggedInCustomer.account.name}`);

  await checkoutPage.applyPromo('NOT-A-CODE');
  await expect(checkoutPage.message).toHaveText('Promo code is not valid');
  await expect(checkoutPage.total).toHaveText('€22.99');

  await checkoutPage.applyPromo('WELCOME10');
  await expect(checkoutPage.message).toHaveText('Promo code WELCOME10 applied: 10% off');
  await expect(checkoutPage.discount).toHaveText('-€1.80');
  await expect(checkoutPage.total).toHaveText('€21.19');
});

test('D4: a promo discount can change free shipping back to paid shipping', async ({
  checkoutPage,
  booksPage,
  apiLoggedInCustomer,
  freshBook,
  cartApi,
}) => {
  // Seed via API; cart setup is not the behavior under test.
  const cartResponse = await cartApi.addItem(
    { bookId: freshBook.id, quantity: 3 },
    apiLoggedInCustomer.token,
  );
  expect(cartResponse.status).toBe(201);
  expect(cartResponse.body).toEqual(
    expect.objectContaining({ itemCount: 3, subtotal: 54 }),
  );

  await checkoutPage.navigate();
  await expect(booksPage.currentUser).toHaveText(`Hello, ${apiLoggedInCustomer.account.name}`);
  await expect(checkoutPage.shipping).toHaveText('FREE');

  await checkoutPage.applyPromo('WELCOME10');
  await expect(checkoutPage.discount).toHaveText('-€5.40');
  await expect(checkoutPage.shipping).toHaveText('€4.99');
  await expect(checkoutPage.total).toHaveText('€53.59');
});
