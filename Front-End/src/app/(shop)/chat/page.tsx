'use client';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import ChatService from '@/features/chat/api/chatService';
import ChatRoomList from '@/features/chat/components/ChatRoomList';
import ChatRoomSearch from '@/features/chat/components/ChatRoomSearch';
import ChatRoom from '@/features/chat/components/ChatRoom';
import CreateRoomModal from '@/features/chat/components/CreateRoomModal';
import {
  ChatRoomSummary,
  ChatRoomDetail,
  ChatRoomRequestDTO,
  ChatMessageResponseDTO,
  ChatMessage,
  PageResponse,
} from '@/types/chat';

const API = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_BASE_URL}`,
  withCredentials: true,
});

const MY_USER_NAME = '나';

export default function ChatPage() {
  const router = useRouter();

  // ── 상태 ──
  const [joinedRooms, setJoinedRooms] = useState<ChatRoomSummary[]>([]);
  const [allRooms, setAllRooms] = useState<ChatRoomSummary[]>([]);
  const [details, setDetails] = useState<Record<string, ChatRoomDetail>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<'main' | 'chat'>('main');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // 무한스크롤 관련 상태 (내 채팅방)
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMoreRooms, setHasMoreRooms] = useState(true);
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);
  const isLoadingRoomsRef = useRef(false); // stale closure 방지용

  // 무한스크롤 관련 상태 (검색)
  const [searchCurrentPage, setSearchCurrentPage] = useState(0);
  const [hasMoreSearchRooms, setHasMoreSearchRooms] = useState(true);
  const [isLoadingSearchRooms, setIsLoadingSearchRooms] = useState(false);

  // STOMP 구독 해제용 ref
  const listSubsRef = useRef<Map<string, () => void>>(new Map());
  const detailSubRef = useRef<(() => void) | undefined>(undefined);

  // useEffect(() => {
  //   (async () => {
  //     try {
  //       await API.get('/users/me');
  //       await fetchJoinedRooms(0, true);
  //       await fetchRooms('', 0, true);
  //     } catch {
  //       router.replace('/login?next=/chat');
  //     }
  //   })();
  // }, []);

  /** 내 방 목록 조회 (무한스크롤) */
  const fetchJoinedRooms = useCallback(
    async (page: number = 0, reset: boolean = false) => {
      if (isLoadingRoomsRef.current && !reset) return;

      isLoadingRoomsRef.current = true;
      setIsLoadingRooms(true);
      try {
        const res = await API.get<PageResponse<any>>('/api/chatroom/user', {
          params: {
            page,
            size: 10, // 한 번에 10개씩 로드
          },
        });
        console.log('data확인', res.data);
        const newRooms: ChatRoomSummary[] = res.data.content.map((r: any) => ({
          id: r.id,
          name: r.roomName,
          memberCount: r.memberCount ?? 1,
          lastMessageTime: r.lastMessageAt,
          messageCount: r.messageCount ?? 0,
        }));

        if (reset || page === 0) {
          setJoinedRooms(newRooms);
          setCurrentPage(0);
        } else {
          setJoinedRooms((prev) => {
            // 중복 제거
            const existingIds = new Set(prev.map((room) => room.id));
            const uniqueNewRooms = newRooms.filter((room) => !existingIds.has(room.id));
            return [...prev, ...uniqueNewRooms];
          });
          setCurrentPage(page);
        }

        setHasMoreRooms(!res.data.last);
      } catch (err: any) {
        if (err.response) {
          console.log('status', err.response.status);
          console.log('headers', err.response.headers);
          console.log('data', err.response.data);
        }
        if (reset || page === 0) {
          setJoinedRooms([]);
          setHasMoreRooms(false);
        }
      } finally {
        isLoadingRoomsRef.current = false;
        setIsLoadingRooms(false);
      }
    },
    [] // isLoadingRoomsRef로 관리하므로 의존성 없음
  );

  /** 다음 페이지 로드 (내 채팅방) */
  const loadMoreRooms = useCallback(() => {
    if (hasMoreRooms && !isLoadingRooms) {
      fetchJoinedRooms(currentPage + 1, false);
    }
  }, [hasMoreRooms, isLoadingRooms, currentPage, fetchJoinedRooms]);

  /** 전체 방 검색 (무한스크롤) */
  const fetchRooms = useCallback(
    async (keyword: string, page: number = 0, reset: boolean = false) => {
      if (isLoadingSearchRooms && !reset) return;

      setIsLoadingSearchRooms(true);
      try {
        const res = await API.get<PageResponse<any>>('/api/chatroom', {
          params: {
            keyword: keyword?.trim() || undefined,
            page,
            size: 20, // 검색은 한 번에 20개씩 로드
          },
        });

        const newRooms: ChatRoomSummary[] = res.data.content.map((r: any) => ({
          id: Number(r.id),
          name: String(r.roomName),
          memberCount: Number(r.memberCount) ?? 1,
          lastMessageTime: String(r.lastMessageAt),
          messageCount: Number(r.messageCount) ?? 0,
        }));

        if (reset || page === 0) {
          setAllRooms(newRooms);
          setSearchCurrentPage(0);
        } else {
          setAllRooms((prev) => {
            // 중복 제거
            const existingIds = new Set(prev.map((room) => room.id));
            const uniqueNewRooms = newRooms.filter((room) => !existingIds.has(room.id));
            return [...prev, ...uniqueNewRooms];
          });
          setSearchCurrentPage(page);
        }

        setHasMoreSearchRooms(!res.data.last);
      } catch (err) {
        if (reset || page === 0) {
          setAllRooms([]);
          setHasMoreSearchRooms(false);
        }
      } finally {
        setIsLoadingSearchRooms(false);
      }
    },
    [isLoadingSearchRooms]
  );

  /** 다음 페이지 로드 (검색) */
  const loadMoreSearchRooms = useCallback(() => {
    if (hasMoreSearchRooms && !isLoadingSearchRooms) {
      fetchRooms(searchQuery, searchCurrentPage + 1, false);
    }
  }, [hasMoreSearchRooms, isLoadingSearchRooms, searchCurrentPage, searchQuery, fetchRooms]);

  // 검색어 변경 시 디바운싱 - useRef로 타이머 관리
  const searchTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // 이전 타이머 클리어
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }

    // 새 타이머 설정
    searchTimerRef.current = setTimeout(() => {
      fetchRooms(searchQuery, 0, true); // 검색어 변경 시 첫 페이지부터 새로 시작
    }, 300);

    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, [searchQuery]); // fetchRooms 의존성 제거

  // ── 마운트 시 초기 데이터 로드 ──
  useEffect(() => {
    ChatService.connect().catch(console.error);
    fetchJoinedRooms(0, true); // 첫 페이지 로드
    fetchRooms('', 0, true); // 초기 검색 결과 로드

    return () => {
      listSubsRef.current.forEach((u) => u());
      detailSubRef.current?.();
      ChatService.disconnect();
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, []); // 빈 의존성 배열

  // ── joinedRooms 변경 시 STOMP 구독 관리 ──
  useEffect(() => {
    joinedRooms.forEach((room) => {
      if (!listSubsRef.current.has(String(room.id))) {
        ChatService.subscribeRoom(Number(room.id), async () => {
          await fetchJoinedRooms(0, true); // 새 메시지 시 첫 페이지 새로고침
        }).then((unsub) => listSubsRef.current.set(String(room.id), unsub));
      }
    });
    listSubsRef.current.forEach((unsub, roomId) => {
      if (!joinedRooms.find((r) => r.id === Number(roomId))) {
        unsub();
        listSubsRef.current.delete(roomId);
      }
    });
  }, [joinedRooms, fetchJoinedRooms]);

  // ── 언로드될 때 last-read Beacon 전송 ──
  useEffect(() => {
    const onBefore = () => {
      if (selectedId) ChatService.sendLastReadBeacon(Number(selectedId));
    };

    // [1] 브라우저가 닫히거나 새로고침되기 직전에 실행
    window.addEventListener('beforeunload', onBefore);

    return () => {
      // [2] 컴포넌트 언마운트 시 이벤트 제거
      window.removeEventListener('beforeunload', onBefore);

      // [3] 컴포넌트 언마운트 직전에 한 번 더 실행
      if (selectedId) ChatService.sendLastReadBeacon(Number(selectedId));
    };
  }, [selectedId]);

  /** 방 생성 */
  const createRoom = useCallback(
    async (roomName: string, setAmount: number) => {
      try {
        const dto: ChatRoomRequestDTO = {
          roomName: roomName.trim(),
          setAmount: setAmount,
        };
        const created = await ChatService.createRoom(dto);
        await fetchJoinedRooms(0, true); // 방 생성 후 첫 페이지 새로고침
        await fetchRooms(searchQuery, 0, true); // 검색 결과도 새로고침
        setShowCreateModal(false);
        alert(`방이 생성되었습니다: ${created.roomName}`);
      } catch (err) {
        alert('채팅방 생성 실패');
        throw err;
      }
    },
    [searchQuery]
  ); // fetchJoinedRooms, fetchRooms 의존성 제거

  /** 방 입장 */
  const enterRoom = useCallback(
    async (roomId: string) => {
      // 이전 방 정리
      if (selectedId && selectedId !== roomId) {
        await ChatService.sendLastRead(Number(selectedId)).catch(console.error);
        detailSubRef.current?.();
      }

      setSelectedId(roomId);
      setView('chat');

      try {
        await ChatService.enterRoom(Number(roomId));
      } catch (error: any) {
        const status = error.status;
        if (status === 403) {
          alert('채팅방 입장에 실패했습니다. (연봉 미달)');
        } else if (status === 401) {
          alert('로그인이 필요합니다.');
        }
        // 실패 시 이후 동작 취소 (필요하면)
        setSelectedId(null);
        setView('main');
        return;
      }

      // 첫 메시지 히스토리 로딩
      const resHist = await API.get<PageResponse<ChatMessageResponseDTO>>(
        `/api/chatroom/${roomId}/message`,
        {
          params: { size: 20 },
        }
      );

      const history: ChatMessage[] = resHist.data.content.map((dto) => ({
        ...dto,
        isMyMessage: dto.userName === MY_USER_NAME,
      }));

      // 디테일 상태에 저장
      setDetails((prev) => {
        const summary = joinedRooms.find((r) => String(r.id) === roomId);
        const last = history.at(-1);
        return {
          ...prev,
          [roomId]: {
            id: Number(roomId),
            name: summary?.name ?? 'Unknown',
            memberCount: summary?.memberCount ?? 1,
            messageCount: history.length,
            messages: history,
            lastMessage: last?.message ?? '',
            lastMessageTime: last?.createdAt ?? '',
          },
        };
      });

      // 실시간 구독
      const unsubDetail = await ChatService.subscribeRoom(Number(roomId), async (dto) => {
        setDetails((prev) => {
          const room = prev[roomId];
          if (!room || room.messages.some((m) => m.id === dto.id)) {
            return prev;
          }
          const newMsg: ChatMessage = {
            ...dto,
            isMyMessage: dto.userName === MY_USER_NAME,
          };
          return {
            ...prev,
            [roomId]: {
              ...room,
              messages: [...room.messages, newMsg],
              messageCount: room.messageCount + 1,
              lastMessage: newMsg.message,
              lastMessageTime: newMsg.createdAt,
            },
          };
        });
        await fetchJoinedRooms(0, true);
      });
      detailSubRef.current = unsubDetail;
      await fetchJoinedRooms(0, true);
    },
    [selectedId, joinedRooms]
  ); // fetchJoinedRooms 의존성 제거

  /** ← 뒤로가기 */
  const handleBack = useCallback(async () => {
    detailSubRef.current?.();
    if (selectedId) {
      await ChatService.sendLastRead(Number(selectedId)).catch(console.error);
    }
    await fetchJoinedRooms(0, true);
    setSelectedId(null);
    setView('main');
  }, [selectedId]); // fetchJoinedRooms 의존성 제거

  /** 방 나가기 */
  const handleLeave = useCallback(async () => {
    if (!selectedId) return;
    await API.delete(`/api/chatroom/${selectedId}/leave`).catch(console.warn);
    detailSubRef.current?.();
    await fetchJoinedRooms(0, true);
    handleBack();
  }, [selectedId, handleBack]); // fetchJoinedRooms 의존성 제거

  /** 메시지 전송 */
  const sendMessage = useCallback(
    async (text: string) => {
      if (!selectedId || !text.trim()) return;
      try {
        await ChatService.sendMessage(Number(selectedId), { message: text });
      } catch (err: any) {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          alert('로그인이 필요합니다.');
          router.push('/login');
        } else {
          alert('메시지 전송 실패');
        }
      }
    },
    [selectedId, router]
  );

  return (
    <div className="mx-auto flex h-screen max-w-6xl bg-slate-50">
      {/* ─── 사이드바 ─── */}
      <div className="flex w-64 min-w-64 flex-col border-r border-slate-200 bg-white shadow-sm">
        {/* 사이드바 헤더 */}
        <div className="border-b border-slate-100 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600">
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
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">내 채팅방</h2>
                <p className="text-xs text-slate-500">{joinedRooms.length}개</p>
              </div>
            </div>

            {/* 새 채팅방 버튼 */}
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 shadow-sm transition-all hover:from-emerald-600 hover:to-teal-700 hover:shadow"
              title="새 채팅방 만들기"
            >
              <svg
                className="h-3 w-3 text-white"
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
            </button>
          </div>
        </div>

        {/* 채팅방 리스트 */}
        <div className="flex-1 overflow-hidden px-2 py-2">
          {joinedRooms.length === 0 && !isLoadingRooms ? (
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
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </div>
              <p className="mb-1 text-center text-xs font-medium">참여한 채팅방이 없어요</p>
              <p className="text-center text-xs text-slate-400">새 방을 만들어보세요!</p>
            </div>
          ) : (
            <ChatRoomList
              chatRooms={joinedRooms.map((r) => ({
                id: r.id,
                name: r.name,
                memberCount: r.memberCount,
                lastMessage: details[r.id]?.lastMessage,
                lastMessageTime: details[r.id]?.lastMessageTime ?? r.lastMessageTime,
                messageCount: r.messageCount,
              }))}
              selectedRoomId={selectedId}
              onRoomSelect={enterRoom}
              onLoadMore={loadMoreRooms}
              hasMore={hasMoreRooms}
              isLoading={isLoadingRooms}
            />
          )}
        </div>
      </div>

      {/* ─── 메인 영역 ─── */}
      <div className="flex h-screen flex-1 flex-col">
        {view === 'main' ? (
          <div className="flex-1 overflow-hidden bg-slate-50 p-6">
            {/* 방 검색 영역 */}
            <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex flex-shrink-0 items-center space-x-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-pink-600">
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
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">채팅방 검색</h3>
                  <p className="text-sm text-slate-500">참여하고 싶은 채팅방을 찾아보세요</p>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-hidden">
                <ChatRoomSearch
                  chatRooms={allRooms}
                  searchQuery={searchQuery}
                  onSearchQueryChange={setSearchQuery}
                  onRoomSelect={enterRoom}
                  onLoadMore={loadMoreSearchRooms}
                  hasMore={hasMoreSearchRooms}
                  isLoading={isLoadingSearchRooms}
                />
              </div>
            </div>
          </div>
        ) : (
          selectedId &&
          details[selectedId] && (
            <ChatRoom
              room={details[selectedId]!}
              onSendMessage={sendMessage}
              onBack={handleBack}
              onLeave={handleLeave}
            />
          )
        )}
      </div>

      {/* 방 생성 모달 */}
      {showCreateModal && (
        <CreateRoomModal onClose={() => setShowCreateModal(false)} onCreateRoom={createRoom} />
      )}
    </div>
  );
}
