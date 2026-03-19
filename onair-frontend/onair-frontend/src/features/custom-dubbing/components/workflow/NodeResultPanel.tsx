import { X, Download, Copy, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import type { NodeExecutionState } from '../../stores/executionStore';
import { downloadNodeResult } from '../../api/workflowService';
import { useExecutionStore } from '../../stores/executionStore';

interface NodeResultPanelProps {
  nodeId: string;
  nodeLabel: string;
  nodeType: string;
  executionState?: NodeExecutionState;
  onClose: () => void;
  isDark: boolean;
}

export function NodeResultPanel({
  nodeId,
  nodeLabel,
  nodeType,
  executionState,
  onClose,
  isDark
}: NodeResultPanelProps) {
  const { currentExecution } = useExecutionStore();

  const handleCopyResult = () => {
    if (executionState?.result) {
      navigator.clipboard.writeText(JSON.stringify(executionState.result, null, 2));
    }
  };

  const handleDownloadResult = async () => {
    if (!executionState?.result) return;

    // translation-agent 노드인 경우 API를 통해 텍스트 파일 다운로드
    if (nodeType === 'trans' && currentExecution?.id) {
      try {
        await downloadNodeResult(currentExecution.id, nodeId);
      } catch (error: unknown) {
        const errorMessage = error instanceof Error 
          ? error.message 
          : '파일 다운로드에 실패했습니다.';
        console.error('Download error:', errorMessage);
        alert(errorMessage);
      }
      return;
    }

    // 다른 노드 타입은 기존대로 JSON 다운로드
    const blob = new Blob([JSON.stringify(executionState.result, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${nodeLabel}_result_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getStatusIcon = () => {
    if (!executionState) return null;

    switch (executionState.status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'running':
        return <Clock className="w-5 h-5 text-blue-500 animate-spin" />;
      default:
        return null;
    }
  };

  const getExecutionTime = () => {
    if (!executionState?.startTime) return null;

    const endTime = executionState.endTime || Date.now();
    const duration = (endTime - executionState.startTime) / 1000;

    return `${duration.toFixed(2)}초`;
  };

  const renderResultContent = () => {
    if (!executionState) {
      return (
        <div className={`text-center py-8 ${textSecondary}`}>
          <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">아직 실행되지 않았습니다.</p>
        </div>
      );
    }

    if (executionState.status === 'error') {
      return (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
          <div className="flex items-start gap-2">
            <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium text-red-500 mb-1">실행 오류</p>
              <p className={`text-sm ${textSecondary}`}>
                {executionState.error || '알 수 없는 오류가 발생했습니다.'}
              </p>
            </div>
          </div>
        </div>
      );
    }

    if (executionState.status === 'running') {
      return (
        <div className={`text-center py-8 ${textSecondary}`}>
          <Clock className="w-8 h-8 mx-auto mb-2 animate-spin text-blue-500" />
          <p className="text-sm mb-2">실행 중...</p>
          <div className="w-full max-w-xs mx-auto">
            <div className={`h-2 ${surfaceBg} rounded-full overflow-hidden`}>
              <div
                className="h-full bg-[#00AEEF] transition-all duration-300"
                style={{ width: `${executionState.progress}%` }}
              />
            </div>
            <p className="text-xs mt-2">{executionState.progress}%</p>
            {executionState.message && (
              <p className="text-xs mt-1">{executionState.message}</p>
            )}
          </div>
        </div>
      );
    }

    if (!executionState.result) {
      return (
        <div className={`text-center py-8 ${textSecondary}`}>
          <p className="text-sm">결과가 없습니다.</p>
        </div>
      );
    }

    // Render type-specific results
    return renderTypeSpecificResult(executionState.result);
  };

  const renderTypeSpecificResult = (result: unknown) => {
    switch (nodeType) {
      case 'stt':
        return renderSTTResult(result);
      case 'trans':
        return renderTranslationResult(result);
      case 'quality':
        return renderQualityResult(result);
      case 'similarity':
        return renderSimilarityResult(result);
      default:
        return renderGenericResult(result);
    }
  };

  const renderSTTResult = (result: unknown) => {
    const data = result as { text?: string; transcription?: string; segments?: Array<{ start: number; end: number; text: string }> };
    
    return (
      <div className="space-y-4">
        <div className={`p-4 ${surfaceBg} rounded-lg`}>
          <h4 className={`text-sm font-medium ${textPrimary} mb-2`}>전사 텍스트</h4>
          <p className={`text-sm ${textPrimary} leading-relaxed`}>
            {data.text || data.transcription || '텍스트 없음'}
          </p>
        </div>

        {data.segments && (
          <div className={`p-4 ${surfaceBg} rounded-lg`}>
            <h4 className={`text-sm font-medium ${textPrimary} mb-2`}>타임스탬프</h4>
            <ScrollArea className="h-48">
              <div className="space-y-2">
                {data.segments.map((segment, idx: number) => (
                  <div key={idx} className={`text-xs ${textSecondary} flex gap-2`}>
                    <span className="font-mono">[{segment.start}s - {segment.end}s]</span>
                    <span>{segment.text}</span>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}
      </div>
    );
  };

  const renderTranslationResult = (result: unknown) => {
    const data = result as { candidates?: string[]; translation?: string };
    const candidates = data.candidates || [data.translation].filter((t): t is string => t !== undefined);

    return (
      <div className="space-y-4">
        <div className={`p-4 ${surfaceBg} rounded-lg`}>
          <h4 className={`text-sm font-medium ${textPrimary} mb-2`}>번역 결과</h4>
          <div className="space-y-3">
            {candidates.map((candidate: string, idx: number) => (
              <div key={idx} className={`p-3 ${inputBg} rounded border ${borderColor}`}>
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className={`text-xs ${textSecondary}`}>후보 {idx + 1}</span>
                  {idx === 0 && (
                    <span className="text-xs bg-[#00AEEF] text-white px-2 py-0.5 rounded">
                      추천
                    </span>
                  )}
                </div>
                <p className={`text-sm ${textPrimary}`}>{candidate}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderQualityResult = (result: unknown) => {
    const data = result as { mos?: number; wer?: number; confidence?: number };
    
    return (
      <div className="space-y-4">
        {data.mos !== undefined && (
          <div className={`p-4 ${surfaceBg} rounded-lg`}>
            <h4 className={`text-sm font-medium ${textPrimary} mb-2`}>MOS (Mean Opinion Score)</h4>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-[#00AEEF]">
                {data.mos.toFixed(2)}
              </span>
              <span className={`text-sm ${textSecondary}`}>/ 5.0</span>
            </div>
            <div className={`mt-2 h-2 ${surfaceBg} rounded-full overflow-hidden`}>
              <div
                className="h-full bg-[#00AEEF]"
                style={{ width: `${(data.mos / 5) * 100}%` }}
              />
            </div>
          </div>
        )}

        {data.wer !== undefined && (
          <div className={`p-4 ${surfaceBg} rounded-lg`}>
            <h4 className={`text-sm font-medium ${textPrimary} mb-2`}>WER (Word Error Rate)</h4>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-[#00AEEF]">
                {(data.wer * 100).toFixed(1)}%
              </span>
            </div>
            <p className={`text-xs ${textSecondary} mt-2`}>낮을수록 좋은 품질</p>
          </div>
        )}

        {data.confidence !== undefined && (
          <div className={`p-4 ${surfaceBg} rounded-lg`}>
            <h4 className={`text-sm font-medium ${textPrimary} mb-2`}>신뢰도</h4>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-[#00AEEF]">
                {(data.confidence * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderSimilarityResult = (result: unknown) => {
    const data = result as { similarity?: number; breakdown?: Record<string, number> };
    
    return (
      <div className="space-y-4">
        <div className={`p-4 ${surfaceBg} rounded-lg`}>
          <h4 className={`text-sm font-medium ${textPrimary} mb-2`}>전체 유사도</h4>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#00AEEF]">
              {data.similarity !== undefined ? (data.similarity * 100).toFixed(1) : '0.0'}%
            </span>
          </div>
          <div className={`mt-2 h-2 ${surfaceBg} rounded-full overflow-hidden`}>
            <div
              className="h-full bg-[#00AEEF]"
              style={{ width: `${(data.similarity ?? 0) * 100}%` }}
            />
          </div>
        </div>

        {data.breakdown && (
          <div className={`p-4 ${surfaceBg} rounded-lg`}>
            <h4 className={`text-sm font-medium ${textPrimary} mb-3`}>세부 점수</h4>
            <div className="space-y-2">
              {Object.entries(data.breakdown).map(([key, value]) => (
                <div key={key} className="flex justify-between items-center">
                  <span className={`text-sm ${textSecondary}`}>{key}</span>
                  <span className={`text-sm font-medium ${textPrimary}`}>
                    {(value * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderGenericResult = (result: unknown) => {
    const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
    const codeBg = isDark ? 'bg-[#1E1E1E]' : 'bg-gray-100';
    
    return (
      <div className={`p-4 ${codeBg} rounded-lg`}>
        <pre className={`text-xs ${textPrimary} overflow-x-auto`}>
          {JSON.stringify(result, null, 2)}
        </pre>
      </div>
    );
  };

  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const surfaceBg = isDark ? 'bg-[#1A1A1A]' : 'bg-muted/50';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const inputBg = isDark ? 'bg-[#242424]' : 'bg-background';
  const codeBg = isDark ? 'bg-[#1E1E1E]' : 'bg-gray-100';

  return (
    <div className={`w-96 flex flex-col border-l ${
      isDark ? 'bg-[#121212] border-[#2A2A2A]' : 'bg-white border-[#E5E5E5]'
    }`}>
      {/* Header */}
      <div className={`p-4 border-b ${borderColor} flex items-center justify-between`}>
        <div className="flex items-center gap-2">
          {getStatusIcon()}
          <h2 className={`${textPrimary} font-semibold`}>실행 결과</h2>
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
        <h3 className={`${textPrimary} font-medium mb-1`}>{nodeLabel}</h3>
        <p className={`text-xs ${textSecondary}`}>{nodeType}</p>

        {executionState && (
          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-xs">
              <span className={textSecondary}>상태</span>
              <span className={textPrimary}>{executionState.status}</span>
            </div>
            {getExecutionTime() && (
              <div className="flex justify-between text-xs">
                <span className={textSecondary}>실행 시간</span>
                <span className={textPrimary}>{getExecutionTime()}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="result" className="flex-1 flex flex-col">
        <TabsList className={`${surfaceBg} border-b ${borderColor} rounded-none w-full justify-start h-10 p-0`}>
          <TabsTrigger
            value="result"
            className={`data-[state=active]:${isDark ? 'bg-[#242424]' : 'bg-background'} data-[state=active]:text-[#00AEEF] ${textSecondary} rounded-none border-b-2 border-transparent data-[state=active]:border-[#00AEEF] h-full px-4 text-sm`}
          >
            결과
          </TabsTrigger>
          <TabsTrigger
            value="raw"
            className={`data-[state=active]:${isDark ? 'bg-[#242424]' : 'bg-background'} data-[state=active]:text-[#00AEEF] ${textSecondary} rounded-none border-b-2 border-transparent data-[state=active]:border-[#00AEEF] h-full px-4 text-sm`}
          >
            원본 데이터
          </TabsTrigger>
        </TabsList>

        <TabsContent value="result" className="flex-1 mt-0">
          <ScrollArea className="h-[calc(100vh-280px)]">
            <div className="p-4">
              {renderResultContent()}
            </div>
          </ScrollArea>

          {/* Action Buttons */}
          {executionState?.result && (
            <div className={`p-4 border-t ${borderColor} ${surfaceBg} flex gap-2`}>
              <Button
                onClick={handleCopyResult}
                variant="outline"
                className={`flex-1 ${isDark ? 'border-[#333333] text-[#E0E0E0] hover:bg-[#2A2A2A]' : ''}`}
                size="sm"
              >
                <Copy className="w-4 h-4 mr-2" />
                복사
              </Button>
              <Button
                onClick={handleDownloadResult}
                variant="outline"
                className={`flex-1 ${isDark ? 'border-[#333333] text-[#E0E0E0] hover:bg-[#2A2A2A]' : ''}`}
                size="sm"
              >
                <Download className="w-4 h-4 mr-2" />
                다운로드
              </Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="raw" className="flex-1 mt-0">
          <ScrollArea className="h-[calc(100vh-280px)]">
            <div className="p-4">
              {executionState?.result ? (
                <div className={`p-4 ${codeBg} rounded-lg`}>
                  <pre className={`text-xs ${textPrimary} overflow-x-auto`}>
                    {JSON.stringify(executionState.result, null, 2)}
                  </pre>
                </div>
              ) : (
                <div className={`text-center py-8 ${textSecondary}`}>
                  <p className="text-sm">데이터가 없습니다.</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
