import { Pageable, Sort } from './pagination';

//상품 주문시 상품정보 저장 및 응답값
//todo: request ->params로 변경
export type OrderItem = {
  productId: number;
  productPrice: number;
  productSize: string;
  productColor: string;
  quantity: number;
};

export type OrderReq = {
  userId: number;
  items: OrderItem[];
};

export type OrderResponseItem = {
  productId: number;
  productName: string;
  productPrice: number;
  productSize: string;
  productColor: string;
  quantity: number;
  orderProductImageUrl: string;
};

export type OrderRes = {
  orderId: number;
  orderNumber: string;
  orderName: string;
  totalAmount: number;
  createdAt: string;
  status: 'ORDERED' | 'CANCELED' | 'COMPLETED' | string;
  items: OrderResponseItem[];
};

//상품주문시 상품주문자에 대한 정보저장
export type OrderInfo = {
  name: string;
  email: string;
  phone: string;
  address: string;
};

//유저의 주문한 정보들
export type UserOrderedReq = {
  userId: string;
  page?: number;
  size?: number;
};
export type OrderedItem = {
  productId: number;
  productName: string;
  productPrice: number;
  productSize: string;
  productColor: string;
  quantity: number;
  orderProductStatus: string;
  orderProductImageUrl: string;
};

export type OrderedRes = {
  //orderId: string;
  orderNumber: string;
  orderName: string;
  totalAmount: number;
  orderStatus: string;
  items: OrderedItem[];
  createdAt: string;
};

export type PaginatedOrderedRes = {
  content: OrderedRes[];
  pageable: Pageable;
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  sort: Sort;
  numberOfElements: number;
  first: boolean;
  last: boolean;
  empty: boolean;
};
