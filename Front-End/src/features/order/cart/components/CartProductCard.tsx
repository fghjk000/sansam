'use client';
import Image from 'next/image';
import { CartRes } from '@/types/cart';
import { useRouter } from 'next/navigation';

interface Props {
  product: CartRes;
  checked: boolean;
  onCheck: (checked: boolean) => void;
  onDelete: () => void;
}

export const CartProductCard = ({ product, checked, onCheck, onDelete }: Props) => {
  const router = useRouter();

  const handleDetailPage = async () => {
    router.push(`/product/${product.searchListResponse.productId}`);
  };

  return (
    <div className="flex items-center justify-between p-3 py-4">
      <div className="flex flex-1 items-start gap-4">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onCheck(e.target.checked)}
          className="h-5 w-5"
        />
        <Image
          src={product.searchListResponse.url}
          alt={product.searchListResponse.productName}
          width={100}
          height={150}
          onClick={handleDetailPage}
          className="cursor-pointer"
        />
        <div className="flex flex-col gap-2">
          <p>{product.searchListResponse.productName}</p>
          <p>옵션: {product.size}</p>
          <p>{(product.searchListResponse.price * product.quantity).toLocaleString()}원</p>
          <div className="flex items-center space-x-2">
            <button>-</button>
            <span>{product.quantity}</span>
            <button>+</button>
          </div>
        </div>
      </div>

      {/* 오른쪽: 삭제 버튼 */}
      <button className="ml-6 text-xl" onClick={onDelete}>
        X
      </button>
    </div>
  );
};
