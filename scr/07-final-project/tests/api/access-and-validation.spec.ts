import { randomUUID } from 'node:crypto';
import { test, expect } from '../../fixtures/test';
import type { NewBook } from '../../api/models';

// Keep this access test independent of seeded inventory.
function makeBook(): NewBook {
  return {
    title: `API Test Book ${randomUUID()}`,
    author: 'Test Author',
    genre: 'Fantasy',
    price: 12.5,
    stock: 5,
    description: 'Created by an isolated API test',
  };
}

test('F3: an admin can set stock to zero and the book API reports it out of stock', async ({
  booksApi,
  admin,
  freshBook,
}) => {
  const updateResponse = await booksApi.updateStock(freshBook.id, 0, admin.token);
  expect(updateResponse.status).toBe(200);
  expect(updateResponse.body).toEqual(
    expect.objectContaining({ id: freshBook.id, stock: 0, inStock: false }),
  );

  const getResponse = await booksApi.get(freshBook.id);
  expect(getResponse.status).toBe(200);
  expect(getResponse.body).toEqual(
    expect.objectContaining({ id: freshBook.id, stock: 0, inStock: false }),
  );
});

test('G2: protected book creation returns 401 without a token and 403 for a customer', async ({
  booksApi,
  authApi,
  customerSession,
}) => {
  const book = makeBook();

  const anonymousResponse = await booksApi.create(book);
  expect(anonymousResponse.status).toBe(401);
  expect(anonymousResponse.body).toEqual({
    error: 'Authentication required',
  });

  const customerResponse = await booksApi.create(book, customerSession.token);
  expect(customerResponse.status).toBe(403);
  expect(customerResponse.body).toEqual({
    error: 'Admin role required',
  });
});

const invalidRegistrationCases = [
  {
    description: 'a name shorter than two characters',
    name: 'X',
    email: `short-name-${randomUUID()}@example.test`,
    password: 'ValidPassword123',
    expectedError: 'Name must be at least 2 characters',
  },
  {
    description: 'an invalid email address',
    name: 'Test Customer',
    email: 'not-an-email',
    password: 'ValidPassword123',
    expectedError: 'Email is not valid',
  },
  {
    description: 'a password without enough characters',
    name: 'Test Customer',
    email: `short-password-${randomUUID()}@example.test`,
    password: 'short',
    expectedError: 'Password must be at least 8 characters and contain a number',
  },
  {
    description: 'a password without a number',
    name: 'Test Customer',
    email: `no-number-${randomUUID()}@example.test`,
    password: 'ValidPassword',
    expectedError: 'Password must be at least 8 characters and contain a number',
  },
] as const;

for (const registrationCase of invalidRegistrationCases) {
  test(`G3: registration rejects ${registrationCase.description}`, async ({ authApi }) => {
    const response = await authApi.register({
      name: registrationCase.name,
      email: registrationCase.email,
      password: registrationCase.password,
    });
    expect(response.status).toBe(400);
    expect(response.body).toEqual(
      expect.objectContaining({ error: expect.stringContaining(registrationCase.expectedError) }),
    );
  });
}

test('G3: duplicate registration returns 409', async ({ authApi, newCustomer }) => {
  const duplicateResponse = await authApi.register(newCustomer);
  expect(duplicateResponse.status).toBe(409);
  expect(duplicateResponse.body).toEqual({
    error: 'Email is already registered',
  });
});
