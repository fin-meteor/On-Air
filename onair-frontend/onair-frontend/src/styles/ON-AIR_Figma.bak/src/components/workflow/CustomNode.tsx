import React, { useState } from 'react';
import { Handle, Position, NodeProps, useReactFlow } from 'reactflow';
import { 
  Mic, 
  Type, 
  Languages, 
  Volume2, 
  BarChart3, 
  FileOutput, 
  Wand2,
  Settings2,
  AlertCircle,
  Play,
  FileText,
  MoreVertical,
  Pause,
  Copy,
  Trash2,
  Palette,
  Plus
} from 'lucide-react';
import { NodeParameters } from './NodeParameters';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '../ui/dropdown-menu';
import { Button } from '../ui/button';

const iconMap: Record<string, any> = {
  mic: Mic,
  type: Type,
  languages: Languages,
  volume2: Volume2,
  barchart3: BarChart3,
  fileoutput: FileOutput,
  wand2: Wand2,
};

const availableNodes = [
  { label: '오디오 입력', icon: 'mic', category: 'input' },
  { label: '스크립트 입력', icon: 'type', category: 'input' },
  { label: '음성-텍스트 변환', icon: 'type', category: 'preprocessing' },
  { label: '음원 분리', icon: 'wand2', category: 'preprocessing' },
  { label: '운율 분석', icon: 'volume2', category: 'preprocessing' },
  { label: '번역 에이전트', icon: 'languages', category: 'generation' },
  { label: '음성 합성', icon: 'volume2', category: 'generation' },
  { label: '운율 생성', icon: 'wand2', category: 'generation' },
  { label: '유사도 평가', icon: 'barchart3', category: 'evaluation' },
  { label: '품질 평가', icon: 'barchart3', category: 'evaluation' },
  { label: '리뷰 에이전트', icon: 'barchart3', category: 'evaluation' },
  { label: '오디오 내보내기', icon: 'fileoutput', category: 'output' },
  { label: '리포트 생성', icon: 'fileoutput', category: 'output' },
];

