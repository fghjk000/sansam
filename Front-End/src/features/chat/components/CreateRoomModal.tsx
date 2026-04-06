'use client';
import React, { useState, useEffect } from 'react';

interface CreateRoomModalProps {
  onClose: () => void;
  onCreateRoom: (roomName: string, setAmount: number) => Promise<void>;
}

export default function CreateRoomModal({ onClose, onCreateRoom }: CreateRoomModalProps) {
  const [roomName, setRoomName] = useState('');
  const [setAmount, setSetAmount] = useState(0);
  const [isCreating, setIsCreating] = useState(false);

  // ESC 키로 모달 닫기
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  // 모달 외부 클릭으로 닫기
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomName.trim()) {
      alert('방 이름을 입력하세요');
      return;
    }

    setIsCreating(true);
    try {
      await onCreateRoom(roomName, setAmount);
    } catch (err) {
      // 에러는 부모에서 처리
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div
      className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black"
      onClick={handleBackdropClick}
    >
      <div className="mx-4 w-full max-w-md rounded-xl bg-white shadow-xl">
        {/* 모달 헤더 */}
        <div className="flex items-center justify-between border-b border-slate-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600">
              <svg
                className="h-4 w-4 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">새 채팅방 만들기</h2>
              <p className="text-sm text-slate-500">새로운 대화를 시작해보세요</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-slate-100"
          >
            <svg
              className="h-4 w-4 text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* 모달 내용 */}
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              채팅방 이름 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="예: 친구들과의 대화"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 placeholder-slate-400 transition-all focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
              maxLength={30}
              autoFocus
            />
            <p className="mt-1 text-xs text-slate-500">{roomName.length}/30자</p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              설정 금액 (선택사항)
            </label>
            <input
              type="number"
              placeholder="0"
              value={setAmount || ''}
              onChange={(e) => setSetAmount(+e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 placeholder-slate-400 transition-all focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
              min="0"
              max="999999999999"
            />
            <p className="mt-1 text-xs text-slate-500">채팅방과 관련된 금액을 설정할 수 있습니다</p>
          </div>

          {/* 모달 버튼 */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-slate-300 px-4 py-3 font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={!roomName.trim() || isCreating}
              className="flex flex-1 items-center justify-center space-x-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 font-medium text-white shadow-sm transition-all hover:from-blue-700 hover:to-indigo-700 hover:shadow disabled:cursor-not-allowed disabled:from-slate-400 disabled:to-slate-400"
            >
              {isCreating ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  <span>생성중...</span>
                </>
              ) : (
                <>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                  <span>만들기</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
