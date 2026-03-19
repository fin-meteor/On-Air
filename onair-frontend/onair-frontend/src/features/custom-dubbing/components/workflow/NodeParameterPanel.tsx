import { useState } from 'react';
import type { Node } from 'reactflow';
import { X, Settings2, Save, RotateCcw, Copy } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/Label';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { Switch } from '@/shared/components/ui/switch';
import type { NodeData, PortDefinition } from '../../types/workflow.types';

interface NodeParameterPanelProps {
  selectedNode: Node | null;
  onClose: () => void;
  onUpdateNode: (nodeId: string, updates: Record<string, unknown>) => void;
  isDark: boolean;
}

export function NodeParameterPanel({
  selectedNode,
  onClose,
  onUpdateNode,
  isDark
}: NodeParameterPanelProps) {
  const [localConfig, setLocalConfig] = useState<Record<string, unknown>>(selectedNode?.data?.config || {});
  const [hasChanges, setHasChanges] = useState(false);

  if (!selectedNode || selectedNode.type === 'sticky-note') {
    return null;
  }

  // selectedNode가 null이 아님을 보장한 후에만 사용
  // description 필드가 있을 수 있으므로 확장된 타입으로 단언
  const nodeData = selectedNode.data as NodeData & { description?: string };
  const agentType = nodeData.agentType;

  // Handle configuration changes
  const handleConfigChange = (key: string, value: unknown) => {
    setLocalConfig((prev: Record<string, unknown>) => ({
      ...prev,
      [key]: value,
    }));
    setHasChanges(true);
  };

  // Save changes to the node
  const handleSave = () => {
    if (!selectedNode) return;
    onUpdateNode(selectedNode.id, {
      config: localConfig,
    });
    setHasChanges(false);
  };

  // Reset to original values
  const handleReset = () => {
    if (!selectedNode) return;
    setLocalConfig((selectedNode.data as NodeData)?.config || {});
    setHasChanges(false);
  };

  // Copy configuration
  const handleCopyConfig = () => {
    navigator.clipboard.writeText(JSON.stringify(localConfig, null, 2));
  };

  // Get parameter fields based on agent type
  const getParameterFields = () => {
    switch (agentType) {
      case 'stt':
        return (
          <div className="space-y-5">
            <div className="space-y-2">
              <Label className={`text-xs font-medium ${textSecondary}`}>모델 선택</Label>
              <Select
                value={(localConfig.model as string | undefined) || 'whisper-large-v3'}
                onValueChange={(value) => handleConfigChange('model', value)}
              >
                <SelectTrigger className={`${inputBg} ${inputBorder} ${textPrimary} h-10`}>
                  <SelectValue placeholder="모델 선택" />
                </SelectTrigger>
                <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040]' : ''}>
                  <SelectItem value="whisper-small">Whisper Small</SelectItem>
                  <SelectItem value="whisper-medium">Whisper Medium</SelectItem>
                  <SelectItem value="whisper-large-v3">Whisper Large V3</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className={`text-xs font-medium ${textSecondary}`}>언어</Label>
              <Select
                value={(localConfig.language as string | undefined) || 'auto'}
                onValueChange={(value) => handleConfigChange('language', value)}
              >
                <SelectTrigger className={`${inputBg} ${inputBorder} ${textPrimary} h-10`}>
                  <SelectValue placeholder="언어 선택" />
                </SelectTrigger>
                <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040]' : ''}>
                  <SelectItem value="auto">자동 감지</SelectItem>
                  <SelectItem value="ko">한국어</SelectItem>
                  <SelectItem value="en">영어</SelectItem>
                  <SelectItem value="ja">일본어</SelectItem>
                  <SelectItem value="zh">중국어</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between py-2">
              <Label className={`text-xs font-medium ${textPrimary}`}>타임스탬프 포함</Label>
              <Switch
                checked={(localConfig.includeTimestamps as boolean | undefined) || false}
                onCheckedChange={(checked) => handleConfigChange('includeTimestamps', checked)}
              />
            </div>
          </div>
        );

      case 'trans':
        return (
          <div className="space-y-5">
            <div className="space-y-2">
              <Label className={`text-xs font-medium ${textSecondary}`}>번역 스타일</Label>
              <Select
                value={(localConfig.style as string | undefined) || 'natural'}
                onValueChange={(value) => handleConfigChange('style', value)}
              >
                <SelectTrigger className={`${inputBg} ${inputBorder} ${textPrimary} h-10`}>
                  <SelectValue placeholder="스타일 선택" />
                </SelectTrigger>
                <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040]' : ''}>
                  <SelectItem value="literal">직역 (Literal)</SelectItem>
                  <SelectItem value="natural">의역 (Natural)</SelectItem>
                  <SelectItem value="concise">간결 (Concise)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className={`text-xs font-medium ${textSecondary}`}>목표 언어</Label>
              <Select
                value={(localConfig.targetLanguage as string | undefined) || 'en'}
                onValueChange={(value) => handleConfigChange('targetLanguage', value)}
              >
                <SelectTrigger className={`${inputBg} ${inputBorder} ${textPrimary} h-10`}>
                  <SelectValue placeholder="언어 선택" />
                </SelectTrigger>
                <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040]' : ''}>
                  <SelectItem value="ko">한국어</SelectItem>
                  <SelectItem value="en">영어</SelectItem>
                  <SelectItem value="ja">일본어</SelectItem>
                  <SelectItem value="zh">중국어</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className={`text-xs font-medium ${textSecondary}`}>후보 개수</Label>
              <Input
                type="number"
                min={1}
                max={5}
                value={(localConfig.candidateCount as number | undefined) || 3}
                onChange={(e) => handleConfigChange('candidateCount', parseInt(e.target.value))}
                className={`${inputBg} ${inputBorder} ${textPrimary} h-10`}
              />
              <p className={`text-xs ${textSecondary} mt-1`}>생성할 번역 후보의 개수 (1-5)</p>
            </div>
          </div>
        );

      case 'quality':
        return (
          <div className="space-y-5">
            <div className="flex items-center justify-between py-2">
              <Label className={`text-xs font-medium ${textPrimary}`}>MOS 평가</Label>
              <Switch
                checked={(localConfig.enableMOS as boolean | undefined) !== false}
                onCheckedChange={(checked) => handleConfigChange('enableMOS', checked)}
              />
            </div>

            <div className="flex items-center justify-between py-2">
              <Label className={`text-xs font-medium ${textPrimary}`}>WER 평가</Label>
              <Switch
                checked={(localConfig.enableWER as boolean | undefined) !== false}
                onCheckedChange={(checked) => handleConfigChange('enableWER', checked)}
              />
            </div>

            <div className="space-y-2">
              <Label className={`text-xs font-medium ${textSecondary}`}>신뢰도 임계값</Label>
              <Input
                type="number"
                min={0}
                max={1}
                step={0.1}
                value={(localConfig.confidenceThreshold as number | undefined) || 0.7}
                onChange={(e) => handleConfigChange('confidenceThreshold', parseFloat(e.target.value))}
                className={`${inputBg} ${inputBorder} ${textPrimary} h-10`}
              />
              <p className={`text-xs ${textSecondary} mt-1`}>품질 평가 신뢰도 임계값 (0.0-1.0)</p>
            </div>
          </div>
        );

      default:
        return (
          <div className={`text-center py-8 ${textSecondary}`}>
            <Settings2 className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">이 노드에는 설정 가능한 파라미터가 없습니다.</p>
          </div>
        );
    }
  };

  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const surfaceBg = isDark ? 'bg-[#1A1A1A]' : 'bg-muted/50';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const inputBg = isDark ? 'bg-[#242424]' : 'bg-background';
  const inputBorder = isDark ? 'border-[#333333]' : 'border-input';

  // selectedNode가 null이 아님을 다시 확인
  if (!selectedNode) {
    return null;
  }

  return (
    <div className={`w-80 h-screen max-h-screen flex flex-col overflow-hidden border-l ${
      isDark ? 'bg-[#121212] border-[#2A2A2A]' : 'bg-white border-[#E5E5E5]'
    }`}>
      {/* Header */}
      <div className={`h-14 min-h-14 flex items-center justify-between px-4 border-b ${borderColor}`}>
        <div className="flex items-center gap-2">
          <Settings2 className="w-5 h-5 text-[#00AEEF]" />
          <h2 className={`${textPrimary} font-semibold text-base`}>노드 설정</h2>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="h-8 w-8 p-0"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Node Info */}
      <div className={`p-4 border-b ${borderColor} ${surfaceBg}`}>
        <h3 className={`${textPrimary} font-medium mb-1`}>{nodeData.label}</h3>
        {nodeData.description && (
          <p className={`text-xs ${textSecondary}`}>{nodeData.description}</p>
        )}
        <div className={`mt-2 inline-block px-2 py-1 rounded text-xs ${isDark ? 'bg-[#333333]' : 'bg-gray-100'} ${textSecondary}`}>
          {nodeData.category}
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="parameters" className="flex-1 flex flex-col">
        <TabsList className={`${surfaceBg} border-b ${borderColor} rounded-none w-full justify-start h-10 p-0`}>
          <TabsTrigger
            value="parameters"
            className={`data-[state=active]:${isDark ? 'bg-[#242424]' : 'bg-background'} data-[state=active]:text-[#00AEEF] ${textSecondary} rounded-none border-b-2 border-transparent data-[state=active]:border-[#00AEEF] h-full px-4 text-sm`}
          >
            파라미터
          </TabsTrigger>
          <TabsTrigger
            value="info"
            className={`data-[state=active]:${isDark ? 'bg-[#242424]' : 'bg-background'} data-[state=active]:text-[#00AEEF] ${textSecondary} rounded-none border-b-2 border-transparent data-[state=active]:border-[#00AEEF] h-full px-4 text-sm`}
          >
            정보
          </TabsTrigger>
        </TabsList>

        <TabsContent value="parameters" className="flex-1 mt-0">
          <ScrollArea className="h-[calc(100vh-300px)]">
            <div className="p-4 space-y-6">
              {getParameterFields()}
            </div>
          </ScrollArea>

          {/* Action Buttons */}
          {hasChanges && (
            <div className={`p-4 border-t ${borderColor} ${surfaceBg} flex gap-2`}>
              <Button
                onClick={handleSave}
                className="flex-1 bg-[#00AEEF] hover:bg-[#0099CC] text-white"
                size="sm"
              >
                <Save className="w-4 h-4 mr-2" />
                저장
              </Button>
              <Button
                onClick={handleReset}
                variant="outline"
                className={`${isDark ? 'border-[#333333] text-[#E0E0E0] hover:bg-[#2A2A2A]' : ''}`}
                size="sm"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          )}

          <div className={`p-4 border-t ${borderColor}`}>
            <Button
              onClick={handleCopyConfig}
              variant="outline"
              className={`w-full ${isDark ? 'border-[#333333] text-[#E0E0E0] hover:bg-[#2A2A2A]' : ''}`}
              size="sm"
            >
              <Copy className="w-4 h-4 mr-2" />
              설정 복사
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="info" className="flex-1 mt-0 p-4">
          <div className="space-y-4">
            <div>
              <Label className={`${textSecondary} text-xs`}>노드 ID</Label>
              <p className={`${textPrimary} text-sm mt-1 font-mono`}>{selectedNode.id}</p>
            </div>

            <div>
              <Label className={`${textSecondary} text-xs`}>타입</Label>
              <p className={`${textPrimary} text-sm mt-1`}>{agentType}</p>
            </div>

            <div>
              <Label className={`${textSecondary} text-xs`}>위치</Label>
              <p className={`${textPrimary} text-sm mt-1`}>
                X: {Math.round(selectedNode.position.x)}, Y: {Math.round(selectedNode.position.y)}
              </p>
            </div>

            <div>
              <Label className={`${textSecondary} text-xs`}>입력 포트</Label>
              <div className="mt-2 space-y-1">
                {nodeData.inputs?.map((input: PortDefinition) => (
                  <div key={input.id} className={`text-sm ${textPrimary} flex items-center gap-2`}>
                    <div className="w-2 h-2 rounded-full bg-[#00AEEF]" />
                    {input.label} ({input.type})
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className={`${textSecondary} text-xs`}>출력 포트</Label>
              <div className="mt-2 space-y-1">
                {nodeData.outputs?.map((output: PortDefinition) => (
                  <div key={output.id} className={`text-sm ${textPrimary} flex items-center gap-2`}>
                    <div className="w-2 h-2 rounded-full bg-[#00AEEF]" />
                    {output.label} ({output.type})
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}