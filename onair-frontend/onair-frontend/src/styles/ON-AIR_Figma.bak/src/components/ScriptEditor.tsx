import { useState } from "react";
import { Card } from "./ui/card";
import { Play, Pause, SkipBack, SkipForward, RefreshCw, Save } from "lucide-react";
import { Badge } from "./ui/badge";

interface ScriptSegment {
  id: number;
  startTime: string;
  endTime: string;
  originalText: string;
  translatedText: string;
  isEdited: boolean;
}

export function ScriptEditor() {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [segments, setSegments] = useState<ScriptSegment[]>([
    {
      id: 1,
      startTime: "00:00",
      endTime: "00:03",
      originalText: "Welcome to our platform",
      translatedText: "저희 플랫폼에 오신 것을 환영합니다",
      isEdited: false,
    },
    {
      id: 2,
      startTime: "00:03",
      endTime: "00:07",
      originalText: "We provide AI-powered dubbing services",
      translatedText: "우리는 AI 기반 더빙 서비스를 제공합니다",
      isEdited: false,
    },
    {
      id: 3,
      startTime: "00:07",
      endTime: "00:11",
      originalText: "With high quality results",
      translatedText: "높은 품질의 결과물을 제공합니다",
      isEdited: true,
    },
    {
      id: 4,
      startTime: "00:11",
      endTime: "00:15",
      originalText: "Try it now and see the difference",
      translatedText: "지금 사용해보시고 차이를 느껴보세요",
      isEdited: false,
    },
  ]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3>스크립트 편집</h3>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-transparent">
            수정됨: 1
          </Badge>
          <div className="w-24 h-8 border border-border bg-muted/30 rounded flex items-center justify-center gap-1">
            <Save className="w-3 h-3 text-muted-foreground" />
            <span className="text-muted-foreground">저장</span>
          </div>
        </div>
      </div>

      {/* Audio Player Control */}
      <Card className="p-5 bg-transparent">
        <div className="space-y-4">
          {/* Waveform Timeline */}
          <div className="relative">
            <div className="h-16 border border-border bg-muted/10 rounded flex items-center px-3">
              <div className="flex-1 flex items-center gap-0.5">
                {[...Array(60)].map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-border rounded"
                    style={{ height: `${Math.random() * 32 + 8}px` }}
                  ></div>
                ))}
              </div>
            </div>
            {/* Progress Line */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-foreground/40"
              style={{ left: `${(currentTime / 15) * 100}%` }}
            ></div>
          </div>

          {/* Time Display */}
          <div className="flex items-center justify-between text-muted-foreground">
            <span>00:00</span>
            <span>00:15</span>
          </div>

          {/* Player Controls */}
          <div className="flex items-center justify-center gap-4">
            <div className="w-10 h-10 border border-border bg-muted/10 rounded-full flex items-center justify-center hover:bg-muted/20 transition-colors">
              <SkipBack className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="w-12 h-12 border-2 border-border bg-muted/10 rounded-full flex items-center justify-center hover:bg-muted/20 transition-colors">
              {isPlaying ? (
                <Pause className="w-5 h-5 text-muted-foreground" />
              ) : (
                <Play className="w-5 h-5 text-muted-foreground ml-0.5" />
              )}
            </div>
            <div className="w-10 h-10 border border-border bg-muted/10 rounded-full flex items-center justify-center hover:bg-muted/20 transition-colors">
              <SkipForward className="w-4 h-4 text-muted-foreground" />
            </div>
          </div>
        </div>
      </Card>

      {/* Script Segments */}
      <div className="space-y-3">
        {segments.map((segment, index) => (
          <Card
            key={segment.id}
            className={`p-4 bg-transparent transition-all ${
              currentTime >= index * 4 && currentTime < (index + 1) * 4
                ? "border-2 border-foreground/20 bg-muted/20"
                : ""
            }`}
          >
            <div className="space-y-3">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-6 border border-border bg-muted/30 rounded text-center flex items-center justify-center">
                    <span className="text-muted-foreground opacity-60">
                      {segment.startTime}
                    </span>
                  </div>
                  <span className="text-muted-foreground opacity-40">→</span>
                  <div className="w-12 h-6 border border-border bg-muted/30 rounded text-center flex items-center justify-center">
                    <span className="text-muted-foreground opacity-60">
                      {segment.endTime}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {segment.isEdited && (
                    <Badge variant="outline" className="bg-transparent">
                      수정됨
                    </Badge>
                  )}
                  <div className="w-8 h-8 border border-border bg-muted/10 rounded flex items-center justify-center hover:bg-muted/20 transition-colors">
                    <RefreshCw className="w-3 h-3 text-muted-foreground" />
                  </div>
                </div>
              </div>

              {/* Original Text */}
              <div className="space-y-2">
                <p className="text-muted-foreground opacity-60">원문</p>
                <div className="p-3 border border-border bg-muted/5 rounded">
                  <p className="text-muted-foreground">{segment.originalText}</p>
                </div>
              </div>

              {/* Translated/Editable Text */}
              <div className="space-y-2">
                <p className="text-muted-foreground opacity-60">번역 스크립트</p>
                <div className="relative">
                  <textarea
                    className="w-full p-3 border border-border bg-muted/10 rounded resize-none focus:outline-none focus:border-foreground/30 transition-colors"
                    rows={2}
                    defaultValue={segment.translatedText}
                  />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <div className="w-32 h-10 border border-border bg-muted/10 rounded flex items-center justify-center gap-2 hover:bg-muted/20 transition-colors">
          <span className="text-muted-foreground">취소</span>
        </div>
        <div className="w-32 h-10 border border-border bg-muted/30 rounded flex items-center justify-center gap-2 hover:bg-muted/40 transition-colors">
          <RefreshCw className="w-4 h-4 text-muted-foreground" />
          <span className="text-muted-foreground">재생성</span>
        </div>
      </div>
    </div>
  );
}
