import React, { useState } from 'react';
import type { Node } from 'reactflow';
import { 
  Search, 
  Mic, 
  Type, 
  Languages, 
  Volume2, 
  BarChart3,
  FileOutput,
  Wand2,
  Settings2,
  ChevronDown,
  ChevronRight,
  Info,
  Code,
  Table as TableIcon
} from 'lucide-react';
import { Input } from '../ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Textarea } from '../ui/textarea';
import { ScrollArea } from '../ui/scroll-area';
import { Button } from '../ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip';

interface LeftSidebarProps {
  selectedNode: Node | null;
  onAddNode: (nodeData: any) => void;
  isDark: boolean;
  dataViewNode?: { id: string; label: string; inputData?: any; outputData?: any } | null;
}

const nodeLibrary = {
  입력: [
    { 
      label: '오디오 입력', 
      icon: 'mic', 
      category: 'input',
      description: '로컬 컴퓨터에서 오디오 또는 비디오 파일을 불러오는 시작 노드입니다. 지원 형식: mp3, wav, mp4, mov.'
    },
    { 
      label: '스크립트 입력', 
      icon: 'type', 
      category: 'input',
      description: '텍스트 스크립트를 직접 입력하거나 파일로 불러올 수 있는 노드입니다.'
    },
  ],
  전처리: [
    { 
      label: '음성-텍스트 변환', 
      icon: 'type', 
      category: 'preprocessing',
      description: '깨끗한 음성을 텍스트 스크립트로 변환합니다. 단어별 시간 정보(타임스탬프)도 함께 생성됩니다.'
    },
    { 
      label: '음원 분리', 
      icon: 'wand2', 
      category: 'preprocessing',
      description: '오디오에서 배경음악(Demucs)과 잔존 노이즈(CRISP)를 제거하여 깨끗한 목소리만 추출합니다.'
    },
    { 
      label: '운율 분석', 
      icon: 'volume2', 
      category: 'preprocessing',
      description: '원본 음성의 운율(리듬, 억양, 속도)을 분석하여 데이터로 추출합니다.'
    },
  ],
  생성: [
    { 
      label: '번역 에이전트', 
      icon: 'languages', 
      category: 'generation',
      description: '입력된 텍스트를 지정된 언어로 번역합니다. 다양한 모델과 스타일을 선택하여 번역의 뉘앙스를 조절할 수 있습니다.'
    },
    { 
      label: '음성 합성', 
      icon: 'volume2', 
      category: 'generation',
      description: '텍스트와 운율 정보를 바탕으로 실제 더빙 음성을 생성합니다.'
    },
    { 
      label: '운율 생성', 
      icon: 'wand2', 
      category: 'generation',
      description: '번역된 텍스트에 맞는 자연스러운 운율을 생성합니다.'
    },
  ],
  평가: [
    { 
      label: '유사도 평가', 
      icon: 'barchart3', 
      category: 'evaluation',
      description: '생성된 더빙 음성이 원본 음성의 운율(리듬, 속도 등)과 얼마나 유사한지 점수로 평가합니다.'
    },
    { 
      label: '품질 평가', 
      icon: 'barchart3', 
      category: 'evaluation',
      description: '더빙 음성 자체의 절대적인 품질을 평가합니다. 음질(MOS)과 발음 정확도(WER) 점수를 제공합니다.'
    },
    { 
      label: '리뷰 에이전트', 
      icon: 'barchart3', 
      category: 'evaluation',
      description: '여러 평가 에이전트로부터 수집된 정량적 데이터를 LLM을 활용하여 종합 분석하고, 인간이 이해하기 쉬운 요약 리포트와 개선 피드백을 생성합니다.'
    },
  ],
  출력: [
    { 
      label: '오디오 내보내기', 
      icon: 'fileoutput', 
      category: 'output',
      description: '생성된 더빙 오디오를 다양한 형식으로 내보냅니다.'
    },
    { 
      label: '리포트 생성', 
      icon: 'fileoutput', 
      category: 'output',
      description: '워크플로우 실행 결과와 평가 지표를 종합한 리포트를 생성합니다.'
    },
  ],
};

