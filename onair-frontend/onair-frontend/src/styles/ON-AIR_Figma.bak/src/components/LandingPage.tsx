import { useState, useCallback } from "react";
import { motion } from "motion/react";
import { Button } from "./ui/button";
import { 
  Zap, 
  Workflow, 
  Target, 
  Sparkles, 
  Clock, 
  DollarSign, 
  Activity, 
  BarChart3,
  Layers,
  Brain,
  Mic2,
  FileAudio,
  ArrowRight,
  Check,
  Languages
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import ReactFlow, { 
  Background, 
  Controls,
  Node,
  Edge,
  useNodesState,
  useEdgesState,
  ConnectionLineType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import LandingFlowNode from './landing/LandingFlowNode';
import AnimatedEdge from './landing/AnimatedEdge';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

const nodeTypes = {
  landingNode: LandingFlowNode,
};

const edgeTypes = {
  animated: AnimatedEdge,
};

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'landingNode',
    position: { x: 75, y: 375 },
    data: { 
      icon: FileAudio, 
      label: '오디오 입력', 
      type: 'input',
      color: 'purple',
      delay: 0.5
    },
  },
  {
    id: '2',
    type: 'landingNode',
    position: { x: 525, y: 150 },
    data: { 
      icon: Layers, 
      label: '음원 분리', 
      type: 'processing',
      color: 'blue',
      delay: 0.7
    },
  },
  {
    id: '3',
    type: 'landingNode',
    position: { x: 525, y: 375 },
    data: { 
      icon: Brain, 
      label: 'STT & 분석', 
      type: 'processing',
      color: 'blue',
      delay: 0.8
    },
  },
  {
    id: '4',
    type: 'landingNode',
    position: { x: 525, y: 600 },
    data: { 
      icon: Languages, 
      label: '번역', 
      type: 'processing',
      color: 'blue',
      delay: 0.9
    },
  },
  {
    id: '5',
    type: 'landingNode',
    position: { x: 975, y: 225 },
    data: { 
      icon: Mic2, 
      label: 'AI 음성 합성', 
      type: 'generation',
      color: 'green',
      delay: 1.1
    },
  },
  {
    id: '6',
    type: 'landingNode',
    position: { x: 975, y: 525 },
    data: { 
      icon: Activity, 
      label: '운율 생성', 
      type: 'generation',
      color: 'green',
      delay: 1.2
    },
  },
  {
    id: '7',
    type: 'landingNode',
    position: { x: 1425, y: 375 },
    data: { 
      icon: BarChart3, 
      label: '품질 평가', 
      type: 'output',
      color: 'green',
      delay: 1.4
    },
  },
];

const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2', type: 'animated', data: { delay: 0.6, gradient: 'lineGradient1' } },
  { id: 'e1-3', source: '1', target: '3', type: 'animated', data: { delay: 0.7, gradient: 'lineGradient1' } },
  { id: 'e1-4', source: '1', target: '4', type: 'animated', data: { delay: 0.8, gradient: 'lineGradient1' } },
  { id: 'e2-5', source: '2', target: '5', type: 'animated', data: { delay: 1.0, gradient: 'lineGradient1' } },
  { id: 'e3-5', source: '3', target: '5', type: 'animated', data: { delay: 1.1, gradient: 'lineGradient1' } },
  { id: 'e4-6', source: '4', target: '6', type: 'animated', data: { delay: 1.2, gradient: 'lineGradient1' } },
  { id: 'e5-7', source: '5', target: '7', type: 'animated', data: { delay: 1.4, gradient: 'lineGradient2' } },
  { id: 'e6-7', source: '6', target: '7', type: 'animated', data: { delay: 1.5, gradient: 'lineGradient2' } },
];

