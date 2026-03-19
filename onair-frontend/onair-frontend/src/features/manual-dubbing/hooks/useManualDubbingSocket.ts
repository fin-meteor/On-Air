import { useEffect, useRef, useCallback, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import type { SocketMessage, ProcessingStage } from '../types/manualDubbing.types';

/**
 * WebSocket 연결 상태
 */
type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error' | 'reconnecting';

/**
 * Socket 이벤트 핸들러 타입
 */
interface SocketEventHandlers {
  onProgress?: (stage: ProcessingStage, progress: number) => void;
  onCompleted?: (result: { qualityMetrics: any; downloadUrl: string }) => void;
  onError?: (error: { message: string; code?: string; stage?: string }) => void;
  onConnectionChange?: (status: ConnectionStatus) => void;
}

/**
 * Hook 반환 타입
 */
interface UseManualDubbingSocketReturn {
  connectionStatus: ConnectionStatus;
  isConnected: boolean;
  connect: () => void;
  disconnect: () => void;
  reconnect: () => void;
  lastMessage: SocketMessage | null;
  connectionAttempts: number;
}

/**
 * WebSocket 설정
 */
const SOCKET_CONFIG = {
  baseUrl: import.meta.env.VITE_WEBSOCKET_URL || 'ws://localhost:8081',
  maxReconnectAttempts: 5,
  reconnectDelay: 1000, // 초기 지연 시간 (ms)
  maxReconnectDelay: 30000, // 최대 지연 시간 (ms)
  timeout: 10000, // 연결 타임아웃 (ms)
};

/**
 * 매뉴얼 더빙 WebSocket 연결 관리 훅
 * 
 * @param jobId 작업 ID
 * @param handlers 이벤트 핸들러들
 * @returns WebSocket 연결 상태와 제어 함수들
 */
export function useManualDubbingSocket(
  jobId: string | null,
  handlers: SocketEventHandlers = {}
): UseManualDubbingSocketReturn {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [lastMessage, setLastMessage] = useState<SocketMessage | null>(null);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  
  const socketRef = useRef<Socket | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);
  const isManualDisconnectRef = useRef(false);

  const { onProgress, onCompleted, onError, onConnectionChange } = handlers;

  // 연결 상태 변경 알림
  useEffect(() => {
    onConnectionChange?.(connectionStatus);
  }, [connectionStatus, onConnectionChange]);

  // WebSocket 연결 함수
  const connect = useCallback(() => {
    if (!jobId) {
      console.warn('JobId is required for WebSocket connection');
      return;
    }

    if (socketRef.current?.connected) {
      console.log('Socket already connected');
      return;
    }

    console.log(`Connecting to WebSocket for job: ${jobId}`);
    setConnectionStatus('connecting');
    isManualDisconnectRef.current = false;

    try {
      // Socket.IO 클라이언트 생성
      const socket = io(`${SOCKET_CONFIG.baseUrl}/dubbing`, {
        query: { jobId },
        timeout: SOCKET_CONFIG.timeout,
        forceNew: true,
        transports: ['websocket', 'polling'], // WebSocket 우선, polling 폴백
      });

      socketRef.current = socket;

      // 연결 성공
      socket.on('connect', () => {
        console.log('WebSocket connected');
        setConnectionStatus('connected');
        setConnectionAttempts(0);
        
        // 작업 구독
        socket.emit('subscribe', { jobId });
      });

      // 연결 해제
      socket.on('disconnect', (reason) => {
        console.log('WebSocket disconnected:', reason);
        setConnectionStatus('disconnected');
        
        // 자동 재연결 (서버에서 연결을 끊은 경우)
        if (!isManualDisconnectRef.current && reason !== 'io client disconnect') {
          scheduleReconnect();
        }
      });

      // 연결 에러
      socket.on('connect_error', (error) => {
        console.error('WebSocket connection error:', error);
        setConnectionStatus('error');
        
        if (!isManualDisconnectRef.current) {
          scheduleReconnect();
        }
      });

      // 처리 진행 상태 메시지
      socket.on('progress', (data: SocketMessage) => {
        console.log('Progress update:', data);
        setLastMessage(data);
        
        if (data.stage && typeof data.progress === 'number') {
          onProgress?.(data.stage, data.progress);
        }
      });

      // 처리 완료 메시지
      socket.on('completed', (data: SocketMessage) => {
        console.log('Processing completed:', data);
        setLastMessage(data);
        
        if (data.result) {
          onCompleted?.(data.result);
        }
      });

      // 에러 메시지
      socket.on('error', (data: SocketMessage) => {
        console.error('Processing error:', data);
        setLastMessage(data);
        
        if (data.error) {
          onError?.(data.error);
        }
      });

      // 작업별 이벤트 (jobId 기반)
      socket.on(`job:${jobId}:progress`, (data: any) => {
        console.log(`Job ${jobId} progress:`, data);
        if (data.stage && typeof data.progress === 'number') {
          onProgress?.(data.stage, data.progress);
        }
      });

      socket.on(`job:${jobId}:completed`, (data: any) => {
        console.log(`Job ${jobId} completed:`, data);
        if (data.result) {
          onCompleted?.(data.result);
        }
      });

      socket.on(`job:${jobId}:error`, (data: any) => {
        console.error(`Job ${jobId} error:`, data);
        if (data.error) {
          onError?.(data.error);
        }
      });

    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      setConnectionStatus('error');
      scheduleReconnect();
    }
  }, [jobId, onProgress, onCompleted, onError]);

  // 재연결 스케줄링
  const scheduleReconnect = useCallback(() => {
    if (isManualDisconnectRef.current) return;
    if (connectionAttempts >= SOCKET_CONFIG.maxReconnectAttempts) {
      console.log('Max reconnection attempts reached');
      setConnectionStatus('error');
      return;
    }

    const delay = Math.min(
      SOCKET_CONFIG.reconnectDelay * Math.pow(2, connectionAttempts),
      SOCKET_CONFIG.maxReconnectDelay
    );

    console.log(`Scheduling reconnect in ${delay}ms (attempt ${connectionAttempts + 1})`);
    setConnectionStatus('reconnecting');
    setConnectionAttempts(prev => prev + 1);

    reconnectTimeoutRef.current = setTimeout(() => {
      connect();
    }, delay);
  }, [connectionAttempts, connect]);

  // WebSocket 연결 해제 함수
  const disconnect = useCallback(() => {
    console.log('Manually disconnecting WebSocket');
    isManualDisconnectRef.current = true;
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }

    setConnectionStatus('disconnected');
    setConnectionAttempts(0);
  }, []);

  // 재연결 함수
  const reconnect = useCallback(() => {
    console.log('Manual reconnect requested');
    disconnect();
    setTimeout(connect, 100); // 짧은 지연 후 재연결
  }, [disconnect, connect]);

  // jobId 변경 시 재연결
  useEffect(() => {
    if (jobId) {
      connect();
    } else {
      disconnect();
    }

    return () => {
      disconnect();
    };
  }, [jobId, connect, disconnect]);

  // 컴포넌트 언마운트 시 정리
  useEffect(() => {
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      disconnect();
    };
  }, [disconnect]);

  // 페이지 가시성 변경 시 재연결 관리
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // 페이지가 숨겨질 때 연결 유지 (백그라운드 업데이트)
        console.log('Page hidden, keeping connection alive');
      } else {
        // 페이지가 다시 보일 때 연결 상태 확인
        console.log('Page visible, checking connection');
        if (jobId && connectionStatus === 'disconnected') {
          connect();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [jobId, connectionStatus, connect]);

  return {
    connectionStatus,
    isConnected: connectionStatus === 'connected',
    connect,
    disconnect,
    reconnect,
    lastMessage,
    connectionAttempts,
  };
}

/**
 * WebSocket 연결 상태를 표시하기 위한 헬퍼 함수
 */
export function getConnectionStatusMessage(status: ConnectionStatus): string {
  switch (status) {
    case 'disconnected':
      return '연결 끊김';
    case 'connecting':
      return '연결 중...';
    case 'connected':
      return '연결됨';
    case 'error':
      return '연결 오류';
    case 'reconnecting':
      return '재연결 중...';
    default:
      return '알 수 없음';
  }
}

/**
 * 연결 상태에 따른 색상 반환
 */
export function getConnectionStatusColor(status: ConnectionStatus): string {
  switch (status) {
    case 'connected':
      return '#10b981'; // green
    case 'connecting':
    case 'reconnecting':
      return '#f59e0b'; // yellow
    case 'disconnected':
    case 'error':
      return '#ef4444'; // red
    default:
      return '#6b7280'; // gray
  }
}