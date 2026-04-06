'use client';
import React, { useEffect, useRef, useCallback } from 'react';

interface ChatRoomSearchItem {
  id: number;
  name: string;
  memberCount: number;
  lastMessageTime?: string;
  messageCount: number;
}

interface ChatRoomSearchProps {
  chatRooms: ChatRoomSearchItem[];
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  onRoomSelect: (roomId: string) => void;
  onLoadMore: () => void;
  hasMore: boolean;
  isLoading: boolean;
}

export default function ChatRoomSearch({
  chatRooms,
  searchQuery,
  onSearchQueryChange,
  onRoomSelect,
  onLoadMore,
  hasMore,
  isLoading,
}: ChatRoomSearchProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const formatTime = (timeString?: string) => {
    if (!timeString) return '';
    try {
      const date = new Date(timeString);
      return date.toLocaleDateString('ko-KR', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  // Intersection Observer를 사용한 무한스크롤
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && hasMore && !isLoading) {
          console.log('Loading more search rooms...'); // 디버깅용
          onLoadMore();
        }
      },
      {
        root: scrollRef.current,
        rootMargin: '20px',
        threshold: 0.1,
      }
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, [hasMore, isLoading, onLoadMore]);

  return (
    <div className="flex h-full flex-col">
      {/* 검색 입력 */}
      <div className="relative mb-4 flex-shrink-0">
        <input
          type="text"
          placeholder="채팅방 이름으로 검색..."
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 pl-9 text-sm text-slate-900 placeholder-slate-400 transition-all focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
          maxLength={30}
        />
        <div className="absolute top-1/2 left-3 -translate-y-1/2 transform text-slate-400">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
        {searchQuery && (
          <button
            onClick={() => onSearchQueryChange('')}
            className="absolute top-1/2 right-2 -translate-y-1/2 transform p-1 text-slate-400 transition-colors hover:text-slate-600"
          >
            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      {/* 검색 결과 */}
      <div className="flex-1 overflow-y-auto" ref={scrollRef}>
        {chatRooms.length === 0 && !isLoading ? (
          <div className="flex h-full flex-col items-center justify-center text-slate-400">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
              <svg
                className="h-6 w-6 text-slate-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <h3 className="mb-1 text-sm font-medium text-slate-900">
              {searchQuery ? '검색 결과가 없어요' : '채팅방을 검색해보세요'}
            </h3>
            <p className="text-center text-xs text-slate-500">
              {searchQuery
                ? `"${searchQuery}"에 대한 검색 결과가 없습니다`
                : '채팅방 이름을 입력하여 검색할 수 있습니다'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {chatRooms.length > 0 && (
              <div className="flex flex-shrink-0 items-center justify-between">
                <h4 className="text-sm font-medium text-slate-700">
                  검색 결과 {chatRooms.length}개{hasMore ? '+' : ''}
                </h4>
                {searchQuery && (
                  <button
                    onClick={() => onSearchQueryChange('')}
                    className="text-xs text-blue-600 transition-colors hover:text-blue-700"
                  >
                    검색 초기화
                  </button>
                )}
              </div>
            )}

            <div className="space-y-2 pr-1">
              {chatRooms.map((room) => (
                <button
                  key={room.id}
                  onClick={() => onRoomSelect(String(room.id))}
                  className="group w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-left transition-all hover:border-slate-300 hover:bg-slate-100"
                >
                  <div className="flex items-center space-x-3">
                    {/* 채팅방 아바타 */}
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-xs font-semibold text-white">
                      {room.name.charAt(0).toUpperCase()}
                    </div>

                    {/* 채팅방 정보 */}
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center justify-between">
                        <h3 className="truncate text-sm font-medium text-slate-900 transition-colors group-hover:text-blue-700">
                          {room.name}
                        </h3>
                        {room.lastMessageTime && (
                          <span className="ml-2 flex-shrink-0 text-xs text-slate-500">
                            {formatTime(room.lastMessageTime)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3 text-slate-500"></div>

                        {/* 입장 버튼 */}
                        <div className="opacity-0 transition-opacity group-hover:opacity-100">
                          <div className="rounded bg-blue-600 px-2 py-1 text-xs font-medium text-white">
                            입장
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              ))}

              {/* 무한스크롤 트리거 (Sentinel) */}
              {hasMore && (
                <div ref={sentinelRef} className="flex justify-center py-4">
                  {isLoading ? (
                    <div className="flex items-center space-x-2 text-slate-400">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-transparent"></div>
                      <span className="text-xs">채팅방을 검색하는 중...</span>
                    </div>
                  ) : (
                    <div className="h-4"></div> // 빈 공간으로 트리거 역할
                  )}
                </div>
              )}

              {/* 더 이상 로드할 데이터가 없을 때 */}
              {!hasMore && chatRooms.length > 0 && (
                <div className="py-4 text-center">
                  <div className="text-xs text-slate-400">모든 검색 결과를 불러왔습니다</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
