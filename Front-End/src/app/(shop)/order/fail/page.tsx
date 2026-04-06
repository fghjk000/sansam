import Fail from '@/features/order/pay/components/Fail';

export default function Page({
  searchParams,
}: {
  searchParams: { orderNumber?: string; totalAmount?: string };
}) {
  const { orderNumber = null, totalAmount = null } = searchParams || {};
  return <Fail orderNumber={orderNumber} totalAmount={totalAmount} />;
}
