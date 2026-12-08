export interface ApiError {
  error: string;
}

export interface ApiResult<TBody> {
  status: number;
  body: TBody;
}

export interface ApiStatusResult {
  status: number;
}

export type UserRole = 'customer' | 'admin';

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface LoginResponse {
  token: string;
  user: PublicUser;
}

export interface NewAccount {
  name: string;
  email: string;
  password: string;
}

export interface NewBook {
  title: string;
  author: string;
  genre: string;
  price: number;
  stock: number;
  description: string;
}

export interface Book extends NewBook {
  id: number;
  inStock: boolean;
  rating: number;
}

export interface CartItem {
  bookId: number;
  title: string;
  price: number;
  quantity: number;
  lineTotal: number;
}

export interface Cart {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discountPercent: number;
  discount: number;
  shipping: number;
  total: number;
}
