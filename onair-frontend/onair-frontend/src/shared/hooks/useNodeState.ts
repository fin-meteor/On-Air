import { useEffect } from 'react';
import { useWebSocketStore } from '@/stores/websocketStore';

export const useNodeState = (nodeId: string) => {
  const { getNodeState } = useWebSocketStore();
  
  return getNodeState(nodeId);
};

export const useWebSocketConnection = (workflowId?: string) => {
  const { connect, disconnect, status } = useWebSocketStore();

  useEffect(() => {
    if (workflowId) {
      const wsUrl = `${import.meta.env.VITE_WEBSOCKET_URL}?workflowId=${workflowId}`;
      connect(wsUrl).catch(console.error);

      return () => {
        disconnect();
      };
    }
  }, [workflowId, connect, disconnect]);

  return status;
};

export const useNodeStates = (nodeIds: string[]) => {
  const { nodeStates } = useWebSocketStore();
  
  return nodeIds.map(nodeId => nodeStates[nodeId]).filter(Boolean);
};