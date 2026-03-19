import { useState } from "react";
import { Card } from "./ui/card";
import { Play, Pause, SkipBack, SkipForward, RefreshCw, Save, ArrowLeft, Download } from "lucide-react";
import { Badge } from "./ui/badge";

interface ScriptSegment {
  id: number;
  startTime: string;
  endTime: string;
  originalText: string;
  translatedText: string;
  isEdited: boolean;
}

interface ScriptEditorPageProps {
  onNavigateBack: () => void;
}

export function ScriptEditorPage({ onNavigateBack }: ScriptEditorPageProps) {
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
    {
      id: 5,
      startTime: "00:15",
      endTime: "00:19",
      originalText: "Our advanced AI technology ensures accurate dubbing",
      translatedText: "우리의 고급 AI 기술은 정확한 더빙을 보장합니다",
      isEdited: false,
    },
    {
      id: 6,
      startTime: "00:19",
      endTime: "00:23",
      originalText: "Sign up today for a free trial",
      translatedText: "오늘 무료 평가판을 신청하세요",
      isEdited: true,
    },
  ]);

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div 
              onClick={onNavigateBack}
              className="w-10 h-10 border border-border bg-muted/10 rounded-lg flex items-center justify-center hover:bg-muted/20 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <h2>스크립트 실시간 편집</h2>
              <p className="text-muted-foreground opacity-60">더빙 음성을 들으며 스크립트를 수정하세요</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="bg-transparent h-8 px-4">
              수정됨: 2개
            </Badge>
            <div className="w-28 h-10 border border-border bg-muted/10 rounded flex items-center justify-center gap-2 hover:bg-muted/20 transition-colors cursor-pointer">
              <Download className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">내보내기</span>
            </div>
            <div className="w-24 h-10 border border-border bg-muted/30 rounded flex items-center justify-center gap-2 hover:bg-muted/40 transition-colors cursor-pointer">
              <Save className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">저장</span>
            </div>
          </div>
        </div>

        {/* Audio Player Control */}
        <Card className="p-6 bg-transparent">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h3>더빙 음성 재생</h3>
              <div className="flex items-center gap-2">
                <div className="w-20 h-8 border border-border bg-muted/10 rounded text-center flex items-center justify-center">
                  <span className="text-muted-foreground">00:12</span>
                </div>
                <span className="text-muted-foreground">/</span>
                <div className="w-20 h-8 border border-border bg-muted/10 rounded text-center flex items-center justify-center">
                  <span className="text-muted-foreground">00:23</span>
                </div>
              </div>
            </div>

            {/* Waveform Timeline */}
            <div className="relative">
              <div className="h-20 border border-border bg-muted/10 rounded-lg flex items-center px-4">
                <div className="flex-1 flex items-end gap-1">
                  {[...Array(80)].map((_, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-border rounded-sm transition-all hover:bg-foreground/20"
                      style={{ height: `${Math.random() * 48 + 12}px` }}
                    ></div>
                  ))}
                </div>
              </div>
              {/* Progress Line */}
              <div
                className="absolute top-0 bottom-0 w-1 bg-foreground/50 rounded-full"
                style={{ left: `${(currentTime / 23) * 100}%` }}
              >
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-foreground rounded-full"></div>
              </div>
            </div>

            {/* Time Markers */}
            <div className="flex items-center justify-between px-2">
              {segments.map((segment, index) => (
                <div key={segment.id} className="flex flex-col items-center">
                  <div className="w-px h-2 bg-border"></div>
                  <span className="text-muted-foreground opacity-40 mt-1" style={{ fontSize: '0.75rem' }}>
                    {segment.startTime}
                  </span>
                </div>
              ))}
            </div>

            {/* Player Controls */}
            <div className="flex items-center justify-center gap-4 pt-2">
              <div className="w-11 h-11 border border-border bg-muted/10 rounded-full flex items-center justify-center hover:bg-muted/20 transition-colors cursor-pointer">
                <SkipBack className="w-5 h-5 text-muted-foreground" />
              </div>
              <div className="w-14 h-14 border-2 border-border bg-muted/10 rounded-full flex items-center justify-center hover:bg-muted/20 transition-colors cursor-pointer">
                {isPlaying ? (
                  <Pause className="w-6 h-6 text-muted-foreground" />
                ) : (
                  <Play className="w-6 h-6 text-muted-foreground ml-1" />
                )}
              </div>
              <div className="w-11 h-11 border border-border bg-muted/10 rounded-full flex items-center justify-center hover:bg-muted/20 transition-colors cursor-pointer">
                <SkipForward className="w-5 h-5 text-muted-foreground" />
              </div>
            </div>
          </div>
        </Card>

        {/* Script Segments */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3>스크립트 세그먼트</h3>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground opacity-60">총 {segments.length}개 세그먼트</span>
            </div>
          </div>

          <div className="space-y-3">
            {segments.map((segment, index) => (
              <Card
                key={segment.id}
                className={`p-5 bg-transparent transition-all ${
                  currentTime >= index * 4 && currentTime < (index + 1) * 4
                    ? "border-2 border-foreground/20 bg-muted/20"
                    : ""
                }`}
              >
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 border border-border bg-muted/20 rounded-full flex items-center justify-center">
                        <span className="text-muted-foreground opacity-60">{segment.id}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-14 h-7 border border-border bg-muted/30 rounded text-center flex items-center justify-center">
                          <span className="text-muted-foreground opacity-60" style={{ fontSize: '0.875rem' }}>
                            {segment.startTime}
                          </span>
                        </div>
                        <span className="text-muted-foreground opacity-30">→</span>
                        <div className="w-14 h-7 border border-border bg-muted/30 rounded text-center flex items-center justify-center">
                          <span className="text-muted-foreground opacity-60" style={{ fontSize: '0.875rem' }}>
                            {segment.endTime}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {segment.isEdited && (
                        <Badge variant="outline" className="bg-transparent">
                          수정됨
                        </Badge>
                      )}
                      <div className="w-9 h-9 border border-border bg-muted/10 rounded flex items-center justify-center hover:bg-muted/20 transition-colors cursor-pointer">
                        <Play className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="w-9 h-9 border border-border bg-muted/10 rounded flex items-center justify-center hover:bg-muted/20 transition-colors cursor-pointer">
                        <RefreshCw className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </div>
                  </div>

                  {/* Original Text */}
                  <div className="space-y-2">
                    <p className="text-muted-foreground opacity-60">원문</p>
                    <div className="p-3 border border-border bg-muted/5 rounded-lg">
                      <p className="text-muted-foreground">{segment.originalText}</p>
                    </div>
                  </div>

                  {/* Translated/Editable Text */}
                  <div className="space-y-2">
                    <p className="text-muted-foreground opacity-60">번역 스크립트 (편집 가능)</p>
                    <div className="relative">
                      <textarea
                        className="w-full p-3 border border-border bg-muted/10 rounded-lg resize-none focus:outline-none focus:border-foreground/30 focus:bg-muted/15 transition-colors"
                        rows={2}
                        defaultValue={segment.translatedText}
                      />
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between pt-4 pb-8">
          <div 
            onClick={onNavigateBack}
            className="w-32 h-11 border border-border bg-muted/10 rounded flex items-center justify-center gap-2 hover:bg-muted/20 transition-colors cursor-pointer"
          >
            <span className="text-muted-foreground">취소</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-40 h-11 border border-border bg-muted/10 rounded flex items-center justify-center gap-2 hover:bg-muted/20 transition-colors cursor-pointer">
              <span className="text-muted-foreground">초기화</span>
            </div>
            <div className="w-40 h-11 border border-border bg-muted/30 rounded flex items-center justify-center gap-2 hover:bg-muted/40 transition-colors cursor-pointer">
              <RefreshCw className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">전체 재생성</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
