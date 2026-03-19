import React, { useMemo, useCallback } from 'react';
import type { Node } from 'reactflow';
import { useExecutionStore } from '../stores/executionStore';
import { aiAgentNodes } from '../utils/nodeDefinitions';
import { AIAgentNode } from './nodes/AIAgentNode';
import { StickyNote } from './nodes/StickyNote';
import { CanvasLayout } from './workflow/CanvasLayout';
import type { NodeData } from '../types/workflow.types'; // 추가

// Custom hooks
import { useWorkflowState } from '../hooks/useWorkflowState';
import { useNodeHandlers } from '../hooks/useNodeHandlers';
import { useConnectionHandlers } from '../hooks/useConnectionHandlers';
import { useExecutionFlow } from '../hooks/useExecutionFlow';
import { useWorkflowSave } from '../hooks/useWorkflowSave';
import { useNodeClipboard } from '../hooks/useNodeClipboard';
import { UnsavedChangesDialog } from './workflow/UnsavedChangesDialog';
import { useWorkflowStore } from '../stores/workflowStore';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { convertDashboardWorkflowToReactFlow } from '../utils/dashboardWorkflowConverter';

const nodeTypes = {
  'ai-agent': AIAgentNode,
  'sticky-note': StickyNote,
};

interface WorkflowCanvasProps {
  onBack?: () => void;
  initialIsDark?: boolean;
  onViewResults?: () => void;
}

/**
 * 워크플로우 캔버스 메인 컴포넌트
 * 
 * 스펙 요구사항:
 * - 컴포넌트 200줄 초과 시 분리 필수
 * - 커스텀 훅으로 로직 분리
 */
