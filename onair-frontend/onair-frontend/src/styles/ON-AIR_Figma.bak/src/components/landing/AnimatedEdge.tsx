import { memo } from 'react';
import { EdgeProps, getBezierPath } from 'reactflow';
import { motion } from 'motion/react';

function AnimatedEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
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
      <motion.path
        id={id}
        style={style}
        className="react-flow__edge-path"
        d={edgePath}
        fill="none"
        stroke={`url(#${gradient})`}
        strokeWidth={3.75}
        opacity={0.4}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, delay: data?.delay || 0 }}
      />
      
      {/* Animated dashed path */}
      <motion.path
        d={edgePath}
        fill="none"
        stroke={`url(#${gradient})`}
        strokeWidth={3.75}
        strokeDasharray="15 15"
        initial={{ pathLength: 0, strokeDashoffset: 0 }}
        animate={{ 
          pathLength: 1,
          strokeDashoffset: -30,
        }}
        transition={{ 
          pathLength: { duration: 0.8, delay: data?.delay || 0 },
          strokeDashoffset: { 
            duration: 2, 
            repeat: Infinity, 
            ease: "linear",
            delay: (data?.delay || 0) + 0.8
          }
        }}
      />
    </g>
  );
}

export default memo(AnimatedEdge);
