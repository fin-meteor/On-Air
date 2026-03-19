import { Progress } from '@/shared/components/ui/Progress';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';

interface EvaluationMetricsProps {
  isDark: boolean;
  overallScore: number;
  similarity: number;
  mos: number;
  wer: number;
}

/**
 * EvaluationMetrics Component
 *
 * 평가 지표를 표시하는 컴포넌트
 * - 종합 점수
 * - 유사도 (Similarity)
 * - 음질 (MOS - Mean Opinion Score)
 * - 발음 정확도 (WER - Word Error Rate)
 */
export function EvaluationMetrics({
  isDark,
  overallScore,
  similarity,
  mos,
  wer,
}: EvaluationMetricsProps) {
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';

  return (
    <div className="space-y-4">
      {/* Overall Score */}
      <div className="text-center mb-6">
        <div className={`text-6xl ${textPrimary} mb-2`}>{overallScore}</div>
        <div className={textSecondary}>종합 점수</div>
      </div>

      {/* Detailed Scores */}
      <TooltipProvider>
        <div className="space-y-4">
          {/* Similarity */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className={`${textPrimary} cursor-help`}>유사도</span>
                </TooltipTrigger>
                <TooltipContent
                  className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}
                >
                  원본 음성의 운율(리듬, 억양)과의 유사 정도
                </TooltipContent>
              </Tooltip>
              <span className="text-[#00AEEF]">{similarity}%</span>
            </div>
            <Progress value={similarity} className="h-2" />
          </div>

          {/* MOS */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className={`${textPrimary} cursor-help`}>음질 (MOS)</span>
                </TooltipTrigger>
                <TooltipContent
                  className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}
                >
                  Mean Opinion Score - 평균 의견 점수 (1-5점)
                </TooltipContent>
              </Tooltip>
              <span className="text-[#00AEEF]">{mos} / 5.0</span>
            </div>
            <Progress value={(mos / 5) * 100} className="h-2" />
          </div>

          {/* WER */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className={`${textPrimary} cursor-help`}>발음 정확도 (WER)</span>
                </TooltipTrigger>
                <TooltipContent
                  className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}
                >
                  Word Error Rate - 단어 오류율 (높을수록 정확)
                </TooltipContent>
              </Tooltip>
              <span className="text-[#00AEEF]">{wer}%</span>
            </div>
            <Progress value={wer} className="h-2" />
          </div>
        </div>
      </TooltipProvider>
    </div>
  );
}
