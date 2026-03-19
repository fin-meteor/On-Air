import { useState } from 'react';
import { Loader2, X, ArrowRight, Workflow, ListOrdered } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Badge } from '@/shared/components/ui/badge';
// import { startDashboardProject } from '@/api/dashboardService'; // 제거
// import { notifyError, notifyInfo } from '@/shared/utils/notifications'; // 제거

interface ProjectModeSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMode: (mode: 'manual' | 'custom') => void; // projectId 파라미터 제거
  isDark: boolean;
}

export function ProjectModeSelectionModal({
  isOpen,
  onClose,
  onSelectMode,
  isDark,
}: ProjectModeSelectionModalProps) {
  const bgColor = isDark ? 'bg-[#242424]' : 'bg-white';
  const borderColor = isDark ? 'border-[#333333]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const cardBg = isDark ? 'bg-[#2A2A2A]' : 'bg-white';
  const hoverBg = isDark ? 'hover:bg-[#2A2A2A]' : 'hover:bg-muted/50';

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedMode, setSelectedMode] = useState<'manual' | 'custom' | null>(null);

  const handleModeSelect = (mode: 'manual' | 'custom') => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSelectedMode(mode);
    
    try {
      // API 호출 없이 바로 모드만 전달
      onSelectMode(mode);
      onClose();
    } finally {
      setIsSubmitting(false);
      setSelectedMode(null);
    }
  };

  const isButtonDisabled = (mode: 'manual' | 'custom') => isSubmitting && selectedMode !== mode;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={`max-w-[1200px] p-0 gap-0 ${bgColor} ${borderColor} ${textPrimary} [&>button]:hidden`}
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
      >
        {/* Header */}
        <DialogHeader className={`px-8 py-6 border-b ${borderColor}`}>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-2xl mb-2">어떤 방식으로 더빙을 시작할까요?</DialogTitle>
              <DialogDescription className={textSecondary}>
                프로젝트에 맞는 방식을 선택해 주세요.
              </DialogDescription>
            </div>
            <button
              onClick={onClose}
              aria-label="모드 선택 모달 닫기"
              className={`${textSecondary} ${hoverBg} rounded p-1 transition-colors`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </DialogHeader>

        {/* Body - Mode Cards */}
        <div className="p-8">
          <div className="grid grid-cols-2 gap-6">
            {/* Manual Mode Card */}
            <button
              onClick={() => handleModeSelect('manual')}
              disabled={isSubmitting}
              aria-pressed={selectedMode === 'manual'}
              aria-busy={isSubmitting && selectedMode === 'manual'}
              className={`${cardBg} rounded-xl border-2 ${borderColor} p-8 text-left transition-all hover:scale-[1.02] hover:shadow-xl hover:border-[#00AEEF] group ${
                isButtonDisabled('manual') ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {/* Icon */}
              <div className="mb-6 flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#00AEEF]/20 to-[#0099D6]/20 border border-[#00AEEF]/30">
                <ListOrdered className="w-8 h-8 text-[#00AEEF]" />
              </div>

              {/* Title & Badge */}
              <div className="mb-3 flex items-center gap-3">
                <h3 className={`text-xl ${textPrimary}`}>스탠다드 더빙</h3>
                <Badge
                  variant="outline"
                  className="border-[#10B981] text-[#10B981] bg-[#10B981]/10"
                >
                  초보자 추천
                </Badge>
              </div>

              {/* Description */}
              <p className={`text-sm ${textSecondary} mb-6 leading-relaxed`}>
                가장 쉽고 빠른 방법입니다. 단계별 가이드를 따라 표준 AI 더빙을 완성하세요.
              </p>

              {/* Features List */}
              <div className={`space-y-2 mb-6 text-xs ${textSecondary}`}>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#00AEEF]" />
                  <span>단계별 안내 프로세스</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#00AEEF]" />
                  <span>사전 설정된 최적화 파이프라인</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#00AEEF]" />
                  <span>빠른 결과 확인</span>
                </div>
              </div>

              {/* Action Indicator */}
              <div className="flex items-center gap-2 text-[#00AEEF] group-hover:gap-3 transition-all">
                {isSubmitting && selectedMode === 'manual' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">이동 중...</span>
                  </>
                ) : (
                  <>
                    <span className="text-sm">시작하기</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </div>
            </button>

            {/* Custom Mode Card */}
            <button
              onClick={() => handleModeSelect('custom')}
              disabled={isSubmitting}
              aria-pressed={selectedMode === 'custom'}
              aria-busy={isSubmitting && selectedMode === 'custom'}
              className={`${cardBg} rounded-xl border-2 ${borderColor} p-8 text-left transition-all hover:scale-[1.02] hover:shadow-xl hover:border-[#8B5CF6] group ${
                isButtonDisabled('custom') ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {/* Icon */}
              <div className="mb-6 flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#8B5CF6]/20 to-[#7C3AED]/20 border border-[#8B5CF6]/30">
                <Workflow className="w-8 h-8 text-[#8B5CF6]" />
              </div>

              {/* Title & Badge */}
              <div className="mb-3 flex items-center gap-3">
                <h3 className={`text-xl ${textPrimary}`}>커스텀 더빙</h3>
                <Badge
                  variant="outline"
                  className="border-[#F59E0B] text-[#F59E0B] bg-[#F59E0B]/10"
                >
                  전문가용
                </Badge>
              </div>

              {/* Description */}
              <p className={`text-sm ${textSecondary} mb-6 leading-relaxed`}>
                모든 AI 에이전트를 직접 조합하여 자신만의 워크플로우를 설계하세요.
              </p>

              {/* Features List */}
              <div className={`space-y-2 mb-6 text-xs ${textSecondary}`}>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6]" />
                  <span>비주얼 노드 기반 에디터</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6]" />
                  <span>완전한 파라미터 제어</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6]" />
                  <span>재사용 가능한 워크플로우</span>
                </div>
              </div>

              {/* Action Indicator */}
              <div className="flex items-center gap-2 text-[#8B5CF6] group-hover:gap-3 transition-all">
                {isSubmitting && selectedMode === 'custom' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">이동 중...</span>
                  </>
                ) : (
                  <>
                    <span className="text-sm">시작하기</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </div>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}