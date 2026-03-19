import React, { useState, useCallback } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  MiniMap,
  NodeTypes,
  useReactFlow,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { TopToolbar } from './workflow/TopToolbar';
import { LeftSidebar } from './workflow/LeftSidebar';
import { BottomPanel } from './workflow/BottomPanel';
import { CustomNode } from './workflow/CustomNode';
import { StickyNote } from './workflow/StickyNote';
import { TemplateLibraryModal } from './workflow/TemplateLibraryModal';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from './ui/context-menu';
import { StickyNote as StickyNoteIcon } from 'lucide-react';

const nodeTypes: NodeTypes = {
  custom: CustomNode,
  sticky: StickyNote,
};

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'custom',
    position: { x: 200, y: 200 },
    data: { 
      label: '오디오 입력',
      category: 'input',
      status: 'idle',
      icon: 'mic',
      isDark: false,
    },
  },
  {
    id: '2',
    type: 'custom',
    position: { x: 800, y: 200 },
    data: { 
      label: '오디오 출력',
      category: 'output',
      status: 'idle',
      icon: 'fileoutput',
      isDark: false,
    },
  },
];

const initialEdges: Edge[] = [];

interface WorkflowEditorProps {
  onBack?: () => void;
  initialIsDark?: boolean;
  onViewResults?: () => void;
}

