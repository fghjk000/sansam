'use client';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useRecoilValue } from 'recoil';

import { userStateAtom } from '@/lib/atom/user';
import { getProductDetail, getProductOptions } from '../api/productDetail';
import { addUserWish, deleteUserWish } from '@/features/my/wishlist/api/userWish';
import { addUserCart } from '@/features/order/cart/api/cart';
import { saveOrder } from '@/features/order/pay/api/order';
import ReviewDetailModal from '@/features/review/components/ReviewDetailModal';
import { AddLikedReq, DeleteLikedReq } from '@/types/userWish';
import Loader from '@/components/Loader';

import type {
  ProductDetailRes,
  ProductDetailReq,
  ProductOptionsRes,
  ProductOptionReq,
} from '@/types/productDetail';
import type { SearchReviewListRes } from '@/types/review';
import type { OrderRes, OrderItem } from '@/types/order';

import DetailImage from './DetailImage';
// import ProductInfo from './ProductInfo';
import { ProductName, WishButton, ProductPrice } from './ProductInfo';
import ColorPicker from './ColorPicker';
import SizePicker from './SizePicker';
import SelectedList from './SelectedList';
import TotalAmount from './TotalAmount';
import ActionButtons from './ActionButtons';
import DetailsAndReviews from './DetailsAndReviews';

type SelectedItem = { color: string; size: string; quantity: number };

