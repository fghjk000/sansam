'use client';

import React, { useEffect, useRef, useCallback } from 'react';

interface ChatRoomListItem {
  id: number;
  name: string;
  memberCount: number;
  lastMessage?: string;
  lastMessageTime?: string;
  messageCount: number;
}

interface ChatRoomListProps {
  chatRooms: ChatRoomListItem[];
  selectedRoomId: string | null;
  onRoomSelect: (roomId: string) => void;
  onLoadMore: () => void;
  hasMore: boolean;
  isLoading: boolean;
}

export default function ChatRoomList({
  chatRooms,
  selectedRoomId,
  onRoomSelect,
  onLoadMore,
  hasMore,
  isLoading,
}: ChatRoomListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const formatTime = (timeString?: string) => {
    if (!timeString) return '';
    try {
      const date = new Date(timeString);
      const now = new Date();
      const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

      if (diffInHours < 24) {
        return date.toLocaleTimeString('ko-KR', {
          hour: '2-digit',
          minute: '2-digit',
        });
      } else {
        return date.toLocaleDateString('ko-KR', {
          month: 'short',
          day: 'numeric',
        });
      }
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
      <div className="flex-1 space-y-1 overflow-y-auto" ref={scrollRef}>
        {chatRooms.map((room) => {
          // 현재 선택된 채팅방이면 읽지 않은 메시지 수를 0으로 표시
          const displayMessageCount = selectedRoomId === String(room.id) ? 0 : room.messageCount;

          return (
            <button
              key={room.id}
              onClick={() => onRoomSelect(String(room.id))}
              className={`group w-full rounded-lg p-3 text-left transition-all duration-200 ${
                selectedRoomId === String(room.id)
                  ? 'border border-blue-200 bg-blue-50'
                  : 'border border-transparent hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center space-x-2">
                {/* 채팅방 아바타 */}
                <div
                  className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${
                    selectedRoomId === String(room.id)
                      ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white'
                      : 'bg-gradient-to-br from-slate-400 to-slate-500 text-white'
                  }`}
                >
                  {room.name.charAt(0).toUpperCase()}
                </div>

                {/* 채팅방 정보 */}
                <div className="min-w-0 flex-1">
                  <div className="mb-0.5 flex items-center justify-between">
                    <h3
                      className={`max-w-24 truncate text-xs font-medium ${
                        selectedRoomId === String(room.id) ? 'text-blue-900' : 'text-slate-900'
                      }`}
                    >
                      {room.name}
                    </h3>
                    {room.lastMessageTime && (
                      <span className="ml-1 flex-shrink-0 text-xs text-slate-500">
                        {formatTime(room.lastMessageTime)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="ml-1 flex flex-shrink-0 items-center space-x-1">
                      {/* 읽지 않은 메시지 수 - 현재 선택된 방이면 숨김 */}
                      {displayMessageCount > 0 && (
                        <div
                          className={`rounded-full px-1.5 py-0.5 text-xs font-medium ${
                            selectedRoomId === String(room.id)
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {displayMessageCount > 99 ? '99+' : displayMessageCount}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </button>
          );
        })}

        {/* 무한스크롤 트리거 (Sentinel) */}
        {hasMore && (
          <div ref={sentinelRef} className="flex justify-center py-4">
            {isLoading ? (
              <div className="flex items-center space-x-2 text-slate-400">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-transparent"></div>
                <span className="text-xs">채팅방을 불러오는 중...</span>
              </div>
            ) : (
              <div className="h-4"></div> // 빈 공간으로 트리거 역할
            )}
          </div>
        )}

        {/* 더 이상 로드할 데이터가 없을 때 */}
        {!hasMore && chatRooms.length > 0 && (
          <div className="py-4 text-center">
            <div className="text-xs text-slate-400">모든 채팅방을 불러왔습니다</div>
          </div>
        )}
      </div>
    </div>
  );
}
