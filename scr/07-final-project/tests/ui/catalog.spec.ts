import { randomUUID } from 'node:crypto';
import { test, expect } from '../../fixtures/test';

test('B4: a search with no matches explains that no books were found', async ({ booksPage }) => {
  await booksPage.navigate();
  await booksPage.searchByTitleOrAuthor(`no-book-${randomUUID()}`);

  await expect(booksPage.resultsCount).toHaveText('0 books found');
  await expect(booksPage.noResultsMessage).toHaveText('No books match your search.');
});

test('B6: out-of-stock books are disabled and an available seeded book remains purchasable', async ({
  booksPage,
  testBooks,
}) => {
  const outOfStockBook = await testBooks.create({ stock: 0 });
  await booksPage.navigate();

  // Avoid changing shared seeded inventory.
  await expect(booksPage.outOfStockLabel(outOfStockBook.id)).toHaveText('Out of stock');
  await expect(booksPage.addButtonByBookId(outOfStockBook.id)).toBeDisabled();

  // Confirm the existing in-stock book remains available without mutating its stock.
  await expect(booksPage.addButton('The Silent Harbor')).toBeEnabled();
});
