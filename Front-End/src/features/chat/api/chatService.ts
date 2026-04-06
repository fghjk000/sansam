// features/chat/api/chatService.ts

import { Client, type Frame, type StompSubscription } from "@stomp/stompjs"
import SockJS from "sockjs-client"
import type {
  ChatRoomRequestDTO,
  ChatRoomDTO,
  ChatMessageRequestDTO,
  ChatMessageResponseDTO,
} from "@/types/chat"
import axios from 'axios';

const BASE_URL = `${process.env.NEXT_PUBLIC_API_BASE_URL}`
const API = axios.create({
  //baseURL: 'http://localhost:8080/api',
  baseURL: `${process.env.NEXT_PUBLIC_API_BASE_URL}`,
  withCredentials: true,
});

class ChatService {
  private client: Client
  private subscriptions = new Map<number, StompSubscription>()

  // connect 완료 시점을 알릴 Promise
  private readyPromise: Promise<void>
  private readyResolve!: () => void

  constructor() {
    // 최초 connect 대기용
    this.readyPromise = new Promise((res) => (this.readyResolve = res))

    // SockJS + STOMP 클라이언트 설정
    this.client = new Client({
      brokerURL: undefined, // SockJS 사용 시 brokerURL은 undefined
      webSocketFactory: () => new SockJS(`${BASE_URL}/ws-stomp`),
      reconnectDelay: 5000, // 끊기면 5초 뒤 재접속
      debug: () => {},      // 필요 시 console.log 찍으려면 수정
    })

    // 성공적으로 CONNECT 되면 resolve
    this.client.onConnect = (frame: Frame) => {
      console.log("[ChatService] STOMP Connected")
      this.readyResolve()
    }

    // 브로커 에러 처리
    this.client.onStompError = (frame) => {
      console.error(
        "[ChatService] STOMP Broker Error ▶▶",
        frame.headers["message"],
        frame.body
      )
    }
  }

  /** 한 번만 소켓 활성화 & CONNECT 완료 대기 */
  public async connect(): Promise<void> {
    if (!this.client.active) {
      this.client.activate()
      // readyPromise 가 resolve 될 때까지 대기
    }
    return this.readyPromise
  }

  /** 모든 구독 해제 + 소켓 닫기 */
  public disconnect(): void {
    // 1) 방별 구독 해제
    this.subscriptions.forEach((sub) => sub.unsubscribe())
    this.subscriptions.clear()

    // 2) STOMP 연결 해제
    if (this.client.active) {
      this.client.deactivate()
      this.readyPromise = new Promise((res) => (this.readyResolve = res))
    }
  }

  /** REST: 채팅방 생성 */
  public async createRoom(dto: ChatRoomRequestDTO): Promise<ChatRoomDTO> {
    const res = await API.post<ChatRoomDTO>(
      "/api/chatroom",
      dto,
      { withCredentials: true }
    )
    return res.data
  }

  /** REST: 채팅방 입장 (메시지 히스토리 로드 전용) */
  public async enterRoom(roomId: number): Promise<void> {
    await API.post(
      `/api/chatroom/${roomId}/enter`,
      null,                    // POST 바디가 없으면 null 또는 undefined 로 넘기는 게 깔끔
      { withCredentials: true }
    )
  }

  /**
   * STOMP 구독: /sub/chat/room/{roomId}
   * @param roomId
   * @param onMessage 서버에서 publish 해 주는 ChatMessageResponseDTO 처리 콜백
   * @returns 방 구독 해제(unsubscribe) 콜백
   */
  public async subscribeRoom(
    roomId: number,
    onMessage: (msg: ChatMessageResponseDTO) => void
  ): Promise<() => void> {
    await this.connect()

    const destination = `/sub/chat/room/${roomId}`
    const sub = this.client.subscribe(destination, (raw) => {
      const body = JSON.parse(raw.body) as ChatMessageResponseDTO
      onMessage(body)
    })
    this.subscriptions.set(roomId, sub)

    // 1) beforeunload 에 구독 해제 로직 달기
    const handleBeforeUnload = () => {
      // 내부적으로 last-read 전송 + unsubscribeRoom 실행
      this.unsubscribeRoom(roomId)
    }
    window.addEventListener("beforeunload", handleBeforeUnload)

    const unsubscribeCallback = () => {
      window.removeEventListener("beforeunload", handleBeforeUnload)
      this.unsubscribeRoom(roomId)
    }

    return unsubscribeCallback
  }

  /** 개별 방 구독 해제: STOMP UNSUBSCRIBE 프레임 전송 */
  public async unsubscribeRoom(roomId: number): Promise<void> {
    const sub = this.subscriptions.get(roomId)
    if (!sub) return

    // 1) 서버에 last-read 보냄
    await this.connect()
    this.client.publish({
      destination: "/app/chat/last-read",
      body: JSON.stringify({ roomId }),
    })

    // 2) 실제 구독 해제
    sub.unsubscribe()
    this.subscriptions.delete(roomId)
  }
  /**
   * 새로고침/창닫힘(unload) 시점에
   * Beacon API 로 last-read 전송
   */
  public async sendLastReadBeacon(roomId: number): Promise<void> {
    const url = `${BASE_URL}/api/chatroom/last_read`;
    try {
      await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ roomId })
      });
    } catch (e) {
      console.error("Failed to send last read beacon:", e);
    }
  }

  /** STOMP 메시지 발행: /app/chat/{roomId}/message */
  public async sendMessage(
    roomId: number,
    dto: ChatMessageRequestDTO
  ): Promise<void> {
    await this.connect()
    this.client.publish({
      destination: `/app/chat/${roomId}/message`,
      body: JSON.stringify(dto),
    })
  }

   /** STOMP 메시지 발행: /app/chat/last-read */
  public async sendLastRead(roomId: number): Promise<void> {
    await this.connect()
    this.client.publish({
      destination: "/app/chat/last-read",
      body: JSON.stringify({ roomId }),
    })
  }
}

export default new ChatService()
