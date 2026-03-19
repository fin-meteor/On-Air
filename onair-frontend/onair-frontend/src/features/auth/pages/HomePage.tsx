import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui/button';
import { 
  Zap, 
  Sparkles, 
  BarChart3,
  Layers,
  Brain,
  Mic2,
  FileAudio,
  ArrowRight
} from 'lucide-react';
import ReactFlow, { 
  Background, 
  useNodesState,
  useEdgesState,
  ConnectionLineType,
} from 'reactflow';
import type { Node, Edge } from 'reactflow';
import 'reactflow/dist/style.css';
import LandingFlowNode from '../components/landing/LandingFlowNode';
import AnimatedEdge from '../components/landing/AnimatedEdge';

/**
 * 랜딩 페이지
 * 
 * AI 더빙 워크플로우 플랫폼 소개
 */

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'landingNode',
    position: { x: 50, y: 200 },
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
    position: { x: 250, y: 100 },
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
    position: { x: 250, y: 250 },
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
    position: { x: 450, y: 150 },
    data: { 
      icon: Mic2, 
      label: 'AI 음성 합성', 
      type: 'generation',
      color: 'green',
      delay: 1.1
    },
  },
  {
    id: '5',
    type: 'landingNode',
    position: { x: 650, y: 200 },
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
  { id: 'e1-2', source: '1', target: '2', type: 'animated' },
  { id: 'e1-3', source: '1', target: '3', type: 'animated' },
  { id: 'e2-4', source: '2', target: '4', type: 'animated' },
  { id: 'e3-4', source: '3', target: '4', type: 'animated' },
  { id: 'e4-5', source: '4', target: '5', type: 'animated' },
];

export function HomePage() {
  const navigate = useNavigate();
  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  // useMemo로 nodeTypes와 edgeTypes를 메모이제이션
  const nodeTypes = useMemo(() => ({
    landingNode: LandingFlowNode,
  }), []);

  const edgeTypes = useMemo(() => ({
    animated: AnimatedEdge,
  }), []);

  const handleGetStarted = () => {
    navigate('/signup');
  };

  const handleLogin = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">ON-AIR</span>
          </div>
          
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              onClick={handleLogin}
            >
              로그인
            </Button>
            <Button 
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
              onClick={handleGetStarted}
            >
              시작하기
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-8">
        <div className="max-w-6xl mx-auto">
          {/* Hero Text */}
          <div className="text-center mb-16">
            <h1 className="text-6xl font-extrabold text-gray-900 mb-6">
              AI 더빙,<br />
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                새롭게 그리다
              </span>
            </h1>
            
            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
              에이전트 기반 AI 플랫폼으로 오디오 워크플로우를<br />
              시각적으로 설계하고 자동화하세요
            </p>

            {/* CTA Buttons */}
            <div className="flex items-center justify-center gap-4 mb-16">
              <Button
                size="lg"
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white h-12 px-8"
                onClick={handleGetStarted}
              >
                <Sparkles className="mr-2 w-5 h-5" />
                AI 더빙 시작하기
              </Button>
            </div>
          </div>

          {/* Workflow Visualization */}
          <div className="bg-white border-2 border-gray-200 rounded-2xl shadow-xl overflow-hidden" style={{ height: '450px' }}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              connectionLineType={ConnectionLineType.Bezier}
              fitView
              fitViewOptions={{ padding: 0.3 }}
              proOptions={{ hideAttribution: true }}
              nodesDraggable={false}
              nodesConnectable={false}
              elementsSelectable={false}
              panOnDrag={false}
              zoomOnScroll={false}
              zoomOnPinch={false}
              className="bg-gradient-to-br from-gray-50 to-white"
            >
              <Background color="#e5e7eb" gap={20} size={1} />
            </ReactFlow>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-8 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">
            강력한 AI 에이전트 플랫폼
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Layers,
                title: '직관적인 워크플로우',
                description: '드래그 앤 드롭으로 AI 에이전트를 연결하고 자동화된 더빙 파이프라인을 구축하세요'
              },
              {
                icon: Brain,
                title: '지능형 AI 에이전트',
                description: '음원 분리, STT, 번역, 음성 합성 등 전문화된 AI 에이전트가 최적의 결과를 만듭니다'
              },
              {
                icon: BarChart3,
                title: '자동 품질 평가',
                description: 'AI가 자동으로 더빙 품질을 평가하고 최고의 결과물을 선정합니다'
              },
            ].map((feature, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-xl p-8 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-8 bg-gradient-to-b from-white to-purple-50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Ready to Design<br />Your Sound?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            당신의 사운드를 디자인할 준비가 되셨나요?
          </p>
          <Button
            size="lg"
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white h-14 px-12 text-lg"
            onClick={handleGetStarted}
          >
            AI 더빙 생성하기
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-8 px-8 bg-white">
        <div className="max-w-7xl mx-auto text-center text-gray-500">
          <p>© 2025 ON-AIR. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}