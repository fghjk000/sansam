//제품 상세정보 요청 api
'use server';

import {
  ProductDetailReq,
  ProductDetailRes,
  ProductOptionReq,
  ProductOptionsRes,
} from '@/types/productDetail';
//import { mockProductDetail, mockOptions } from '@/mock/product';

export const getProductDetail = async (payLoad: ProductDetailReq): Promise<ProductDetailRes> => {
  const { userId, productId } = payLoad;
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/products/${productId}?userId=${userId}`
  );
  if (!res.ok) throw new Error('상품상세정보 가져오기 실패');

  const result: ProductDetailRes = await res.json();
  return result;
  //return mockProductDetail;
};

export const getProductOptions = async (payLoad: ProductOptionReq): Promise<ProductOptionsRes> => {
  const { productId, color } = payLoad;
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/products/${productId}/option?color=${color}`
  );
  if (!res.ok) throw new Error('다른색상정보 가져오기 실패');

  const result: ProductOptionsRes = await res.json();
  return result;
  //return mockOptions[color];
};
