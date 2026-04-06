import Redirect from '@/features/order/pay/components/Redirect';

export const dynamic = 'force-dynamic';

export default function Page({
  searchParams,
}: {
  searchParams: { paymentKey?: string; orderId?: string; amount?: string };
}) {
  const { paymentKey = null, orderId = null, amount = null } = searchParams || {};
  return <Redirect paymentKey={paymentKey} orderId={orderId} amount={amount} />;
}
