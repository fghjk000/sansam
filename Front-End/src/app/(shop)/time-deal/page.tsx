'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const TimeDealPage = () => {
  const router = useRouter();
  const [currentTime, setCurrentTime] = useState(new Date());

  // 현재 시간을 1초마다 업데이트
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleCardClick = (productId: string) => {
    router.push(`/product/${productId}`);
  };

  // 시간을 HH:MM:SS 형식으로 포맷
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 오늘 타임딜 시간 설정
  const today = new Date();
  const today9AM = new Date(today);
  today9AM.setHours(9, 0, 0, 0);
  const today9AMEnd = new Date(today);
  today9AMEnd.setHours(9, 10, 0, 0);

  const today6PM = new Date(today);
  today6PM.setHours(18, 0, 0, 0);
  const today6PMEnd = new Date(today);
  today6PMEnd.setHours(18, 10, 0, 0);

  // 내일 타임딜 시작 시간 (예: 내일 오전 9시)
  const tomorrowStartTime = new Date();
  tomorrowStartTime.setDate(tomorrowStartTime.getDate() + 1);
  tomorrowStartTime.setHours(9, 0, 0, 0);

  // 시간 계산
  const timeUntil9AM = Math.max(0, Math.floor((today9AM.getTime() - currentTime.getTime()) / 1000));
  const timeUntil6PM = Math.max(0, Math.floor((today6PM.getTime() - currentTime.getTime()) / 1000));
  const timeUntil9AMEnd = Math.max(
    0,
    Math.floor((today9AMEnd.getTime() - currentTime.getTime()) / 1000)
  );
  const timeUntil6PMEnd = Math.max(
    0,
    Math.floor((today6PMEnd.getTime() - currentTime.getTime()) / 1000)
  );
  const tomorrowTimeRemaining = Math.max(
    0,
    Math.floor((tomorrowStartTime.getTime() - currentTime.getTime()) / 1000)
  );

  // 상품 상태 확인
  const isProduct1Available = currentTime >= today9AM && currentTime < today9AMEnd;
  const isProduct2Available = currentTime >= today6PM && currentTime < today6PMEnd;
  const isProduct1Expired = currentTime >= today9AMEnd;
  const isProduct2Expired = currentTime >= today6PMEnd;

  // 타이머 텍스트와 색상 결정
  const getProduct1TimerInfo = () => {
    if (isProduct1Expired) {
      return { text: '타임딜 종료', color: 'text-gray-500', bgColor: 'bg-[#c4a75a]/20' };
    } else if (isProduct1Available) {
      return {
        text: `구매 가능: ${formatTime(timeUntil9AMEnd)}`,
        color: 'text-white',
        bgColor: 'from-gray-800 to-gray-700',
      };
    } else {
      return {
        text: `시작까지: ${formatTime(timeUntil9AM)}`,
        color: 'text-gray-300',
        bgColor: 'from-gray-700 to-gray-600',
      };
    }
  };

  const getProduct2TimerInfo = () => {
    if (isProduct2Expired) {
      return { text: '타임딜 종료', color: 'text-gray-500', bgColor: 'bg-[#c4a75a]/20' };
    } else if (isProduct2Available) {
      return {
        text: `구매 가능: ${formatTime(timeUntil6PMEnd)}`,
        color: 'text-white',
        bgColor: 'from-gray-800 to-gray-700',
      };
    } else {
      return {
        text: `시작까지: ${formatTime(timeUntil6PM)}`,
        color: 'text-gray-300',
        bgColor: 'from-gray-700 to-gray-600',
      };
    }
  };

  const product1Timer = getProduct1TimerInfo();
  const product2Timer = getProduct2TimerInfo();

  return (
    <div className="min-h-screen bg-black">
      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* 제목 섹션 */}
        <div className="mb-12">
          <div className="flex justify-center">
            <div className="mr-20 flex flex-col items-center">
              <h2 className="mb-10 text-center text-2xl font-medium tracking-wide text-white">
                Today's Time Deal
              </h2>
              <div className="flex gap-10">
                {/* 오늘 타임딜 상품 1 */}
                <div
                  className={`h-120 w-64 overflow-hidden bg-gradient-to-br from-gray-900 to-black shadow-2xl transition-shadow duration-300 ${
                    isProduct1Available
                      ? 'cursor-pointer'
                      : isProduct1Expired
                        ? 'pointer-events-none opacity-50'
                        : 'cursor-pointer hover:shadow-white/10'
                  }`}
                  onClick={
                    isProduct1Available ? () => handleCardClick('premium-knit-sweater') : undefined
                  }
                >
                  {/* <div className="w-full h-80 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=400&fit=crop')" }}></div> */}
                  <div className="p-4">
                    <h3 className="mb-2 text-center text-sm font-semibold text-gray-200">
                      프리미엄 니트 스웨터
                    </h3>
                    <p className="mb-1 text-center text-lg font-bold text-red-400">₩89,000</p>
                    <p className="text-center text-sm text-gray-500 line-through">₩159,000</p>
                    <div
                      className={`mt-2 bg-gradient-to-r p-2 ${product1Timer.bgColor} text-center`}
                    >
                      <p className={`text-sm font-semibold ${product1Timer.color}`}>
                        {product1Timer.text}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 오늘 타임딜 상품 2 */}
                <div
                  className={`h-120 w-64 overflow-hidden bg-gradient-to-br from-gray-900 to-black shadow-2xl transition-shadow duration-300 ${
                    isProduct2Available
                      ? 'cursor-pointer'
                      : isProduct2Expired
                        ? 'pointer-events-none opacity-50'
                        : 'cursor-pointer hover:shadow-white/10'
                  }`}
                  onClick={
                    isProduct2Available ? () => handleCardClick('classic-denim-jacket') : undefined
                  }
                >
                  {/* <div className="w-full h-80 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=400&h=400&fit=crop')" }}></div> */}
                  <div className="p-4">
                    <h3 className="mb-2 text-center text-sm font-semibold text-gray-200">
                      클래식 데님 자켓
                    </h3>
                    <p className="mb-1 text-center text-lg font-bold text-red-400">₩129,000</p>
                    <p className="text-center text-sm text-gray-500 line-through">₩249,000</p>
                    <div
                      className={`mt-2 bg-gradient-to-r p-2 ${product2Timer.bgColor} text-center`}
                    >
                      <p className={`text-sm font-semibold ${product2Timer.color}`}>
                        {product2Timer.text}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center">
              <h2 className="mb-10 text-center text-2xl font-medium tracking-wide text-gray-500">
                Tomorrow's Time Deal
              </h2>
              <div className="flex gap-10">
                {/* 내일 타임딜 상품 1 */}
                <div className="pointer-events-none h-120 w-64 overflow-hidden bg-gradient-to-br from-gray-900 to-black opacity-50 shadow-2xl">
                  {/* <div className="w-full h-80 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1521369909029-2afed882baee?w=400&h=400&fit=crop')" }}></div> */}
                  <div className="p-4">
                    <h3 className="mb-2 text-center text-sm font-semibold text-gray-400">
                      울 베레모
                    </h3>
                    <p className="mb-1 text-center text-lg font-bold text-gray-400">₩39,000</p>
                    <p className="text-center text-sm text-gray-600 line-through">₩79,000</p>
                    <div className="mt-2 bg-gradient-to-r from-gray-800 to-gray-700 p-2 text-center">
                      <p className="text-sm font-semibold text-gray-400">
                        시작까지: {formatTime(tomorrowTimeRemaining)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 내일 타임딜 상품 2 */}
                <div className="pointer-events-none h-120 w-64 overflow-hidden bg-gradient-to-br from-gray-900 to-black opacity-50 shadow-2xl">
                  {/* <div className="w-full h-80 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400&h=400&fit=crop')" }}></div> */}
                  <div className="p-4">
                    <h3 className="mb-2 text-center text-sm font-semibold text-gray-400">
                      가죽 크로스백
                    </h3>
                    <p className="mb-1 text-center text-lg font-bold text-gray-400">₩199,000</p>
                    <p className="text-center text-sm text-gray-600 line-through">₩399,000</p>
                    <div className="mt-2 bg-gradient-to-r from-gray-800 to-gray-700 p-2 text-center">
                      <p className="text-sm font-semibold text-gray-400">
                        시작까지: {formatTime(tomorrowTimeRemaining)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 구매 가능 시간 안내 */}
        <div className="mt-16 text-center">
          <div className="mx-auto max-w-2xl rounded-lg bg-gradient-to-r from-gray-800 to-gray-700 p-6">
            <h3 className="mb-4 text-lg font-bold tracking-wider text-white">
              TODAY'S DEAL SCHEDULE
            </h3>
            <div className="flex justify-center gap-8 text-sm">
              <div className="text-center">
                <p className="mb-1 text-gray-300">프리미엄 니트 스웨터</p>
                <p className="font-semibold text-[#c4a75a]">09:00 - 09:10</p>
              </div>
              <div className="text-center">
                <p className="mb-1 text-gray-300">클래식 데님 자켓</p>
                <p className="font-semibold text-[#c4a75a]">18:00 - 18:10</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-gray-400">
              각 상품은 지정된 10분 동안만 구매 가능합니다
            </p>
          </div>
        </div>

        {/* 구매 가능 시간 예시 카드 */}
        <div className="mt-16 text-center">
          <h3 className="mb-6 text-lg font-bold tracking-wider text-white">
            PURCHASE AVAILABLE EXAMPLE
          </h3>
          <div className="flex justify-center">
            <div className="h-120 w-64 cursor-pointer overflow-hidden bg-gradient-to-br from-gray-900 to-black shadow-2xl">
              {/* <div className="w-full h-80 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=400&fit=crop')" }}></div> */}
              <div className="p-4">
                <h3 className="mb-2 text-center text-sm font-semibold text-gray-200">예시 상품</h3>
                <p className="mb-1 text-center text-lg font-bold text-red-400">₩99,000</p>
                <p className="text-center text-sm text-gray-500 line-through">₩199,000</p>
                <div className="mt-2 bg-gradient-to-r from-gray-800 to-gray-700 p-2 text-center">
                  <p className="text-sm font-semibold text-white">구매 가능: 05:23:45</p>
                </div>
              </div>
            </div>
          </div>
          <p className="mt-4 text-sm text-gray-400">구매 가능 시간일 때의 타이머 색상 예시</p>
        </div>
      </div>
    </div>
  );
};

export default TimeDealPage;
