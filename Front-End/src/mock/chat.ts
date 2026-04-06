// import { ChatRoom, ChatRoomDetail } from '@/types/chat';

// export const mockChatRooms: ChatRoom[] = [
//   {
//     id: '1',
//     name: '프론트엔드 개발자 모임',
//     lastMessage: 'React 18의 새로운 기능들에 대해 이야기해볼까요?',
//     lastMessageTime: '오후 2:30',
//     unreadCount: 3,
//     memberCount: 156,
//     isActive: true,
//   },
//   {
//     id: '2',
//     name: 'Next.js 커뮤니티',
//     lastMessage: 'App Router 사용법 공유합니다!',
//     lastMessageTime: '오후 1:45',
//     unreadCount: 0,
//     memberCount: 89,
//     isActive: false,
//   },
//   {
//     id: '3',
//     name: 'TypeScript 스터디',
//     lastMessage: '제네릭 타입에 대해 질문이 있습니다.',
//     lastMessageTime: '오전 11:20',
//     unreadCount: 7,
//     memberCount: 234,
//     isActive: false,
//   },
//   {
//     id: '4',
//     name: 'UI/UX 디자인 공유',
//     lastMessage: 'Figma 컴포넌트 라이브러리 만들어보세요!',
//     lastMessageTime: '어제',
//     unreadCount: 0,
//     memberCount: 67,
//     isActive: false,
//   },
//   {
//     id: '5',
//     name: '취업 준비생 모임',
//     lastMessage: '포트폴리오 리뷰 부탁드립니다.',
//     lastMessageTime: '어제',
//     unreadCount: 12,
//     memberCount: 445,
//     isActive: false,
//   },
// ];

// export const mockChatRoomDetails: Record<string, ChatRoomDetail> = {
//   '1': {
//     id: '1',
//     name: '프론트엔드 개발자 모임',
//     memberCount: 156,
//     messages: [
//       {
//         id: '1',
//         content: '안녕하세요! 프론트엔드 개발자 모임에 오신 것을 환영합니다.',
//         sender: '관리자',
//         timestamp: '2024-01-15T10:00:00Z',
//         isMyMessage: false,
//       },
//       {
//         id: '2',
//         content: '안녕하세요! 반갑습니다.',
//         sender: '김개발',
//         timestamp: '2024-01-15T10:05:00Z',
//         isMyMessage: false,
//       },
//       {
//         id: '3',
//         content: '저도 반갑습니다!',
//         sender: '나',
//         timestamp: '2024-01-15T10:10:00Z',
//         isMyMessage: true,
//       },
//       {
//         id: '4',
//         content: 'React 18의 새로운 기능들에 대해 이야기해볼까요?',
//         sender: '이리액트',
//         timestamp: '2024-01-15T14:30:00Z',
//         isMyMessage: false,
//       },
//     ],
//   },
//   '2': {
//     id: '2',
//     name: 'Next.js 커뮤니티',
//     memberCount: 89,
//     messages: [
//       {
//         id: '1',
//         content: 'Next.js 13 App Router 사용법을 공유합니다!',
//         sender: 'Next.js마스터',
//         timestamp: '2024-01-15T13:45:00Z',
//         isMyMessage: false,
//       },
//     ],
//   },
//   '3': {
//     id: '3',
//     name: 'TypeScript 스터디',
//     memberCount: 234,
//     messages: [
//       {
//         id: '1',
//         content: '제네릭 타입에 대해 질문이 있습니다.',
//         sender: '타입스크립트초보',
//         timestamp: '2024-01-15T11:20:00Z',
//         isMyMessage: false,
//       },
//       {
//         id: '2',
//         content: '어떤 부분이 궁금하신가요?',
//         sender: '타입마스터',
//         timestamp: '2024-01-15T11:25:00Z',
//         isMyMessage: false,
//       },
//     ],
//   },
//   '4': {
//     id: '4',
//     name: 'UI/UX 디자인 공유',
//     memberCount: 67,
//     messages: [
//       {
//         id: '1',
//         content: 'Figma 컴포넌트 라이브러리 만들어보세요!',
//         sender: '디자인마스터',
//         timestamp: '2024-01-14T15:30:00Z',
//         isMyMessage: false,
//       },
//     ],
//   },
//   '5': {
//     id: '5',
//     name: '취업 준비생 모임',
//     memberCount: 445,
//     messages: [
//       {
//         id: '1',
//         content: '포트폴리오 리뷰 부탁드립니다.',
//         sender: '취업준비생',
//         timestamp: '2024-01-14T12:20:00Z',
//         isMyMessage: false,
//       },
//     ],
//   },
//   '6': {
//     id: '6',
//     name: '백엔드 개발자 모임',
//     memberCount: 123,
//     messages: [
//       {
//         id: '1',
//         content: 'Spring Boot와 Node.js 비교해보실 분?',
//         sender: '백엔드개발자',
//         timestamp: '2024-01-15T09:15:00Z',
//         isMyMessage: false,
//       },
//     ],
//   },
//   '7': {
//     id: '7',
//     name: '모바일 앱 개발',
//     memberCount: 89,
//     messages: [
//       {
//         id: '1',
//         content: 'React Native vs Flutter 어떤 게 좋을까요?',
//         sender: '모바일개발자',
//         timestamp: '2024-01-15T16:45:00Z',
//         isMyMessage: false,
//       },
//     ],
//   },
//   '8': {
//     id: '8',
//     name: '데이터 사이언스 스터디',
//     memberCount: 78,
//     messages: [
//       {
//         id: '1',
//         content: '머신러닝 프로젝트 같이 하실 분?',
//         sender: '데이터사이언티스트',
//         timestamp: '2024-01-15T14:20:00Z',
//         isMyMessage: false,
//       },
//     ],
//   },
// }; 

export const mockChatRooms={
  
}