export function LandingPage({ onGetStarted, onLogin }: LandingPageProps) {
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div className="min-h-screen bg-white text-gray-900 overflow-hidden" style={{ fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif' }}>
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-2"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl text-gray-900" style={{ fontWeight: 700 }}>ON-AIR</span>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex items-center gap-3"
          >
            <Button 
              variant="ghost" 
              className="text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              onClick={onLogin}
            >
              로그인
            </Button>
            <Button 
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white border-0"
              onClick={onGetStarted}
            >
              AI 더빙 생성하기
            </Button>
          </motion.div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 px-6">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-purple-50 via-white to-white" />
          
          {/* Animated AI Voice Gradient Waves */}
          <div className="absolute inset-0">
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{
                  width: '200%',
                  height: '200%',
                  background: `radial-gradient(circle at 50% 50%, 
                    rgba(139, 92, 246, ${0.12 - i * 0.02}) 0%, 
                    rgba(59, 130, 246, ${0.08 - i * 0.015}) 30%, 
                    transparent 60%)`,
                  opacity: 0.6,
                }}
                animate={{
                  scale: [1, 1.2, 1],
                  rotate: [0, 180, 360],
                }}
                transition={{
                  duration: 15 + i * 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.8,
                }}
              />
            ))}
          </div>
          
          {/* Grid Pattern */}
          <div 
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.1) 1px, transparent 1px),
                               linear-gradient(90deg, rgba(0, 0, 0, 0.1) 1px, transparent 1px)`,
              backgroundSize: '50px 50px'
            }}
          />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-center max-w-7xl mx-auto"
          >
            <h1 className="text-7xl text-gray-900 mb-16" style={{ fontWeight: 800, lineHeight: 1.15 }}>
              AI 더빙,<br />
              새롭게 그리다.
            </h1>
            
            <p className="text-xl text-gray-600 mb-20 max-w-2xl mx-auto" style={{ fontWeight: 400, lineHeight: 1.8 }}>
              에이전트 기반 AI 플랫폼으로 오디오 워크플로우를<br />시각적으로 설계하고 자동화하세요.
            </p>
          </motion.div>

          {/* Animated Agent Workflow */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="relative mb-24 w-full"
          >
            {/* React Flow Agent Nodes with Connections */}
            <div className="relative h-[900px] bg-gradient-to-br from-purple-50/30 via-transparent to-blue-50/30 rounded-3xl overflow-hidden">
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                connectionLineType={ConnectionLineType.Bezier}
                fitView
                fitViewOptions={{ padding: 0.1, minZoom: 0.5, maxZoom: 1 }}
                defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
                proOptions={{ hideAttribution: true }}
                nodesDraggable={true}
                nodesConnectable={false}
                elementsSelectable={true}
                panOnDrag={false}
                zoomOnScroll={false}
                zoomOnPinch={false}
                preventScrolling={false}
                className="react-flow-landing"
              >
                <Background color="#e5e7eb" gap={16} size={1} className="opacity-20" />
              </ReactFlow>

              {/* Floating AI Voice Wave Animation */}
              <motion.div
                className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-32"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                transition={{ delay: 1.5 }}
              >
                <svg className="w-full h-full" viewBox="0 0 1000 100" preserveAspectRatio="none">
                  {[...Array(3)].map((_, i) => (
                    <motion.path
                      key={i}
                      d={`M 0 50 Q 250 ${20 + i * 10} 500 50 T 1000 50`}
                      fill="none"
                      stroke={`url(#waveGradient${i})`}
                      strokeWidth="3"
                      opacity={0.8 - i * 0.2}
                      animate={{
                        d: [
                          `M 0 50 Q 250 ${20 + i * 10} 500 50 T 1000 50`,
                          `M 0 50 Q 250 ${80 - i * 10} 500 50 T 1000 50`,
                          `M 0 50 Q 250 ${20 + i * 10} 500 50 T 1000 50`,
                        ],
                      }}
                      transition={{
                        duration: 3 + i,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                  ))}
                  <defs>
                    <linearGradient id="waveGradient0" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#8B5CF6" />
                      <stop offset="50%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#10B981" />
                    </linearGradient>
                    <linearGradient id="waveGradient1" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#10B981" />
                      <stop offset="50%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#8B5CF6" />
                    </linearGradient>
                    <linearGradient id="waveGradient2" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#8B5CF6" />
                    </linearGradient>
                  </defs>
                </svg>
              </motion.div>
            </div>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.6 }}
            className="flex items-center justify-center gap-4"
          >
            <Button
              size="lg"
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white border-0 px-8 py-6 text-lg shadow-xl"
              onClick={onGetStarted}
            >
              AI 더빙 생성하기
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-gray-300 text-gray-900 hover:bg-gray-100 px-8 py-6 text-lg"
              onClick={() => setIsVideoPlaying(!isVideoPlaying)}
            >
              데모 영상 보기
            </Button>
          </motion.div>
        </div>
      </section>



      {/* Feature 1: Visual Canvas */}
      <section className="relative py-40 px-6 border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-2xl">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1759752393975-7ca7b302fcc6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b3JrZmxvdyUyMGF1dG9tYXRpb24lMjBpbnRlcmZhY2V8ZW58MXx8fHwxNzYxODA1Njc3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                  alt="Workflow Canvas"
                  className="w-full h-auto"
                />
              </div>
              {/* Floating Badge */}
              <motion.div
                className="absolute -top-4 -right-4 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full px-6 py-3 shadow-lg"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <span className="text-white" style={{ fontWeight: 600 }}>드래그 & 드롭</span>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h2 className="text-5xl text-gray-900 mb-8" style={{ fontWeight: 700, lineHeight: 1.2 }}>
                당신의 워크플로우,<br />
                당신의 규칙대로.
              </h2>
              <p className="text-xl text-gray-600 mb-10" style={{ lineHeight: 1.8 }}>
                AI 에이전트를 드래그 앤 드롭으로 연결하세요.<br />당신이 바로 감독입니다.
              </p>
              <div className="space-y-4">
                {[
                  "직관적인 노드 기반 인터페이스",
                  "실시간 워크플로우 미리보기",
                  "무제한 커스터마이징"
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center">
                      <Check className="w-4 h-4 text-purple-600" />
                    </div>
                    <span className="text-gray-700" style={{ lineHeight: 1.6 }}>{feature}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Feature 2: Intelligent Agents */}
      <section className="relative py-40 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="order-2 md:order-1"
            >
              <h2 className="text-5xl text-gray-900 mb-8" style={{ fontWeight: 700, lineHeight: 1.2 }}>
                손끝에서 만나는<br />
                AI 전문가팀.
              </h2>
              <p className="text-xl text-gray-600 mb-10" style={{ lineHeight: 1.8 }}>
                전문화된 AI 에이전트가 최적의 결과를 만듭니다.
              </p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: FileAudio, label: "오디오 입력" },
                  { icon: Layers, label: "음원 분리" },
                  { icon: Brain, label: "STT & 번역" },
                  { icon: Mic2, label: "음성 합성" },
                  { icon: BarChart3, label: "품질 평가" },
                  { icon: Sparkles, label: "자동 최적화" }
                ].map((agent, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.1, duration: 0.4 }}
                    viewport={{ once: true }}
                    className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3 hover:border-purple-300 hover:shadow-md transition-all"
                  >
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center">
                      <agent.icon className="w-5 h-5 text-purple-600" />
                    </div>
                    <span className="text-sm text-gray-900">{agent.label}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="relative order-1 md:order-2"
            >
              <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-2xl">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1668714341253-81139e265a19?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMGRhcmslMjB0ZWNobm9sb2d5fGVufDF8fHx8MTc2MTcyODIzMXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                  alt="AI Agents"
                  className="w-full h-auto"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Feature 3: Automated QA */}
      <section className="relative py-40 px-6 border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-2xl bg-gray-50 p-8">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1665701104977-0f79d7501f42?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdWRpbyUyMHdhdmVmb3JtJTIwc3R1ZGlvfGVufDF8fHx8MTc2MTgwNTY3N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                  alt="Quality Assurance"
                  className="w-full h-auto rounded-lg"
                />
                {/* Simulated Score Overlay */}
                <div className="absolute top-16 right-16 bg-white/95 backdrop-blur-sm border border-green-300 rounded-xl p-6 shadow-xl">
                  <div className="text-center">
                    <div className="text-5xl mb-2" style={{ fontWeight: 700 }}>
                      <span className="text-green-600">95</span>
                      <span className="text-gray-400">/100</span>
                    </div>
                    <p className="text-sm text-gray-600">품질 점수</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h2 className="text-5xl text-gray-900 mb-8" style={{ fontWeight: 700, lineHeight: 1.2 }}>
                추측이 아닌,<br />
                데이터 기반의 결정.
              </h2>
              <p className="text-xl text-gray-600 mb-10" style={{ lineHeight: 1.8 }}>
                AI 평가 에이전트가 자동으로 품질을 분석하고<br />최고의 결과물을 선정합니다.
              </p>
              <div className="space-y-4">
                {[
                  "AI 기반 자동 품질 평가",
                  "원본 대비 유사도 분석",
                  "레이더 차트로 한눈에 보는 성능"
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                      <Check className="w-4 h-4 text-green-600" />
                    </div>
                    <span className="text-gray-700" style={{ lineHeight: 1.6 }}>{feature}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="relative py-40 px-6 border-t border-gray-200 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-6xl text-gray-900 mb-10" style={{ fontWeight: 800, lineHeight: 1.15 }}>
              Ready to Design<br />Your Sound?
            </h2>
            <p className="text-xl text-gray-600 mb-16" style={{ lineHeight: 1.8 }}>
              당신의 사운드를 디자인할 준비가 되셨나요?
            </p>
            <Button
              size="lg"
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white border-0 px-12 py-8 text-xl shadow-2xl"
              onClick={onGetStarted}
            >
              AI 더빙 생성하기
              <ArrowRight className="ml-3 w-6 h-6" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-12 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto text-center text-gray-500">
          <p>© 2025 ON-AIR. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
