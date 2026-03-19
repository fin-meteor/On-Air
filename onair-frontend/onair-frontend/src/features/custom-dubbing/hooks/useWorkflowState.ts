import React, { useState, useCallback } from 'react';
import { useNodesState, useEdgesState, type Node, type Edge } from 'reactflow';
import type { WorkflowLogEntry } from '../types/workflow.types';

/**
 * 워크플로우 캔버스의 모든 상태를 통합 관리하는 커스텀 훅
 * 
 * 스펙 요구사항:
 * - 컴포넌트 200줄 초과 시 분리 필수
 * - 상태 관리 인프라 명확한 분리
 */
export function useWorkflowState(initialIsDark: boolean = false) {
  // React Flow 상태
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  
  // UI 상태
  const [isDark, setIsDark] = useState(initialIsDark);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isResultPanelOpen, setIsResultPanelOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  
  // 로그 및 데이터 상태
  const [logs, setLogs] = useState<WorkflowLogEntry[]>([]);
  const [dataViewNode, setDataViewNode] = useState<{ 
    id: string; 
    label: string; 
    inputData?: any; 
    outputData?: any 
  } | null>(null);
  const [resultViewNode, setResultViewNode] = useState<{ 
    id: string; 
    label: string; 
    type: string 
  } | null>(null);
  
  // 연결 및 드래그 상태
  const [connectionValidation, setConnectionValidation] = useState<{
    isValid: boolean;
    message?: string;
  } | null>(null);
  const [isDraggingConnection, setIsDraggingConnection] = useState(false);
  const [draggingSourceNode, setDraggingSourceNode] = useState<Node | null>(null);
  
  // 복사/붙여넣기 및 히스토리
  const [copiedNodes, setCopiedNodes] = useState<Node[]>([]);
  const [history, setHistory] = useState<{ nodes: Node[]; edges: Edge[] }[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  // React Flow 인스턴스
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  const reactFlowWrapper = React.useRef<HTMLDivElement>(null);
  
  // 실행 상태
  const [isExecuting, setIsExecuting] = useState(false);
  
  // 로그 추가 함수
  const addLog = useCallback((type: WorkflowLogEntry['type'], message: string, nodeId?: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { type, message, timestamp, nodeId }]);
  }, []);
  
  // 테마 토글
  const toggleTheme = useCallback(() => {
    setIsDark(prev => {
      const newDarkMode = !prev;
      setNodes((nds) =>
        nds.map((node) => ({ ...node, data: { ...node.data, isDark: newDarkMode } }))
      );
      return newDarkMode;
    });
  }, [setNodes]);
  
  return {
    // React Flow 상태
    nodes,
    setNodes,
    onNodesChange,
    edges,
    setEdges,
    onEdgesChange,
    
    // UI 상태
    isDark,
    setIsDark,
    toggleTheme,
    selectedNode,
    setSelectedNode,
    isPanelOpen,
    setIsPanelOpen,
    isResultPanelOpen,
    setIsResultPanelOpen,
    isTemplateModalOpen,
    setIsTemplateModalOpen,
    
    // 로그 및 데이터
    logs,
    setLogs,
    addLog,
    dataViewNode,
    setDataViewNode,
    resultViewNode,
    setResultViewNode,
    
    // 연결 상태
    connectionValidation,
    setConnectionValidation,
    isDraggingConnection,
    setIsDraggingConnection,
    draggingSourceNode,
    setDraggingSourceNode,
    
    // 복사/붙여넣기
    copiedNodes,
    setCopiedNodes,
    history,
    setHistory,
    historyIndex,
    setHistoryIndex,
    
    // React Flow 인스턴스
    reactFlowInstance,
    setReactFlowInstance,
    reactFlowWrapper,
    
    // 실행 상태
    isExecuting,
    setIsExecuting,
  };
}

