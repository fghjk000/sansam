import { CategoryListReq, CategoryListRes, PaginatedCategoryRes } from '@/types/categoryList';
//import { mockProducts } from '@/mock/products';

export const category = async (params: CategoryListReq): Promise<PaginatedCategoryRes> => {
  const q = new URLSearchParams();

  if (params.keyword) q.set('keyword', params.keyword);
  if (params.big) q.set('big', params.big);
  if (params.middle) q.set('middle', params.middle);
  if (params.small) q.set('small', params.small);
  if (params.userId) q.set('userId', String(params.userId));

  q.set('page', String(params.page ?? 0));
  q.set('size', String(params.size ?? 10));
  q.set('sort', params.sort ?? 'createdAt');

  const endpoint = params.keyword ? '/api/search/keyword' : '/api/search/category';
  const url = `${process.env.NEXT_PUBLIC_API_BASE_URL}${endpoint}?${q.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('상품 검색 실패');

  const result: PaginatedCategoryRes = await res.json();
  return result;
  //return mockProducts.filter((_, idx) => idx < 100);
};
