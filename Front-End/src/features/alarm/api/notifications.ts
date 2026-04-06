// 알림 관련 API 통신 함수들

export interface Notification {
  id: number;
  sender: string;
  message: string;
  createdAt: Date;
  isRead: boolean;
  eventName?: string; // SSE 이벤트 이름 추가
}

export interface NotificationResponse {
  notifications: Notification[];
}

export interface UnreadCountResponse {
  unreadCount: number;
}

// 알림 목록 조회
export const fetchNotifications = async (userId: string): Promise<Notification[]> => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/notifications/list/${userId}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error('알림 목록 조회에 실패했습니다.');
    }

    const data = await response.json();
    return data.map((n: any) => ({
      id: n.id,
      sender: n.title, // title을 sender로 매핑
      message: n.message,
      createdAt: new Date(n.createdAt),
      isRead: n.read, // read를 isRead로 매핑
      eventName: n.eventName || n.type, // eventName 또는 type 필드 사용
    }));
  } catch (error) {
    console.error('알림 목록 조회 실패:', error);
    throw error;
  }
};

// 읽지 않은 알림 개수 조회
export const fetchUnreadCount = async (userId: string): Promise<number> => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/notifications/unread-count/${userId}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error('읽지 않은 알림 개수 조회에 실패했습니다.');
    }

    const data = await response.json();

    // 백엔드에서 숫자만 반환하는 경우
    if (typeof data === 'number') {
      return data;
    }

    // 백엔드에서 객체로 반환하는 경우
    if (data && typeof data === 'object' && 'unreadCount' in data) {
      return data.unreadCount;
    }

    throw new Error('예상하지 못한 응답 형식');
  } catch (error) {
    console.error('읽지 않은 알림 개수 조회 실패:', error);
    throw error;
  }
};

// 개별 알림 읽음 처리
export const markNotificationAsRead = async (notificationId: number): Promise<void> => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/notifications/read/${notificationId}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error('알림 읽음 처리에 실패했습니다.');
    }
  } catch (error) {
    console.error('알림 읽음 처리 실패:', error);
    throw error;
  }
};

// 모든 알림 읽음 처리
export const markAllNotificationsAsRead = async (userId: string): Promise<void> => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/notifications/read-all/${userId}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error('모든 알림 읽음 처리에 실패했습니다.');
    }
  } catch (error) {
    console.error('모든 알림 읽음 처리 실패:', error);
    throw error;
  }
};

// 알림 삭제
export const deleteNotification = async (userId: string, notificationId: number): Promise<void> => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/notifications/delete/${userId}/${notificationId}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error('알림 삭제에 실패했습니다.');
    }
  } catch (error) {
    console.error('알림 삭제 실패:', error);
    throw error;
  }
};

// 전역 SSE 연결 관리
let globalEventSource: EventSource | null = null;
let currentUserId: string | null = null;
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 3;
let isConnecting = false; // 연결 중 중복 방지
let connectionTimeout: NodeJS.Timeout | null = null; // 연결 타임아웃 관리
let connectionRefreshTimer: NodeJS.Timeout | null = null; // 연결 갱신 타이머 (29분)

