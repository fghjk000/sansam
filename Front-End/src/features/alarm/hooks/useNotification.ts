import { useEffect, useState } from 'react';
import { useRecoilValue } from 'recoil';
import { userStateAtom } from '@/lib/atom/user';
import {
  createSSEConnection,
  closeSSEConnection,
  getSSEConnectionInfo,
} from '../api/notifications';

export const useNotification = () => {
  const [notificationBadgeCount, setNotificationBadgeCount] = useState(0);
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [sseConnectionStatus, setSseConnectionStatus] = useState<any>(null);
  const [isClient, setIsClient] = useState(false);
  const userState = useRecoilValue(userStateAtom);

  // 클라이언트 사이드 렌더링 확인
  useEffect(() => {
    setIsClient(true);
  }, []);

  // SSE 연결 상태 모니터링
  useEffect(() => {
    // 서버사이드 렌더링 시에는 실행하지 않음
    if (!isClient) return;

    // 로그인 상태에서만 SSE 연결 상태 모니터링
    if (!userState?.id) {
      setSseConnectionStatus(null);
      return;
    }

    const checkConnectionStatus = () => {
      const status = getSSEConnectionInfo();
      setSseConnectionStatus(status);
    };

    // 초기 상태 확인
    checkConnectionStatus();

    // 주기적으로 연결 상태 확인 (5초마다)
    const intervalId = setInterval(checkConnectionStatus, 5000);

    return () => {
      clearInterval(intervalId);
    };
  }, [userState?.id, isClient]);

  // 브라우저 창 닫힐 때 SSE 연결 해제
  useEffect(() => {
    // 서버사이드 렌더링 시에는 실행하지 않음
    if (!isClient) return;

    const handleBeforeUnload = () => {
      if (userState?.id) {
        closeSSEConnection();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [userState?.id, isClient]);

  // SSE 연결 및 알림 개수 조회
  useEffect(() => {
    // 서버사이드 렌더링 시에는 실행하지 않음
    if (!isClient) return;

    let isMounted = true;

    // 로그인 상태에서만 SSE 연결 및 알림 개수 조회
    if (userState?.id) {
      const userId = userState.id.toString();

      const loadUnreadCount = async () => {
        try {
          const apiUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/notifications/unread-count/${userId}`;
          const response = await fetch(apiUrl);

          if (response.ok) {
            const data = await response.json();
            const count = typeof data === 'number' ? data : data.unreadCount;
            if (isMounted) {
              setNotificationBadgeCount(count);
            }
          }
        } catch (error) {
          console.error('알림 개수 조회 실패:', error);
        }
      };

      // 즉시 알림 개수 조회
      loadUnreadCount();

      // 로그인 상태에서만 SSE 연결
      if (isMounted) {
        const timeoutId = setTimeout(() => {
          if (isMounted) {
            try {
              const eventSource = createSSEConnection(userId);
            } catch (error) {
              console.error('SSE 연결 오류:', error);
            }
          }
        }, 100);

        return () => {
          isMounted = false;
          clearTimeout(timeoutId);
        };
      }
    } else {
      // 비로그인 상태: SSE 연결 해제 및 알림 개수 초기화
      closeSSEConnection();
      setNotificationBadgeCount(0);
    }

    return () => {
      isMounted = false;
    };
  }, [userState?.id, isClient]);

  // SSE 메시지 수신 이벤트 리스너 - 최적화된 즉시 반응
  useEffect(() => {
    const handleNotificationUpdate = (event: Event) => {
      const customEvent = event as CustomEvent;

      // immediateIncrement가 있으면 즉시 +1 증가 (가장 빠른 반응)
      if (customEvent.detail?.immediateIncrement) {
        setNotificationBadgeCount((prev) => prev + 1);
        return;
      }

      // unreadCount 직접 업데이트
      if (customEvent.detail?.unreadCount !== undefined) {
        setNotificationBadgeCount(customEvent.detail.unreadCount);
        return;
      }

      // hasNewNotification이 있으면 +1 증가
      if (customEvent.detail?.hasNewNotification) {
        setNotificationBadgeCount((prev) => prev + 1);
      }
    };

    window.addEventListener('notificationUpdate', handleNotificationUpdate);

    return () => {
      window.removeEventListener('notificationUpdate', handleNotificationUpdate as EventListener);
    };
  }, []);

  const openNoticeModal = () => {
    setShowNoticeModal(true);
  };

  const closeNoticeModal = () => {
    setShowNoticeModal(false);
  };

  const updateUnreadCount = (count: number) => {
    setNotificationBadgeCount(count);
  };

  // userId 반환 로직 - 로그인 상태에서만 userId 반환
  const getUserIdForReturn = () => {
    // userState가 있으면 항상 userId 반환 (서버사이드 렌더링도 포함)
    if (userState?.id) {
      return userState.id.toString();
    }
    return null; // 비로그인 상태에서는 null 반환
  };

  const currentUserId = getUserIdForReturn();

  return {
    notificationBadgeCount,
    showNoticeModal,
    openNoticeModal,
    closeNoticeModal,
    updateUnreadCount,
    userId: currentUserId,
    sseConnectionStatus,
  };
};