export default function ProductDetailClient() {
  const { productId } = useParams() as { productId: string };
  const router = useRouter();
  const user = useRecoilValue(userStateAtom);
  const userId = user?.id;

  const [product, setProduct] = useState<ProductDetailRes | null>(null);
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [options, setOptions] = useState<Record<string, number>>({});
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [wish, setWish] = useState<boolean>(false);

  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewItems, setReviewItems] = useState<SearchReviewListRes[]>([]);
  const [reviewIndex, setReviewIndex] = useState(0);

  const [isLoading, setIsLoading] = useState(false);

  const fetchProductDetail = useCallback(async () => {
    setIsLoading(true);
    try {
      const payload: ProductDetailReq = {
        userId: Number(userId),
        productId: Number(productId),
      };
      const data = await getProductDetail(payload);
      if (!data || !data.detailResponse) return;

      setProduct(data);
      setSelectedColor(data.detailResponse.color);

      const stockMap: Record<string, number> = {};
      data.detailResponse.options.forEach((o) => (stockMap[o.size] = o.quantity));
      setOptions(stockMap);
      setImageUrls([data.detailResponse.url]);
      setWish(!!data.wish);
    } finally {
      setIsLoading(false);
    }
  }, [productId, userId]);

  const fetchOptions = useCallback(
    async (color: string) => {
      setIsLoading(true);
      try {
        const payload: ProductOptionReq = { productId: Number(productId), color };
        const data: ProductOptionsRes = await getProductOptions(payload);

        const stockMap: Record<string, number> = {};
        data.options.forEach((o) => (stockMap[o.size] = o.quantity));
        setOptions(stockMap);
        setImageUrls([data.url]);
      } finally {
        setIsLoading(false);
      }
    },
    [productId]
  );

  const productName = product?.productName ?? '';
  const productPrice = product?.price ?? 0;
  const colorList = product?.colorList ?? [];
  const sizeList = product?.sizeList ?? [];

  const selectedSizesKey = useMemo(() => {
    const arr = selectedItems
      .filter((it) => it.color === selectedColor)
      .map((it) => it.size)
      .sort();
    return arr.join('|');
  }, [selectedItems, selectedColor]);

  const totalPrice = useMemo(
    () => selectedItems.reduce((sum, it) => sum + it.quantity * productPrice, 0),
    [selectedItems, productPrice]
  );

  const handleWish = useCallback(async () => {
    if (!userId || !product) {
      alert('로그인이 필요합니다.');
      return;
    }
    const next = !wish;
    setWish(next);

    try {
      if (next) {
        const payload: AddLikedReq = {
          userId: Number(userId),
          productId: Number(product.productId),
        };
        await addUserWish(payload);
      } else {
        const payload: DeleteLikedReq = {
          deleteWishItemList: [{ userId: Number(userId), productId: Number(product.productId) }],
        };
        await deleteUserWish(payload);
      }
    } catch (e) {
      console.error('좋아요 변경 실패', e);
      alert('좋아요 상태 변경 실패');
      setWish(!next);
    }
  }, [userId, product, wish]);

  const handleSelectColor = useCallback((color: string) => {
    setSelectedColor(color);
  }, []);

  // const handleSizeSelect = useCallback(
  //     (size: string) => {
  //         const exists = selectedItems.some((it) => it.color === selectedColor && it.size === size);
  //         if (!exists) setSelectedItems((prev) => [...prev, { color: selectedColor, size, quantity: 1 }]);
  //     }, [selectedColor, selectedItems]
  // );
  const handleSizeSelect = useCallback(
    (size: string) => {
      setSelectedItems((prev) => {
        const exists = prev.some((it) => it.color === selectedColor && it.size === size);
        return exists ? prev : [...prev, { color: selectedColor, size, quantity: 1 }];
      });
    },
    [selectedColor]
  );

  const handleQuantityChange = useCallback(
    (color: string, size: string, delta: number) => {
      setSelectedItems((prev) =>
        prev.map((it) => {
          if (it.color === color && it.size === size) {
            const max = options[size] ?? 0;
            const next = Math.max(1, Math.min(it.quantity + delta, max));
            return next === it.quantity ? it : { ...it, quantity: next };
          }
          return it;
        })
      );
    },
    [options]
  );

  const handleRemoveItem = useCallback((color: string, size: string) => {
    setSelectedItems((prev) => prev.filter((it) => !(it.color === color && it.size === size)));
  }, []);

  const validateSelection = useCallback(() => {
    if (selectedItems.length === 0) {
      alert('상품이 선택되지 않았습니다');
      return false;
    }
    return true;
  }, [selectedItems.length]);

  const handleAddToCart = useCallback(async () => {
    if (!validateSelection() || !userId) return;
    const payload = {
      userId: Number(userId),
      addCartItems: selectedItems.map((it) => ({
        productId: Number(productId),
        color: it.color,
        size: it.size,
        quantity: it.quantity,
      })),
    };
    try {
      await addUserCart(payload);
      alert('장바구니에 추가되었습니다!');
    } catch (e) {
      console.error('장바구니 추가 실패:', e);
      alert('장바구니 추가 실패');
    }
  }, [productId, selectedItems, userId, validateSelection]);

  const handleBuyNow = useCallback(async () => {
    if (!validateSelection() || !userId || !product) return;
    const items: OrderItem[] = selectedItems.map((i) => ({
      productId: Number(productId),
      productPrice,
      quantity: i.quantity,
      productSize: i.size,
      productColor: i.color,
    }));
    try {
      const res: OrderRes = await saveOrder({ userId, items });
      sessionStorage.setItem(`order:${res.orderNumber}`, JSON.stringify(res));
      router.push(`/order/orderform?orderNumber=${res.orderNumber}&totalAmount=${res.totalAmount}`);
    } catch (e) {
      console.error(e);
    }
  }, [validateSelection, userId, product, selectedItems, productId, productPrice, router]);

  const handleReviewClick = useCallback(
    (item: SearchReviewListRes, idx: number, all: SearchReviewListRes[]) => {
      setReviewItems(all);
      setReviewIndex(idx);
      setReviewOpen(true);
    },
    []
  );

  useEffect(() => {
    if (!userId) {
      alert('로그인이 필요합니다.');
      router.replace('/');
      return;
    }
    fetchProductDetail();
  }, [fetchProductDetail, router, userId]);

  useEffect(() => {
    if (selectedColor) fetchOptions(selectedColor);
  }, [fetchOptions, selectedColor]);

  if (!product) {
    return (
      <div className="relative min-h-[60vh] p-6">
        <Loader label="상품 정보를 불러오는 중입니다." lockScroll={false} />
      </div>
    );
  }

  return (
    <div className="relative p-6">
      <div className="flex flex-col gap-6 md:h-[calc(100vh-100px)] md:flex-row">
        <DetailImage images={imageUrls} />

        <div className="w-full pl-4 text-2xl md:sticky md:top-0 md:h-[calc(100vh-100px)] md:w-1/2">
          {/* <ProductInfo
                        name={productName}
                        price={productPrice}
                        wish={wish}
                        handleWish={handleWish}
                    /> */}

          <>
            <div className="flex flex-row items-center gap-2">
              <ProductName name={productName} />
              <WishButton wish={wish} onToggle={handleWish} />
            </div>
            <ProductPrice price={productPrice} />
          </>

          <ColorPicker colors={colorList} selected={selectedColor} onSelect={handleSelectColor} />

          <SizePicker
            sizes={sizeList}
            stockMap={options}
            selectedColor={selectedColor}
            //selectedSizeSetForColor={selectedSizeSetForColor}
            selectedSizesKey={selectedSizesKey}
            onSelectSize={handleSizeSelect}
          />

          <SelectedList
            items={selectedItems}
            productName={productName}
            stockMap={options}
            onChangeQty={handleQuantityChange}
            onRemove={handleRemoveItem}
          />

          <TotalAmount total={totalPrice} />

          <ActionButtons
            onBuyNow={handleBuyNow}
            onAddToCart={handleAddToCart}
            loading={isLoading}
          />

          <DetailsAndReviews
            productId={Number(productId)}
            reviewCount={product.reviewCount ?? 0}
            onClickReviewItem={handleReviewClick}
          />
        </div>
      </div>

      <ReviewDetailModal
        open={reviewOpen}
        items={reviewItems}
        index={reviewIndex}
        onIndexChange={setReviewIndex}
        onClose={() => setReviewOpen(false)}
      />
    </div>
  );
}
