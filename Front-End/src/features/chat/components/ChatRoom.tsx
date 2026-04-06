'use client';

import React, { useState, useEffect, useRef, FormEvent } from 'react';
import axios from 'axios';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import {
  ChatRoomDetail,
  ChatMessage,
  PageResponse,
  ChatMessageRequestDTO
} from '@/types/chat';
import { useRecoilState } from 'recoil';
import { userStateAtom } from '@/lib/atom/user';

const BASE_URL = `${process.env.NEXT_PUBLIC_API_BASE_URL}`
const API = axios.create({
  //baseURL: 'http://localhost:8080/api',
  baseURL: `${process.env.NEXT_PUBLIC_API_BASE_URL}`,
  withCredentials: true,
});

interface ChatRoomProps {
  room: ChatRoomDetail;
  onSendMessage: (text: string) => void;
  onBack: () => void;
  onLeave: () => void;
}

export default function ChatRoom({
  room,
  onSendMessage,
  onBack,
  onLeave,
}: ChatRoomProps) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(room.messages || []);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [deletingMessageId, setDeletingMessageId] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);

  const stompClientRef = useRef<Client | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Recoil 사용자 상태
  const [user] = useRecoilState(userStateAtom);
  const userId = user?.id;

  const isMyMessage = (message: ChatMessage) => {
    try {
      const currentUserId = Number(userId);
      const messageSenderId = Number((message as any).sender);
      if (Number.isNaN(currentUserId) || Number.isNaN(messageSenderId)) return false;
      return messageSenderId === currentUserId;
    } catch (error) {
      console.error('유저 정보 오류', error);
      return false;
    }
  };

  // 1) 초기 메시지 불러오기 (REST API)
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 300));
        const res = await API.get<PageResponse<ChatMessage>>(
          `/api/chatroom/${room.id}/message`,
          {
            withCredentials: true, // 세션 쿠키 포함
            params: {
              size: 20 // 20개씩 페이징
            }
          }
        );

        // 백엔드 응답을 프론트엔드 타입에 맞게 변환
        const convertedMessages = res.data.content.map(msg => ({
          ...msg,
          isMyMessage: isMyMessage(msg)
        }));

        setMessages(convertedMessages);

        // 무한 스크롤 조건: 현재 로딩한 메시지가 전체 메시지보다 적으면 더 불러올 수 있음
        const hasMoreMessages = res.data.content.length < res.data.totalElements;
        setHasMore(hasMoreMessages);

        // 메시지 로딩 후 맨 아래로 스크롤
        setTimeout(() => {
          scrollToBottom();
        }, 100);
      } catch (err: any) {
        console.error('메시지 불러오기 실패', err);
        console.error('에러 상세:', err.response?.data);
      }
    };

    fetchMessages();
  }, [room.id]);

  // 2) 이전 메시지 더 불러오기 (무한 스크롤)
  const loadMoreMessages = async () => {

    setIsLoading(true);
    try {
      const oldestMessageId = messages[0].id;
      const res = await API.get<PageResponse<ChatMessage>>(
        `/api/chatroom/${room.id}/message`,
        {
          withCredentials: true,
          params: {
            lastMessageId: oldestMessageId,
            size: 20
          }
        }
      );

      const convertedMessages = res.data.content.map(msg => ({
        ...msg,
        isMyMessage: isMyMessage(msg)
      }));

      // 스크롤 위치 유지를 위한 현재 스크롤 높이 저장
      const container = messagesContainerRef.current;
      const scrollHeightBefore = container?.scrollHeight || 0;

      setMessages(prev => {
        const newMessages = [...convertedMessages, ...prev];
        return newMessages;
      });

      // 스크롤 위치 유지
      setTimeout(() => {
        if (container) {
          const scrollHeightAfter = container.scrollHeight;
          const scrollDiff = scrollHeightAfter - scrollHeightBefore;
          container.scrollTop = scrollDiff;
        }
      }, 100);

      // 더 불러올 수 있는지 확인
      const hasMoreMessages = res.data.content.length < res.data.totalElements;
      setHasMore(hasMoreMessages);
    } catch (err: any) {
      console.error('이전 메시지 불러오기 실패', err);
      console.error('에러 상세:', err.response?.data);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      const res = await API.get<PageResponse<ChatMessage>>(
        `/api/chatroom/${room.id}/message`,
        {
          withCredentials: true, // 세션 쿠키 포함
          params: {
            size: 20 // 20개씩 페이징
          }
        }
      );

      // 백엔드 응답을 프론트엔드 타입에 맞게 변환
      const convertedMessages = res.data.content.map(msg => ({
        ...msg,
        isMyMessage: isMyMessage(msg)
      }));

      setMessages(convertedMessages);

      // 무한 스크롤 조건: 현재 로딩한 메시지가 전체 메시지보다 적으면 더 불러올 수 있음
      const hasMoreMessages = res.data.content.length < res.data.totalElements;
      setHasMore(hasMoreMessages);

      // 메시지 로딩 후 맨 아래로 스크롤
      setTimeout(() => {
        scrollToBottom();
      }, 100);
    } catch (err: any) {
      console.error('메시지 불러오기 실패', err);
      console.error('에러 상세:', err.response?.data);
    }
  };
  // 3) WebSocket/STOMP 연결 및 메시지 구독
  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS(`${BASE_URL}/ws-stomp`),
      connectHeaders: {
        // 세션 쿠키가 자동으로 포함됨
      },
      onConnect: () => {
        console.log('WebSocket 연결 성공');

        // 채팅방 구독
        client.subscribe(`/sub/chat/room/${room.id}`, (message) => {
          try {
            const newMessage: ChatMessage = JSON.parse(message.body);
            const isMyMsg = isMyMessage(newMessage);
            const messageWithUserInfo = {
              ...newMessage,
              isMyMessage: isMyMsg,
            };

            // 중복 메시지 방지
            setMessages((prev) => {
              // 같은 ID의 메시지가 이미 있는지 확인
              const isDuplicate = prev.some((msg) => msg.id === messageWithUserInfo.id);
              if (isDuplicate) {
                console.log('중복 메시지 감지, 추가하지 않음:', messageWithUserInfo);
                return prev;
              }

              const newMessages = [...prev, messageWithUserInfo];

              // 새 메시지가 추가된 후 맨 아래로 스크롤
              setTimeout(() => {
                scrollToBottom();
              }, 100);

              return newMessages;
            });
          } catch (error) {
            console.error('메시지 파싱 오류:', error);
          }
        });

        // 메시지 삭제 구독
        client.subscribe(`/sub/chat/room/${room.id}/message.delete`, (message) => {
          try {
            const deletedMessageId = JSON.parse(message.body).messageId;
            fetchMessages()
            setMessages((prev) => prev.filter((msg) => msg.id !== deletedMessageId));
            setDeletingMessageId(null); // 삭제 완료 후 로딩 상태 해제
          } catch (error) {
            console.error('메시지 삭제 알림 파싱 오류:', error);
          }
        });
      },
      onDisconnect: () => {
        console.log('WebSocket 연결 해제');
      },
    });

    stompClientRef.current = client;
    client.activate();

    return () => {
      if (client.connected) {
        client.deactivate();
      }
    };
  }, [room.id]);

  // 메시지 삭제 함수
  const handleDeleteMessage = async (messageId: number) => {
    if (deletingMessageId === messageId) return; // 이미 삭제 중인 경우 중복 방지

    setDeletingMessageId(messageId);
    try {
      // WebSocket으로 삭제 요청 전송
      if (stompClientRef.current && stompClientRef.current.connected) {
        stompClientRef.current.publish({
          destination: `/app/chat/${room.id}/message/${messageId}/delete`,
          body: JSON.stringify({}), // 빈 객체 또는 필요한 데이터
        });

        setShowDeleteConfirm(null);
      } else {
        throw new Error('WebSocket 연결이 없습니다.');
      }
    } catch (err: any) {
      console.error('메시지 삭제 실패:', err);
      alert('메시지 삭제에 실패했습니다.');
      setDeletingMessageId(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;

    try {
      // WebSocket으로 메시지 전송
      if (stompClientRef.current && stompClientRef.current.connected) {
        const messageRequest: ChatMessageRequestDTO = {
          message: text,
        };

        // 입력 필드만 비우고 서버 응답 기다림
        setInput('');

        // WebSocket으로 메시지 전송
        stompClientRef.current.publish({
          destination: `/app/chat/${room.id}/message`,
          body: JSON.stringify(messageRequest),
        });
      } else {
        console.error('WebSocket 연결이 없습니다.');
      }
    } catch (err) {
      console.error('메시지 전송 실패', err);
    }
  };

  const handleBack = () => {
    onBack();
  };

  // 맨 아래로 스크롤하는 함수
  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  };

  return (
    <div className="flex h-full flex-col bg-gray-900">
      {/* 헤더 */}
      <div className="flex items-center justify-between border-b border-gray-600 bg-gradient-to-r from-gray-800 to-gray-700 p-4 text-white">
        <div className="flex items-center space-x-3">
          <button
            onClick={handleBack}
            className="rounded-full p-2 transition-colors duration-200 hover:bg-gray-600"
            aria-label="뒤로가기"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-purple-600">
              <svg
                className="h-6 w-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold">{room.name}</h2>
              <p className="text-xs text-gray-300">총 {messages.length}개 메시지</p>
            </div>
          </div>
        </div>
        <button
          onClick={onLeave}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium transition-colors duration-200 hover:bg-red-700"
        >
          나가기
        </button>
      </div>

      {/* 메시지 리스트 */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto bg-gray-900"
        onScroll={(e) => {
          const target = e.target as HTMLDivElement;

          // 스크롤이 맨 위에 가까워지면 이전 메시지 로딩
          if (target.scrollTop < 100 && !isLoading && hasMore) {
            loadMoreMessages();
          }
        }}
      >
        <div className="space-y-4 p-4">
          {isLoading && (
            <div className="py-4 text-center">
              <div className="inline-flex items-center space-x-2 rounded-full bg-gray-800 px-4 py-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-transparent"></div>
                <span className="text-sm text-gray-300">이전 메시지 불러오는 중...</span>
              </div>
            </div>
          )}

          {messages.length === 0 ? (
            <div className="flex min-h-[400px] flex-1 items-center justify-center">
              <div className="text-center text-gray-500">
                <div className="mb-4 text-6xl">💬</div>
                <h3 className="mb-2 text-lg font-medium">대화 내역이 없습니다</h3>
                <p className="text-sm text-gray-400">첫 번째 메시지를 보내보세요!</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg, idx) => {
                const isMyMsg = isMyMessage(msg);

                return (
                  <div
                    key={`${msg.id}-${idx}`}
                    className={`flex ${isMyMsg ? 'justify-end' : 'justify-start'} group`}
                  >
                    <div className="relative flex max-w-xs items-end space-x-2 lg:max-w-md">
                      {/* 내 메시지인 경우 삭제 버튼 */}
                      {isMyMsg && (
                        <button
                          onClick={() => setShowDeleteConfirm(msg.id)}
                          disabled={deletingMessageId === msg.id}
                          className="p-1 text-gray-400 opacity-0 transition-opacity duration-200 group-hover:opacity-100 hover:text-red-400 disabled:opacity-50"
                          title="메시지 삭제"
                        >
                          {deletingMessageId === msg.id ? (
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-transparent"></div>
                          ) : (
                            <svg
                              className="h-4 w-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          )}
                        </button>
                      )}

                      <div
                        className={`rounded-2xl px-4 py-3 shadow-lg ${isMyMsg
                          ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white'
                          : 'bg-gray-700 text-white'
                          }`}
                      >
                        {!isMyMsg && (
                          <div className="mb-1 text-xs font-medium text-gray-300">
                            {msg.userName}
                          </div>
                        )}
                        <div className="text-sm leading-relaxed break-words">{msg.message}</div>
                        <div
                          className={`mt-2 text-xs ${isMyMsg ? 'text-blue-200' : 'text-gray-400'}`}
                        >
                          {new Date(msg.createdAt).toLocaleTimeString('ko-KR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div ref={messagesEndRef} />
      </div>

      {/* 메시지 삭제 확인 모달 */}
      {showDeleteConfirm && (
        <div className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
          <div className="mx-4 max-w-sm rounded-lg bg-white p-6">
            <h3 className="mb-2 text-lg font-semibold text-gray-900">메시지 삭제</h3>
            <p className="mb-4 text-gray-600">이 메시지를 삭제하시겠습니까?</p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="px-4 py-2 text-gray-600 transition-colors hover:text-gray-800"
              >
                취소
              </button>
              <button
                onClick={() => handleDeleteMessage(showDeleteConfirm)}
                disabled={deletingMessageId === showDeleteConfirm}
                className="rounded-lg bg-red-600 px-4 py-2 text-white transition-colors hover:bg-red-700 disabled:opacity-50"
              >
                {deletingMessageId === showDeleteConfirm ? '삭제 중...' : '삭제'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 입력 폼 */}
      <div className="border-t border-gray-700 bg-gray-800 p-4">
        <form onSubmit={handleSubmit} className="flex items-center space-x-3">
          <div className="relative flex-1">
            <input
              type="text"
              className="w-full rounded-2xl bg-gray-700 px-4 py-3 pr-12 text-white placeholder-gray-400 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="메시지를 입력하세요..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="button"
              className="absolute top-1/2 right-3 -translate-y-1/2 transform p-1 text-gray-400 transition-colors duration-200 hover:text-gray-300"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                />
              </svg>
            </button>
          </div>
          <button
            type="submit"
            disabled={!input.trim()}
            className="rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-3 font-medium text-white shadow-lg transition-all duration-200 hover:from-blue-700 hover:to-blue-600 disabled:cursor-not-allowed disabled:from-gray-600 disabled:to-gray-600"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}
