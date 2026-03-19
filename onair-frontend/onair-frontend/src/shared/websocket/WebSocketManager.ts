import { io, Socket } from 'socket.io-client';

export type WebSocketStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface NodeStateMessage {
  nodeId: string;
  workflowId: string;
  status: 'idle' | 'running' | 'completed' | 'error';
  progress?: number;
  result?: any;
  error?: string;
}

export class WebSocketManager {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private messageQueue: any[] = [];
  private maxQueueSize = 1000;

  private url: string;

  constructor(url: string) {
    this.url = url;
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.socket = io(this.url, {
        autoConnect: false,
        reconnection: false, // 수동 재연결 관리
      });

      this.socket.on('connect', () => {
        this.reconnectAttempts = 0;
        this.flushMessageQueue();
        resolve();
      });

      this.socket.on('disconnect', () => {
        this.handleDisconnect();
      });

      this.socket.on('connect_error', (error) => {
        reject(error);
      });

      this.socket.connect();
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  sendMessage(message: any): void {
    if (this.socket?.connected) {
      this.socket.emit('message', message);
    } else {
      this.queueMessage(message);
    }
  }

  subscribeToNodeStates(callback: (message: NodeStateMessage) => void): void {
    this.socket?.on('nodeState', callback);
  }

  unsubscribeFromNodeStates(): void {
    this.socket?.off('nodeState');
  }

  private handleDisconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      setTimeout(() => {
        this.reconnectAttempts++;
        this.connect().catch(() => {
          // 재연결 실패 시 다시 시도
        });
      }, this.reconnectDelay * Math.pow(2, this.reconnectAttempts));
    }
  }

  private queueMessage(message: any): void {
    if (this.messageQueue.length >= this.maxQueueSize) {
      this.messageQueue.shift(); // 가장 오래된 메시지 제거
    }
    this.messageQueue.push(message);
  }

  private flushMessageQueue(): void {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      this.sendMessage(message);
    }
  }

  get status(): WebSocketStatus {
    if (!this.socket) return 'disconnected';
    if (this.socket.connected) return 'connected';
    // Socket.io v4에서는 connecting 속성이 다름
    if (this.socket.active && !this.socket.connected) return 'connecting';
    return 'error';
  }
}