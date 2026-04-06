'use client';
import { useState, useEffect, useRef } from 'react';
import { createReview } from '../api/review';
import { uploadImageToS3Direct } from '@/features/review/api/s3';

type ProductMeta = {
  title: string;
  subtitle?: string;
  optionText?: string;
  thumbs?: string[];
};

type Props = {
  open: boolean;
  onClose: () => void;
  userId: number;
  productId: number;
  onSubmitted: () => void;
  defaultSize?: number | null;
  orderNumber?: string | null;
  /** 선택: 모달 상단 제품 정보 보이고 싶을 때 */
  productMeta?: ProductMeta;
};

const MAX_LEN = 1000;
const MAX_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPT = ['image/png', 'image/jpeg', 'image/gif'];

export default function ReviewWriteModal({
  open,
  onClose,
  userId,
  productId,
  onSubmitted,
  defaultSize = null,
  orderNumber,
  productMeta,
}: Props) {
  const [rating, setRating] = useState<number>(0);
  const [hover, setHover] = useState<number>(0);
  const [message, setMessage] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setMessage('');
      setRating(0);
      setHover(0);
      setFile(null);
      if (inputRef.current) inputRef.current.value = '';
    }
  }, [open]);

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!ACCEPT.includes(f.type) || f.size > MAX_SIZE) {
      alert('PNG, JPG, GIF 형식이며 10MB 이하만 업로드 가능합니다.');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    setFile(f);
  };

  const clearFile = () => {
    setFile(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!orderNumber) {
      alert('창을 다시 열어주세요.');
      return;
    }
    if (rating <= 0) {
      alert('별점을 선택해 주세요.');
      return;
    }
    if (!message.trim()) {
      alert('리뷰 내용을 입력해 주세요.');
      return;
    }
    setLoading(true);
    try {
      let url: string | null = null;

      if (file) url = await uploadImageToS3Direct(file);
      const payload = {
        userId,
        productId,
        message,
        rating,
        url,
        size: defaultSize ?? null,
        orderNumber,
      };
      console.log('review payload →', payload);

      await createReview({
        userId,
        productId,
        message,
        rating,
        url,
        size: defaultSize ?? null,
        orderNumber,
      });

      onSubmitted();
      onClose();
      alert('리뷰 작성이 완료되었습니다.');
    } catch (e) {
      console.error(e);
      alert('리뷰 작성에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white p-6 text-black"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal
      >
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">리뷰 작성</h2>
          <button
            onClick={onClose}
            aria-label="닫기"
            className="p-2 text-gray-500 hover:text-gray-800"
          >
            ×
          </button>
        </div>

        {productMeta && (
          <div className="mt-4 flex items-start gap-3">
            <div className="flex gap-2">
              {(productMeta.thumbs ?? []).slice(0, 2).map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt=""
                  className="h-12 w-12 rounded object-cover ring-1 ring-black/10"
                />
              ))}
            </div>
            <div className="min-w-0">
              <div className="truncate font-semibold">{productMeta.title}</div>
              {productMeta.subtitle && (
                <div className="line-clamp-2 text-sm text-gray-600">{productMeta.subtitle}</div>
              )}
              {productMeta.optionText && (
                <div className="mt-1 text-xs text-gray-400">옵션 | {productMeta.optionText}</div>
              )}
            </div>
          </div>
        )}

        <div className="my-4 h-px w-full bg-black/10" />

        <div className="mt-2">
          <div className="mb-2 font-semibold">상품은 어떠셨나요?</div>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((v) => {
              const active = (hover || rating) >= v;
              return (
                <button
                  key={v}
                  className="p-1"
                  onMouseEnter={() => setHover(v)}
                  onMouseLeave={() => setHover(0)}
                  onClick={() => setRating(v)}
                  aria-label={`${v}점`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className={`h-7 w-7 ${active ? 'fill-yellow-400 stroke-yellow-400' : 'fill-gray-200 stroke-gray-300'}`}
                  >
                    <path
                      strokeWidth="1"
                      d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.786 1.401 8.164L12 18.896l-7.335 3.864 1.401-8.164L.132 9.21l8.2-1.192L12 .587z"
                    />
                  </svg>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <div className="mb-2 flex items-center gap-2 font-semibold">
            <span>솔직한 상품 리뷰를 남겨주세요</span>
            <span className="text-gray-400">ⓘ</span>
          </div>
          <div className="relative">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, MAX_LEN))}
              placeholder={`반품, 환불 관련 내용은 고객센터로 별도 문의해주세요.`}
              className="h-40 w-full resize-none rounded-xl border border-gray-200 p-4 outline-none focus:border-gray-400"
              maxLength={MAX_LEN}
            />
            <div className="pointer-events-none absolute right-3 bottom-2 text-sm text-gray-400">
              {message.length}/{MAX_LEN}
            </div>
          </div>
        </div>

        <div className="mt-6">
          <div className="mb-3 font-semibold">포토</div>
          <div className="grid grid-cols-5 gap-3">
            <div className="relative col-span-1 flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-gray-100 ring-1 ring-gray-200">
              {file ? (
                <>
                  <img
                    src={URL.createObjectURL(file)}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                  <button
                    className="absolute top-1 right-1 rounded bg-black/60 px-1 text-xs text-white"
                    onClick={clearFile}
                    aria-label="삭제"
                  >
                    ×
                  </button>
                </>
              ) : (
                <button
                  className="flex h-full w-full items-center justify-center text-2xl text-gray-400 hover:text-gray-500"
                  onClick={() => inputRef.current?.click()}
                  aria-label="사진 추가"
                >
                  +
                </button>
              )}
            </div>
          </div>
          <div className="mt-2 text-sm text-gray-500">
            사진은 10MB 이하의 PNG, GIF, JPG 파일만 등록 가능합니다.
          </div>

          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT.join(',')}
            onChange={onPick}
            className="hidden"
          />
        </div>

        <div className="mt-8 flex gap-3">
          <button
            className="flex-1 rounded border border-gray-300 py-2 text-gray-700 hover:bg-gray-50"
            onClick={onClose}
            disabled={loading}
          >
            닫기
          </button>
          <button
            className="flex-1 rounded bg-gray-600 py-2 text-white hover:bg-gray-700 disabled:opacity-50"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? '등록 중…' : '리뷰 등록 하기'}
          </button>
        </div>
      </div>
    </div>
  );
}
