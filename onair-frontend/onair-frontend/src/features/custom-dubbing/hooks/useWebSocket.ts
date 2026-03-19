import React, { useEffect } from 'react';
import type { Node } from 'reactflow';
import { getWorkflowWebSocket } from '../services/WorkflowWebSocket';
import type { NodeProgressUpdate } from '../services/WorkflowWebSocket';
import { useExecutionStore } from '../stores/executionStore';
import type { WorkflowLogEntry } from '../types/workflow.types';

interface UseWebSocketProps {
  setNodes: (nodes: Node[] | ((nodes: Node[]) => Node[])) => void;
  addLog: (type: WorkflowLogEntry['type'], message: string, nodeId?: string) => void;
  mockMode?: boolean;
}

/**
 * WebSocket 연결 및 노드 진행 상태 업데이트를 관리하는 커스텀 훅
 * 
 * 스펙 요구사항:
 * - WebSocket 연결 상태 관리 및 자동 재연결 기능
 * - 실시간 노드 상태 동기화
 */
export function useWebSocket({
  setNodes,
  addLog,
  mockMode = false,
}: UseWebSocketProps) {
  const {
    setNodeProgress,
    setNodeStatus,
    updateNodeState,
  } = useExecutionStore();

  // WebSocket 클라이언트 인스턴스
  const wsClient = React.useMemo(() => getWorkflowWebSocket({ mockMode }), [mockMode]);

  // WebSocket 연결 및 노드 진행 업데이트 처리
  useEffect(() => {
    // WebSocket 연결
    wsClient.connect().catch((error) => {
      console.error('Failed to connect WebSocket:', error);
      addLog('error', 'WebSocket 연결 실패 (Mock 모드로 계속 진행)');
    });

    // 노드 진행 업데이트 핸들러
    const handleNodeProgress = (update: NodeProgressUpdate) => {
      // 스토어 업데이트
      setNodeProgress(update.nodeId, update.progress, update.message);
      setNodeStatus(update.nodeId, update.status);

      // WebSocket 메시지를 로그로 변환
      if (update.message) {
        const logType = update.status === 'error' ? 'error' : 
                       update.status === 'completed' ? 'success' : 'info';
        addLog(logType, update.message, update.nodeId);
      }

      if (update.result) {
        updateNodeState(update.nodeId, { result: update.result });
        // 완료 메시지가 없을 경우 기본 메시지 추가
        if (!update.message) {
          addLog('success', `노드 처리 완료`, update.nodeId);
        }
      }
      
      if (update.error) {
        updateNodeState(update.nodeId, { error: update.error });
        // 에러 메시지가 없을 경우 기본 메시지 추가
        if (!update.message) {
          addLog('error', update.error, update.nodeId);
        }
      }

      // 노드 시각적 상태 업데이트
      setNodes((nds) =>
        nds.map((n) =>
          n.id === update.nodeId
            ? {
                ...n,
                data: {
                  ...n.data,
                  status: update.status,
                  resultPreview: update.result ? '처리 완료' : n.data.resultPreview,
                },
              }
            : n
        )
      );
    };

    wsClient.onNodeProgress(handleNodeProgress);

    // 정리
    return () => {
      wsClient.offNodeProgress(handleNodeProgress);
      wsClient.disconnect();
    };
  }, [wsClient, setNodeProgress, setNodeStatus, updateNodeState, setNodes, addLog]);

  return wsClient;
}

