import { create } from 'zustand';
import { WebSocketManager } from '@/shared/websocket/WebSocketManager';
import type { WebSocketStatus, NodeStateMessage } from '@/shared/websocket/WebSocketManager';

interface WebSocketState {
  manager: WebSocketManager | null;
  status: WebSocketStatus;
  nodeStates: Record<string, NodeStateMessage>;
  
  // Actions
  connect: (url: string) => Promise<void>;
  disconnect: () => void;
  updateNodeState: (nodeState: NodeStateMessage) => void;
  getNodeState: (nodeId: string) => NodeStateMessage | undefined;
}

export const useWebSocketStore = create<WebSocketState>((set, get) => ({
  manager: null,
  status: 'disconnected',
  nodeStates: {},

  connect: async (url: string) => {
    const manager = new WebSocketManager(url);
    
    set({ manager, status: 'connecting' });
    
    try {
      await manager.connect();
      set({ status: 'connected' });
      
      // 노드 상태 업데이트 구독
      manager.subscribeToNodeStates((nodeState) => {
        get().updateNodeState(nodeState);
      });
    } catch (error) {
      set({ status: 'error' });
      throw error;
    }
  },

  disconnect: () => {
    const { manager } = get();
    if (manager) {
      manager.disconnect();
      set({ 
        manager: null, 
        status: 'disconnected',
        nodeStates: {}
      });
    }
  },

  updateNodeState: (nodeState: NodeStateMessage) => {
    set((state) => ({
      nodeStates: {
        ...state.nodeStates,
        [nodeState.nodeId]: nodeState,
      },
    }));
  },

  getNodeState: (nodeId: string) => {
    return get().nodeStates[nodeId];
  },
}));