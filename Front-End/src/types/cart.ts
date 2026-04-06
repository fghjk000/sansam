export type SearchListRes = {
  productId: number;
  productName: string;
  price: number;
  url: string;
  wish: boolean;
};

export type CartRes = {
  searchListResponse: SearchListRes;
  size: string;
  color: string;
  quantity: number;
  stock: number;
};

export type PaginatedCartRes = {
  content: CartRes[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
};

export type AddCartItem = {
  productId: number;
  color: string;
  size: string;
  quantity: number;
};
export type AddCartRequest = {
  userId: number;
  addCartItems: AddCartItem[];
};

export type DeleteCartItem = {
  productId: number;
  color: string;
  size: string;
};

export type DeleteCartRequest = {
  userId: number;
  deleteCartItems: DeleteCartItem[];
};
