import { ChatMessage } from '@/types/chat'
import axios from 'axios';

const API = axios.create({
  //baseURL: 'http://localhost:8080/api',
  baseURL: `${process.env.NEXT_PUBLIC_FRONTEND_URL}`,
  withCredentials: true,
});

// 채팅방의 이전 메시지들을 불러오는 API
export const fetchChatMessages = async (
  roomId: string,
  page: number = 1,
  limit: number = 50
): Promise<ChatMessage[]> => {
  try {
    // 실제 서버 API 엔드포인트로 변경하세요
    const { data } = await API.get<{ messages: ChatMessage[] }>(
      `/api/chat/rooms/${roomId}/message`,
      {
        params: { page, limit },
        withCredentials: true,       // 쿠키가 필요하면 설정
      }
    )
    return data.messages
  } catch (error) {
    console.error('Error fetching chat messages:', error)
    return []   // 에러 시 빈 배열 반환
  }
}

// 새 메시지 전송 API
export const sendChatMessage = async (
  roomId: string,
  message: string
): Promise<ChatMessage | null> => {
  try {
    const { data } = await API.post<{ message: ChatMessage }>(
      `/api/chat/rooms/${roomId}/message`,
      {
        content: message,
        timestamp: new Date().toISOString(),},
        { withCredentials: true }
      )
      console.log('응답data', data)
      return data.message
  } catch (error) {
    console.error('Error sending message:', error)
    return null
  }
}

// 실시간 메시지 구독 (WebSocket 또는 Server-Sent Events)
// axios 로는 WebSocket 연결을 못 다루기 때문에 기존 코드를 그대로 사용하거나
// STOMP/SockJS 등을 이용하는 방법으로 교체하시면 됩니다.
  export const subscribeToMessages = (
    roomId: string,
    onMessage: (message: ChatMessage) => void
  ) => {
    const ws = new WebSocket(`ws://baseURL/api/chat/rooms/${roomId}/ws`)

  ws.onmessage = (event) => {
    try {
      const message = JSON.parse(event.data) as ChatMessage
      onMessage(message)
    } catch (error) {
      console.error('Error parsing message:', error)
    }
  }

  ws.onerror = (error) => {
    console.error('WebSocket error:', error)
  }

  return () => {
    ws.close()
  }
}