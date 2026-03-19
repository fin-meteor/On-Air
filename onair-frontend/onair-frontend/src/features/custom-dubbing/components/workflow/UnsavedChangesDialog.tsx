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

interface UnsavedChangesDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveAndExit: () => void;
  onExitWithoutSaving: () => void;
  isDark: boolean;
}

/**
 * 저장되지 않은 변경사항 확인 다이얼로그
 */
export function UnsavedChangesDialog({
  isOpen,
  onClose,
  onSaveAndExit,
  onExitWithoutSaving,
  isDark,
}: UnsavedChangesDialogProps) {
  const bgColor = isDark ? 'bg-[#242424]' : 'bg-white';
  const borderColor = isDark ? 'border-[#333333]' : 'border-gray-200';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-gray-900';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-gray-600';

  const handleSaveAndExit = () => {
    onSaveAndExit();
    onClose();
  };

  const handleExitWithoutSaving = () => {
    onExitWithoutSaving();
    onClose();
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className={`${bgColor} ${borderColor} ${textPrimary}`}>
        <AlertDialogHeader>
          <AlertDialogTitle className={textPrimary}>
            저장되지 않은 변경사항
          </AlertDialogTitle>
          <AlertDialogDescription className={textSecondary}>
            현재 워크플로우에 저장되지 않은 변경사항이 있습니다. 저장하지 않고 나가시겠습니까?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            className={isDark ? 'border-[#333333] text-[#E0E0E0] hover:bg-[#2A2A2A]' : ''}
          >
            취소
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleExitWithoutSaving}
            className={`${
              isDark
                ? 'bg-[#666666] hover:bg-[#777777] text-white'
                : 'bg-gray-500 hover:bg-gray-600 text-white'
            }`}
          >
            저장하지 않고 나가기
          </AlertDialogAction>
          <AlertDialogAction
            onClick={handleSaveAndExit}
            className="bg-[#00AEEF] hover:bg-[#0099D6] text-white"
          >
            저장하고 나가기
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

