import React, { useState } from 'react';
import { Button } from './ui/button';
import { ArrowLeft, Edit, Share2 } from 'lucide-react';
import { TopRecommendation } from './results/TopRecommendation';
import { ComparisonTable } from './results/ComparisonTable';
import { ExportSection } from './results/ExportSection';

interface ProjectResultsProps {
  isDark?: boolean;
  projectName?: string;
  onBack?: () => void;
  onEditWorkflow?: () => void;
}

export function ProjectResults({
  isDark = false,
  projectName = '애니메이션 더빙 프로젝트',
  onBack,
  onEditWorkflow,
}: ProjectResultsProps) {
  const [selectedCandidateId, setSelectedCandidateId] = useState('1');

  const bgColor = isDark ? 'bg-[#141414]' : 'bg-background';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';

  // Mock data
  const topResult = {
    audioUrl: '',
    script: '안녕하세요, 여러분! 오늘은 정말 멋진 날씨네요. 이 영상에서는 AI 더빙 기술에 대해 자세히 알아보겠습니다. 최신 기술을 활용하면 원본 화자의 감정과 억양을 거의 완벽하게 재현할 수 있습니다. 이제 언어의 장벽 없이 전 세계 시청자들과 소통할 수 있게 되었습니다.',
    overallScore: 92,
    similarity: 95,
    mos: 4.5,
    wer: 98,
    reviewSummary: '원본의 리듬을 거의 완벽하게 재현했으며, 음질과 발음 모두 매우 우수하여 즉시 사용 가능한 수준입니다.',
  };

  const candidates = [
    {
      id: '1',
      name: '번역 후보 1 - 높은 톤',
      overallScore: 92,
      similarity: 95,
      mos: 4.5,
      wer: 98,
    },
    {
      id: '2',
      name: '번역 후보 2 - 자연스러운 톤',
      overallScore: 88,
      similarity: 90,
      mos: 4.3,
      wer: 96,
    },
    {
      id: '3',
      name: '번역 후보 3 - 낮은 톤',
      overallScore: 85,
      similarity: 87,
      mos: 4.2,
      wer: 94,
    },
  ];

  const selectedCandidate = candidates.find((c) => c.id === selectedCandidateId) || candidates[0];

  return (
    <div className={`min-h-screen ${bgColor}`}>
      {/* Page Header */}
      <div className={`border-b ${borderColor} ${isDark ? 'bg-[#1A1A1A]' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {onBack && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onBack}
                  className={isDark ? 'text-[#A0A0A0] hover:text-[#E0E0E0]' : ''}
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              )}
              <div>
                <h1 className={`text-3xl ${textPrimary}`}>프로젝트 결과: {projectName}</h1>
                <p className={`${textSecondary} mt-1`}>AI 더빙 완료 - 최종 결과물을 확인하세요</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {onEditWorkflow && (
                <Button
                  variant="outline"
                  onClick={onEditWorkflow}
                  className={isDark ? 'border-[#2A2A2A] text-[#E0E0E0] hover:bg-[#252525]' : ''}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  워크플로우 편집
                </Button>
              )}
              <Button
                variant="outline"
                className={isDark ? 'border-[#2A2A2A] text-[#E0E0E0] hover:bg-[#252525]' : ''}
              >
                <Share2 className="w-4 h-4 mr-2" />
                공유
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-8 py-8">
        {/* Top Recommendation */}
        <TopRecommendation isDark={isDark} result={topResult} />

        {/* Comparison Table */}
        <ComparisonTable
          isDark={isDark}
          candidates={candidates}
          selectedId={selectedCandidateId}
          onSelect={setSelectedCandidateId}
        />

        {/* Export Section */}
        <ExportSection isDark={isDark} selectedCandidateName={selectedCandidate.name} />
      </div>
    </div>
  );
}
