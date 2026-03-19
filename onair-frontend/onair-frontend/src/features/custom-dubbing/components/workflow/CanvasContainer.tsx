import React from 'react';
import ReactFlow, {
  type Node,
  type Edge,
  type Connection,
  type NodeChange,
  type EdgeChange,
  Controls,
  Background,
  BackgroundVariant,
  MiniMap,
  type NodeTypes,
} from 'reactflow';
import 'reactflow/dist/style.css';

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '@/shared/components/ui/context-menu';
import { StickyNote as StickyNoteIcon } from 'lucide-react';

interface CanvasContainerProps {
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
  isDark: boolean;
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
}

/**
 * React Flow 캔버스 컨테이너 컴포넌트
 * 
 * 스펙 요구사항:
 * - 컴포넌트 200줄 초과 시 분리 필수
 */
export function CanvasContainer({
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
  isDark,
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
}: CanvasContainerProps) {
  return (
    <div ref={reactFlowWrapper} className="flex-1 relative min-w-0 overflow-hidden">
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <div 
            className="w-full h-full"
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            onDragOver={onDragOver}
            onDrop={onDrop}
          >
            <ReactFlow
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
              fitView
              minZoom={0.3}
              maxZoom={2}
              className={isDark ? 'bg-[#1A1A1A]' : 'bg-muted/20'}
              defaultEdgeOptions={{
                style: { strokeWidth: 2 },
              }}
              connectionLineStyle={{
                stroke: connectionValidation?.isValid === false ? '#F87171' : '#00AEEF',
                strokeWidth: 3,
                strokeDasharray: connectionValidation?.isValid === false ? '5, 5' : undefined,
              }}
            >
              <Background 
                variant={BackgroundVariant.Dots} 
                gap={16} 
                size={1} 
                color={isDark ? '#2A2A2A' : '#E0E0E0'}
              />
              <Controls 
                className={
                  isDark 
                    ? '!bg-[#242424] !border-[#333333] [&>button]:!bg-[#242424] [&>button]:!border-[#333333] [&>button]:!text-[#E0E0E0] [&>button:hover]:!bg-[#2A2A2A]'
                    : ''
                }
              />
              <MiniMap 
                className={isDark ? '!bg-[#242424] !border-[#333333]' : ''}
                nodeColor={(node) => {
                  if (node.type === 'sticky-note') return '#FFE99C';
                  switch (node.data.status) {
                    case 'running': return '#00AEEF';
                    case 'completed': return '#4ADE80';
                    case 'error': return '#F87171';
                    default: return isDark ? '#242424' : '#F5F5F5';
                  }
                }}
              />
            </ReactFlow>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent className="bg-white text-gray-900 border border-gray-200 shadow-lg">
          {selectedNodes.length > 0 ? (
            <>
              <ContextMenuItem
                onClick={onCopyNodes}
                className="hover:bg-gray-100"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                복사 <span className="ml-auto text-xs opacity-60">Ctrl+C</span>
              </ContextMenuItem>
              <ContextMenuItem
                onClick={onDuplicateSelectedNodes}
                className="hover:bg-gray-100"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                복제 <span className="ml-auto text-xs opacity-60">Ctrl+D</span>
              </ContextMenuItem>
              <ContextMenuItem
                onClick={onDeleteSelectedNodes}
                className="text-red-500 hover:bg-gray-100"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                삭제 <span className="ml-auto text-xs opacity-60">Del</span>
              </ContextMenuItem>
              <div className="h-px my-1 bg-gray-200" />
            </>
          ) : copiedNodes.length > 0 && (
            <>
              <ContextMenuItem
                onClick={onPasteNodes}
                className="hover:bg-gray-100"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                붙여넣기 <span className="ml-auto text-xs opacity-60">Ctrl+V</span>
              </ContextMenuItem>
              <div className="h-px my-1 bg-gray-200" />
            </>
          )}
          <ContextMenuItem
            onClick={onAddStickyNote}
            className="hover:bg-gray-100"
          >
            <StickyNoteIcon className="w-4 h-4 mr-2" />
            메모 추가
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}
