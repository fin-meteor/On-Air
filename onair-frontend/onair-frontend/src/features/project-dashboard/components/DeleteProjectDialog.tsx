import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/components/ui/alert-dialog';
import { AlertTriangle } from 'lucide-react';
import { cn } from '@/shared/components/ui/utils';

interface DeleteProjectDialogProps {
  isOpen: boolean;
  isDark: boolean;
  projectTitle?: string;
  isSubmitting?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteProjectDialog({
  isOpen,
  isDark,
  projectTitle,
  isSubmitting = false,
  onConfirm,
  onCancel,
}: DeleteProjectDialogProps) {
  // 기존 스타일 패턴 반영
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const warningBg = isDark ? 'bg-[#1E1E1E]' : 'bg-muted';
  const warningBorder = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const warningText = isDark ? 'text-red-400' : 'text-red-600';
  const hoverBg = isDark ? 'hover:bg-[#2A2A2A]' : 'hover:bg-muted/50';

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && !isSubmitting && onCancel()}>
      <AlertDialogContent 
        className={cn(
          "max-w-md",
          isDark ? "!bg-[#242424]" : "!bg-white",
          isDark ? "border-[#333333]" : "border-border",
          isDark ? "text-[#E0E0E0]" : "text-foreground"
        )}
      >
        <AlertDialogHeader className="space-y-4">
          <div className={`flex items-start gap-3 p-4 rounded-lg border ${warningBg} ${warningBorder}`}>
            <AlertTriangle 
              className={`w-5 h-5 ${warningText} flex-shrink-0 mt-0.5`} 
            />
            <div className="flex-1">
              <AlertDialogTitle className={`text-lg font-semibold ${textPrimary}`}>
                프로젝트를 삭제할까요?
              </AlertDialogTitle>
            </div>
          </div>
          
          <AlertDialogDescription className={`text-sm leading-relaxed ${textSecondary} space-y-3`}>
            <p>
              다음 프로젝트를 삭제하시겠습니까?
            </p>
            <div className={`p-3 rounded-md border ${warningBg} ${warningBorder}`}>
              <p className={`font-medium ${textPrimary} break-words`}>
                "{projectTitle || '선택된 프로젝트'}"
              </p>
            </div>
            <p className={`text-xs ${warningText} font-medium`}>
              ⚠️ 이 작업은 되돌릴 수 없습니다.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <AlertDialogFooter className="gap-2 sm:flex-row sm:justify-end mt-4">
          <AlertDialogCancel 
            onClick={onCancel} 
            disabled={isSubmitting}
            className={hoverBg}
          >
            취소
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            // ✅ 수정: 라이트/다크 모드 모두에서 명확하게 보이도록 색상 명시
            className={
              isDark 
                ? "bg-red-600 text-white hover:bg-red-700 font-medium" 
                : "bg-red-600 text-white hover:bg-red-700 font-medium"
            }
            disabled={isSubmitting}
          >
            {isSubmitting ? '삭제 중...' : '삭제하기'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}