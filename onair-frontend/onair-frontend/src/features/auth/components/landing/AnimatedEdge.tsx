import { memo } from 'react';
import { getBezierPath } from 'reactflow';
import type { EdgeProps } from 'reactflow';

/**
 * ReactFlow 커스텀 엣지 - 애니메이션 그라데이션 선
 * framer-motion 제거, CSS 애니메이션으로 대체
 */
function AnimatedEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  data,
}: EdgeProps) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const gradient = data?.gradient || 'lineGradient1';

  return (
    <g>
      <defs>
        <linearGradient id="lineGradient1" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.6" />
          <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id="lineGradient2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.6" />
          <stop offset="50%" stopColor="#10B981" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.6" />
        </linearGradient>
      </defs>

      {/* Base path */}
      <path
        id={id}
        style={style}
        className="react-flow__edge-path"
        d={edgePath}
        fill="none"
        stroke={`url(#${gradient})`}
        strokeWidth={3.75}
        opacity={0.4}
      />
      
      {/* Animated dashed path */}
      <path
        d={edgePath}
        fill="none"
        stroke={`url(#${gradient})`}
        strokeWidth={3.75}
        strokeDasharray="15 15"
        style={{
          animation: 'edgeAnimation 2s linear infinite',
        }}
      />
      
      <style>
        {`
          @keyframes edgeAnimation {
            from {
              strokeDashoffset: 0;
            }
            to {
              strokeDashoffset: -30;
            }
          }
        `}
      </style>
    </g>
  );
}

export default memo(AnimatedEdge);

