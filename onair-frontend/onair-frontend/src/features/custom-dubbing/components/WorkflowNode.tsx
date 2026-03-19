import { memo, useCallback, useMemo } from 'react';
import { useNodeState } from '@/shared/hooks/useNodeState';
import { useRenderCount, useWhyDidYouUpdate } from '@/shared/utils/performanceMonitor';
import type { NodeStateMessage } from '@/shared/websocket/WebSocketManager';

interface WorkflowNodeProps {
  id: string;
  data: {
    label: string;
    type: string;
    config?: Record<string, any>;
  };
  selected?: boolean;
  onNodeClick?: (nodeId: string) => void;
  onConfigChange?: (nodeId: string, config: Record<string, any>) => void;
}

const WorkflowNode = memo<WorkflowNodeProps>(({ 
  id, 
  data, 
  selected = false, 
  onNodeClick, 
  onConfigChange 
}) => {
  const nodeState = useNodeState(id);
  
  // 성능 모니터링 - 개발 환경에서만 활성화
  useRenderCount(`WorkflowNode-${id}`);
  useWhyDidYouUpdate(`WorkflowNode-${id}`, { id, data, selected, onNodeClick, onConfigChange });

  // 콜백 함수 메모이제이션 - Constitution 원칙 IV 준수
  const handleClick = useCallback(() => {
    onNodeClick?.(id);
  }, [id, onNodeClick]);

  // 복잡한 계산 메모이제이션 - 성능 최적화
  const nodeStyle = useMemo(() => {
    const baseStyle: React.CSSProperties = {
      border: selected ? '2px solid #4F46E5' : '1px solid #E5E7EB',
      opacity: nodeState?.status === 'running' ? 0.8 : 1,
      transition: 'all 0.2s ease-in-out',
    };

    // 노드 상태별 배경색 계산
    const getBackgroundColor = (status?: NodeStateMessage['status']) => {
      switch (status) {
        case 'running': return '#FEF3C7'; // 실행 중 - 노란색
        case 'completed': return '#D1FAE5'; // 완료 - 녹색
        case 'error': return '#FEE2E2'; // 에러 - 빨간색
        default: return '#FFFFFF'; // 기본 - 흰색
      }
    };

    return {
      ...baseStyle,
      backgroundColor: getBackgroundColor(nodeState?.status),
    };
  }, [selected, nodeState?.status]);

  return (
    <div
      onClick={handleClick}
      className="p-4 rounded-lg shadow-md cursor-pointer hover:shadow-lg"
      style={nodeStyle}
    >
      <div className="font-semibold text-gray-900 mb-1">{data.label}</div>
      <div className="text-xs text-gray-500">{data.type}</div>
      
      {nodeState?.status && (
        <div className={`mt-2 text-xs font-medium ${
          nodeState.status === 'running' ? 'text-yellow-700' :
          nodeState.status === 'completed' ? 'text-green-700' :
          nodeState.status === 'error' ? 'text-red-700' :
          'text-gray-700'
        }`}>
          {nodeState.status === 'running' && '실행 중...'}
          {nodeState.status === 'completed' && '완료'}
          {nodeState.status === 'error' && '오류'}
        </div>
      )}
      
      {nodeState?.progress !== undefined && nodeState.progress > 0 && (
        <div className="mt-2">
          <div className="w-full bg-gray-200 rounded-full h-1.5">
            <div
              className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${nodeState.progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
});

WorkflowNode.displayName = 'WorkflowNode';

export default WorkflowNode;