export function LeftSidebar({ selectedNode, onAddNode, isDark, dataViewNode }: LeftSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['입력', '전처리', '생성']);
  const [dataTab, setDataTab] = useState<'input' | 'output'>('output');
  const [viewMode, setViewMode] = useState<'json' | 'table'>('json');

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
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
    return <IconComponent className="w-4 h-4" />;
  };

  const bgColor = isDark ? 'bg-[#121212]' : 'bg-background';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const tabBg = isDark ? 'bg-[#1A1A1A]' : 'bg-muted/30';
  const surfaceBg = isDark ? 'bg-[#1A1A1A]' : 'bg-muted/50';
  const surfaceBgHover = isDark ? 'hover:bg-[#242424]' : 'hover:bg-muted';
  const inputBg = isDark ? 'bg-[#242424]' : 'bg-background';
  const inputBorder = isDark ? 'border-[#333333]' : 'border-input';
  const codeBg = isDark ? 'bg-[#1E1E1E]' : 'bg-muted/30';

  // Mock data for demonstration
  const mockInputData = {
    audioFile: 'input_audio.mp3',
    duration: '2:45',
    sampleRate: 44100,
    channels: 2
  };

  const mockOutputData = {
    text: '안녕하세요, 여러분! 오늘은 정말 멋진 날씨네요.',
    confidence: 0.96,
    words: [
      { word: '안녕하세요', start: 0.0, end: 0.8 },
      { word: '여러분', start: 0.9, end: 1.3 },
      { word: '오늘은', start: 1.4, end: 1.9 },
      { word: '정말', start: 2.0, end: 2.4 },
      { word: '멋진', start: 2.5, end: 2.9 },
      { word: '날씨네요', start: 3.0, end: 3.8 }
    ]
  };

  return (
    <div className={`w-80 ${bgColor} border-r ${borderColor} flex flex-col`}>
      <Tabs defaultValue="library" className="flex-1 flex flex-col">
        <TabsList className={`${tabBg} border-b ${borderColor} rounded-none w-full justify-start h-12 p-0`}>
          <TabsTrigger 
            value="library" 
            className={`data-[state=active]:${isDark ? 'bg-[#242424]' : 'bg-background'} data-[state=active]:text-[#00AEEF] ${textSecondary} rounded-none border-b-2 border-transparent data-[state=active]:border-[#00AEEF] h-full px-4 text-sm`}
          >
            노드 라이브러리
          </TabsTrigger>
          <TabsTrigger 
            value="dataview" 
            className={`data-[state=active]:${isDark ? 'bg-[#242424]' : 'bg-background'} data-[state=active]:text-[#00AEEF] ${textSecondary} rounded-none border-b-2 border-transparent data-[state=active]:border-[#00AEEF] h-full px-4 text-sm`}
          >
            데이터 뷰
          </TabsTrigger>
        </TabsList>

        <TabsContent value="library" className="flex-1 mt-0 p-4">
          <div className="mb-4">
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${textSecondary}`} />
              <Input
                placeholder="노드 검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`pl-10 ${inputBg} ${inputBorder} ${textPrimary} placeholder:${isDark ? 'text-[#666666]' : 'text-muted-foreground'} focus:border-[#00AEEF]`}
              />
            </div>
          </div>

          <ScrollArea className="h-[calc(100vh-180px)]">
            <div className="space-y-2">
              {Object.entries(nodeLibrary).map(([category, nodes]) => (
                <div key={category} className={`border ${borderColor} rounded ${surfaceBg}`}>
                  <button
                    onClick={() => toggleCategory(category)}
                    className={`w-full px-3 py-2 flex items-center justify-between ${surfaceBgHover} transition-colors`}
                  >
                    <span className={textPrimary}>{category}</span>
                    {expandedCategories.includes(category) ? (
                      <ChevronDown className={`w-4 h-4 ${textSecondary}`} />
                    ) : (
                      <ChevronRight className={`w-4 h-4 ${textSecondary}`} />
                    )}
                  </button>
                  
                  {expandedCategories.includes(category) && (
                    <div className="px-2 pb-2 space-y-1">
                      {nodes.map((node) => (
                        <div
                          key={node.label}
                          className={`w-full px-3 py-2 flex items-center gap-3 ${surfaceBgHover} rounded transition-colors group`}
                        >
                          <button
                            onClick={() => onAddNode(node)}
                            className="flex items-center gap-3 flex-1 text-left"
                          >
                            <div className="text-[#00AEEF]">
                              {getIcon(node.icon)}
                            </div>
                            <span className={`${textPrimary} group-hover:text-[#00AEEF] text-sm`}>
                              {node.label}
                            </span>
                          </button>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button className={`${textSecondary} hover:text-[#00AEEF] p-1`}>
                                  <Info className="w-3.5 h-3.5" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent 
                                side="right" 
                                className={`max-w-xs ${isDark ? 'bg-[#2A2A2A] border-[#333333] text-[#E0E0E0]' : ''}`}
                              >
                                <p className="text-xs">{node.description}</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="dataview" className="flex-1 mt-0 p-4">
          {dataViewNode ? (
            <div className="space-y-4">
              <div>
                <h3 className={`${textPrimary} mb-2`}>{dataViewNode.label}</h3>
                <p className={`${textSecondary} text-xs`}>실행 결과 데이터</p>
              </div>

              <div className="flex items-center justify-between">
                <Tabs
                  value={dataTab}
                  onValueChange={(value: 'input' | 'output') => setDataTab(value)}
                  className="w-full"
                >
                  <TabsList className={`${surfaceBg} w-full`}>
                    <TabsTrigger value="input" className="flex-1">입력</TabsTrigger>
                    <TabsTrigger value="output" className="flex-1">출력</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant={viewMode === 'json' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('json')}
                  className={viewMode === 'json' ? 'bg-[#00AEEF]' : ''}
                >
                  <Code className="w-3 h-3 mr-1" />
                  JSON
                </Button>
                <Button
                  variant={viewMode === 'table' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('table')}
                  className={viewMode === 'table' ? 'bg-[#00AEEF]' : ''}
                >
                  <TableIcon className="w-3 h-3 mr-1" />
                  Table
                </Button>
              </div>

              <ScrollArea className="h-[calc(100vh-320px)]">
                <div className={`${codeBg} rounded p-4 border ${borderColor}`}>
                  <pre className={`${textPrimary} text-xs overflow-x-auto`}>
                    {JSON.stringify(
                      dataTab === 'input' ? mockInputData : mockOutputData,
                      null,
                      2
                    )}
                  </pre>
                </div>
              </ScrollArea>
            </div>
          ) : (
            <div className={`flex flex-col items-center justify-center h-full ${textSecondary} text-center px-8`}>
              <Code className="w-12 h-12 mb-4 opacity-50" />
              <p className="text-sm">노드의 '결과 보기' 버튼을 클릭하여<br />상세 데이터를 확인하세요.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
