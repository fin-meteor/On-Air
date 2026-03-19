import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { motion } from 'motion/react';
import { LucideIcon } from 'lucide-react';

export interface LandingFlowNodeData {
  icon: LucideIcon;
  label: string;
  type: 'input' | 'output' | 'processing' | 'generation';
  color: string;
  delay: number;
}

function LandingFlowNode({ data }: NodeProps<LandingFlowNodeData>) {
  const Icon = data.icon;
  const isMainNode = data.type === 'input' || data.type === 'output';
  
  if (isMainNode) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.5, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, delay: data.delay }}
      >
        <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl p-9 shadow-2xl hover:scale-105 transition-transform overflow-hidden cursor-grab active:cursor-grabbing">
          {/* Animated gradient border */}
          <motion.div
            className="absolute inset-0 rounded-3xl"
            style={{
              background: data.type === 'input' 
                ? 'linear-gradient(90deg, #8B5CF6, #3B82F6, #8B5CF6)'
                : 'linear-gradient(90deg, #10B981, #3B82F6, #10B981)',
              backgroundSize: '200% 100%',
              padding: '3px',
            }}
            animate={{
              backgroundPosition: ['0% 0%', '100% 0%', '0% 0%'],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <div className="w-full h-full bg-white/95 rounded-3xl" />
          </motion.div>
          <div className="relative z-10">
            <div className={`w-24 h-24 bg-gradient-to-br ${
              data.type === 'input' 
                ? 'from-purple-500 to-purple-600' 
                : 'from-green-500 to-green-600'
            } rounded-2xl flex items-center justify-center mb-4`}>
              <Icon className="w-12 h-12 text-white" />
            </div>
            <p className="text-base text-gray-900" style={{ fontWeight: 600 }}>{data.label}</p>
          </div>
        </div>
        
        {data.type === 'input' && (
          <Handle type="source" position={Position.Right} className="!bg-purple-500 !w-4 !h-4 !border-2 !border-white" />
        )}
        {data.type === 'output' && (
          <Handle type="target" position={Position.Left} className="!bg-green-500 !w-4 !h-4 !border-2 !border-white" />
        )}
      </motion.div>
    );
  }
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: data.delay }}
    >
      <div className={`bg-white/95 backdrop-blur-xl border-3 ${
        data.type === 'processing' ? 'border-blue-300' : 'border-green-300'
      } rounded-2xl p-6 shadow-xl hover:scale-105 transition-transform cursor-grab active:cursor-grabbing`}>
        <div className="flex items-center gap-4">
          <div className={`w-18 h-18 bg-gradient-to-br from-${data.color}-500 to-${data.color}-600 rounded-xl flex items-center justify-center`}>
            <Icon className="w-9 h-9 text-white" />
          </div>
          <p className="text-sm text-gray-900 whitespace-nowrap" style={{ fontWeight: 600 }}>{data.label}</p>
        </div>
      </div>
      
      <Handle type="target" position={Position.Left} className="!bg-blue-400 !w-3 !h-3 !border-2 !border-white" />
      <Handle type="source" position={Position.Right} className="!bg-blue-400 !w-3 !h-3 !border-2 !border-white" />
    </motion.div>
  );
}

export default memo(LandingFlowNode);
