import React from 'react';
import { TopToolbar } from './TopToolbar';
import { LeftSidebar } from './LeftSidebar';
import { BottomPanel } from './BottomPanel';
import { TemplateLibraryModal } from './TemplateLibraryModal';
import { NodeResultPanel } from './NodeResultPanel';
import { CanvasContainer } from './CanvasContainer';
import type { Node, Edge, Connection, NodeChange, EdgeChange } from 'reactflow'; // NodeChange, EdgeChange 추가
import type { NodeTypes } from 'reactflow';
import type { WorkflowExecution } from '../../stores/executionStore'; // 추가
import type { WorkflowLogEntry } from '../../types/workflow.types'; // 추가

interface CanvasLayoutProps {
  // TopToolbar props
  onRun: () => void;
  onSave: () => void;
  onThemeToggle: () => void;
  onBack?: () => void;
  onViewResults?: () => void;
  onOpenTemplates: () => void;
  isExecuting: boolean;
  isSaved?: boolean;
  hasUnsavedChanges?: boolean;
  
  // LeftSidebar props
  onAddNode: (nodeData: unknown) => void; // any → unknown
  dataViewNode: { id: string; label: string; inputData?: unknown; outputData?: unknown } | null; // any → unknown
  
  // CanvasContainer props
  nodes: Node[];
  edges: Edge[];
  onNodesChange: (changes: NodeChange[]) => void; // unknown → NodeChange[]
  onEdgesChange: (changes: EdgeChange[]) => void; // unknown → EdgeChange[]
  onConnect: (connection: Connection) => void;
  onConnectStart: (event: React.MouseEvent | React.TouchEvent, params: { nodeId: string | null; handleId: string | null; handleType: string | null }) => void;
  onConnectEnd: () => void;
  isValidConnection: (connection: Connection) => boolean;
  onNodeClick: (event: React.MouseEvent, node: Node) => void;
  onPaneClick: () => void;
  nodeTypes: NodeTypes;
  onInit: (instance: unknown) => void; // any → unknown
  connectionValidation: { isValid: boolean; message?: string } | null;
  reactFlowWrapper: React.RefObject<HTMLDivElement | null>;
  onDragOver: (event: React.DragEvent) => void;
  onDrop: (event: React.DragEvent) => void;
  selectedNodes: Node[];
  copiedNodes: Node[];
  onCopyNodes: () => void;
  onPasteNodes: () => void;
  onDuplicateSelectedNodes: () => void;
  onDeleteSelectedNodes: () => void;
  onAddStickyNote: () => void;
  
  // TemplateLibraryModal props
  isTemplateModalOpen: boolean;
  onCloseTemplateModal: () => void;
  onLoadTemplate: (templateNodes: Node[], templateEdges: Edge[]) => void;
  hasExistingWork: boolean;
  
  // NodeResultPanel props
  isResultPanelOpen: boolean;
  resultViewNode: { id: string; label: string; type: string } | null;
  onCloseResultPanel: () => void;
  currentExecution: WorkflowExecution | null; // any → WorkflowExecution | null
  
  // BottomPanel props
  isPanelOpen: boolean;
  onTogglePanel: () => void;
  logs: WorkflowLogEntry[]; // any[] → WorkflowLogEntry[]
  
  // Theme
  isDark: boolean;
  
  // Connection validation tooltip
  isDraggingConnection: boolean;
}

/**
 * 워크플로우 캔버스 레이아웃 컴포넌트
 * 
 * 스펙 요구사항:
 * - 컴포넌트 200줄 초과 시 분리 필수
 */
