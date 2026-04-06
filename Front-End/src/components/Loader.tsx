'use client';

import { useEffect } from 'react';

type Props = {
  label?: string;
  className?: string; // 오버레이에 추가 커스텀
  dotColor?: string; // 점 색상 (기본 흰색)
  lockScroll?: boolean; // true면 body 스크롤 잠금
};

export default function Loader({
  label = '잠시만 기다려주십시오.',
  className = '',
  dotColor = '#fff',
  lockScroll = false,
}: Props) {
  useEffect(() => {
    if (!lockScroll) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [lockScroll]);

  // if (!open) return null;

  return (
    <div
      className={`absolute inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-[2px] ${className}`}
      role="dialog"
      aria-modal="true"
      aria-busy="true"
      aria-live="polite"
      style={{ ['--dot-color' as any]: dotColor }}
    >
      <div className="flex flex-col items-center px-6 py-5">
        {/* 8점 롤러 스피너 */}
        <div className="lds-roller" aria-hidden>
          <div />
          <div />
          <div />
          <div />
          <div />
          <div />
          <div />
          <div />
        </div>
        <p className="mt-5 text-sm text-white">{label}</p>
      </div>

      <style jsx>{`
        .lds-roller {
          position: relative;
          width: 64px;
          height: 64px;
        }
        .lds-roller div {
          position: absolute;
          width: 100%;
          height: 100%;
          animation: lds-roller 1.2s linear infinite;
          transform-origin: 32px 32px;
        }
        .lds-roller div::after {
          content: '';
          position: absolute;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--dot-color, #fff);
          margin: -4px 0 0 -4px;
        }
        .lds-roller div:nth-child(1) {
          animation-delay: -0.105s;
        }
        .lds-roller div:nth-child(1)::after {
          top: 6px;
          left: 32px;
          opacity: 0.25;
        }
        .lds-roller div:nth-child(2) {
          animation-delay: -0.21s;
        }
        .lds-roller div:nth-child(2)::after {
          top: 10px;
          left: 45px;
          opacity: 0.35;
        }
        .lds-roller div:nth-child(3) {
          animation-delay: -0.315s;
        }
        .lds-roller div:nth-child(3)::after {
          top: 19px;
          left: 55px;
          opacity: 0.45;
        }
        .lds-roller div:nth-child(4) {
          animation-delay: -0.42s;
        }
        .lds-roller div:nth-child(4)::after {
          top: 32px;
          left: 58px;
          opacity: 0.6;
        }
        .lds-roller div:nth-child(5) {
          animation-delay: -0.525s;
        }
        .lds-roller div:nth-child(5)::after {
          top: 45px;
          left: 55px;
          opacity: 0.75;
        }
        .lds-roller div:nth-child(6) {
          animation-delay: -0.63s;
        }
        .lds-roller div:nth-child(6)::after {
          top: 54px;
          left: 45px;
          opacity: 0.85;
        }
        .lds-roller div:nth-child(7) {
          animation-delay: -0.735s;
        }
        .lds-roller div:nth-child(7)::after {
          top: 58px;
          left: 32px;
          opacity: 0.95;
        }
        .lds-roller div:nth-child(8) {
          animation-delay: -0.84s;
        }
        .lds-roller div:nth-child(8)::after {
          top: 54px;
          left: 19px;
          opacity: 1;
        }

        @keyframes lds-roller {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