// SSE 연결을 위한 함수
export const createSSEConnection = (userId: string): EventSource | null => {
  // 1. 이미 연결 중이면 기존 연결 반환
  if (isConnecting) {
    return globalEventSource;
  }

  // userId가 없으면(SSE 연결 필요 없는 경우) null 반환하여 SSE 연결을 시도하지 않음
  if (!userId) {
    return null;
  }

  // 2. 같은 userId로 이미 연결되어 있으면 기존 연결 반환
  if (
    globalEventSource &&
    currentUserId === userId &&
    globalEventSource.readyState === EventSource.OPEN
  ) {
    return globalEventSource;
  }

  // 3. 기존 연결이 있으면 정리 (다른 userId이거나 연결이 끊어진 경우)
  if (globalEventSource) {
    globalEventSource.close();
    globalEventSource = null;
    currentUserId = null;
  }

  // 기존 타이머들 정리
  if (connectionTimeout) {
    clearTimeout(connectionTimeout);
    connectionTimeout = null;
  }
  if (connectionRefreshTimer) {
    clearTimeout(connectionRefreshTimer);
    connectionRefreshTimer = null;
  }

  isConnecting = true;
  const sseUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/notifications/subscribe/${userId}`;
  const eventSource = new EventSource(sseUrl);

  // 연결 타임아웃 설정 (10초)
  connectionTimeout = setTimeout(() => {
    if (isConnecting) {
      isConnecting = false;
      eventSource.close();
    }
  }, 10000);

  eventSource.onopen = () => {
    if (connectionTimeout) {
      clearTimeout(connectionTimeout);
      connectionTimeout = null;
    }
    globalEventSource = eventSource;
    currentUserId = userId;
    reconnectAttempts = 0;
    isConnecting = false;
  };

  // 특정 이벤트 타입별로 처리
  eventSource.addEventListener('welcomeMessage', (event) => {
    try {
      const data = JSON.parse(event.data);
      // 환영 메시지 특별 처리
      handleWelcomeMessage(data, event.type);
    } catch (error) {
      console.error('환영 메시지 파싱 실패:', error);
    }
  });

  eventSource.addEventListener('paymentComplete', (event) => {
    try {
      const data = JSON.parse(event.data);
      // 결제 완료 특별 처리
      handlePaymentComplete(data, event.type);
    } catch (error) {
      console.error('결제 완료 알림 파싱 실패:', error);
    }
  });

  eventSource.addEventListener('paymentCancel', (event) => {
    try {
      const data = JSON.parse(event.data);
      // 결제 취소 특별 처리
      handlePaymentCancel(data, event.type);
    } catch (error) {
      console.error('결제 취소 알림 파싱 실패:', error);
    }
  });

  eventSource.addEventListener('cartProductStockLowMessage', (event) => {
    try {
      const data = JSON.parse(event.data);
      // 장바구니 품절 특별 처리
      handleCartStockLow(data, event.type);
    } catch (error) {
      console.error('장바구니 상품 품절 알림 파싱 실패:', error);
    }
  });

  eventSource.addEventListener('wishListProductStockLow', (event) => {
    try {
      const data = JSON.parse(event.data);
      // 위시리스트 품절 특별 처리
      handleWishListStockLow(data, event.type);
    } catch (error) {
      console.error('위시리스트 상품 품절 알림 파싱 실패:', error);
    }
  });

  eventSource.addEventListener('reviewRequestMessage', (event) => {
    try {
      const data = JSON.parse(event.data);
      // 리뷰 요청 특별 처리
      handleReviewRequest(data, event.type);
    } catch (error) {
      console.error('리뷰 요청 알림 파싱 실패:', error);
    }
  });

  eventSource.addEventListener('chatNotificationMessage', (event) => {
    try {
      const data = JSON.parse(event.data);
      console.log('SSE chatNotificationMessage 이벤트 수신:', event.type);
      console.log('SSE 데이터:', data);
      // 채팅 알림 특별 처리
      handleChatNotification(data, event.type);
    } catch (error) {
      console.error('채팅 알림 파싱 실패:', error);
    }
  });

  // 기본 메시지 처리 (eventName이 없는 경우)
  eventSource.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      handleNotificationUpdate(data);
    } catch (error) {
      console.error('SSE 메시지 파싱 실패:', error);
    }
  };

  // 각 이벤트별 처리 함수들
  const handleWelcomeMessage = (data: any, eventType: string) => {
    // 환영 메시지 특별 로직
    window.dispatchEvent(
      new CustomEvent('notificationUpdate', {
        detail: {
          notification: {
            ...data,
            eventName: eventType,
          },
          hasNewNotification: true,
          immediateIncrement: true,
        },
      })
    );
  };

  const handlePaymentComplete = (data: any, eventType: string) => {
    // 결제 완료 특별 로직
    window.dispatchEvent(
      new CustomEvent('notificationUpdate', {
        detail: {
          notification: {
            ...data,
            eventName: eventType,
          },
          hasNewNotification: true,
          immediateIncrement: true,
        },
      })
    );
  };

  const handlePaymentCancel = (data: any, eventType: string) => {
    // 결제 취소 특별 로직
    window.dispatchEvent(
      new CustomEvent('notificationUpdate', {
        detail: {
          notification: {
            ...data,
            eventName: eventType,
          },
          hasNewNotification: true,
          immediateIncrement: true,
        },
      })
    );
  };

  const handleCartStockLow = (data: any, eventType: string) => {
    // 장바구니 품절 특별 로직
    window.dispatchEvent(
      new CustomEvent('notificationUpdate', {
        detail: {
          notification: {
            ...data,
            eventName: eventType,
          },
          hasNewNotification: true,
          immediateIncrement: true,
        },
      })
    );
  };

  const handleWishListStockLow = (data: any, eventType: string) => {
    // 위시리스트 품절 특별 로직
    window.dispatchEvent(
      new CustomEvent('notificationUpdate', {
        detail: {
          notification: {
            ...data,
            eventName: eventType,
          },
          hasNewNotification: true,
          immediateIncrement: true,
        },
      })
    );
  };

  const handleReviewRequest = (data: any, eventType: string) => {
    // 리뷰 요청 특별 로직
    window.dispatchEvent(
      new CustomEvent('notificationUpdate', {
        detail: {
          notification: {
            ...data,
            eventName: eventType,
          },
          hasNewNotification: true,
          immediateIncrement: true,
        },
      })
    );
  };

  const handleChatNotification = (data: any, eventType: string) => {
    console.log('handleChatNotification 호출됨, eventType:', eventType);
    // 채팅 알림 특별 로직
    const notificationData = {
      ...data,
      eventName: eventType,
    };
    console.log('전송할 notification 데이터:', notificationData);
    window.dispatchEvent(
      new CustomEvent('notificationUpdate', {
        detail: {
          notification: notificationData,
          hasNewNotification: true,
          immediateIncrement: true,
        },
      })
    );
  };

  // 기본 알림 업데이트 처리 함수
  const handleNotificationUpdate = (data: any) => {
    // 새로운 알림이 오면 즉시 +1 증가
    if (data.id) {
      // 즉시 +1 증가 (UI 반응성 향상)
      window.dispatchEvent(
        new CustomEvent('notificationUpdate', {
          detail: {
            notification: data,
            hasNewNotification: true,
            immediateIncrement: true,
          },
        })
      );

      // 백그라운드에서 정확한 개수 조회 (동기화용)
      const userId = currentUserId || '1';
      fetchUnreadCount(userId)
        .then((count) => {
          // 정확한 개수로 동기화
          window.dispatchEvent(
            new CustomEvent('notificationUpdate', {
              detail: {
                unreadCount: count,
              },
            })
          );
        })
        .catch((error) => {
          console.error('백그라운드 unreadCount 조회 실패:', error);
        });
    } else {
      // data.id가 없는 경우에도 새로운 알림으로 처리
      window.dispatchEvent(
        new CustomEvent('notificationUpdate', {
          detail: {
            notification: data,
            hasNewNotification: true,
            immediateIncrement: true,
          },
        })
      );
    }
  };

  eventSource.onerror = (error) => {
    // 타임아웃 정리
    if (connectionTimeout) {
      clearTimeout(connectionTimeout);
      connectionTimeout = null;
    }
    if (connectionRefreshTimer) {
      clearTimeout(connectionRefreshTimer);
      connectionRefreshTimer = null;
    }

    isConnecting = false;

    // 연결이 이미 닫혀있으면 재연결 시도하지 않음
    if (eventSource.readyState === EventSource.CLOSED) {
      return;
    }

    globalEventSource = null;
    currentUserId = null;

    // 자동 재연결 로직 (최대 3회까지) - 중복 방지
    if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS && !isConnecting) {
      reconnectAttempts++;
      setTimeout(() => {
        if (!isConnecting) {
          // 중복 방지
          createSSEConnection(userId);
        }
      }, 3000);
    } else {
      reconnectAttempts = 0;
    }
  };

  return eventSource;
};

// SSE 연결 해제 함수
export const closeSSEConnection = () => {
  if (globalEventSource) {
    globalEventSource.close();
    globalEventSource = null;
    currentUserId = null;
  }

  // 타이머들 정리
  if (connectionTimeout) {
    clearTimeout(connectionTimeout);
    connectionTimeout = null;
  }
  if (connectionRefreshTimer) {
    clearTimeout(connectionRefreshTimer);
    connectionRefreshTimer = null;
  }

  // 재연결 시도 횟수 초기화
  reconnectAttempts = 0;
  isConnecting = false;
};

// SSE 연결 상태 확인 함수들
export const getSSEConnectionStatus = () => {
  return {
    isConnected: globalEventSource?.readyState === EventSource.OPEN,
    currentUserId,
    isConnecting,
    reconnectAttempts,
    readyState: globalEventSource?.readyState,
  };
};

export const getSSEConnectionInfo = () => {
  const status = getSSEConnectionStatus();
  return status;
};

// SSE 연결 강제 재연결 함수
export const forceReconnectSSE = (userId: string) => {
  closeSSEConnection();
  setTimeout(() => {
    createSSEConnection(userId);
  }, 100);
};
