/**
 * WebSocket client for workflow execution
 * Supports both real backend connection and mock mode for development
 */

export interface WorkflowExecutionMessage {
  type: 'start' | 'progress' | 'complete' | 'error' | 'pause' | 'resume' | 'stop';
  workflowId: string;
  nodeId?: string;
  data?: any;
  timestamp: number;
}

export interface NodeProgressUpdate {
  nodeId: string;
  status: 'idle' | 'running' | 'completed' | 'error' | 'paused';
  progress: number; // 0-100
  message?: string;
  result?: any;
  error?: string;
}

export type WorkflowEventHandler = (message: WorkflowExecutionMessage) => void;
export type NodeProgressHandler = (update: NodeProgressUpdate) => void;

export interface WorkflowWebSocketConfig {
  url?: string;
  mockMode?: boolean; // If true, use mock implementation
  autoReconnect?: boolean;
  reconnectInterval?: number;
}

/**
 * WebSocket client for workflow execution
 * Can be used in mock mode or connected to real backend
 */
export class WorkflowWebSocket {
  private ws: WebSocket | null = null;
  private config: WorkflowWebSocketConfig;
  private eventHandlers: Map<string, WorkflowEventHandler[]> = new Map();
  private nodeProgressHandlers: NodeProgressHandler[] = [];
  private reconnectTimer: number | null = null;
  private isConnected: boolean = false;
  private mockMode: boolean;

  constructor(config: WorkflowWebSocketConfig = {}) {
    this.config = {
      url: config.url || 'ws://localhost:8081/workflow',
      mockMode: config.mockMode !== false, // Default to mock mode
      autoReconnect: config.autoReconnect !== false,
      reconnectInterval: config.reconnectInterval || 3000,
    };
    this.mockMode = this.config.mockMode!;
  }

