export type AddReviewReq = {
  userId: number;
  productId: number;
  message: string;
  rating: number;
  url?: string | null;
  size?: number | null;
  orderNumber: string;
};

export type SearchReviewListRes = {
  userName: string;
  message: string;
  rating: number;
  url?: string;
};
