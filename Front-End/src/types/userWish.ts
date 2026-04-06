//각 상품에 유저가 좋아요 누를때
export type AddLikedReq = {
  userId: number;
  productId: number;
};

//좋아요 취소할때
export type EachItem = {
  userId: number;
  productId: number;
};

export type DeleteLikedReq = {
  deleteWishItemList: EachItem[];
};

//유저 위시리스트 가져올때의 타입
export interface WishRes {
  productId: number;
  productName: string;
  url: string;
}

export interface PaginatedWishRes {
  content: WishRes[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}
