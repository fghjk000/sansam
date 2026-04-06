'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { HiDotsVertical } from 'react-icons/hi';
import {
  HiUser,
  HiCreditCard,
  HiShoppingCart,
  HiHeart,
  HiDocumentText,
  HiChatBubbleLeftRight,
} from 'react-icons/hi2';
import {
  fetchNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  fetchUnreadCount,
} from '../api/notifications';

type Notification = {
  id: number;
  sender: string;
  message: string;
  createdAt: Date;
  isRead: boolean;
  eventName?: string; // SSE 이벤트 이름으로 변경
};

// sender(제목)과 message(내용)을 기반으로 타입 추론
const inferNotificationType = (sender: string, message: string): string => {
  const lowerSender = sender.toLowerCase();
  const lowerMessage = message.toLowerCase();

  // 채팅: sender에 "메시지가 도착했습니다" 패턴
  if (lowerSender.includes('메시지가 도착했습니다')) {
    return 'chat';
  }
  if (lowerMessage.includes('후기') || lowerMessage.includes('리뷰')) {
    return 'review_request';
  }
  if (lowerMessage.includes('위시리스트') || lowerMessage.includes('위시')) {
    return 'wishlist_stock_low';
  }
  if (lowerMessage.includes('장바구니') || lowerMessage.includes('카트')) {
    return 'cart_stock_low';
  }
  if (lowerMessage.includes('결제') || lowerMessage.includes('구매')) {
    return 'payment_complete';
  }
  if (lowerMessage.includes('환영') || lowerMessage.includes('가입')) {
    return 'welcome';
  }

  return 'default';
};

// 이벤트 타입별 아이콘 매핑 (추론 기반)
const getEventIcon = (eventName?: string, sender?: string, message?: string) => {
  // sender와 message로 추론하여 아이콘 결정
  const inferredType = inferNotificationType(sender || '', message || '');

  switch (inferredType) {
    case 'chat':
      return <HiChatBubbleLeftRight className="h-4 w-4" />;
    case 'review_request':
      return <HiDocumentText className="h-4 w-4" />;
    case 'wishlist_stock_low':
      return <HiHeart className="h-4 w-4" />;
    case 'cart_stock_low':
      return <HiShoppingCart className="h-4 w-4" />;
    case 'payment_complete':
      return <HiCreditCard className="h-4 w-4" />;
    case 'welcome':
      return <HiUser className="h-4 w-4" />;
    default:
      return <HiUser className="h-4 w-4" />;
  }
};

// 이벤트 타입별 배경색 (추론 기반)
const getEventBgColor = (sender?: string, message?: string) => {
  const inferredType = inferNotificationType(sender || '', message || '');

  switch (inferredType) {
    case 'welcome':
      return 'bg-green-100 text-green-600';
    case 'payment_complete':
      return 'bg-blue-100 text-blue-600';
    case 'cart_stock_low':
      return 'bg-orange-100 text-orange-600';
    case 'wishlist_stock_low':
      return 'bg-pink-100 text-pink-600';
    case 'review_request':
      return 'bg-purple-100 text-purple-600';
    case 'chat':
      return 'bg-indigo-100 text-indigo-600';
    default:
      return 'bg-gray-100 text-gray-600';
  }
};