  /**
   * Connect to WebSocket server
   */
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.mockMode) {
        console.log('[WorkflowWebSocket] Running in MOCK mode');
        this.isConnected = true;
        resolve();
        return;
      }

      try {
        this.ws = new WebSocket(this.config.url!);

        this.ws.onopen = () => {
          console.log('[WorkflowWebSocket] Connected to server');
          this.isConnected = true;
          if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
          }
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const message: WorkflowExecutionMessage = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (error) {
            console.error('[WorkflowWebSocket] Failed to parse message:', error);
          }
        };

        this.ws.onerror = (error) => {
          console.error('[WorkflowWebSocket] Error:', error);
          reject(error);
        };

        this.ws.onclose = () => {
          console.log('[WorkflowWebSocket] Connection closed');
          this.isConnected = false;

          if (this.config.autoReconnect) {
            this.scheduleReconnect();
          }
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Disconnect from server
   */
  disconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    this.isConnected = false;
  }

  /**
   * Send message to server
   */
  private send(message: WorkflowExecutionMessage): void {
    if (this.mockMode) {
      // In mock mode, simulate message handling
      console.log('[WorkflowWebSocket] Mock send:', message);
      return;
    }

    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.error('[WorkflowWebSocket] Cannot send message: not connected');
      return;
    }

    this.ws.send(JSON.stringify(message));
  }

  /**
   * Start workflow execution
   */
  startWorkflow(workflowId: string, nodes: any[], edges: any[]): void {
    const message: WorkflowExecutionMessage = {
      type: 'start',
      workflowId,
      data: { nodes, edges },
      timestamp: Date.now(),
    };

    this.send(message);

    // Emit event
    this.emit('start', message);
  }

  /**
   * Pause workflow execution
   */
  pauseWorkflow(workflowId: string): void {
    const message: WorkflowExecutionMessage = {
      type: 'pause',
      workflowId,
      timestamp: Date.now(),
    };

    this.send(message);
    this.emit('pause', message);
  }

  /**
   * Resume workflow execution
   */
  resumeWorkflow(workflowId: string): void {
    const message: WorkflowExecutionMessage = {
      type: 'resume',
      workflowId,
      timestamp: Date.now(),
    };

    this.send(message);
    this.emit('resume', message);
  }

  /**
   * Stop workflow execution
   */
  stopWorkflow(workflowId: string): void {
    const message: WorkflowExecutionMessage = {
      type: 'stop',
      workflowId,
      timestamp: Date.now(),
    };

    this.send(message);
    this.emit('stop', message);
  }

  /**
   * Register event handler
   */
  on(event: string, handler: WorkflowEventHandler): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event)!.push(handler);
  }

  /**
   * Unregister event handler
   */
  off(event: string, handler: WorkflowEventHandler): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  /**
   * Register node progress handler
   */
  onNodeProgress(handler: NodeProgressHandler): void {
    this.nodeProgressHandlers.push(handler);
  }

  /**
   * Unregister node progress handler
   */
  offNodeProgress(handler: NodeProgressHandler): void {
    const index = this.nodeProgressHandlers.indexOf(handler);
    if (index > -1) {
      this.nodeProgressHandlers.splice(index, 1);
    }
  }

  /**
   * Emit event to handlers
   */
  private emit(event: string, message: WorkflowExecutionMessage): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach((handler) => handler(message));
    }
  }

  /**
   * Handle incoming message
   */
  private handleMessage(message: WorkflowExecutionMessage): void {
    console.log('[WorkflowWebSocket] Received:', message);

    // Emit general event
    this.emit(message.type, message);

    // Handle node progress updates
    if (message.type === 'progress' && message.nodeId && message.data) {
      const update: NodeProgressUpdate = {
        nodeId: message.nodeId,
        status: message.data.status || 'running',
        progress: message.data.progress || 0,
        message: message.data.message,
        result: message.data.result,
        error: message.data.error,
      };

      this.nodeProgressHandlers.forEach((handler) => handler(update));
    }
  }

  /**
   * Schedule reconnection attempt
   */
  private scheduleReconnect(): void {
    if (this.reconnectTimer) {
      return;
    }

    console.log(`[WorkflowWebSocket] Reconnecting in ${this.config.reconnectInterval}ms...`);

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect().catch((error) => {
        console.error('[WorkflowWebSocket] Reconnection failed:', error);
      });
    }, this.config.reconnectInterval);
  }

  /**
   * Check if connected
   */
  isConnectedToServer(): boolean {
    return this.isConnected;
  }

  /**
   * Get connection status
   */
  getStatus(): 'connected' | 'disconnected' | 'connecting' {
    if (this.mockMode) {
      return 'connected';
    }

    if (!this.ws) {
      return 'disconnected';
    }

    switch (this.ws.readyState) {
      case WebSocket.CONNECTING:
        return 'connecting';
      case WebSocket.OPEN:
        return 'connected';
      default:
        return 'disconnected';
    }
  }

  /**
   * Simulate node execution (for mock mode)
   * This will be called by the workflow executor in mock mode
   */
  simulateNodeExecution(
    nodeId: string,
    duration: number = 2000
  ): Promise<any> {
    return new Promise((resolve) => {
      // Simulate progress updates
      const progressInterval = duration / 10;
      let progress = 0;

      const interval = setInterval(() => {
        progress += 10;

        const update: NodeProgressUpdate = {
          nodeId,
          status: 'running',
          progress,
          message: `Processing... ${progress}%`,
        };

        this.nodeProgressHandlers.forEach((handler) => handler(update));

        if (progress >= 100) {
          clearInterval(interval);

          const completeUpdate: NodeProgressUpdate = {
            nodeId,
            status: 'completed',
            progress: 100,
            message: 'Completed',
            result: {
              success: true,
              output: `Mock output for node ${nodeId}`,
              timestamp: Date.now(),
            },
          };

          this.nodeProgressHandlers.forEach((handler) => handler(completeUpdate));
          resolve(completeUpdate.result);
        }
      }, progressInterval);
    });
  }
}

// Singleton instance
let workflowWebSocketInstance: WorkflowWebSocket | null = null;

/**
 * Get or create WorkflowWebSocket instance
 */
export function getWorkflowWebSocket(config?: WorkflowWebSocketConfig): WorkflowWebSocket {
  if (!workflowWebSocketInstance) {
    workflowWebSocketInstance = new WorkflowWebSocket(config);
  }
  return workflowWebSocketInstance;
}

/**
 * Reset WorkflowWebSocket instance (useful for testing)
 */
export function resetWorkflowWebSocket(): void {
  if (workflowWebSocketInstance) {
    workflowWebSocketInstance.disconnect();
    workflowWebSocketInstance = null;
  }
}
