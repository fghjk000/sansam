import { NextRequest, NextResponse } from 'next/server';

// 더미 데이터 (실제로는 데이터베이스에서 조회)
const dummyNotifications = [
  {
    id: 1,
    sender: '주식회사 바나플에프엔비',
    message: '바나프레소 아메리카노 상품이 결제되었습니다.',
    createdAt: new Date(Date.now() - 44 * 60 * 1000), // 44분 전
    isRead: false,
    type: 'payment',
  },
  {
    id: 2,
    sender: '크라우드PC방 노원역점',
    message:
      '크라우드PC방 노원역점에서 3,000원 결제되었습니다. (결제 수단: 네이버페이 포인트·머니)',
    createdAt: new Date('2024-08-02'),
    isRead: true,
    type: 'payment',
  },
  {
    id: 3,
    sender: '충전',
    message: '네이버페이 머니 10,000원이 충전되었어요.',
    createdAt: new Date('2024-07-27'),
    isRead: true,
    type: 'finance',
  },
  {
    id: 4,
    sender: '네이버페이',
    message:
      '(광고) 신용카드로 신청한 소비쿠폰, Npay로 혜택 더 받고 사용하세요! (수신거부:페이홈설정>회원정보>알림설정)',
    createdAt: new Date('2024-07-25'),
    isRead: true,
    type: 'benefit',
  },
  {
    id: 5,
    sender: '네이버페이',
    message: "일년에 한번 건강보험 적용되는 '이것' 아하며 평생 치료비",
    createdAt: new Date('2024-07-24'),
    isRead: true,
    type: 'benefit',
  },
];

// 14일 이전 알림 필터링
const filterOldNotifications = (notifications: any[]) => {
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

  return notifications.filter((notification) => new Date(notification.createdAt) > fourteenDaysAgo);
};

export async function GET(request: NextRequest) {
  try {
    // 실제로는 사용자 인증 확인
    // const session = await getServerSession(authOptions);
    // if (!session) {
    //   return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 });
    // }

    // URL 파라미터 처리
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const type = searchParams.get('type'); // 'payment', 'finance', 'benefit'
    const isRead = searchParams.get('isRead'); // 'true', 'false'

    // 필터링된 알림
    let filteredNotifications = filterOldNotifications(dummyNotifications);

    // 타입 필터링
    if (type && type !== 'all') {
      filteredNotifications = filteredNotifications.filter((n) => n.type === type);
    }

    // 읽음 상태 필터링
    if (isRead !== null) {
      const isReadBoolean = isRead === 'true';
      filteredNotifications = filteredNotifications.filter((n) => n.isRead === isReadBoolean);
    }

    // 정렬 (최신순)
    filteredNotifications.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    // 페이지네이션
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedNotifications = filteredNotifications.slice(startIndex, endIndex);

    // 읽지 않은 알림 개수
    const unreadCount = filteredNotifications.filter((n) => !n.isRead).length;

    return NextResponse.json({
      notifications: paginatedNotifications,
      totalCount: filteredNotifications.length,
      unreadCount,
      currentPage: page,
      totalPages: Math.ceil(filteredNotifications.length / limit),
    });
  } catch (error) {
    console.error('알림 조회 오류:', error);
    return NextResponse.json({ error: '알림 조회 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
