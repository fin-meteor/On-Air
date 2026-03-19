import { useCallback } from 'react';
import type { Node, Edge } from 'reactflow';
import { aiAgentNodes } from '../utils/nodeDefinitions';
import type { WorkflowLogEntry } from '../types/workflow.types';

interface UseNodeHandlersProps {
  nodes: Node[];
  setNodes: (nodes: Node[] | ((nodes: Node[]) => Node[])) => void;
  setEdges: (edges: Edge[] | ((edges: Edge[]) => Edge[])) => void;
  addLog: (type: WorkflowLogEntry['type'], message: string, nodeId?: string) => void;
  isDark: boolean;
  currentExecution?: any;
  setResultViewNode: (node: { id: string; label: string; type: string } | null) => void;
  setIsResultPanelOpen: (open: boolean) => void;
  setDataViewNode: (node: { id: string; label: string; inputData?: any; outputData?: any } | null) => void;
}

/**
 * 노드 관련 핸들러들을 관리하는 커스텀 훅
 * 
 * 스펙 요구사항:
 * - 핸들러 함수 useCallback 메모이제이션 필수
 * - 컴포넌트 200줄 초과 시 분리 필수
 */
export function useNodeHandlers({
  nodes,
  setNodes,
  setEdges,
  addLog,
  isDark,
  currentExecution,
  setResultViewNode,
  setIsResultPanelOpen,
  setDataViewNode,
}: UseNodeHandlersProps) {
  
  // 노드 이름 변경
  const handleNodeNameChange = useCallback((nodeId: string, newName: string) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, label: newName } } : node
      )
    );
  }, [setNodes]);

  // 노드 업데이트
  const handleNodeUpdate = useCallback((nodeId: string, updates: any) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, ...updates } } : node
      )
    );
    addLog('success', `노드 설정 업데이트됨`);
  }, [setNodes, addLog]);

  // 노드 설정 변경 (부분 업데이트 포함)
  const handleNodeConfigChange = useCallback((nodeId: string, configUpdates: Record<string, any>) => {
    let updatedLabel: string | undefined;

    setNodes((nds) =>
      nds.map((node) => {
        if (node.id !== nodeId) {
          return node;
        }
        const existingConfig = (node.data as any).config || {};
        const nextConfig = {
          ...existingConfig,
          ...configUpdates,
        };
        updatedLabel = (node.data as any).label;
        return {
          ...node,
          data: {
            ...node.data,
            config: nextConfig,
          },
        };
      })
    );

    if (updatedLabel) {
      addLog('info', `${updatedLabel} 설정이 업데이트되었습니다.`, nodeId);
    }
  }, [setNodes, addLog]);

  // 노드 개별 실행
  const handleRunNode = useCallback((nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;

    addLog('info', `${(node.data as any).label} 개별 실행 시작`, nodeId);
    
    setNodes((nds) =>
      nds.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, status: 'running' } } : n
      )
    );

    setTimeout(() => {
      setNodes((nds) =>
        nds.map((n) =>
          n.id === nodeId ? { ...n, data: { ...n.data, status: 'completed', resultPreview: '개별 실행 완료' } } : n
        )
      );
      addLog('success', `${(node.data as any).label} 개별 실행 완료`, nodeId);
    }, 2000);
  }, [nodes, setNodes, addLog]);

  // 노드 데이터 보기
  const handleViewNodeData = useCallback((nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      const nodeData = node.data as any;
      if (currentExecution?.nodeStates[nodeId]) {
        setResultViewNode({
          id: nodeId,
          label: nodeData.label,
          type: nodeData.agentType
        });
        setIsResultPanelOpen(true);
      } else {
        setDataViewNode({
          id: nodeId,
          label: nodeData.label,
          inputData: { status: nodeData.status, type: nodeData.agentType },
          outputData: { result: nodeData.resultPreview || 'No output yet' }
        });
      }
    }
  }, [nodes, currentExecution, setResultViewNode, setIsResultPanelOpen, setDataViewNode]);

  // 노드 비활성화 토글
  const handleToggleNodeDisable = useCallback((nodeId: string) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, disabled: !(node.data as any).disabled } }
          : node
      )
    );

    setEdges((eds) =>
      eds.map((edge) => ({
        ...edge,
        style: {
          ...edge.style,
          strokeDasharray: edge.source === nodeId || edge.target === nodeId ? '5, 5' : undefined,
        },
      }))
    );
  }, [setNodes, setEdges]);

  // 노드 복제
  const handleDuplicateNode = useCallback((nodeId: string) => {
    const nodeToDuplicate = nodes.find(n => n.id === nodeId);
    if (nodeToDuplicate) {
      const newNode: Node = {
        ...nodeToDuplicate,
        id: `node-${Date.now()}`,
        position: {
          x: nodeToDuplicate.position.x + 50,
          y: nodeToDuplicate.position.y + 50,
        },
      };
      setNodes((nds) => [...nds, newNode]);
      addLog('info', `노드 복제됨: ${(nodeToDuplicate.data as any).label}`);
    }
  }, [nodes, setNodes, addLog]);

  // 노드 삭제
  const handleDeleteNode = useCallback((nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    setNodes((nds) => nds.filter(n => n.id !== nodeId));
    setEdges((eds) => eds.filter(e => e.source !== nodeId && e.target !== nodeId));
    if (node) {
      addLog('info', `노드 삭제됨: ${(node.data as any).label}`);
    }
  }, [nodes, setNodes, setEdges, addLog]);

  // 캔버스에 노드 추가
  const addNodeToCanvas = useCallback((nodeData: any, position?: { x: number; y: number }) => {
    // nodeData가 이미 nodeDefinition인 경우와 label만 있는 경우를 모두 처리
    const nodeDefinition = nodeData.type 
      ? nodeData // 이미 nodeDefinition인 경우
      : Object.values(aiAgentNodes)
          .flat()
          .find(def => def.label === nodeData.label || def.type === nodeData.type);
    
    if (!nodeDefinition) {
      addLog('error', `노드 정의를 찾을 수 없습니다: ${nodeData.label || nodeData.type}`);
      return;
    }

    const nodeId = `node-${Date.now()}`;

    const newNode: Node = {
      id: nodeId,
      type: 'ai-agent',
      position: position || { 
        x: Math.random() * 500 + 200, 
        y: Math.random() * 300 + 100 
      },
      data: {
        label: nodeDefinition.label,
        agentType: nodeDefinition.type,
        category: nodeDefinition.category,
        status: 'idle',
        icon: nodeDefinition.icon,
        isDark: isDark,
        inputs: nodeDefinition.inputs,
        outputs: nodeDefinition.outputs,
        description: nodeDefinition.description,
        config: {},
        onNameChange: handleNodeNameChange,
        onRunNode: handleRunNode,
        onViewData: handleViewNodeData,
        onToggleDisable: handleToggleNodeDisable,
        onDuplicate: handleDuplicateNode,
        onDelete: handleDeleteNode,
        onConfigChange: (_nodeId: string, updates: Record<string, any>) => handleNodeConfigChange(nodeId, updates),
      },
    };
    
    setNodes((nds) => [...nds, newNode]);
    addLog('info', `노드 추가됨: ${nodeDefinition.label}`);
  }, [
    isDark,
    setNodes,
    addLog,
    handleNodeNameChange,
    handleRunNode,
    handleViewNodeData,
    handleToggleNodeDisable,
    handleDuplicateNode,
    handleDeleteNode,
    handleNodeConfigChange,
  ]);

  // 메모 노드 추가
  const addStickyNote = useCallback(() => {
    const newNode: Node = {
      id: `sticky-${Date.now()}`,
      type: 'sticky-note',
      position: { x: 400, y: 300 },
      data: {
        text: '메모를 입력하세요...',
        isDark: isDark,
        onTextChange: (text: string) => {
          setNodes((nds) =>
            nds.map((n) =>
              n.id === newNode.id ? { ...n, data: { ...n.data, text } } : n
            )
          );
        },
      },
    };
    setNodes((nds) => [...nds, newNode]);
    addLog('info', '메모 추가됨');
  }, [isDark, setNodes, addLog]);

  return {
    handleNodeNameChange,
    handleNodeUpdate,
    handleRunNode,
    handleViewNodeData,
    handleToggleNodeDisable,
    handleDuplicateNode,
    handleDeleteNode,
    addNodeToCanvas,
    addStickyNote,
    handleNodeConfigChange,
  };
}

