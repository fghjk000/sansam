import CartClient from '@/features/order/cart/components/CartClient';
import { StepHeader } from '@/features/order/components/StepHeader';

export default function MyCartPage() {
  return (
    <div className="flex flex-col items-center space-y-15">
      <StepHeader step={0} />
      <CartClient />
    </div>
  );
}
