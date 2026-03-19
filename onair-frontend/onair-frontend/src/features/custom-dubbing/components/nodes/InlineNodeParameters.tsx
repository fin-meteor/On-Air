import { useCallback, useEffect, useMemo, useState } from 'react';
import { Label } from '@/shared/components/ui/Label';
import { Input } from '@/shared/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { Button } from '@/shared/components/ui/button';
import { Textarea } from '@/shared/components/ui/textarea';
import type { AIAgentType } from '../../types/workflow.types';
import { UploadCloud } from 'lucide-react';

interface InlineNodeParametersProps {
  nodeId: string;
  agentType: AIAgentType;
  isDark: boolean;
  config?: Record<string, unknown>;
  onConfigChange?: (nodeId: string, updates: Record<string, unknown>) => void;
}

const LANGUAGE_OPTIONS = [
  { value: 'ko', label: '한국어' },
  { value: 'en', label: '영어' },
  { value: 'ja', label: '일본어' },
  { value: 'zh', label: '중국어' },
  { value: 'es', label: '스페인어' },
  { value: 'fr', label: '프랑스어' },
  { value: 'de', label: '독일어' },
] as const;

export function InlineNodeParameters({
  nodeId,
  agentType,
  isDark,
  config,
  onConfigChange,
}: InlineNodeParametersProps) {
  const [localConfig, setLocalConfig] = useState<Record<string, unknown>>(config ?? {});

  useEffect(() => {
    setLocalConfig(config ?? {});
  }, [config]);

  const updateConfig = useCallback(
    (updates: Record<string, unknown>) => {
      const nextConfig = {
        ...localConfig,
        ...updates,
      };
      setLocalConfig(nextConfig);
      onConfigChange?.(nodeId, nextConfig);
    },
    [localConfig, nodeId, onConfigChange]
  );

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) {
        updateConfig({ 
          fileName: undefined, 
          fileSize: undefined
        });
        return;
      }
      
      updateConfig({
        fileName: file.name,
        fileSize: file.size,
      });
    },
    [updateConfig, nodeId]
  );

  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-gray-900';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-gray-600';
  const surfaceBg = isDark ? 'bg-[#1E1E1E]' : 'bg-white';
  const borderColor = isDark ? 'border-[#333333]' : 'border-gray-200';
  const fieldBaseClasses = isDark
    ? 'border border-[#404040] bg-[#2A2A2A] text-[#E0E0E0]'
    : 'border border-gray-200 bg-white text-gray-900';
  const selectContentClass = isDark
    ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]'
    : 'bg-white border border-gray-200 text-gray-900';

  const isInlineSupported =
    agentType === 'audio_input' || agentType === 'audio_output' || agentType === 'text_output';

  const renderContent = useMemo(() => {
    if (agentType === 'audio_input') {
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className={`text-xs uppercase tracking-wide ${textSecondary}`}>
              입력 파일 업로드
            </Label>
            <label
              htmlFor={`file-upload-${nodeId}`}
              className={`flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-4 py-6 text-center transition ${
                isDark
                  ? 'border-[#444] bg-[#262626] hover:border-[#00AEEF] hover:bg-[#1F1F1F]'
                  : 'border-gray-300 bg-gray-50 hover:border-[#00AEEF] hover:bg-white'
              }`}
            >
              <UploadCloud className="h-6 w-6 text-[#00AEEF]" />
              <div className={`text-sm ${textSecondary}`}>
                {typeof localConfig.fileName === 'string' ? (
                  <div className="space-y-1">
                    <p className={`${textPrimary} font-medium`}>{localConfig.fileName}</p>
                    {typeof localConfig.fileSize === 'number' && (
                      <p className="text-xs text-[#00AEEF]">
                        {(Number(localConfig.fileSize) / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    )}
                  </div>
                ) : (
                  <p>
                    클릭하거나 파일을 끌어다 놓아 업로드하세요
                    <br />
                    (지원 형식: MP3, WAV)
                  </p>
                )}
              </div>
              <Button type="button" size="sm" variant="outline">
                파일 선택
              </Button>
            </label>
            <input
              id={`file-upload-${nodeId}`}
              type="file"
              accept=".mp3,.wav,audio/mp3,audio/mpeg,audio/wav"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label className={`text-xs uppercase tracking-wide ${textSecondary}`}>
                번역 전 언어
              </Label>
              <Select
                value={(localConfig.sourceLanguage as string | undefined) ?? 'ko'}
                onValueChange={(value) => updateConfig({ sourceLanguage: value })}
              >
                <SelectTrigger className={`${fieldBaseClasses} h-10`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={selectContentClass}>
                  {LANGUAGE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className={`text-xs uppercase tracking-wide ${textSecondary}`}>
                번역 후 언어
              </Label>
              <Select
                value={(localConfig.targetLanguage as string | undefined) ?? 'en'}
                onValueChange={(value) => updateConfig({ targetLanguage: value })}
              >
                <SelectTrigger className={`${fieldBaseClasses} h-10`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={selectContentClass}>
                  {LANGUAGE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      );
    }

    if (agentType === 'audio_output') {
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className={`text-xs uppercase tracking-wide ${textSecondary}`}>
              출력 형식
            </Label>
            <Select
              value={(localConfig.format as string | undefined) ?? 'mp3'}
              onValueChange={(value) => updateConfig({ format: value })}
            >
              <SelectTrigger className={`${fieldBaseClasses} h-10`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={selectContentClass}>
                <SelectItem value="mp3">MP3</SelectItem>
                <SelectItem value="wav">WAV</SelectItem>
                <SelectItem value="flac">FLAC</SelectItem>
                <SelectItem value="m4a">M4A</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className={`text-xs uppercase tracking-wide ${textSecondary}`}>
              비트레이트
            </Label>
            <Select
              value={(localConfig.bitrate as string | undefined) ?? '320'}
              onValueChange={(value) => updateConfig({ bitrate: value })}
            >
              <SelectTrigger className={`${fieldBaseClasses} h-10`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={selectContentClass}>
                <SelectItem value="192">192 kbps</SelectItem>
                <SelectItem value="256">256 kbps</SelectItem>
                <SelectItem value="320">320 kbps</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className={`text-xs uppercase tracking-wide ${textSecondary}`}>
              출력 파일명 (선택)
            </Label>
            <Input
              placeholder="output_filename"
              value={(localConfig.outputFileName as string | undefined) ?? ''}
              onChange={(event) => updateConfig({ outputFileName: event.target.value })}
              className={`${fieldBaseClasses} h-10`}
            />
          </div>
        </div>
      );
    }

    if (agentType === 'text_output') {
      const fileName = (localConfig.fileName as string | undefined) ?? 'export.txt';
      const content = (localConfig.textContent as string | undefined) ?? '';

      const handleDownload = () => {
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName || 'export.txt';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      };

      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className={`text-xs uppercase tracking-wide ${textSecondary}`}>
              출력 파일명
            </Label>
            <Input
              value={fileName}
              onChange={(event) => updateConfig({ fileName: event.target.value })}
              className={`${fieldBaseClasses} h-10`}
              placeholder="export.txt"
            />
          </div>

          <div className="space-y-2">
            <Label className={`text-xs uppercase tracking-wide ${textSecondary}`}>
              텍스트 내용
            </Label>
            <Textarea
              value={content}
              onChange={(event) => updateConfig({ textContent: event.target.value })}
              className={`${fieldBaseClasses} min-h-[160px]`}
              placeholder="다운로드할 텍스트 내용을 입력하거나 붙여넣으세요."
            />
            <p className="text-xs text-muted-foreground">
              실제 실행 중에는 상위 노드에서 전달된 텍스트가 자동으로 표시됩니다.
            </p>
          </div>

          <Button
            type="button"
            className="w-full bg-[#00AEEF] hover:bg-[#0095d8]"
            onClick={handleDownload}
            disabled={!content}
          >
            텍스트 다운로드
          </Button>
        </div>
      );
    }

    return null;
  }, [
    agentType,
    fieldBaseClasses,
    handleFileChange,
    isDark,
    localConfig,
    nodeId,
    selectContentClass,
    textPrimary,
    textSecondary,
    updateConfig,
  ]);

  if (!isInlineSupported || !renderContent) {
    return null;
  }

  return (
    <div
      className={`mt-3 rounded-xl border ${borderColor} ${surfaceBg} shadow-sm overflow-hidden`}
      data-testid="inline-node-parameters"
    >
      <div
        className={`px-4 py-2 border-b ${
          isDark ? 'border-[#2A2A2A] bg-[#242424]' : 'border-gray-200 bg-gray-50'
        }`}
      >
        <span className="text-xs font-semibold uppercase tracking-wide text-[#00AEEF]">
          파라미터
        </span>
      </div>
      <div className="px-4 py-4 text-sm">{renderContent}</div>
    </div>
  );
}


