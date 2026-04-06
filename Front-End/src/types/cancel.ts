export type CancelItem = {
  productId: number;
  cancelQuantity: number;
};

export type CancelRequest = {
  orderId: string;
  cancelReason: string;
  items: CancelItem[];
};

export type CancelRes = {
  productId: number;
  cancelQuantity: number;
};
