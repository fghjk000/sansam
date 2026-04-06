'use client';

import { useEffect, useRef, useState } from 'react';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (keyword: string) => void;
  variant?: 'modal' | 'dropdown';
};

const STORAGE_KEY = 'recent_search_keywords';
const DEFAULT_POPULAR = ['모자', '가방', '반팔', '반바지', '원피스'];

export default function SearchModal({ isOpen, onClose, onSubmit, variant = 'modal' }: Props) {
  const [value, setValue] = useState('');
  const [recent, setRecent] = useState<string[]>([]);
  const [popular] = useState<string[]>(DEFAULT_POPULAR);
  const [isVisible, setIsVisible] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => {
        setIsVisible(true);
        inputRef.current?.focus();
      });
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        setRecent(raw ? JSON.parse(raw) : []);
      } catch {
        setRecent([]);
      }
    } else {
      setIsVisible(false);
      setValue('');
    }
  }, [isOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const saveRecent = (kw: string) => {
    const next = [kw, ...recent.filter((v) => v !== kw)].slice(0, 10);
    setRecent(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const handleEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') submitNow();
  };

  const submitNow = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    saveRecent(trimmed);
    onSubmit(trimmed);
  };

  const removeRecent = (kw: string) => {
    const next = recent.filter((v) => v !== kw);
    setRecent(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const clearRecent = () => {
    setRecent([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const panel = [
    'w-[30rem] md:w-[25rem]',
    'bg-white/70 backdrop-blur-md',
    'border border-white/40 ring-1 ring-black/5',
    'shadow-2xl rounded-sm',
    'transform transition-all duration-200',
    isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0',
  ].join(' ');

  const headerInput = [
    'w-full',
    'bg-transparent',
    'px-4 pr-10 py-3',
    'text-gray-900 placeholder-gray-500',
    'border-0 border-b-2 border-black/20',
    'focus:outline-none focus:ring-0',
    'rounded-none',
    'transition-colors',
  ].join(' ');

  const softBtn =
    'rounded-md border border-white/40 bg-white/40 px-3 py-1.5 ' +
    'hover:bg-white/60 active:bg-white/70 transition-colors text-black text-sm';

  const content = (
    <>
      <div className="px-6 pt-5">
        <div className="relative">
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleEnter}
            placeholder="검색어를 입력하세요."
            className={headerInput}
          />
          <button
            className="absolute top-1/2 right-2 -translate-y-1/2 px-3 py-1.5 text-gray-700 hover:text-black"
            onClick={submitNow}
            aria-label="검색"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="11" cy="11" r="7" strokeWidth="2" />
              <path d="M20 20l-3.5-3.5" strokeWidth="2" />
            </svg>
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-8 px-6 py-5 md:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900">최근 검색어</h3>
            {recent.length > 0 && (
              <button
                className="flex items-center gap-2 text-sm text-gray-700 hover:opacity-80"
                onClick={clearRecent}
              >
                전체삭제
              </button>
            )}
          </div>

          {recent.length === 0 ? (
            <p className="text-sm text-gray-500">최근 검색어가 없습니다.</p>
          ) : (
            <ul className="space-y-2">
              {recent.map((kw) => (
                <li key={kw} className="flex items-center justify-between">
                  <button
                    className="text-sm text-gray-800 hover:underline"
                    onClick={() => {
                      setValue(kw);
                      onSubmit(kw);
                    }}
                  >
                    {kw}
                  </button>
                  <button
                    aria-label={`${kw} 삭제`}
                    className="text-gray-500 hover:text-gray-800"
                    onClick={() => removeRecent(kw)}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="md:border-l md:border-black/40 md:pl-8">
          <h3 className="mb-3 text-sm font-semibold text-gray-900">인기 검색어</h3>
          <ol className="-translate-x-2 space-y-2">
            {popular.map((kw, i) => (
              <li key={kw} className="flex items-center gap-3">
                <span className="w-5 text-right text-sm text-gray-500">{i + 1}</span>
                <button
                  className="text-sm text-gray-800 hover:underline"
                  onClick={() => {
                    setValue(kw);
                    onSubmit(kw);
                  }}
                >
                  {kw}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );

  if (variant === 'dropdown') {
    return <div className={panel}>{content}</div>;
  }

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/20 backdrop-blur-[2px]"
      onClick={onClose}
      aria-modal
      role="dialog"
    >
      <div className={panel} onClick={(e) => e.stopPropagation()}>
        {content}
      </div>
    </div>
  );
}
