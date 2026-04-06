import { FiChevronRight } from 'react-icons/fi';

export const StepHeader = ({ step }: { step: number }) => {
  return (
    <div className="flex flex-row items-center gap-15 text-xl">
      <h1 className={step === 0 ? 'font-bold text-[#c4a75a]' : ''}>1. 장바구니</h1>
      <FiChevronRight className="text-2xl" />
      <h1 className={step === 1 ? 'font-bold text-[#c4a75a]' : ''}>2. 주문서 작성</h1>
      <FiChevronRight className="text-2xl" />
      <h1 className={step === 2 ? 'font-bold text-[#c4a75a]' : ''}>3. 완료</h1>
    </div>
  );
};
