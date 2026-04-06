import Image from 'next/image';
import { OrderedRes } from '@/types/order';
import { useRouter } from 'next/navigation';

type Props = {
  order: OrderedRes;
  onCancel: (order: OrderedRes) => void;
  onWriteReview?: (order: OrderedRes, itemIndex: number) => void; // 선택
  onEditReview?: (order: OrderedRes, itemIndex: number) => void; // 선택
};

const STATUS_LABELS: Record<string, string> = {
  ORDER_PAID: '결제완료',
  ORDER_WAITING: '주문대기',
  ORDER_PRODUCT_WAITING: '배송대기',
  ORDER_PRODUCT_PAID_AND_REVIEW_REQUIRED: '주문완료',
  ORDER_PRODUCT_PAID_AND_REVIEW_COMPLETED: '주문완료',
  ORDER_PARTIAL_CANCELED: '부분환불',
  ORDER_CANCEL_REQUESTED: '환불요청',
  CANCEL_COMPLETED: '환불완료',
};

const getStatusLabel = (s: unknown) => {
  const val = String(s ?? '');
  if (STATUS_LABELS[val]) return STATUS_LABELS[val];
  if (/실패|fail/i.test(val)) return '결제실패';
  return val;
};

export default function OrderedCard({ order, onCancel, onWriteReview, onEditReview }: Props) {
  const statusLabel = getStatusLabel(order.orderStatus);
  const router = useRouter();
  const canCancel =
    String(order.orderStatus) !== 'ORDER_PARTIAL_CANCELED' &&
    String(order.orderStatus) !== 'ORDER_CANCEL_REQUESTED' &&
    String(order.orderStatus) !== 'CANCEL_COMPLETED';

  return (
    <section className="mb-8 border-b border-gray-700 p-4">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-2xl font-semibold">
          {new Date(order.createdAt).toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
          })}
        </span>
        <span className="text-xs">주문번호: {order.orderNumber}</span>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-red-400">{statusLabel}</p>

        <div className="m-5 space-y-5">
          {order.items.map((item, idx) => (
            <div
              key={`${order.orderNumber}-${idx}`}
              className="flex items-start gap-4 rounded border p-3"
            >
              <div className="relative m-5 h-20 w-20 overflow-hidden bg-gray-100">
                <Image
                  src={item.orderProductImageUrl}
                  alt={item.productName}
                  layout="fill"
                  objectFit="cover"
                  onClick={() => router.push(`/product/${item.productId}`)}
                />
              </div>

              <div className="mt-5 mr-5 flex-1 text-lg">
                <div className="font-semibold">{item.productName}</div>
                <div className="text-gray-400">
                  {item.productColor} {item.productSize} / {item.quantity}개
                </div>
                <div className="text-gray-400">{item.productPrice.toLocaleString()}원</div>
              </div>

              <div className="flex items-center gap-2">
                {item.orderProductStatus === 'ORDER_PRODUCT_PAID_AND_REVIEW_REQUIRED' && (
                  <button
                    className="rounded border px-3 py-2 text-sm hover:bg-gray-800"
                    onClick={() =>
                      onWriteReview
                        ? onWriteReview(order, idx)
                        : alert('리뷰 작성 (onWriteReview 핸들러 연결 필요)')
                    }
                  >
                    리뷰작성
                  </button>
                )}

                {item.orderProductStatus === 'ORDER_PRODUCT_PAID_AND_REVIEW_COMPLETED' && (
                  <button
                    className="rounded border px-3 py-2 text-sm hover:bg-gray-800"
                    onClick={() => router.push(`/product/${item.productId}`)}
                  >
                    리뷰확인
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-2 mt-4 mb-7 flex justify-between text-lg">
        <span>총 결제금액</span>
        <span className="font-semibold">{order.totalAmount.toLocaleString()}원</span>
      </div>

      <div className="mt-1 flex justify-end">
        {canCancel && (
          <button
            className="rounded-md border px-3 py-1 text-lg text-red-400 hover:bg-gray-800"
            onClick={() => onCancel(order)}
          >
            주문취소
          </button>
        )}
      </div>
    </section>
  );
}
