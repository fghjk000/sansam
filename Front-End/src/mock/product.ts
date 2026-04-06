import { ProductDetailRes, ProductOptionsRes } from '@/types/productDetail';

export const mockProductDetail: ProductDetailRes = {
  productId: 1,
  productName: 'MOUVEMENT W NET PULLOVER KNIT',
  categoryName: '니트',
  brandName: 'GUCCI',
  price: 20000,
  description: '통기성이 좋은 니트 풀오버',
  imageUrl: '/mock/product1_image1.jpg',
  status: 'ON_SALE',
  detailResponse: {
    color: 'Black',
    url: '/mock/product1/product1_image1.jpg',
    options: [
      { size: 'S', quantity: 3 },
      { size: 'M', quantity: 5 },
      { size: 'L', quantity: 2 },
      { size: 'XL', quantity: 0 },
    ],
  },
  wish: true,
  reviewCount: 17,
  colorList: ['Black', 'White', 'Gray'],
  sizeList: ['S', 'M', 'L', 'XL'],
};

export const mockOptions: Record<string, ProductOptionsRes> = {
  Black: {
    color: 'Black',
    url: '/mock/product1_image1.jpg',
    options: [
      { size: 'S', quantity: 3 },
      { size: 'M', quantity: 5 },
      { size: 'L', quantity: 2 },
      { size: 'XL', quantity: 0 },
    ],
  },
  White: {
    color: 'White',
    url: '/mock/product1_image1.jpg',
    options: [
      { size: 'S', quantity: 10 },
      { size: 'M', quantity: 8 },
      { size: 'L', quantity: 7 },
      { size: 'XL', quantity: 5 },
    ],
  },
  Gray: {
    color: 'Gray',
    url: '/mock/product1_image1.jpg',
    options: [
      { size: 'S', quantity: 4 },
      { size: 'M', quantity: 6 },
      { size: 'L', quantity: 3 },
      { size: 'XL', quantity: 1 },
    ],
  },
};
