import React, { useCallback } from 'react';
import type { Node, Edge, Connection } from 'reactflow';
import { addEdge } from 'reactflow';
import { validateConnection } from '../utils/connectionValidator';
import type { WorkflowLogEntry } from '../types/workflow.types';

interface UseConnectionHandlersProps {
  nodes: Node[];
  edges: Edge[];
  setNodes: (nodes: Node[] | ((nodes: Node[]) => Node[])) => void;
  setEdges: (edges: Edge[] | ((edges: Edge[]) => Edge[])) => void;
  setConnectionValidation: (validation: { isValid: boolean; message?: string } | null) => void;
  setIsDraggingConnection: (isDragging: boolean) => void;
  setDraggingSourceNode: (node: Node | null) => void;
  addLog: (type: WorkflowLogEntry['type'], message: string, nodeId?: string) => void;
}

/**
 * 노드 연결 관련 핸들러들을 관리하는 커스텀 훅
 * 
 * 스펙 요구사항:
 * - 실시간 연결 검증
 * - 타입 안전성 보장
 * - useCallback 메모이제이션 필수
 */
export function useConnectionHandlers({
  nodes,
  edges,
  setNodes,
  setEdges,
  setConnectionValidation,
  setIsDraggingConnection,
  setDraggingSourceNode,
  addLog,
}: UseConnectionHandlersProps) {
  
  // 연결 시작 핸들러
  const onConnectStart = useCallback((
    _event: React.MouseEvent | React.TouchEvent,
    { nodeId, handleId, handleType }: { nodeId: string | null; handleId: string | null; handleType: string | null }
  ) => {
    setConnectionValidation(null);
    setIsDraggingConnection(true);
    
    if (nodeId) {
      const sourceNode = nodes.find(n => n.id === nodeId);
      setDraggingSourceNode(sourceNode || null);

      // 호환 가능한 포트 하이라이트
      if (sourceNode && handleType === 'source') {
        setNodes((nds) =>
          nds.map((node) => {
            if (node.id === nodeId) return node;

            // 호환 가능한 입력 포트 찾기
            const compatiblePorts: string[] = [];
            const nodeInputs = (node.data as any).inputs || [];

            nodeInputs.forEach((input: any) => {
              const validation = validateConnection(
                sourceNode,
                node,
                handleId,
                input.id,
                edges
              );
              if (validation.isValid) {
                compatiblePorts.push(input.id);
              }
            });

            return {
              ...node,
              data: {
                ...node.data,
                highlightedPorts: compatiblePorts,
              },
            };
          })
        );
      }
    }
  }, [nodes, edges, setNodes, setConnectionValidation, setIsDraggingConnection, setDraggingSourceNode]);

  // 연결 종료 핸들러
  const onConnectEnd = useCallback(() => {
    setConnectionValidation(null);
    setIsDraggingConnection(false);
    setDraggingSourceNode(null);

    // 모든 포트 하이라이트 제거
    setNodes((nds) =>
      nds.map((node) => ({
        ...node,
        data: {
          ...node.data,
          highlightedPorts: undefined,
        },
      }))
    );
  }, [setNodes, setConnectionValidation, setIsDraggingConnection, setDraggingSourceNode]);

  // 연결 검증 (드래그 중)
  const isValidConnection = useCallback((connection: Connection) => {
    const sourceNode = nodes.find(n => n.id === connection.source);
    const targetNode = nodes.find(n => n.id === connection.target);
    
    if (!sourceNode || !targetNode) {
      setConnectionValidation({ isValid: false, message: '연결할 노드를 찾을 수 없습니다.' });
      return false;
    }

    const validation = validateConnection(
      sourceNode,
      targetNode,
      connection.sourceHandle,
      connection.targetHandle,
      edges
    );

    setConnectionValidation({
      isValid: validation.isValid,
      message: validation.error || validation.warning
    });

    return validation.isValid;
  }, [nodes, edges, setConnectionValidation]);

  // 연결 생성 핸들러
  const onConnect = useCallback((params: Connection) => {
    const sourceNode = nodes.find(n => n.id === params.source);
    const targetNode = nodes.find(n => n.id === params.target);
    
    if (!sourceNode || !targetNode) {
      addLog('error', '연결할 노드를 찾을 수 없습니다.');
      return;
    }

    // 연결 검증
    const validation = validateConnection(
      sourceNode,
      targetNode,
      params.sourceHandle,
      params.targetHandle,
      edges
    );

    if (!validation.isValid) {
      addLog('error', validation.error!);
      return;
    }

    // 경고 표시
    if (validation.warning) {
      addLog('warning', validation.warning);
    }
    
    const edge: Edge = {
      id: `edge-${Date.now()}`,
      ...params,
      type: 'default',
      style: { 
        stroke: '#00AEEF', 
        strokeWidth: 2,
      },
      animated: false,
    } as Edge;
    
    setEdges((eds) => addEdge(edge, eds));
    addLog('success', `노드 연결됨: ${(sourceNode.data as any)?.label} → ${(targetNode.data as any)?.label}`);
  }, [nodes, edges, setEdges, addLog]);

  return {
    onConnectStart,
    onConnectEnd,
    isValidConnection,
    onConnect,
  };
}

