import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import type { LucideIcon } from 'lucide-react';

/**
 * Landing Flow Node 데이터 타입
 */
export interface LandingFlowNodeData {
  icon: LucideIcon;
  label: string;
  type: 'input' | 'output' | 'processing' | 'generation';
  color: string;
  delay: number;
}

/**
 * ReactFlow 커스텀 노드 - AI 에이전트 노드
 * framer-motion 제거, CSS transition으로 대체
 */
function LandingFlowNode({ data }: NodeProps<LandingFlowNodeData>) {
  const Icon = data.icon;
  
  // 색상 맵핑 (Tailwind safe 색상 사용)
  const colorMap: Record<string, { gradient: string; border: string; handle: string }> = {
    purple: {
      gradient: 'from-purple-500 to-purple-600',
      border: 'border-purple-200',
      handle: '!bg-purple-500',
    },
    blue: {
      gradient: 'from-blue-500 to-blue-600',
      border: 'border-blue-200',
      handle: '!bg-blue-500',
    },
    green: {
      gradient: 'from-green-500 to-green-600',
      border: 'border-green-200',
      handle: '!bg-green-500',
    },
  };

  const colors = colorMap[data.color] || colorMap.blue;
  
  return (
    <div className="relative">
      {/* Handles */}
      {data.type !== 'input' && (
        <Handle 
          type="target" 
          position={Position.Left} 
          className={`${colors.handle} !w-3 !h-3 !border-2 !border-white !shadow-lg`}
          style={{ left: -6 }}
        />
      )}
      {data.type !== 'output' && (
        <Handle 
          type="source" 
          position={Position.Right} 
          className={`${colors.handle} !w-3 !h-3 !border-2 !border-white !shadow-lg`}
          style={{ right: -6 }}
        />
      )}

      {/* Node Card */}
      <div className={`bg-white rounded-2xl border-2 ${colors.border} shadow-xl hover:shadow-2xl transition-all duration-300 p-5 w-[140px]`}>
        <div className="flex flex-col items-center gap-3">
          <div className={`w-14 h-14 bg-gradient-to-br ${colors.gradient} rounded-xl flex items-center justify-center shadow-lg`}>
            <Icon className="w-7 h-7 text-white" strokeWidth={2.5} />
          </div>
          <p className="text-center text-gray-900 text-sm font-bold leading-tight tracking-tight">
            {data.label}
          </p>
        </div>
      </div>
    </div>
  );
}

export default memo(LandingFlowNode);

