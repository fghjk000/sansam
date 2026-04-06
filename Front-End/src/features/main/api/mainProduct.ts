import { CategoryListRes } from '@/types/categoryList';
//import { mockProducts } from '@/mock/products';

export const getRecommendedItems = async (): Promise<CategoryListRes[]> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/search/recommend`, {
    method: 'GET',
    cache: 'no-store',
  });

  if (!res.ok) throw new Error('Best selling items 정보 가져오기 실패');

  const result: CategoryListRes[] = await res.json();
  return result;
};

export const getMostLikedItems = async (): Promise<CategoryListRes[]> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/search/like`, {
    method: 'GET',
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Most liked items 정보 가져오기 실패');

  const result: CategoryListRes[] = await res.json();
  return result;
};
