import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // 실제로는 사용자 인증 확인
    // const session = await getServerSession(authOptions);
    // if (!session) {
    //   return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 });
    // }

    // 실제로는 데이터베이스에서 해당 사용자의 읽지 않은 알림 개수 조회
    // const unreadCount = await prisma.notification.count({
    //   where: {
    //     userId: session.user.id,
    //     isRead: false
    //   }
    // });

    // 더미 데이터에서는 1개로 설정
    const unreadCount = 1;

    return NextResponse.json({
      unreadCount,
      success: true,
    });
  } catch (error) {
    console.error('읽지 않은 알림 개수 조회 오류:', error);
    return NextResponse.json(
      { error: '읽지 않은 알림 개수 조회 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
