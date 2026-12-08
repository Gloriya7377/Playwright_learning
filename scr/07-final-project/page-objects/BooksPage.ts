import { type Locator, type Page } from '@playwright/test';
import { cssStringLiteral } from './css';

export class BookCatalogue {
  readonly brandLink: Locator;
  readonly catalogLink: Locator;
  readonly ordersLink: Locator;
  readonly adminLink: Locator;
  readonly cartLink: Locator;
  readonly cartCount: Locator;
  readonly currentUser: Locator;
  readonly logOutButton: Locator;
  readonly logInLink: Locator;
  readonly registerLink: Locator;
  readonly resultsCount: Locator;
  readonly noResultsMessage: Locator;
  private readonly searchInput: Locator;
  private readonly searchButton: Locator;
  private readonly genreDropdown: Locator;
  private readonly sortDropdown: Locator;

  constructor(private readonly page: Page) {
    this.brandLink = page.locator('header a.brand');
    this.catalogLink = page.locator('header nav a[href="/"]');
    this.ordersLink = page.locator('header nav a[href="/orders"]');
    this.adminLink = page.locator('header nav a[href="/admin"]');
    this.cartLink = page.locator('header nav a[aria-label="Cart"]');
    this.cartCount = page.locator('#cart-count');
    this.currentUser = page.locator('[data-testid="current-user"]');
    this.logOutButton = page.locator('#logout');
    this.logInLink = page.locator('header .account a[href="/login"]');
    this.registerLink = page.locator('header .account a[href="/register"]');

    this.resultsCount = page.locator('[data-testid="results-count"]');
    this.noResultsMessage = page.locator('#books > li.muted');
    this.searchInput = page.locator('#filters input[name="search"]');
    this.searchButton = page.locator('#filters button[type="submit"]');
    this.genreDropdown = page.locator('#filters select[name="genre"]');
    this.sortDropdown = page.locator('#filters select[name="sort"]');
  }

  async navigate(): Promise<void> {
    await this.page.goto('/');
  }

  async searchByTitleOrAuthor(text: string): Promise<void> {
    await this.searchInput.fill(text);
    await this.searchButton.click();
  }

  async filterByGenre(genre: string): Promise<void> {
    await this.genreDropdown.selectOption(genre);
  }

  async sortBy(sort: 'title' | 'price-asc' | 'price-desc' | 'rating'): Promise<void> {
    await this.sortDropdown.selectOption(sort);
  }

  bookCard(bookId: number): Locator {
    return this.page.locator(`li[data-testid="book-card"][data-book-id="${bookId}"]`);
  }

  outOfStockLabel(bookId: number): Locator {
    return this.bookCard(bookId).locator('.badge.out');
  }

  addButton(title: string): Locator {
    return this.page.locator(
      `button[aria-label=${cssStringLiteral(`Add ${title} to cart`)}]`,
    );
  }

  addButtonByBookId(bookId: number): Locator {
    return this.bookCard(bookId).locator('button');
  }

  async addToCart(title: string): Promise<void> {
    await this.addButton(title).click();
  }
}
