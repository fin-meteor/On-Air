import { useCallback, useMemo } from 'react';
import type { Node, Edge } from 'reactflow';
import type { WorkflowLogEntry } from '../types/workflow.types';

interface UseNodeClipboardProps {
  nodes: Node[];
  edges: Edge[];
  setNodes: (nodes: Node[] | ((nodes: Node[]) => Node[])) => void;
  setEdges: (edges: Edge[] | ((edges: Edge[]) => Edge[])) => void;
  copiedNodes: Node[];
  setCopiedNodes: (nodes: Node[]) => void;
  history: { nodes: Node[]; edges: Edge[] }[];
  setHistory: (history: { nodes: Node[]; edges: Edge[] }[] | ((h: { nodes: Node[]; edges: Edge[] }[]) => { nodes: Node[]; edges: Edge[] }[])) => void;
  historyIndex: number;
  setHistoryIndex: (index: number | ((i: number) => number)) => void;
  addLog: (type: WorkflowLogEntry['type'], message: string, nodeId?: string) => void;
}

/**
 * 노드 복사/붙여넣기 및 히스토리 관리를 위한 커스텀 훅
 */
export function useNodeClipboard({
  nodes,
  edges,
  setNodes,
  setEdges,
  copiedNodes,
  setCopiedNodes,
  history,
  setHistory,
  historyIndex,
  setHistoryIndex,
  addLog,
}: UseNodeClipboardProps) {
  
  // 선택된 노드들
  const selectedNodes = useMemo(() => nodes.filter(n => n.selected), [nodes]);

  // 노드 복사
  const handleCopyNodes = useCallback(() => {
    if (selectedNodes.length > 0) {
      setCopiedNodes(selectedNodes);
      addLog('info', `${selectedNodes.length}개 노드 복사됨`);
    }
  }, [selectedNodes, setCopiedNodes, addLog]);

  // 노드 붙여넣기
  const handlePasteNodes = useCallback(() => {
    if (copiedNodes.length === 0) {
      addLog('warning', '복사된 노드가 없습니다');
      return;
    }

    const offset = 50;
    const newNodes = copiedNodes.map((node) => ({
      ...node,
      id: `node-${Date.now()}-${Math.random()}`,
      position: {
        x: node.position.x + offset,
        y: node.position.y + offset,
      },
      selected: true,
    }));

    // 기존 노드 선택 해제 및 새 노드 추가
    setNodes((nds) => [
      ...nds.map((n) => ({ ...n, selected: false })),
      ...newNodes,
    ]);
    addLog('success', `${newNodes.length}개 노드 붙여넣기됨`);
  }, [copiedNodes, setNodes, addLog]);

  // 선택된 노드 삭제
  const handleDeleteSelectedNodes = useCallback(() => {
    if (selectedNodes.length === 0) {
      addLog('warning', '선택된 노드가 없습니다');
      return;
    }

    const selectedIds = selectedNodes.map(n => n.id);
    setNodes((nds) => nds.filter(n => !selectedIds.includes(n.id)));
    setEdges((eds) => eds.filter(e => !selectedIds.includes(e.source) && !selectedIds.includes(e.target)));
    addLog('info', `${selectedNodes.length}개 노드 삭제됨`);
  }, [selectedNodes, setNodes, setEdges, addLog]);

  // 선택된 노드 복제
  const handleDuplicateSelectedNodes = useCallback(() => {
    if (selectedNodes.length === 0) {
      addLog('warning', '선택된 노드가 없습니다');
      return;
    }

    const offset = 50;
    const newNodes = selectedNodes.map((node) => ({
      ...node,
      id: `node-${Date.now()}-${Math.random()}`,
      position: {
        x: node.position.x + offset,
        y: node.position.y + offset,
      },
      selected: true,
    }));

    // 원본 노드 선택 해제 및 복제본 추가
    setNodes((nds) => [
      ...nds.map((n) => ({ ...n, selected: false })),
      ...newNodes,
    ]);
    addLog('success', `${newNodes.length}개 노드 복제됨`);
  }, [selectedNodes, setNodes, addLog]);

  // 히스토리 저장
  const saveToHistory = useCallback(() => {
    setHistory((h) => {
      const newHistory = h.slice(0, historyIndex + 1);
      return [...newHistory, { nodes: [...nodes], edges: [...edges] }];
    });
    setHistoryIndex((i) => i + 1);
  }, [nodes, edges, historyIndex, setHistory, setHistoryIndex]);

  // 실행 취소
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const prevState = history[historyIndex - 1];
      setNodes(prevState.nodes);
      setEdges(prevState.edges);
      setHistoryIndex((i) => i - 1);
      addLog('info', '실행 취소');
    }
  }, [history, historyIndex, setNodes, setEdges, setHistoryIndex, addLog]);

  // 다시 실행
  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1];
      setNodes(nextState.nodes);
      setEdges(nextState.edges);
      setHistoryIndex((i) => i + 1);
      addLog('info', '다시 실행');
    }
  }, [history, historyIndex, setNodes, setEdges, setHistoryIndex, addLog]);

  return {
    selectedNodes,
    handleCopyNodes,
    handlePasteNodes,
    handleDeleteSelectedNodes,
    handleDuplicateSelectedNodes,
    saveToHistory,
    handleUndo,
    handleRedo,
  };
}

