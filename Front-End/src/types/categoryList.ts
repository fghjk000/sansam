// 상품 요청 시 사용하는 카테고리 구조
export type CategoryListReq = {
  keyword?: string;
  big?: string;
  middle?: string;
  small?: string;
  userId?: number;
  page?: number;
  size?: number;
  sort?: string;
};

// 서버에서 받는 상품 정보
export type CategoryListRes = {
  productId: number;
  productName: string;
  price: number;
  url: string; //대표이미지
  wish: boolean; //좋아요여부
};

export type PaginatedCategoryRes = {
  content: CategoryListRes[];
  totalElements: number;
  totalPages: number;
  number: number; // 현재 페이지
  size: number;
  first: boolean;
  last: boolean;
  [key: string]: any;
};

// export type PageRes<T> = {
//   content: T[];
//   totalElements: number;
//   totalPages: number;
//   number: number; // 현재 페이지
//   size: number;
//   first: boolean;
//   last: boolean;
//   [key: string]: any;
// };
