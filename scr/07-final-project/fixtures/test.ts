import { randomUUID } from 'node:crypto';
import { test as base, expect } from '@playwright/test';
import { ADMIN_CREDENTIALS, AuthApi, createAccountData } from '../api/accounts';
import { BooksApi } from '../api/books';
import { CartApi } from '../api/cart';
import type { NewAccount, NewBook, PublicUser } from '../api/models';
import { BookCatalogue } from '../page-objects/BooksPage';
import { CheckoutPage } from '../page-objects/CheckoutPage';
import { LoginPage } from '../page-objects/LoginPage';
import { RegistrationPage } from '../page-objects/RegistrationPage';

interface CustomerSession {
  account: NewAccount;
  token: string;
  user: PublicUser;
}

interface AdminSession {
  token: string;
}

interface TestBook extends NewBook {
  id: number;
}

interface TestBookFactory {
  create(overrides?: Partial<NewBook>): Promise<TestBook>;
}

interface TestFixtures {
  booksPage: BookCatalogue;
  checkoutPage: CheckoutPage;
  loginPage: LoginPage;
  registrationPage: RegistrationPage;
  authApi: AuthApi;
  booksApi: BooksApi;
  cartApi: CartApi;
  newCustomer: NewAccount;
  customerSession: CustomerSession;
  apiLoggedInCustomer: CustomerSession;
  admin: AdminSession;
  testBooks: TestBookFactory;
  freshBook: TestBook;
}

export const test = base.extend<TestFixtures>({
  booksPage: async ({ page }, use) => {
    await use(new BookCatalogue(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  registrationPage: async ({ page }, use) => {
    await use(new RegistrationPage(page));
  },
  authApi: async ({ request }, use) => {
    await use(new AuthApi(request));
  },
  booksApi: async ({ request }, use) => {
    await use(new BooksApi(request));
  },
  cartApi: async ({ request }, use) => {
    await use(new CartApi(request));
  },

  // Accounts have no delete endpoint, so isolate them with unique test data.
  newCustomer: async ({ authApi }, use) => {
    const account = createAccountData();
    const response = await authApi.register(account);
    expect(response.status).toBe(201);
    if ('error' in response.body) {
      throw new Error(`Account setup failed: ${response.body.error}`);
    }
    expect(response.body).toEqual(
      expect.objectContaining({ name: account.name, email: account.email, role: 'customer' }),
    );
    await use(account);
  },

  customerSession: async ({ authApi, newCustomer }, use) => {
    const response = await authApi.login(newCustomer.email, newCustomer.password);
    expect(response.status).toBe(200);
    if ('error' in response.body) {
      throw new Error(`Customer login setup failed: ${response.body.error}`);
    }
    await use({ account: newCustomer, ...response.body });
  },

  // Initialize storage before app scripts read the session on navigation.
  apiLoggedInCustomer: async ({ page, customerSession }, use) => {
    await page.addInitScript(
      ({ token, user }) => {
        localStorage.setItem('booknest.token', token);
        localStorage.setItem('booknest.user', JSON.stringify(user));
      },
      { token: customerSession.token, user: customerSession.user },
    );
    await use(customerSession);
  },

  admin: async ({ authApi }, use) => {
    const response = await authApi.login(
      ADMIN_CREDENTIALS.email,
      ADMIN_CREDENTIALS.password,
    );
    expect(response.status).toBe(200);
    if ('error' in response.body) {
      throw new Error(`Admin login setup failed: ${response.body.error}`);
    }
    await use({ token: response.body.token });
  },

  // Delete fixture-created books after each test, including when assertions fail.
  testBooks: async ({ booksApi, admin }, use) => {
    const createdBooks: TestBook[] = [];
    const factory: TestBookFactory = {
      create: async (overrides = {}) => {
        const book: NewBook = {
          title: `Fixture Test Book ${randomUUID()}`,
          author: 'Test Author',
          genre: 'Fantasy',
          price: 18,
          stock: 5,
          description: 'Created by a test fixture',
          ...overrides,
        };
        const response = await booksApi.create(book, admin.token);
        expect(response.status).toBe(201);
        if ('error' in response.body) {
          throw new Error(`Book setup failed: ${response.body.error}`);
        }
        const createdBook: TestBook = response.body;
        createdBooks.push(createdBook);
        return createdBook;
      },
    };
    try {
      await use(factory);
    } finally {
      const deleteResponses = await Promise.all(
        createdBooks.map((book) => booksApi.delete(book.id, admin.token)),
      );
      for (const response of deleteResponses) {
        expect(response.status).toBe(204);
      }
    }
  },

  freshBook: async ({ testBooks }, use) => {
    await use(await testBooks.create());
  },
});

export { expect };
