import React, { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Play, Pause, Sparkles } from 'lucide-react';
import { Progress } from '../ui/progress';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip';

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
  const [isPlaying, setIsPlaying] = useState(false);
  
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
          <div className={`${surfaceBg} rounded-lg p-4 border ${borderColor}`}>
            <div className="flex items-center gap-3 mb-3">
              <Button
                size="lg"
                className="h-12 w-12 rounded-full bg-[#00AEEF] hover:bg-[#0088CC]"
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 text-white" />
                ) : (
                  <Play className="w-5 h-5 text-white ml-0.5" />
                )}
              </Button>
              <div className="flex-1">
                <div className="flex items-center gap-2 h-16">
                  {[...Array(60)].map((_, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-[#00AEEF] rounded-sm"
                      style={{ height: `${Math.random() * 100}%`, opacity: 0.6 }}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className={`text-xs ${textSecondary}`}>0:00</span>
                  <span className={`text-xs ${textSecondary}`}>2:45</span>
                </div>
              </div>
            </div>
          </div>

          {/* Script */}
          <div className="space-y-2">
            <h3 className={`${textSecondary}`}>최종 스크립트</h3>
            <div className={`${surfaceBg} rounded-lg p-4 border ${borderColor} max-h-64 overflow-y-auto`}>
              <p className={`text-sm ${textPrimary} leading-relaxed`}>
                {result.script}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Evaluation Scores */}
        <div className="space-y-4">
          {/* Overall Score */}
          <div className="text-center mb-6">
            <div className={`text-6xl ${textPrimary} mb-2`}>{result.overallScore}</div>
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
                    <TooltipContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
                      원본 음성의 운율(리듬, 억양)과의 유사 정도
                    </TooltipContent>
                  </Tooltip>
                  <span className="text-[#00AEEF]">{result.similarity}%</span>
                </div>
                <Progress value={result.similarity} className="h-2" />
              </div>

              {/* MOS */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className={`${textPrimary} cursor-help`}>음질 (MOS)</span>
                    </TooltipTrigger>
                    <TooltipContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
                      Mean Opinion Score - 평균 의견 점수 (1-5점)
                    </TooltipContent>
                  </Tooltip>
                  <span className="text-[#00AEEF]">{result.mos} / 5.0</span>
                </div>
                <Progress value={(result.mos / 5) * 100} className="h-2" />
              </div>

              {/* WER */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className={`${textPrimary} cursor-help`}>발음 정확도 (WER)</span>
                    </TooltipTrigger>
                    <TooltipContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
                      Word Error Rate - 단어 오류율 (높을수록 정확)
                    </TooltipContent>
                  </Tooltip>
                  <span className="text-[#00AEEF]">{result.wer}%</span>
                </div>
                <Progress value={result.wer} className="h-2" />
              </div>
            </div>
          </TooltipProvider>

          {/* Review Summary */}
          <div className={`${surfaceBg} rounded-lg p-4 border ${borderColor} mt-6`}>
            <p className={`text-sm ${textPrimary} italic`}>
              "{result.reviewSummary}"
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