export default function NoticeModal({
  onClose,
  userId,
  onUnreadCountChange,
}: {
  onClose: () => void;
  userId: string;
  onUnreadCountChange?: (count: number) => void;
}) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [selectedNotificationId, setSelectedNotificationId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const router = useRouter();

  useEffect(() => {
    // 실제 API 호출
    loadNotifications();
    // 모달 애니메이션을 위한 지연
    setTimeout(() => setIsVisible(true), 10);
  }, [userId]);

  // SSE 메시지 리스너 추가
  useEffect(() => {
    const handleNotificationUpdate = async (event: Event) => {
      const customEvent = event as CustomEvent;

      if (customEvent.detail?.hasNewNotification) {
        // 새로운 알림이 들어왔을 때
        if (customEvent.detail?.unreadCount !== undefined) {
          // 백엔드에서 unreadCount를 함께 보낸 경우
          setUnreadCount(customEvent.detail.unreadCount);
          onUnreadCountChange?.(customEvent.detail.unreadCount);
        } else if (customEvent.detail?.immediateIncrement) {
          // 즉시 +1 증가하는 경우
          setUnreadCount((prev) => {
            const newCount = prev + 1;
            onUnreadCountChange?.(newCount);
            return newCount;
          });
        } else {
          // 새로운 알림 데이터가 있는 경우, 알림 목록에 추가
          if (customEvent.detail?.notification) {
            const newNotification = {
              id: customEvent.detail.notification.id,
              sender:
                customEvent.detail.notification.title || customEvent.detail.notification.sender,
              message: customEvent.detail.notification.message,
              createdAt: new Date(customEvent.detail.notification.createdAt || Date.now()),
              isRead: false,
              eventName: customEvent.detail.notification.eventName,
            };

            setNotifications((prev) => [newNotification, ...prev]);
            setUnreadCount((prev) => {
              const newCount = prev + 1;
              onUnreadCountChange?.(newCount);
              return newCount;
            });
          }
        }
      }
    };

    window.addEventListener('notificationUpdate', handleNotificationUpdate);

    return () => {
      window.removeEventListener('notificationUpdate', handleNotificationUpdate as EventListener);
    };
  }, [onUnreadCountChange]);

  // API: 알림 목록 조회
  const loadNotifications = async () => {
    try {
      setIsLoading(true);
      const data = await fetchNotifications(userId);
      setNotifications(data);

      // 읽지 않은 알림 개수도 함께 조회
      const count = await fetchUnreadCount(userId);
      setUnreadCount(count);
    } catch (error) {
      console.error('알림 조회 실패:', error);
      // 에러 시 빈 배열로 설정
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setIsLoading(false);
    }
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    );
  };

  const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 60) {
      return `${diffInMinutes}분 전`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours}시간 전`;
    } else {
      return date.toLocaleDateString('ko-KR', {
        month: 'long',
        day: 'numeric',
      });
    }
  };

  const sortedNotifications = [...notifications].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );

  const todayNotifications = sortedNotifications.filter((n) => isToday(n.createdAt));
  const previousNotifications = sortedNotifications.filter((n) => !isToday(n.createdAt));

  // API: 알림 삭제
  const handleDelete = async (id: number) => {
    try {
      await deleteNotification(userId, id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      setSelectedNotificationId(null);

      // 읽지 않은 알림 개수 업데이트
      const count = await fetchUnreadCount(userId);
      setUnreadCount(count);
      // 헤더의 읽지 않은 알림 개수도 업데이트
      onUnreadCountChange?.(count);
    } catch (error) {
      console.error('알림 삭제 실패:', error);
      // 로컬에서도 삭제
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      setSelectedNotificationId(null);
    }
  };

  // API: 알림 읽음 처리
  const handleMarkAsRead = async (id: number) => {
    try {
      await markNotificationAsRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));

      // 읽지 않은 알림 개수 업데이트
      const count = await fetchUnreadCount(userId);
      setUnreadCount(count);
      // 헤더의 읽지 않은 알림 개수도 업데이트
      onUnreadCountChange?.(count);
    } catch (error) {
      console.error('읽음 처리 실패:', error);
    }
  };

  // API: 모든 알림 읽음 처리
  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead(userId);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      // 헤더의 읽지 않은 알림 개수도 업데이트
      onUnreadCountChange?.(0);
    } catch (error) {
      console.error('모든 알림 읽음 처리 실패:', error);
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    // 읽지 않은 알림이면 읽음 처리
    if (!notification.isRead) {
      handleMarkAsRead(notification.id);
    }

    // eventName이 있으면 eventName 사용, 없으면 추론
    const eventName = notification.eventName;
    const inferredType = inferNotificationType(notification.sender, notification.message);

    // eventName이 있으면 eventName으로 라우팅, 없으면 추론 타입으로 라우팅
    let route = '/';

    if (eventName) {
      // eventName이 있는 경우 (SSE로 받은 알림)
      switch (eventName) {
        case 'chatNotificationMessage':
          route = '/chat';
          break;
        case 'reviewRequestMessage':
          route = '/my/orderlist';
          break;
        case 'wishListProductStockLow':
          route = '/my/wishlist';
          break;
        case 'cartProductStockLowMessage':
          route = '/order/cart';
          break;
        case 'paymentComplete':
          route = '/my/orderlist';
          break;
        case 'paymentCancel':
          route = '/my/orderlist';
          break;
        case 'welcomeMessage':
          route = '/';
          break;
        default:
          route = '/';
          break;
      }
    } else {
      // eventName이 없는 경우 (DB에서 가져온 알림) - 추론으로 라우팅
      switch (inferredType) {
        case 'chat':
          route = '/chat';
          break;
        case 'review_request':
          route = '/my/orderlist';
          break;
        case 'wishlist_stock_low':
          route = '/my/wishlist';
          break;
        case 'cart_stock_low':
          route = '/order/cart';
          break;
        case 'payment_complete':
          route = '/my/orderlist';
          break;
        case 'welcome':
          route = '/';
          break;
        default:
          route = '/';
          break;
      }
    }

    // 모달 닫기
    handleClose();

    // 라우팅
    setTimeout(() => {
      router.push(route);
    }, 200);
  };

  const handleMenuClick = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setSelectedNotificationId(selectedNotificationId === id ? null : id);
  };

  const handleOverlayClick = () => {
    setSelectedNotificationId(null);
  };

  const handleCardClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedNotificationId(null);
  };

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => onClose(), 200);
  };

  const handleModalOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  const handleNotificationAreaClick = () => {
    setSelectedNotificationId(null);
  };

  if (isLoading) {
    return (
      <div className="absolute top-full right-0 z-50 mt-2 w-96 scale-95 transform overflow-hidden rounded-lg bg-white opacity-0 shadow-2xl transition-all duration-200">
        <div className="border-b border-gray-200 p-4">
          <h2 className="text-lg font-semibold text-gray-900">알림</h2>
        </div>
        <div className="flex items-center justify-center p-8">
          <div className="text-gray-500">로딩 중...</div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* 모달 바깥 클릭 시 닫기용 오버레이 */}
      <div className="fixed inset-0 z-40" onClick={handleModalOverlayClick} />

      <div
        className={`absolute top-full right-0 z-50 mt-1 w-96 transform overflow-hidden rounded-lg bg-white shadow-2xl transition-all duration-200 ${
          isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between border-b border-gray-200 p-4">
          <h2 className="text-lg font-semibold text-gray-900">알림</h2>
          <div className="flex items-center gap-3">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="rounded-full bg-black/10 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-black/20"
              >
                모두 읽기
              </button>
            )}
            <button
              onClick={handleClose}
              className="text-gray-400 transition-colors hover:text-gray-600"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* 스크롤 영역 - 고정 높이 설정 */}
        <div
          className={`h-96 ${selectedNotificationId ? 'overflow-hidden bg-gray-100' : 'overflow-y-auto'} relative transition-all duration-200`}
          onClick={selectedNotificationId ? handleNotificationAreaClick : undefined}
        >
          {/* 스크롤 가능한 내용 영역 */}
          <div
            className={`${selectedNotificationId ? 'h-full overflow-hidden' : 'h-full overflow-y-auto'}`}
          >
            {/* 오늘 받은 알림 */}
            {todayNotifications.length > 0 && (
              <div className="p-4">
                <h3
                  className={`sticky top-0 z-10 mb-3 border-b border-gray-100 py-2 text-sm font-medium text-gray-500 transition-colors ${selectedNotificationId ? 'bg-gray-100' : 'bg-white'}`}
                >
                  오늘 받은 알림
                </h3>
                <div className={`space-y-2 ${selectedNotificationId ? 'opacity-40' : ''}`}>
                  {todayNotifications.map((notification, index) => (
                    <NotificationCard
                      key={`today-${notification.id}-${index}`}
                      notification={notification}
                      onDelete={handleDelete}
                      onClick={handleNotificationClick}
                      onMenuClick={handleMenuClick}
                      isSelected={selectedNotificationId === notification.id}
                      onOverlayClick={handleOverlayClick}
                      onCardClick={handleCardClick}
                      formatTimeAgo={formatTimeAgo}
                      selectedNotificationId={selectedNotificationId}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 이전 알림 */}
            {previousNotifications.length > 0 && (
              <div className="border-t border-gray-100 p-4">
                <h3
                  className={`sticky top-0 z-10 mb-3 border-b border-gray-100 py-2 text-sm font-medium text-gray-500 transition-colors ${selectedNotificationId ? 'bg-gray-100' : 'bg-white'}`}
                >
                  이전 알림
                </h3>
                <div className={`space-y-2 ${selectedNotificationId ? 'opacity-40' : ''}`}>
                  {previousNotifications.map((notification, index) => (
                    <NotificationCard
                      key={`previous-${notification.id}-${index}`}
                      notification={notification}
                      onDelete={handleDelete}
                      onClick={handleNotificationClick}
                      onMenuClick={handleMenuClick}
                      isSelected={selectedNotificationId === notification.id}
                      onOverlayClick={handleOverlayClick}
                      onCardClick={handleCardClick}
                      formatTimeAgo={formatTimeAgo}
                      selectedNotificationId={selectedNotificationId}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 빈 상태 */}
            {notifications.length === 0 && (
              <div className="p-8 text-center">
                <div className="mb-2 text-gray-400">
                  <svg
                    className="mx-auto h-12 w-12"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M15 17h5l-5 5v-5zM4 19h16a2 2 0 002-2V7a2 2 0 00-2-2H4a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <p className="text-sm text-gray-500">도착한 알림이 없습니다.</p>
              </div>
            )}

            {/* 보관 기간 안내 */}
            {notifications.length > 0 && (
              <div className="border-t border-gray-100 p-4 text-center">
                <p className="text-xs text-gray-400">14일이 지난 알림은 보관되지 않습니다.</p>
              </div>
            )}
          </div>

          {/* 메뉴 - 스크롤 영역 하단에 고정 */}
          {selectedNotificationId && (
            <div className="absolute right-0 bottom-0 left-0 z-20 border-t border-gray-200 bg-white shadow-lg">
              <div className="space-y-1 p-3">
                <button
                  onClick={() => handleDelete(selectedNotificationId)}
                  className="flex w-full items-center rounded-lg p-2 text-left text-sm font-medium text-gray-700 transition-colors hover:bg-red-50"
                >
                  <svg
                    className="mr-2 h-4 w-4 text-red-500"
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
                  삭제하기
                </button>
                <button
                  onClick={() => setSelectedNotificationId(null)}
                  className="flex w-full items-center rounded-lg p-2 text-left text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
                >
                  <svg
                    className="mr-2 h-4 w-4 text-gray-500"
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
                  취소
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function NotificationCard({
  notification,
  onDelete,
  onClick,
  onMenuClick,
  isSelected,
  onOverlayClick,
  onCardClick,
  formatTimeAgo,
  selectedNotificationId,
}: {
  notification: Notification;
  onDelete: (id: number) => void;
  onClick: (notification: Notification) => void;
  onMenuClick: (e: React.MouseEvent, id: number) => void;
  isSelected: boolean;
  onOverlayClick: () => void;
  onCardClick: (e: React.MouseEvent) => void;
  formatTimeAgo: (date: Date) => string;
  selectedNotificationId: number | null;
}) {
  // 안전한 렌더링을 위한 기본값 설정
  const safeMessage = notification.message || '알림 내용이 없습니다.';
  const safeSender = notification.sender || '알 수 없는 발신자';

  return (
    <div
      className={`relative rounded-lg p-3 transition-all duration-200 ${
        notification.isRead
          ? 'bg-gray-50/50 hover:bg-gray-100/70'
          : 'border border-blue-200/50 bg-blue-50/30 hover:bg-blue-100/50'
      } ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
      onClick={(e) => {
        if (selectedNotificationId) {
          // 메뉴가 열려있을 때는 알림 카드 클릭 무시
          return;
        }
        if (!isSelected) {
          onClick(notification);
        } else {
          onCardClick(e);
        }
      }}
    >
      <div className="flex items-start gap-3">
        {/* 아이콘 */}
        <div className="relative flex-shrink-0">
          <div
            className={`h-8 w-8 ${getEventBgColor(safeSender, safeMessage)} flex items-center justify-center rounded-full`}
          >
            {getEventIcon(notification.eventName, safeSender, safeMessage)}
          </div>
          {!notification.isRead && (
            <div className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500"></div>
          )}
        </div>

        {/* 내용 */}
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center justify-between">
            <span
              className={`truncate text-sm font-medium ${
                notification.isRead ? 'text-gray-600' : 'text-gray-900'
              }`}
            >
              {safeSender}
            </span>
            <span className="ml-2 text-xs whitespace-nowrap text-gray-400">
              {formatTimeAgo(notification.createdAt)}
            </span>
          </div>
          <p
            className={`text-sm ${notification.isRead ? 'text-gray-500' : 'text-gray-700'}`}
            style={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {safeMessage}
          </p>
        </div>

        {/* 메뉴 버튼 */}
        <button
          onClick={(e) => onMenuClick(e, notification.id)}
          className="flex-shrink-0 p-1 text-gray-400 transition-colors hover:text-gray-600"
        >
          <HiDotsVertical size={14} />
        </button>
      </div>
    </div>
  );
}
