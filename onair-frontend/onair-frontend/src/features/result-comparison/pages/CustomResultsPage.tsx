import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Moon, Sun, AlertCircle } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/Card';
import { Badge } from '@/shared/components/ui/badge';
import { TopRecommendation } from '../components/TopRecommendation';
import { ExportSection } from '../components/ExportSection';
import { AudioPlayer } from '../components/AudioPlayer';
import { EvaluationMetrics } from '../components/EvaluationMetrics';
import { useResultsData } from '../hooks/useResultsData';
import { useResultsStore } from '../stores/resultsStore';
import type {
  CustomWorkflowOutput,
  CustomWorkflowStep,
  ProjectResults,
} from '../types/results.types';
import { RouteBuilders } from '@/routes/routes';

export function CustomResultsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { data, isLoading, error } = useResultsData(projectId);
  const [isDark, setIsDark] = useState(false);

  const selectedCandidateId = useResultsStore((state) => state.selectedCandidateId);
  const syncSelection = useResultsStore((state) => state.syncSelection);
  const setSelectedCandidate = useResultsStore((state) => state.setSelectedCandidate);
  const resetStore = useResultsStore((state) => state.reset);

  useEffect(() => {
    if (data?.projectType && data.projectType !== 'custom' && projectId) {
      navigate(RouteBuilders.results(projectId), { replace: true });
    }
  }, [data?.projectType, navigate, projectId]);

  useEffect(() => {
    const candidates = data?.candidates ?? [];
    const preferred = data?.topRecommendation ?? null;
    syncSelection(candidates, preferred);
  }, [data, syncSelection]);

  useEffect(() => {
    return () => {
      resetStore();
    };
  }, [resetStore]);

  const steps = useMemo(() => {
    if (!data) return [];
    if (data.customWorkflow?.steps?.length) {
      return data.customWorkflow.steps;
    }
    return buildFallbackCustomSteps(data);
  }, [data]);

  const topCandidate =
    data?.candidates.find((c) => c.id === data.topRecommendation) ?? data?.candidates[0];
  const selectedCandidate =
    data?.candidates.find((c) => c.id === selectedCandidateId) ?? data?.candidates[0];

  const bgColor = isDark ? 'bg-[#121212]' : 'bg-background';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';

  if (isLoading) {
    return (
      <div className={`min-h-screen ${bgColor} flex items-center justify-center`}>
        <div className={`flex flex-col items-center gap-4 ${textPrimary}`}>
          <Loader2 className="w-8 h-8 animate-spin" />
          <p>커스텀 더빙 결과를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`min-h-screen ${bgColor} flex items-center justify-center`}>
        <div className={`text-center space-y-4 ${textPrimary}`}>
          <h2 className="text-2xl">결과를 불러올 수 없습니다</h2>
          <p className={textSecondary}>
            {error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.'}
          </p>
          <Button onClick={() => navigate('/dashboard')}>대시보드로 돌아가기</Button>
        </div>
      </div>
    );
  }

  if (!data || data.projectType !== 'custom') {
    return (
      <div className={`min-h-screen ${bgColor} flex items-center justify-center`}>
        <div className={`text-center space-y-4 ${textPrimary}`}>
          <h2 className="text-2xl">커스텀 결과를 찾을 수 없습니다</h2>
          <p className={textSecondary}>프로젝트가 아직 완료되지 않았거나 권한이 없습니다.</p>
          <Button onClick={() => navigate('/dashboard')}>대시보드로 돌아가기</Button>
        </div>
      </div>
    );
  }

  const statusSummary = buildStatusSummary(steps);

  return (
    <div className={`min-h-screen ${bgColor}`}>
      <header className={`border-b ${borderColor} ${isDark ? 'bg-[#1A1A1A]' : 'bg-white'}`}>
        <div className="max-w-6xl mx-auto px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/dashboard')}
              className={isDark ? 'text-[#A0A0A0] hover:text-[#E0E0E0]' : ''}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <p className={`text-xs uppercase tracking-wide ${textSecondary}`}>커스텀 워크플로우</p>
              <h1 className={`text-3xl font-semibold ${textPrimary}`}>{data.projectName}</h1>
              <p className={`${textSecondary} text-sm mt-1`}>
                완료 시각: {new Date(data.completedAt).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsDark((prev) => !prev)}
              className={isDark ? 'text-[#A0A0A0] hover:text-[#E0E0E0] hover:bg-[#252525]' : ''}
              title={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>
            <Button
              variant="outline"
              className={isDark ? 'border-[#2A2A2A] text-[#E0E0E0] hover:bg-[#252525]' : ''}
              onClick={() => projectId && navigate(RouteBuilders.customDubbing(projectId))}
            >
              워크플로우 편집
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-8 py-8 space-y-8">
        <section className={`border ${borderColor} rounded-xl p-6 ${isDark ? 'bg-[#1A1A1A]' : 'bg-white'}`}>
          <h2 className={`text-xl font-semibold mb-4 ${textPrimary}`}>단계 진행 현황</h2>
          <div className="flex flex-wrap gap-4">
            {statusSummary.map((item) => (
              <div key={item.id} className="flex items-center gap-2 text-sm">
                <span className={`w-2.5 h-2.5 rounded-full ${item.color}`}></span>
                <span className={textSecondary}>{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        {topCandidate && (
          <TopRecommendation
            isDark={isDark}
            result={{
              audioUrl: topCandidate.audioUrl ?? '',
              script: topCandidate.script ?? '스크립트 정보가 제공되지 않았습니다.',
              overallScore: topCandidate.scores.overall,
              similarity: topCandidate.scores.similarity,
              mos: topCandidate.scores.mos,
              wer: topCandidate.scores.wer,
              reviewSummary: topCandidate.aiReview || 'AI 리뷰가 준비되는 대로 표시됩니다.',
            }}
          />
        )}

        <section className="space-y-6">
          {steps.map((step, index) => (
            <StepCard
              key={step.id}
              step={step}
              index={index}
              isDark={isDark}
              selectedCandidateId={selectedCandidateId}
              onSelectCandidate={setSelectedCandidate}
            />
          ))}

          {!steps.length && (
            <Card className={`p-6 border ${borderColor} ${isDark ? 'bg-[#1A1A1A]' : 'bg-white'}`}>
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-[#F97316]" />
                <div>
                  <h3 className={`text-lg font-semibold mb-1 ${textPrimary}`}>단계 정보가 없습니다</h3>
                  <p className={textSecondary}>
                    백엔드에서 커스텀 워크플로우 단계를 아직 전달하지 않았습니다. 추후 업데이트될 예정입니다.
                  </p>
                </div>
              </div>
            </Card>
          )}
        </section>

        <ExportSection
          isDark={isDark}
          selectedCandidateName={selectedCandidate?.name ?? '선택된 후보 없음'}
        />
      </main>
    </div>
  );
}

interface StepCardProps {
  step: CustomWorkflowStep;
  index: number;
  isDark: boolean;
  selectedCandidateId: string | null;
  onSelectCandidate: (id: string | null) => void;
}

function StepCard({ step, index, isDark, selectedCandidateId, onSelectCandidate }: StepCardProps) {
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const surfaceBg = isDark ? 'bg-[#1E1E1E]' : 'bg-card';

  return (
    <Card className={`p-6 border ${borderColor} ${surfaceBg}`}>
      <div className="flex flex-col gap-2 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className={`text-xs uppercase tracking-wide ${textSecondary}`}>STEP {step.order ?? index + 1}</p>
            <h3 className={`text-2xl font-semibold ${textPrimary}`}>{step.title}</h3>
            {step.subtitle && <p className={`${textSecondary} mt-1`}>{step.subtitle}</p>}
          </div>
          <StatusBadge status={step.status} />
        </div>
        {step.description && <p className={textSecondary}>{step.description}</p>}
      </div>

      <div className="space-y-4">
        {step.outputs.map((output, outputIndex) => (
          <StepOutputRenderer
            key={`${step.id}-${output.type}-${outputIndex}`}
            output={output}
            isDark={isDark}
            selectedCandidateId={selectedCandidateId}
            onSelectCandidate={onSelectCandidate}
          />
        ))}
      </div>
    </Card>
  );
}

interface StepOutputRendererProps {
  output: CustomWorkflowOutput;
  isDark: boolean;
  selectedCandidateId: string | null;
  onSelectCandidate: (id: string | null) => void;
}

function StepOutputRenderer({
  output,
  isDark,
  selectedCandidateId,
  onSelectCandidate,
}: StepOutputRendererProps) {
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const surfaceBg = isDark ? 'bg-[#252525]' : 'bg-muted/50';

  if (output.type === 'text') {
    return (
      <div className="space-y-2">
        <h4 className={`text-sm font-semibold ${textPrimary}`}>{output.label}</h4>
        {output.description && <p className={`text-sm ${textSecondary}`}>{output.description}</p>}
        <div className={`p-4 rounded-lg border ${borderColor} ${surfaceBg}`}>
          <p className={`text-sm leading-relaxed ${textPrimary}`}>{output.content}</p>
        </div>
      </div>
    );
  }

  if (output.type === 'list') {
    return (
      <div className="space-y-2">
        <h4 className={`text-sm font-semibold ${textPrimary}`}>{output.label}</h4>
        {output.description && <p className={`text-sm ${textSecondary}`}>{output.description}</p>}
        <ul className={`list-disc pl-5 space-y-1 ${textSecondary}`}>
          {output.items.map((item, idx) => (
            <li key={`${output.label}-${idx}`}>{item}</li>
          ))}
        </ul>
      </div>
    );
  }

  if (output.type === 'audio') {
    return (
      <div className="space-y-2">
        <h4 className={`text-sm font-semibold ${textPrimary}`}>{output.label}</h4>
        {output.description && <p className={`text-sm ${textSecondary}`}>{output.description}</p>}
        <AudioPlayer audioUrl={output.url} isDark={isDark} />
      </div>
    );
  }

  if (output.type === 'metrics') {
    return (
      <div className="space-y-2">
        <h4 className={`text-sm font-semibold ${textPrimary}`}>{output.label}</h4>
        {output.description && <p className={`text-sm ${textSecondary}`}>{output.description}</p>}
        <EvaluationMetrics
          isDark={isDark}
          overallScore={output.scores.overall}
          similarity={output.scores.similarity}
          mos={output.scores.mos}
          wer={output.scores.wer}
        />
      </div>
    );
  }

  if (output.type === 'timestamps') {
    return (
      <div className="space-y-2">
        <h4 className={`text-sm font-semibold ${textPrimary}`}>{output.label}</h4>
        {output.description && <p className={`text-sm ${textSecondary}`}>{output.description}</p>}
        <div className={`p-4 rounded-lg border ${borderColor} ${surfaceBg} space-y-2`}>
          {output.segments.map((segment, idx) => (
            <div key={`${segment.start}-${idx}`} className={`flex items-start gap-3 ${textSecondary}`}>
              <span className="font-mono text-xs">
                {segment.start.toFixed(1)}s - {segment.end.toFixed(1)}s
              </span>
              <p className={`text-sm ${textPrimary}`}>{segment.text}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (output.type === 'candidates') {
    return (
      <div className="space-y-4">
        <div>
          <h4 className={`text-sm font-semibold ${textPrimary}`}>{output.label}</h4>
          {output.description && <p className={`text-sm ${textSecondary}`}>{output.description}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {output.candidates.map((candidate) => (
            <Card
              key={candidate.id}
              className={`p-4 border ${borderColor} ${
                selectedCandidateId === candidate.id ? 'ring-2 ring-[#00AEEF]' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className={`text-sm font-semibold ${textPrimary}`}>{candidate.name}</p>
                  <p className={`text-xs ${textSecondary}`}>ID: {candidate.id}</p>
                </div>
                <Button
                  size="sm"
                  variant={selectedCandidateId === candidate.id ? 'default' : 'outline'}
                  onClick={() => onSelectCandidate(candidate.id)}
                >
                  {selectedCandidateId === candidate.id ? '선택됨' : '선택'}
                </Button>
              </div>
              <AudioPlayer audioUrl={candidate.audioUrl} isDark={isDark} />
              <div className="mt-4">
                <EvaluationMetrics
                  isDark={isDark}
                  overallScore={candidate.scores.overall}
                  similarity={candidate.scores.similarity}
                  mos={candidate.scores.mos}
                  wer={candidate.scores.wer}
                />
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

interface StatusSummaryItem {
  id: string;
  label: string;
  color: string;
}

function buildStatusSummary(steps: CustomWorkflowStep[]): StatusSummaryItem[] {
  if (!steps.length) {
    return [
      {
        id: 'empty',
        label: '단계 정보 없음',
        color: 'bg-gray-400',
      },
    ];
  }

  return steps.map((step) => ({
    id: step.id,
    label: step.title,
    color: getStatusColor(step.status),
  }));
}

function StatusBadge({ status }: { status: CustomWorkflowStep['status'] }) {
  const label = getStatusLabel(status);
  const color = getStatusColor(status);

  return (
    <Badge className={`${color} text-white`}>
      {label}
    </Badge>
  );
}

function getStatusColor(status: CustomWorkflowStep['status']): string {
  switch (status) {
    case 'completed':
      return 'bg-emerald-500';
    case 'running':
      return 'bg-[#00AEEF]';
    case 'pending':
      return 'bg-gray-400';
    case 'error':
      return 'bg-red-500';
    default:
      return 'bg-gray-400';
  }
}

function getStatusLabel(status: CustomWorkflowStep['status']): string {
  switch (status) {
    case 'completed':
      return '완료';
    case 'running':
      return '진행 중';
    case 'pending':
      return '대기 중';
    case 'error':
      return '오류';
    default:
      return '알 수 없음';
  }
}

function buildFallbackCustomSteps(data: ProjectResults): CustomWorkflowStep[] {
  const steps: CustomWorkflowStep[] = [];
  const topCandidate =
    data.candidates.find((c) => c.id === data.topRecommendation) ?? data.candidates[0];

  steps.push({
    id: 'stt',
    order: 1,
    title: '음성-텍스트 변환 (STT)',
    subtitle: '원본 음성을 텍스트로 변환한 결과입니다.',
    status: 'completed',
    outputs: [
      {
        type: 'text',
        label: '전사 결과',
        description: '백엔드에서 STT 전문을 전달하면 여기 표시됩니다.',
        content: topCandidate?.script ?? '스크립트 정보가 아직 제공되지 않았습니다.',
      },
    ],
  });

  steps.push({
    id: 'tts',
    order: 2,
    title: '번역 및 음성 합성',
    subtitle: '생성된 더빙 후보를 확인해보세요.',
    status: data.candidates.length ? 'completed' : 'pending',
    outputs: [
      {
        type: 'candidates',
        label: '더빙 후보 목록',
        description: `${data.candidates.length}개의 후보가 생성되었습니다.`,
        candidates: data.candidates,
      },
    ],
  });

  if (topCandidate) {
    steps.push({
      id: 'evaluation',
      order: 3,
      title: '품질 평가 결과',
      subtitle: '유사도, MOS, WER 기반 평가를 확인하세요.',
      status: 'completed',
      outputs: [
        {
          type: 'metrics',
          label: `${topCandidate.name} 지표`,
          scores: topCandidate.scores,
        },
      ],
    });
  }

  return steps;
}