//상품디테일에 대한 정보 요청및 반환
export type ProductDetailReq = {
  userId: number;
  productId: number;
};

export type Options = {
  size: string;
  quantity: number;
};
export type DetailRes = {
  color: string;
  url: string;
  options: Options[];
};

export type ProductDetailRes = {
  productId: number;
  productName: string;
  categoryName: string;
  brandName: string;
  price: number;
  description: string;
  imageUrl: string;
  status: string;
  detailResponse: DetailRes;
  wish: boolean;
  reviewCount: number;
  colorList: string[];
  sizeList: string[];
};

//다른색상품에 대한 정보 요청및 반환
export type ProductOptionReq = {
  productId: number;
  color: string;
};

export type ProductOptionsRes = {
  color: string;
  url: string;
  options: Options[];
};
