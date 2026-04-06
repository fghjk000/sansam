// 채팅방 리스트 요약용
export interface ChatRoomSummary {
  id: number;
  name: string;
  memberCount: number;
  lastMessage?: string;
  lastMessageTime?: string;
  messageCount: number;
}

// 채팅방 상세 (메시지 히스토리 포함)
export interface ChatRoomDetail extends ChatRoomSummary {
  messages: ChatMessage[];
}

// 서버에서 내려주는 메시지 DTO
export interface ChatMessageResponseDTO {
  id: number;
  message: string;
  createdAt: string; // ISO 문자열
  userName: string; // 보낸 사람 이름
  sender: number;
  roomId: number;
}

// 프론트에서 쓰는 메시지 타입
export interface ChatMessage {
  id: number;
  roomId: number;
  message: string;
  createdAt: string;
  sender: number;
  userName: string;
  isMyMessage: boolean;
}

export interface ChatRoomRequestDTO {
  roomName: string;
  createdAt?: string; // 서버에서 채워주는 게 편하면 optional
  setAmount?: number; // 기본값 0 으로 둬도 OK
}

export interface ChatRoomDTO {
  id: number;
  roomName: string;
  memberCount: number;
  lastMessageAt?: string;
  messageCount?: number;
}

export interface ChatMessageRequestDTO {
  message: string;
}

export interface PageResponse<T> {
  content: T[];
  pageable: {
    sort: { sorted: boolean; unsorted: boolean; empty: boolean };
    pageNumber: number;
    pageSize: number;
    offset: number;
    paged: boolean;
    unpaged: boolean;
  };
  totalPages: number;
  totalElements: number;
  last: boolean;
  size: number;
  number: number;
  sort: { sorted: boolean; unsorted: boolean; empty: boolean };
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}
