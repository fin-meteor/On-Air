import { Card } from '@/shared/components/ui/Card';
import { Sparkles } from 'lucide-react';
import { AudioPlayer } from './AudioPlayer';
import { EvaluationMetrics } from './EvaluationMetrics';

interface TopRecommendationProps {
  isDark: boolean;
  result: {
    audioUrl: string;
    script: string;
    overallScore: number;
    similarity: number;
    mos: number;
    wer: number;
    reviewSummary: string;
  };
}

export function TopRecommendation({ isDark, result }: TopRecommendationProps) {
  const bgColor = isDark ? 'bg-[#1E1E1E]' : 'bg-card';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const accentBg = isDark ? 'bg-[#00AEEF]/10' : 'bg-[#00AEEF]/5';
  const surfaceBg = isDark ? 'bg-[#252525]' : 'bg-muted/50';

  return (
    <Card className={`${bgColor} border ${borderColor} ${accentBg} p-6 mb-8`}>
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="w-6 h-6 text-[#00AEEF]" />
        <h2 className={`text-2xl ${textPrimary}`}>AI 추천 최상위 결과</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Audio & Script */}
        <div className="space-y-4">
          {/* Audio Player */}
          {result.audioUrl ? (
            <AudioPlayer audioUrl={result.audioUrl} isDark={isDark} />
          ) : (
            <div className={`${surfaceBg} rounded-lg p-6 border ${borderColor} text-center`}>
              <p className={`text-sm ${textSecondary}`}>오디오 미리듣기를 제공할 수 없습니다.</p>
            </div>
          )}

          {/* Script */}
          <div className="space-y-2">
            <h3 className={`${textSecondary}`}>최종 스크립트</h3>
            <div className={`${surfaceBg} rounded-lg p-4 border ${borderColor} max-h-64 overflow-y-auto`}>
              <p className={`text-sm ${textPrimary} leading-relaxed`}>
                {result.script || '스크립트 정보가 제공되지 않았습니다.'}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Evaluation Scores */}
        <div className="space-y-4">
          <EvaluationMetrics
            isDark={isDark}
            overallScore={result.overallScore}
            similarity={result.similarity}
            mos={result.mos}
            wer={result.wer}
          />

          {/* Review Summary */}
          <div className={`${surfaceBg} rounded-lg p-4 border ${borderColor} mt-6`}>
            <p className={`text-sm ${textPrimary} italic`}>
              {result.reviewSummary ? `"${result.reviewSummary}"` : 'AI 리뷰가 아직 준비되지 않았습니다.'}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
