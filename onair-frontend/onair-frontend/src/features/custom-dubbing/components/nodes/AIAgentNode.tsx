import { memo, useState } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import {
  Mic,
  Type,
  Languages,
  Volume2,
  BarChart3,
  FileOutput,
  Wand2,
  Settings2,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';

import type { NodeData, PortDefinition } from '../../types/workflow.types';
import { InlineNodeParameters } from './InlineNodeParameters';

interface AIAgentNodeData extends NodeData {
  id: string;
  inputs: PortDefinition[];
  outputs: PortDefinition[];
  description: string;
}

interface AIAgentNodeProps extends NodeProps {
  data: AIAgentNodeData;
}

export const AIAgentNode = memo(({ id, data, selected }: AIAgentNodeProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedLabel, setEditedLabel] = useState(data.label);

  const handleLabelSave = () => {
    if (data.onNameChange && editedLabel.trim()) {
      data.onNameChange(data.id || '', editedLabel.trim());
    }
    setIsEditing(false);
  };

  const handleLabelCancel = () => {
    setEditedLabel(data.label);
    setIsEditing(false);
  };

  const getIcon = (iconName: string) => {
    const icons: Record<string, any> = {
      mic: Mic,
      type: Type,
      languages: Languages,
      volume2: Volume2,
      barchart3: BarChart3,
      fileoutput: FileOutput,
      wand2: Wand2,
    };
    const IconComponent = icons[iconName] || Settings2;
    return <IconComponent className="w-5 h-5" />;
  };

  const getStatusIcon = () => {
    switch (data.status) {
      case 'running':
        return <Loader2 className="w-4 h-4 animate-spin text-[#00AEEF]" />;
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return null; // 기본 상태에서는 아이콘 숨김
    }
  };

  const getCategoryColor = () => {
    switch (data.category) {
      case 'input':
      case 'preprocessing':
        return '#3B82F6'; // 파랑
      case 'generation':
        return '#10B981'; // 초록
      case 'evaluation':
        return '#8B5CF6'; // 보라
      case 'output':
        return '#F59E0B'; // 주황
      default:
        return '#6B7280'; // Gray
    }
  };

  const getCategoryGlow = () => {
    switch (data.category) {
      case 'input':
      case 'preprocessing':
        return 'rgba(59, 130, 246, 0.3)'; // 파랑 glow
      case 'generation':
        return 'rgba(16, 185, 129, 0.3)'; // 초록 glow
      case 'evaluation':
        return 'rgba(139, 92, 246, 0.3)'; // 보라 glow
      case 'output':
        return 'rgba(245, 158, 11, 0.3)'; // 주황 glow
      default:
        return 'rgba(107, 114, 128, 0.3)'; // Gray glow
    }
  };

  const textPrimary = data.isDark ? 'text-[#E0E0E0]' : 'text-gray-900';
  const textSecondary = data.isDark ? 'text-[#A0A0A0]' : 'text-gray-600';

  return (
    <div
      className={`relative rounded-xl p-4 min-w-[220px] max-w-[280px] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl ${
        data.isDark ? 'bg-[#242424]' : 'bg-white'
      } ${
        selected ? 'border-2 border-[#00AEEF] shadow-[0_0_0_3px_rgba(0,174,239,0.1),0_8px_16px_-4px_rgba(0,0,0,0.2)]' :
        data.disabled ? 'border-[1.5px] border-dashed border-[#9CA3AF]' :
        'border-[1.5px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-1px_rgba(0,0,0,0.06)]'
      }`}
      style={{
        borderColor: selected 
          ? '#00AEEF' 
          : data.status === 'running' 
            ? getCategoryColor()
            : data.isDark ? '#333333' : '#E5E5E5',
        boxShadow: data.status === 'running'
          ? `0 0 20px ${getCategoryGlow()}, 0 8px 16px -4px rgba(0, 0, 0, 0.2)`
          : selected
            ? '0 0 0 3px rgba(0, 174, 239, 0.1), 0 8px 16px -4px rgba(0, 0, 0, 0.2)'
            : '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      }}
    >
      {/* Category indicator */}
      <div 
        className="absolute top-0 left-0 w-full rounded-t-lg"
        style={{ 
          backgroundColor: getCategoryColor(),
          height: '3px',
        }}
      />

      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div 
            style={{ 
              color: getCategoryColor(),
              animation: data.status === 'running' ? 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' : 'none',
            }}
          >
            {getIcon(data.icon)}
          </div>
          {isEditing ? (
            <input
              type="text"
              value={editedLabel}
              onChange={(e) => setEditedLabel(e.target.value)}
              onBlur={handleLabelSave}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleLabelSave();
                if (e.key === 'Escape') handleLabelCancel();
              }}
              className={`bg-transparent border-b border-[#00AEEF] outline-none text-sm font-medium ${textPrimary}`}
              autoFocus
            />
          ) : (
            <span
              className={`text-sm font-medium ${textPrimary} truncate max-w-[120px]`}
              onDoubleClick={() => setIsEditing(true)}
            >
              {data.label}
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-1">
          {/* 개별 노드 실행 버튼 - 기본 상태에서는 숨김, 에러/완료 상태만 표시 */}
          {data.status === 'error' || data.status === 'completed' ? (
            getStatusIcon()
          ) : data.status === 'running' ? (
            getStatusIcon()
          ) : null}
          {/* 임시 비활성화: 케밥 메뉴 및 관련 기능 */}
          {/*
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 opacity-60 hover:opacity-100"
              >
                <MoreHorizontal className="w-3 h-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              className={data.isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}
              align="end"
            >
              ...
            </DropdownMenuContent>
          </DropdownMenu>
          */}
        </div>
      </div>

      {/* Status indicator */}
      {data.status === 'running' && (
        <div 
          className="absolute top-2 right-2 w-2 h-2 rounded-full animate-pulse"
          style={{ 
            backgroundColor: getCategoryColor(),
            boxShadow: `0 0 8px ${getCategoryGlow()}`,
          }}
        />
      )}

      {/* Result preview - 숨김 처리 */}
      {/* {data.resultPreview && (
        <div className={`text-xs ${textSecondary} bg-green-500/10 border border-green-500/20 rounded p-2 mb-3`}>
          <span className="text-green-600 font-medium">결과: </span>
          {data.resultPreview}
        </div>
      )} */}

      {/* Input handles */}
      {(data.inputs || []).map((input, index) => {
        const isHighlighted = data.highlightedPorts?.includes(input.id);
        return (
          <Handle
            key={`input-${input.id}`}
            type="target"
            position={Position.Left}
            id={input.id}
            style={{
              top: 60 + index * 20,
              backgroundColor: isHighlighted
                ? '#10B981'
                : input.required ? '#00AEEF' : '#6B7280',
              border: isHighlighted
                ? '3px solid #34D399'
                : '2px solid white',
              width: isHighlighted ? '16px' : '12px',
              height: isHighlighted ? '16px' : '12px',
              transition: 'all 0.2s ease',
              boxShadow: isHighlighted ? '0 0 12px rgba(16, 185, 129, 0.6)' : undefined,
            }}
            title={`${input.label} (${input.type})`}
          />
        );
      })}

      {/* Output handles */}
      {(data.outputs || []).map((output, index) => {
        const isHighlighted = data.highlightedPorts?.includes(output.id);
        return (
          <Handle
            key={`output-${output.id}`}
            type="source"
            position={Position.Right}
            id={output.id}
            style={{
              top: 60 + index * 20,
              backgroundColor: isHighlighted ? '#10B981' : '#00AEEF',
              border: isHighlighted
                ? '3px solid #34D399'
                : '2px solid white',
              width: isHighlighted ? '16px' : '12px',
              height: isHighlighted ? '16px' : '12px',
              transition: 'all 0.2s ease',
              boxShadow: isHighlighted ? '0 0 12px rgba(16, 185, 129, 0.6)' : undefined,
            }}
            title={`${output.label} (${output.type})`}
          />
        );
      })}

      {/* Port labels */}
      <div className="absolute left-4 top-14 space-y-3">
        {(data.inputs || []).map((input) => (
          <div key={`input-label-${input.id}`} className={`text-xs ${textSecondary}`}>
            {input.label}
          </div>
        ))}
      </div>

      <div className="absolute right-4 top-14 space-y-3 text-right">
        {(data.outputs || []).map((output) => (
          <div key={`output-label-${output.id}`} className={`text-xs ${textSecondary}`}>
            {output.label}
          </div>
        ))}
      </div>

      {/* Disabled overlay */}
      {data.disabled && (
        <div className="absolute inset-0 bg-black/30 rounded-lg flex items-center justify-center">
          <span className="text-white text-sm font-medium">비활성화됨</span>
        </div>
      )}

      {selected && (
        <InlineNodeParameters
          nodeId={id}
          agentType={data.agentType}
          isDark={Boolean(data.isDark)}
          config={data.config}
          onConfigChange={data.onConfigChange}
        />
      )}
    </div>
  );
});

AIAgentNode.displayName = 'AIAgentNode';
