//imageUrl추가
import { PaginatedOrderedRes } from '@/types/order';

export const mockUserOrderedList = {
  content: [
    {
      orderId: '2',
      userId: '1',
      items: [
        {
          orderItemName: 'BASIC LOGO KNIT BLACK',
          itemPrice: 500000,
          itemId: '2',
          // itemSize: 'M',
          // itemColor: 'Black',
          // itemImage: '/mock/product1_image1.jpg',
          itemQuantity: 2,
        },
        {
          orderItemName: 'BASIC RAGLAN PULLOVER KNIT IVORY',
          itemPrice: 159000,
          itemId: '3',
          // itemSize: 'XL',
          // itemColor: 'White',
          // itemImage: '/mock/product1_image2.jpg',
          itemQuantity: 2,
        },
      ],
      totalAmount: 1318000,
      orderStatus: 'ORDER_WAITING',
      createdAt: '2025-08-05T17:02:08.872Z',
    },
    {
      orderId: '1',
      userId: '1',
      items: [
        {
          orderItemName: 'CROP TEE 반팔티',
          itemPrice: 500000,
          itemId: '5',
          // itemSize: 'S',
          // itemColor: 'Black',
          // itemImage: '/mock/product1_image3.jpg',
          itemQuantity: 1,
        },
      ],
      totalAmount: 500000,
      orderStatus: 'DELIVERED',
      createdAt: '2024-12-01T16:59:53.596Z',
    },
  ],
  pageable: {
    pageNumber: 0,
    pageSize: 5,
    offset: 0,
    paged: true,
    unpaged: false,
    sort: {
      sorted: true,
      unsorted: false,
      empty: false,
    },
  },
  totalPages: 1,
  totalElements: 2,
  size: 5,
  number: 0,
  sort: {
    sorted: true,
    unsorted: false,
    empty: false,
  },
  numberOfElements: 2,
  first: true,
  last: true,
  empty: false,
};
