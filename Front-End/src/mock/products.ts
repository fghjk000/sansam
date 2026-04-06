import { CategoryListRes } from '@/types/categoryList';

export const mockProducts: CategoryListRes[] = Array.from({ length: 100 }, (_, i) => ({
  productId: i + 1,
  productName: `CLASSIC LOGO TEE ${i + 1}`,
  price: 10000 + (i % 10) * 1000,
  url: `https://picsum.photos/seed/${i + 1}/500/750`,
  wish: i % 3 === 0,
}));
