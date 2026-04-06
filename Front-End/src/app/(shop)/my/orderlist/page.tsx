'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getUserOrders } from '@/features/my/orderlist/api/orderedList';
import type { PaginatedOrderedRes, OrderedRes } from '@/types/order';
import type { CancelItem } from '@/types/cancel';
import { useRecoilValue } from 'recoil';
import { userStateAtom } from '@/lib/atom/user';
import { cancelOrder } from '@/features/my/orderlist/api/cancel';
import ReviewWriteModal from '@/features/review/components/ReviewWriteModal';
import Loader from '@/components/Loader';
import { EachOrderedRow } from '@/features/my/orderlist/components/EachOrderedRow';

type ReviewTarget = {
  productId: number;
  size: number | null;
  orderNumber: string;
} | null;

export default function OrderListPage() {
  const router = useRouter();
  const userId = String(useRecoilValue(userStateAtom)?.id ?? '');

  const [orders, setOrders] = useState<PaginatedOrderedRes['content']>([]);
  const [loading, setLoading] = useState(true);

  const [writeOpen, setWriteOpen] = useState(false);
  const [reviewTarget, setReviewTarget] = useState<ReviewTarget>(null);

  const fetchOrders = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const response: PaginatedOrderedRes = await getUserOrders({ userId });
      setOrders(response.content);
    } catch (e) {
      console.error('주문 목록 불러오기 실패:', e);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleCancelOrder = useCallback(
    async (order: OrderedRes) => {
      const cancelReason = '단순변심';
      const items: CancelItem[] = order.items.map((i) => ({
        productId: Number(order.orderNumber),
        cancelQuantity: i.quantity,
      }));

      setLoading(true);
      try {
        await cancelOrder({ orderId: order.orderNumber, cancelReason, items });
        alert('주문이 취소되었습니다.');
        await fetchOrders();
      } catch (e: any) {
        console.error('취소 실패:', e);
        alert(e?.message ?? '취소 실패');
      } finally {
        setLoading(false);
      }
    },
    [fetchOrders]
  );

  const handleWriteReview = useCallback((order: OrderedRes, itemIndex: number) => {
    const item = order.items[itemIndex];
    const productId = Number(item.productId);
    const parsed = Number(item.productSize);
    const size = Number.isFinite(parsed) ? parsed : null;

    setReviewTarget({ productId, size, orderNumber: order.orderNumber });
    setWriteOpen(true);
  }, []);

  return (
    <main className="relative p-4">
      {loading && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/5">
          <Loader label="처리중입니다." lockScroll={false} />
        </div>
      )}

      <h1 className="mb-6 text-3xl">주문 내역</h1>

      {orders.length === 0 ? (
        <p className="pt-15 text-center text-3xl text-gray-500">주문 내역이 없습니다.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <EachOrderedRow
              key={order.orderNumber}
              order={order}
              onCancel={handleCancelOrder}
              onWriteReview={handleWriteReview}
            />
          ))}
        </div>
      )}

      {writeOpen && reviewTarget && (
        <ReviewWriteModal
          open={writeOpen}
          onClose={() => {
            setWriteOpen(false);
            setReviewTarget(null);
          }}
          userId={Number(userId) || 0}
          productId={reviewTarget.productId}
          defaultSize={reviewTarget.size}
          orderNumber={reviewTarget.orderNumber}
          onSubmitted={() => {
            setWriteOpen(false);
            setReviewTarget(null);
            fetchOrders();
          }}
        />
      )}
    </main>
  );
}
