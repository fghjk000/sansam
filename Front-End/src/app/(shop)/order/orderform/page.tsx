import OrderForm from '@/features/order/pay/components/OrderForm';
import { StepHeader } from '@/features/order/components/StepHeader';

export default function Page({
  searchParams,
}: {
  searchParams: { orderNumber?: string; totalAmount?: string };
}) {
  const { orderNumber = null, totalAmount = null } = searchParams || {};
  return (
    <div className="flex flex-col items-center space-y-15">
      <StepHeader step={1} />
      <OrderForm orderNumber={orderNumber} totalAmount={totalAmount} />
    </div>
  );
}
