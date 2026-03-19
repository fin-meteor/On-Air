import { useState } from 'react';
import { 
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Button } from '@/shared/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';

import { aiAgentNodes } from '../../utils/nodeDefinitions';

interface LeftSidebarProps {
  onAddNode: (nodeData: any) => void;
  isDark: boolean;
  dataViewNode?: { id: string; label: string; inputData?: any; outputData?: any } | null;
}

export function LeftSidebar({ onAddNode, isDark, dataViewNode }: LeftSidebarProps) {
  const [expandedCategories, setExpandedCategories] = useState<string[]>([
    '입력',
    '전처리',
    '생성',
    '평가',
    '출력',
  ]);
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

  const nodeLibrary = aiAgentNodes;

  const bgColor = isDark ? 'bg-[#121212]' : 'bg-background';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const tabBg = isDark ? 'bg-[#1A1A1A]' : 'bg-muted/30';
  const surfaceBg = isDark ? 'bg-[#1A1A1A]' : 'bg-muted/50';
  const surfaceBgHover = isDark ? 'hover:bg-[#242424]' : 'hover:bg-muted';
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
          <ScrollArea className="h-[calc(100vh-180px)]">
            <div className="space-y-2">
              {Object.entries(nodeLibrary).map(([category, nodes]) => {
                const visibleNodes = nodes.filter((node) => !node.hidden);
                if (visibleNodes.length === 0) {
                  return null;
                }
                return (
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
                      {visibleNodes.map((node: any) => (
                        <div
                          key={node.type}
                          className={`w-full px-3 py-2 flex items-center gap-3 ${surfaceBgHover} rounded transition-colors group cursor-move`}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('application/reactflow', JSON.stringify(node));
                            e.dataTransfer.effectAllowed = 'move';
                          }}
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
                                <button 
                                  className={`${textSecondary} hover:text-[#00AEEF] p-1`}
                                  onClick={(e) => e.stopPropagation()}
                                >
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
              )})}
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
                <Tabs value={dataTab} onValueChange={(v) => setDataTab(v as 'input' | 'output')} className="w-full">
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
