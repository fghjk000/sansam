import { PaginatedWishRes, DeleteLikedReq, AddLikedReq } from '@/types/userWish';

export const mockProductWish: PaginatedWishRes = {
  content: [
    {
      productId: 1,
      productName: 'MOUVEMENT W NET PULLOVER KNIT',
      url: '/mock/product1_image1.jpg',
    },
    { productId: 4, productName: 'HAPPY SMILE T-SHIRTS', url: '/mock/product1_image2.jpg' },
    { productId: 12, productName: 'ASDVVVV T-SHIRTS', url: '/mock/product1_image3.jpg' },
  ],
  totalElements: 3,
  totalPages: 1,
  number: 0, // 현재 페이지 index
  size: 10, // 페이지 당 아이템 수
  first: true,
  last: true,
};

// 추가: 액션 요청 목데이터 예시
export const mockAddLikedReq: AddLikedReq = {
  userId: 1,
  productId: 4,
};

export const mockDeleteLikedReq: DeleteLikedReq = {
  deleteWishItemList: [
    { userId: 1, productId: 4 },
    { userId: 1, productId: 12 },
  ],
};

//export const mockProductWish = {};