export function WorkflowCanvas({ onBack, initialIsDark = false, onViewResults }: WorkflowCanvasProps) {
  // 상태 관리
  const workflowState = useWorkflowState(initialIsDark);
  const {
    nodes,
    setNodes,
    onNodesChange,
    edges,
    setEdges,
    onEdgesChange,
    isDark,
    toggleTheme,
    setSelectedNode,
    isPanelOpen,
    setIsPanelOpen,
    isResultPanelOpen,
    setIsResultPanelOpen,
    isTemplateModalOpen,
    setIsTemplateModalOpen,
    logs,
    addLog,
    dataViewNode,
    setDataViewNode,
    resultViewNode,
    setResultViewNode,
    connectionValidation,
    setConnectionValidation,
    isDraggingConnection,
    setIsDraggingConnection,
    setDraggingSourceNode,
    copiedNodes,
    setCopiedNodes,
    history,
    setHistory,
    historyIndex,
    setHistoryIndex,
    reactFlowInstance,
    setReactFlowInstance,
    reactFlowWrapper,
    setIsExecuting,
  } = workflowState;

  // Execution store
  const { currentExecution } = useExecutionStore();
  
  // Workflow store
  const { 
    hasUnsavedChanges, 
    isSaved, 
    markAsChanged,
    dashboardWorkflowNodes,
    dashboardWorkflowStatus,
    resetDashboardWorkflow,
  } = useWorkflowStore();
  const [showUnsavedDialog, setShowUnsavedDialog] = React.useState(false);

  // 실행 상태 동기화
  React.useEffect(() => {
    if (currentExecution) {
      setIsExecuting(currentExecution.status === 'running');
    }
  }, [currentExecution, setIsExecuting]);

  // 노드/엣지 변경 시 저장 상태 업데이트
  React.useEffect(() => {
    if (nodes.length > 0 || edges.length > 0) {
      markAsChanged();
    }
  }, [nodes, edges, markAsChanged]);

  // 대시보드 워크플로우 로드 (마운트 시 한 번만 실행)
  React.useEffect(() => {
    if (dashboardWorkflowNodes.length > 0 && dashboardWorkflowStatus === 'ok') {
      const { nodes: convertedNodes, edges: convertedEdges } = 
        convertDashboardWorkflowToReactFlow(dashboardWorkflowNodes, isDark);
      
      setNodes(convertedNodes);
      setEdges(convertedEdges);
      addLog('success', `워크플로우가 로드되었습니다. (${convertedNodes.length}개 노드)`);
      
      // 로드 후 초기화
      resetDashboardWorkflow();
    }
  }, [dashboardWorkflowNodes, dashboardWorkflowStatus, isDark, setNodes, setEdges, addLog, resetDashboardWorkflow]);

  // 노드 핸들러
  const nodeHandlers = useNodeHandlers({
    nodes,
    setNodes,
    setEdges,
    addLog,
    isDark,
    currentExecution,
    setResultViewNode,
    setIsResultPanelOpen,
    setDataViewNode,
  });

  // 연결 핸들러
  const connectionHandlers = useConnectionHandlers({
    nodes,
    edges,
    setNodes,
    setEdges,
    setConnectionValidation,
    setIsDraggingConnection,
    setDraggingSourceNode,
    addLog,
  });

  // 실행 로직
  const executionFlow = useExecutionFlow({
    nodes,
    edges,
    addLog,
    setIsPanelOpen,
  });

  // 저장 로직
  const workflowSave = useWorkflowSave({
    nodes,
    edges,
    addLog,
  });

  // 폴링 정리 (컴포넌트 언마운트 시)
  React.useEffect(() => {
    return () => {
      executionFlow.cleanup?.();
    };
  }, [executionFlow.cleanup]);

  // 클립보드 및 히스토리
  const clipboard = useNodeClipboard({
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
  });

  // 키보드 단축키
  useKeyboardShortcuts({
    nodes,
    setNodes,
    selectedNodes: clipboard.selectedNodes,
    copiedNodes,
    setCopiedNodes,
    handleDeleteSelectedNodes: clipboard.handleDeleteSelectedNodes,
    handleCopyNodes: clipboard.handleCopyNodes,
    handlePasteNodes: clipboard.handlePasteNodes,
    handleDuplicateSelectedNodes: clipboard.handleDuplicateSelectedNodes,
    handleUndo: clipboard.handleUndo,
    handleRedo: clipboard.handleRedo,
    addLog,
  });

  // 노드 타입 메모이제이션 (React Flow 경고 방지)
  const memoizedNodeTypes = useMemo(() => nodeTypes, []);

  // 노드 클릭 핸들러
  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  }, [setSelectedNode]);

  // 캔버스 클릭 핸들러
  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  // 드래그 오버 핸들러
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  // 드롭 핸들러
  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect();
      const nodeData = event.dataTransfer.getData('application/reactflow');

      if (!nodeData || !reactFlowBounds || !reactFlowInstance) {
        return;
      }

      try {
        const parsedData = JSON.parse(nodeData);
        const nodeDefinition = Object.values(aiAgentNodes)
          .flat()
          .find(def => def.type === parsedData.type);

        if (!nodeDefinition) {
          addLog('error', `노드 정의를 찾을 수 없습니다: ${parsedData.label}`);
          return;
        }

        // ReactFlow 좌표로 위치 계산
        const position = reactFlowInstance.project({
          x: event.clientX - reactFlowBounds.left,
          y: event.clientY - reactFlowBounds.top,
        });

        // 노드 추가
        nodeHandlers.addNodeToCanvas(nodeDefinition, position);
      } catch (error) {
        console.error('Error parsing node data:', error);
        addLog('error', '노드 추가 중 오류 발생');
      }
    },
    [reactFlowInstance, reactFlowWrapper, addLog, nodeHandlers]
  );

  // 뒤로가기 핸들러 (저장 확인 포함)
  const handleBack = useCallback(() => {
    if (hasUnsavedChanges) {
      setShowUnsavedDialog(true);
    } else {
      onBack?.();
    }
  }, [hasUnsavedChanges, onBack]);

  // 저장하고 나가기
  const handleSaveAndExit = useCallback(async () => {
    const saved = await workflowSave.handleSave();
    if (saved) {
      onBack?.();
    }
  }, [workflowSave, onBack]);

  // 저장하지 않고 나가기
  const handleExitWithoutSaving = useCallback(() => {
    onBack?.();
  }, [onBack]);

  // 저장 핸들러
  const handleSave = useCallback(async () => {
    await workflowSave.handleSave();
  }, [workflowSave]);

  // 실행 결과가 있는지 확인
  const hasExecutionResults = currentExecution?.status === 'completed' ||
                               nodes.some(node => {
                                 if (node.type === 'ai-agent') {
                                   const nodeData = node.data as unknown as NodeData;
                                   return 'status' in nodeData && nodeData.status === 'completed';
                                 }
                                 return false;
                               });

  return (
    <>
      <CanvasLayout
        // TopToolbar props
        onRun={executionFlow.handleRun}
        onSave={handleSave}
        onThemeToggle={toggleTheme}
        onBack={handleBack}
        onViewResults={hasExecutionResults ? onViewResults : undefined}
        onOpenTemplates={() => setIsTemplateModalOpen(true)}
        isExecuting={executionFlow.isExecuting}
        isSaved={isSaved}
        hasUnsavedChanges={hasUnsavedChanges}
      
      // LeftSidebar props
      onAddNode={nodeHandlers.addNodeToCanvas}
      dataViewNode={dataViewNode}
      
      // CanvasContainer props
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={connectionHandlers.onConnect}
      onConnectStart={connectionHandlers.onConnectStart}
      onConnectEnd={connectionHandlers.onConnectEnd}
      isValidConnection={connectionHandlers.isValidConnection}
      onNodeClick={onNodeClick}
      onPaneClick={onPaneClick}
      nodeTypes={memoizedNodeTypes}
      onInit={setReactFlowInstance}
      connectionValidation={connectionValidation}
      reactFlowWrapper={reactFlowWrapper}
      onDragOver={onDragOver}
      onDrop={onDrop}
      selectedNodes={clipboard.selectedNodes}
      copiedNodes={copiedNodes}
      onCopyNodes={clipboard.handleCopyNodes}
      onPasteNodes={clipboard.handlePasteNodes}
      onDuplicateSelectedNodes={clipboard.handleDuplicateSelectedNodes}
      onDeleteSelectedNodes={clipboard.handleDeleteSelectedNodes}
      onAddStickyNote={nodeHandlers.addStickyNote}
      
      // TemplateLibraryModal props
      isTemplateModalOpen={isTemplateModalOpen}
      onCloseTemplateModal={() => setIsTemplateModalOpen(false)}
      onLoadTemplate={(templateNodes, templateEdges) => {
        setNodes(templateNodes);
        setEdges(templateEdges);
        addLog('success', '템플릿이 로드되었습니다');
      }}
      hasExistingWork={nodes.length > 0}
      
      // NodeResultPanel props
      isResultPanelOpen={isResultPanelOpen}
      resultViewNode={resultViewNode}
      onCloseResultPanel={() => {
        setIsResultPanelOpen(false);
        setResultViewNode(null);
      }}
      currentExecution={currentExecution}
      
      // BottomPanel props
      isPanelOpen={isPanelOpen}
      onTogglePanel={() => setIsPanelOpen(!isPanelOpen)}
      logs={logs}
      
      // Theme
      isDark={isDark}
      
      // Connection validation tooltip
      isDraggingConnection={isDraggingConnection}
      />

      {/* 저장 확인 다이얼로그 */}
      <UnsavedChangesDialog
        isOpen={showUnsavedDialog}
        onClose={() => setShowUnsavedDialog(false)}
        onSaveAndExit={handleSaveAndExit}
        onExitWithoutSaving={handleExitWithoutSaving}
        isDark={isDark}
      />
    </>
  );
}