export function CustomNode({ data, selected, id }: NodeProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [nodeName, setNodeName] = useState(data.label);
  const [isHovered, setIsHovered] = useState(false);
  const [showNodeMenu, setShowNodeMenu] = useState(false);
  const reactFlowInstance = useReactFlow();
  
  const IconComponent = iconMap[data.icon] || Settings2;
  const isDark = data.isDark !== undefined ? data.isDark : true;
  const isDisabled = data.disabled || false;
  
  const getStatusColor = () => {
    switch (data.status) {
      case 'running':
        return 'border-[#3B82F6] shadow-[0_0_20px_rgba(59,130,246,0.3)]';
      case 'completed':
        return 'border-[#4ADE80]';
      case 'error':
        return 'border-[#F87171]';
      default:
        return selected ? 'border-[#00AEEF]' : (isDark ? 'border-[#333333]' : 'border-border');
    }
  };

  const getPortColor = () => {
    switch (data.category) {
      case 'input':
      case 'preprocessing':
        return '#3B82F6';
      case 'generation':
        return '#10B981';
      case 'evaluation':
        return '#8B5CF6';
      default:
        return '#3B82F6';
    }
  };

  const bgColor = isDark ? 'bg-[#242424]' : 'bg-card';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const borderSecondary = isDark ? 'border-[#333333]' : 'border-border';

  const handleNameDoubleClick = () => {
    setIsEditing(true);
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNodeName(e.target.value);
    if (data.onNameChange) {
      data.onNameChange(id, e.target.value);
    }
  };

  const handleNameBlur = () => {
    setIsEditing(false);
  };

  const handleRunNode = () => {
    if (data.onRunNode) {
      data.onRunNode(id);
    }
  };

  const handleViewData = () => {
    if (data.onViewData) {
      data.onViewData(id);
    }
  };

  const handleToggleDisable = () => {
    if (data.onToggleDisable) {
      data.onToggleDisable(id);
    }
  };

  const handleDuplicate = () => {
    if (data.onDuplicate) {
      data.onDuplicate(id);
    }
  };

  const handleDelete = () => {
    if (data.onDelete) {
      data.onDelete(id);
    }
  };

  const handleAddNodeAndConnect = (nodeData: any) => {
    console.log('CustomNode: handleAddNodeAndConnect called', id, nodeData);
    if (data.onAddAndConnect) {
      data.onAddAndConnect(id, nodeData);
    }
    // 드롭다운을 열린 상태로 유지
  };

  return (
    <div 
      className={isDisabled ? 'opacity-50' : ''}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div 
        className={`${bgColor} rounded-lg border-2 min-w-[200px] max-w-[280px] transition-all ${getStatusColor()} ${
          data.status === 'running' ? 'animate-pulse' : ''
        }`}
      >
        <Handle
          type="target"
          position={Position.Left}
          className="!w-3 !h-3 !border-2"
          style={{ 
            background: getPortColor(),
            borderColor: getPortColor(),
          }}
        />

        {/* Node Header */}
        <div className={`px-4 py-3 border-b ${borderSecondary}`}>
          <div className="flex items-center gap-2">
            <div className="text-[#00AEEF]">
              <IconComponent className="w-4 h-4" />
            </div>
            
            {isEditing ? (
              <input
                type="text"
                value={nodeName}
                onChange={handleNameChange}
                onBlur={handleNameBlur}
                onKeyDown={(e) => e.key === 'Enter' && handleNameBlur()}
                className={`flex-1 bg-transparent border-b ${borderSecondary} outline-none ${textPrimary} text-sm`}
                autoFocus
              />
            ) : (
              <div 
                className={`flex-1 ${textPrimary} text-sm cursor-text`}
                onDoubleClick={handleNameDoubleClick}
              >
                {nodeName}
              </div>
            )}

            {isDisabled && (
              <Pause className="w-3 h-3 text-[#A0A0A0]" />
            )}
            
            {data.status === 'error' && (
              <AlertCircle className="w-4 h-4 text-[#F87171]" />
            )}

            {/* Action Buttons (visible on hover) */}
            {(isHovered || selected) && !isEditing && (
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={handleRunNode}
                  title="개별 실행"
                >
                  <Play className="w-3 h-3" />
                </Button>
                
                {data.status === 'completed' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={handleViewData}
                    title="결과 보기"
                  >
                    <FileText className="w-3 h-3" />
                  </Button>
                )}

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                    >
                      <MoreVertical className="w-3 h-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent 
                    className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}
                    align="end"
                  >
                    <DropdownMenuItem 
                      className={isDark ? 'hover:bg-[#333333]' : ''}
                      onClick={handleToggleDisable}
                    >
                      <Pause className="w-4 h-4 mr-2" />
                      {isDisabled ? '활성화' : '비활성화'}
                    </DropdownMenuItem>
                    <DropdownMenuItem className={isDark ? 'hover:bg-[#333333]' : ''}>
                      <Palette className="w-4 h-4 mr-2" />
                      색상 변경
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className={isDark ? 'hover:bg-[#333333]' : ''}
                      onClick={handleDuplicate}
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      복제
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className={isDark ? 'bg-[#404040]' : ''} />
                    <DropdownMenuItem 
                      className={`text-red-500 ${isDark ? 'hover:bg-[#333333]' : ''}`}
                      onClick={handleDelete}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      삭제
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>
        </div>

        {/* Node Body */}
        <div className="px-4 py-3">
          {/* Core Parameter Summary */}
          {data.parameterSummary && (
            <div className={`${textSecondary} text-xs mb-2`}>
              {data.parameterSummary}
            </div>
          )}

          {/* Status & Result Preview */}
          {data.status && data.status !== 'idle' && (
            <div className={`${textSecondary} text-xs mt-2 border-t ${borderSecondary} pt-2`}>
              상태: <span className={`
                ${data.status === 'running' ? 'text-[#3B82F6]' : ''}
                ${data.status === 'completed' ? 'text-[#4ADE80]' : ''}
                ${data.status === 'error' ? 'text-[#F87171]' : ''}
              `}>
                {data.status === 'running' ? '실행 중' : data.status === 'completed' ? '완료' : '오류'}
              </span>
            </div>
          )}

          {data.status === 'completed' && data.resultPreview && (
            <div className={`${textSecondary} text-xs mt-2`}>
              {data.resultPreview}
            </div>
          )}
        </div>

        {/* Right side connection point */}
        <div className="absolute -right-3 top-4">
          {/* Hidden Handle for ReactFlow connections */}
          <Handle
            type="source"
            position={Position.Right}
            className="!w-3 !h-3 !border-2 !opacity-0"
            style={{ 
              background: getPortColor(),
              borderColor: getPortColor(),
            }}
          />
          
          {/* Add Node Button - always visible as connection point */}
          <DropdownMenu open={showNodeMenu} onOpenChange={setShowNodeMenu}>
            <DropdownMenuTrigger asChild>
              <button
                className="w-6 h-6 bg-[#00AEEF] rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-lg z-10 relative"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowNodeMenu(!showNodeMenu);
                }}
              >
                <Plus className="w-3.5 h-3.5 text-white" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              className={`${isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''} max-h-[300px] overflow-y-auto`}
              align="start"
              side="right"
              onCloseAutoFocus={(e) => e.preventDefault()}
            >
              <DropdownMenuLabel className={isDark ? 'text-[#E0E0E0]' : ''}>
                연결할 노드 선택
              </DropdownMenuLabel>
              <DropdownMenuSeparator className={isDark ? 'bg-[#404040]' : ''} />
              {availableNodes.map((node, idx) => {
                const NodeIcon = iconMap[node.icon] || Settings2;
                return (
                  <DropdownMenuItem
                    key={idx}
                    className={`${isDark ? 'hover:bg-[#333333]' : ''} cursor-pointer`}
                    onSelect={(e) => {
                      e.preventDefault();
                      handleAddNodeAndConnect(node);
                    }}
                  >
                    <NodeIcon className="w-4 h-4 mr-2 text-[#00AEEF]" />
                    {node.label}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {selected && (
        <div className="nodrag">
          <NodeParameters 
            nodeLabel={nodeName} 
            isDark={isDark}
            isExpanded={isExpanded}
            onToggle={() => setIsExpanded(!isExpanded)}
          />
        </div>
      )}
    </div>
  );
}