export function WorkflowEditor({ onBack, initialIsDark = false, onViewResults }: WorkflowEditorProps) {
  const [isDark, setIsDark] = useState(initialIsDark);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [logs, setLogs] = useState<Array<{ type: 'info' | 'error' | 'success', message: string, timestamp: string }>>([]);
  const [dataViewNode, setDataViewNode] = useState<{ id: string; label: string; inputData?: any; outputData?: any } | null>(null);
  const [contextMenuPosition, setContextMenuPosition] = useState<{ x: number; y: number } | null>(null);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);

  const onConnect = useCallback((params: Connection) => {
    const sourceNode = nodes.find(n => n.id === params.source);
    const isDisabled = sourceNode?.data.disabled;
    
    const edge = {
      ...params,
      type: 'default',
      style: { 
        stroke: '#3B82F6', 
        strokeWidth: 2,
        strokeDasharray: isDisabled ? '5, 5' : undefined,
      },
      animated: false,
    };
    setEdges((eds) => addEdge(edge, eds));
  }, [setEdges, nodes]);

  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  const handleRun = () => {
    setIsPanelOpen(true);
    const timestamp = new Date().toLocaleTimeString();
    setLogs([
      { type: 'info', message: '워크플로우 실행 시작', timestamp },
      { type: 'info', message: '오디오 입력 노드 처리 중...', timestamp },
      { type: 'success', message: '오디오 입력 완료', timestamp },
      { type: 'info', message: 'STT 에이전트 노드 처리 중...', timestamp },
    ]);

    const nodeIds = ['1', '2', '3'];
    nodeIds.forEach((id, index) => {
      setTimeout(() => {
        setNodes((nds) =>
          nds.map((node) =>
            node.id === id && !node.data.disabled ? { ...node, data: { ...node.data, status: 'running' } } : node
          )
        );
        
        setTimeout(() => {
          setNodes((nds) =>
            nds.map((node) =>
              node.id === id && !node.data.disabled ? { ...node, data: { ...node.data, status: 'completed', resultPreview: '처리 완료' } } : node
            )
          );
        }, 1500);
      }, index * 2000);
    });
  };

  const handleStop = () => {
    setNodes((nds) =>
      nds.map((node) => ({ ...node, data: { ...node.data, status: 'idle' } }))
    );
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { type: 'error', message: '워크플로우 실행이 사용자에 의해 중지되었습니다', timestamp }]);
  };

  const handleThemeToggle = () => {
    setIsDark(!isDark);
    setNodes((nds) =>
      nds.map((node) => ({ ...node, data: { ...node.data, isDark: !isDark } }))
    );
  };

  const addNodeToCanvas = (nodeData: any) => {
    const newNode: Node = {
      id: `${Date.now()}`,
      type: 'custom',
      position: { x: Math.random() * 500 + 200, y: Math.random() * 300 + 100 },
      data: {
        label: nodeData.label,
        category: nodeData.category,
        status: 'idle',
        icon: nodeData.icon,
        isDark: isDark,
        onNameChange: handleNodeNameChange,
        onRunNode: handleRunNode,
        onViewData: handleViewNodeData,
        onToggleDisable: handleToggleNodeDisable,
        onDuplicate: handleDuplicateNode,
        onDelete: handleDeleteNode,
        onAddAndConnect: handleAddNodeAndConnect,
      },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const handleNodeNameChange = (nodeId: string, newName: string) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, label: newName } } : node
      )
    );
  };

  const handleRunNode = (nodeId: string) => {
    const timestamp = new Date().toLocaleTimeString();
    const node = nodes.find(n => n.id === nodeId);
    setLogs(prev => [...prev, { type: 'info', message: `${node?.data.label} 노드 개별 실행 시작`, timestamp }]);
    
    setNodes((nds) =>
      nds.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, status: 'running' } } : n
      )
    );

    setTimeout(() => {
      setNodes((nds) =>
        nds.map((n) =>
          n.id === nodeId ? { ...n, data: { ...n.data, status: 'completed' } } : n
        )
      );
      setLogs(prev => [...prev, { type: 'success', message: `${node?.data.label} 노드 실행 완료`, timestamp }]);
    }, 2000);
  };

  const handleViewNodeData = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      setDataViewNode({
        id: nodeId,
        label: node.data.label,
      });
    }
  };

  const handleToggleNodeDisable = (nodeId: string) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, disabled: !node.data.disabled } }
          : node
      )
    );

    // Update connected edges
    setEdges((eds) =>
      eds.map((edge) => {
        const sourceNode = nodes.find(n => n.id === edge.source);
        const isDisabled = sourceNode?.data.disabled || (edge.source === nodeId && !nodes.find(n => n.id === nodeId)?.data.disabled);
        
        return {
          ...edge,
          style: {
            ...edge.style,
            strokeDasharray: isDisabled ? '5, 5' : undefined,
          },
        };
      })
    );
  };

  const handleDuplicateNode = (nodeId: string) => {
    const nodeToDuplicate = nodes.find(n => n.id === nodeId);
    if (nodeToDuplicate) {
      const newNode: Node = {
        ...nodeToDuplicate,
        id: `${nodes.length + 1}`,
        position: {
          x: nodeToDuplicate.position.x + 50,
          y: nodeToDuplicate.position.y + 50,
        },
      };
      setNodes((nds) => [...nds, newNode]);
    }
  };

  const handleDeleteNode = (nodeId: string) => {
    setNodes((nds) => nds.filter(n => n.id !== nodeId));
    setEdges((eds) => eds.filter(e => e.source !== nodeId && e.target !== nodeId));
  };

  const handleAddNodeAndConnect = (sourceNodeId: string, nodeData: any) => {
    console.log('Adding node and connecting:', sourceNodeId, nodeData);
    
    setNodes((nds) => {
      const sourceNode = nds.find(n => n.id === sourceNodeId);
      if (!sourceNode) {
        console.log('Source node not found:', sourceNodeId);
        return nds;
      }

      const newNodeId = `node-${Date.now()}`;
      const newNode: Node = {
        id: newNodeId,
        type: 'custom',
        position: { 
          x: sourceNode.position.x + 300, 
          y: sourceNode.position.y 
        },
        data: {
          label: nodeData.label,
          category: nodeData.category,
          status: 'idle',
          icon: nodeData.icon,
          isDark: isDark,
        },
      };
      
      console.log('Creating new node:', newNode);
      
      // Create edge connecting source to new node
      const newEdge = {
        id: `e${sourceNodeId}-${newNodeId}`,
        source: sourceNodeId,
        target: newNodeId,
        type: 'default',
        style: { stroke: '#3B82F6', strokeWidth: 2 },
        animated: false,
      };
      
      console.log('Creating edge:', newEdge);
      setEdges((eds) => [...eds, newEdge]);
      
      return [...nds, newNode];
    });
  };

  const addStickyNote = () => {
    const newNode: Node = {
      id: `sticky-${nodes.length + 1}`,
      type: 'sticky',
      position: { x: 400, y: 300 },
      data: {
        text: '',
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
  };

  const handleLoadTemplate = (template: any) => {
    // Clear current canvas
    setNodes([]);
    setEdges([]);
    
    // Load template-specific nodes based on template id
    const timestamp = new Date().toLocaleTimeString();
    setLogs([{ type: 'success', message: `템플릿 "${template.title}"을(를) 불러왔습니다.`, timestamp }]);
    
    // Example: Load basic dubbing pipeline
    if (template.id === '1') {
      const templateNodes: Node[] = [
        {
          id: '1',
          type: 'custom',
          position: { x: 100, y: 150 },
          data: { 
            label: '오디오 입력',
            category: 'input',
            status: 'idle',
            icon: 'mic',
            isDark: isDark,
          },
        },
        {
          id: '2',
          type: 'custom',
          position: { x: 350, y: 150 },
          data: { 
            label: '음성-텍스트 변환',
            category: 'preprocessing',
            status: 'idle',
            icon: 'type',
            isDark: isDark,
          },
        },
        {
          id: '3',
          type: 'custom',
          position: { x: 600, y: 150 },
          data: { 
            label: '번역 에이전트',
            category: 'generation',
            status: 'idle',
            icon: 'languages',
            isDark: isDark,
          },
        },
        {
          id: '4',
          type: 'custom',
          position: { x: 850, y: 150 },
          data: { 
            label: '음성 합성',
            category: 'generation',
            status: 'idle',
            icon: 'volume2',
            isDark: isDark,
          },
        },
      ];
      
      const templateEdges: Edge[] = [
        { 
          id: 'e1-2', 
          source: '1', 
          target: '2',
          type: 'default',
          style: { stroke: '#3B82F6', strokeWidth: 2 },
        },
        { 
          id: 'e2-3', 
          source: '2', 
          target: '3',
          type: 'default',
          style: { stroke: '#10B981', strokeWidth: 2 },
        },
        { 
          id: 'e3-4', 
          source: '3', 
          target: '4',
          type: 'default',
          style: { stroke: '#8B5CF6', strokeWidth: 2 },
        },
      ];
      
      setNodes(templateNodes);
      setEdges(templateEdges);
    }
  };

  // Update node data with handlers
  React.useEffect(() => {
    setNodes((nds) =>
      nds.map((node) => ({
        ...node,
        data: {
          ...node.data,
          onNameChange: handleNodeNameChange,
          onRunNode: handleRunNode,
          onViewData: handleViewNodeData,
          onToggleDisable: handleToggleNodeDisable,
          onDuplicate: handleDuplicateNode,
          onDelete: handleDeleteNode,
          onAddAndConnect: handleAddNodeAndConnect,
        },
      }))
    );
  }, []);

  return (
    <div className={`h-screen w-screen flex flex-col ${isDark ? 'bg-[#121212] text-[#E0E0E0]' : 'bg-background text-foreground'}`}>
      <TopToolbar 
        onRun={handleRun} 
        onStop={handleStop} 
        isDark={isDark}
        onThemeToggle={handleThemeToggle}
        onBack={onBack}
        onViewResults={onViewResults}
        onOpenTemplates={() => setIsTemplateModalOpen(true)}
      />
      
      <TemplateLibraryModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        onLoadTemplate={handleLoadTemplate}
        isDark={isDark}
        hasExistingWork={nodes.length > 0}
      />
      
      <div className="flex-1 flex overflow-hidden">
        <LeftSidebar 
          selectedNode={selectedNode} 
          onAddNode={addNodeToCanvas}
          isDark={isDark}
          dataViewNode={dataViewNode}
        />
        
        <div className="flex-1 relative">
          <ContextMenu>
            <ContextMenuTrigger asChild>
              <div className="w-full h-full">
                <ReactFlow
                  nodes={nodes}
                  edges={edges}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onConnect={onConnect}
                  onNodeClick={onNodeClick}
                  onPaneClick={onPaneClick}
                  nodeTypes={nodeTypes}
                  fitView
                  className={isDark ? 'bg-[#1A1A1A]' : 'bg-muted/20'}
                  defaultEdgeOptions={{
                    style: { strokeWidth: 2 },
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
                      if (node.type === 'sticky') return '#FFE99C';
                      switch (node.data.status) {
                        case 'running': return '#3B82F6';
                        case 'completed': return '#4ADE80';
                        case 'error': return '#F87171';
                        default: return isDark ? '#242424' : '#F5F5F5';
                      }
                    }}
                  />
                </ReactFlow>
              </div>
            </ContextMenuTrigger>
            <ContextMenuContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
              <ContextMenuItem 
                onClick={addStickyNote}
                className={isDark ? 'hover:bg-[#333333]' : ''}
              >
                <StickyNoteIcon className="w-4 h-4 mr-2" />
                메모 추가
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </div>
      </div>

      <BottomPanel 
        isOpen={isPanelOpen} 
        onToggle={() => setIsPanelOpen(!isPanelOpen)}
        logs={logs}
        isDark={isDark}
      />
    </div>
  );
}