export function CanvasLayout({
  onRun,
  onSave,
  onThemeToggle,
  onBack,
  onViewResults,
  onOpenTemplates,
  isExecuting,
  isSaved = false,
  hasUnsavedChanges = false,
  onAddNode,
  dataViewNode,
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onConnectStart,
  onConnectEnd,
  isValidConnection,
  onNodeClick,
  onPaneClick,
  nodeTypes,
  onInit,
  connectionValidation,
  reactFlowWrapper,
  onDragOver,
  onDrop,
  selectedNodes,
  copiedNodes,
  onCopyNodes,
  onPasteNodes,
  onDuplicateSelectedNodes,
  onDeleteSelectedNodes,
  onAddStickyNote,
  isTemplateModalOpen,
  onCloseTemplateModal,
  onLoadTemplate,
  hasExistingWork,
  isResultPanelOpen,
  resultViewNode,
  onCloseResultPanel,
  currentExecution,
  isPanelOpen,
  onTogglePanel,
  logs,
  isDark,
  isDraggingConnection,
}: CanvasLayoutProps) {
  return (
    <div className={`h-full w-full flex flex-col ${isDark ? 'bg-[#121212] text-[#E0E0E0]' : 'bg-white text-foreground'}`}>
      <TopToolbar
        onRun={onRun}
        onSave={onSave}
        isDark={isDark}
        onThemeToggle={onThemeToggle}
        onBack={onBack}
        onViewResults={onViewResults}
        onOpenTemplates={onOpenTemplates}
        isExecuting={isExecuting}
        isSaved={isSaved}
        hasUnsavedChanges={hasUnsavedChanges}
      />
      
      <TemplateLibraryModal
        isOpen={isTemplateModalOpen}
        onClose={onCloseTemplateModal}
        onLoadTemplate={onLoadTemplate}
        isDark={isDark}
        hasExistingWork={hasExistingWork}
      />
      
      <div className="flex-1 flex overflow-hidden w-full">
        <LeftSidebar 
          onAddNode={onAddNode}
          isDark={isDark}
          dataViewNode={dataViewNode}
        />
        
        <CanvasContainer
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onConnectStart={onConnectStart}
          onConnectEnd={onConnectEnd}
          isValidConnection={isValidConnection}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes}
          onInit={onInit}
          isDark={isDark}
          connectionValidation={connectionValidation}
          reactFlowWrapper={reactFlowWrapper}
          onDragOver={onDragOver}
          onDrop={onDrop}
          selectedNodes={selectedNodes}
          copiedNodes={copiedNodes}
          onCopyNodes={onCopyNodes}
          onPasteNodes={onPasteNodes}
          onDuplicateSelectedNodes={onDuplicateSelectedNodes}
          onDeleteSelectedNodes={onDeleteSelectedNodes}
          onAddStickyNote={onAddStickyNote}
        />

        {/* Right Result Panel */}
        {isResultPanelOpen && resultViewNode && (
          <NodeResultPanel
            nodeId={resultViewNode.id}
            nodeLabel={resultViewNode.label}
            nodeType={resultViewNode.type}
            executionState={currentExecution?.nodeStates[resultViewNode.id]}
            onClose={onCloseResultPanel}
            isDark={isDark}
          />
        )}
      </div>

      <BottomPanel
        isOpen={isPanelOpen}
        onToggle={onTogglePanel}
        logs={logs}
        isDark={isDark}
      />

      {/* Connection validation tooltip */}
      {isDraggingConnection && connectionValidation && (
        <div className={`fixed bottom-20 left-1/2 transform -translate-x-1/2 z-50 px-4 py-2 rounded-lg shadow-lg border ${
          connectionValidation.isValid
            ? isDark
              ? 'bg-green-900/90 text-green-200 border-green-700'
              : 'bg-green-50 text-green-900 border-green-200'
            : isDark
            ? 'bg-red-900/90 text-red-200 border-red-700'
            : 'bg-red-50 text-red-900 border-red-200'
        }`}>
          <div className="flex items-center gap-2">
            {connectionValidation.isValid ? (
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
            <span className="font-medium">
              {connectionValidation.message || (connectionValidation.isValid ? '연결 가능' : '연결 불가')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
