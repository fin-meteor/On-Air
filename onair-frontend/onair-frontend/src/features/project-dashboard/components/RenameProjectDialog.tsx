import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Input } from '@/shared/components/ui/input';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/components/ui/utils';

interface RenameProjectDialogProps {
  isOpen: boolean;
  isDark: boolean;
  defaultValue?: string;
  isSubmitting?: boolean;
  onSubmit: (nextTitle: string) => void;
  onClose: () => void;
}

export function RenameProjectDialog({
  isOpen,
  isDark,
  defaultValue,
  isSubmitting = false,
  onSubmit,
  onClose,
}: RenameProjectDialogProps) {
  const [title, setTitle] = useState(defaultValue ?? '');

  useEffect(() => {
    if (isOpen) {
      setTitle(defaultValue ?? '');
    }
  }, [isOpen, defaultValue]);

  const handleOpenChange = (open: boolean) => {
    if (!open && !isSubmitting) {
      onClose();
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
  };

  // 기존 스타일 패턴 반영

  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const inputBg = isDark ? 'bg-[#1E1E1E]' : 'bg-background';
  const inputBorder = isDark ? 'border-[#2A2A2A]' : 'border-input';
  const hoverBg = isDark ? 'hover:bg-[#2A2A2A]' : 'hover:bg-muted/50';

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent 
        className={cn(
          "max-w-md",
          isDark ? "!bg-[#242424]" : "!bg-white",
          isDark ? "border-[#333333]" : "border-border",
          isDark ? "text-[#E0E0E0]" : "text-foreground"
        )}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <DialogHeader className="space-y-2">
            <DialogTitle className={`text-xl font-semibold ${textPrimary}`}>
              프로젝트 이름 변경
            </DialogTitle>
            <DialogDescription className={`text-sm ${textSecondary}`}>
              새로운 프로젝트 이름을 입력해 주세요.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Input
              value={title}
              autoFocus
              onChange={(event) => setTitle(event.target.value)}
              placeholder="프로젝트 이름을 입력하세요"
              disabled={isSubmitting}
              className={`${inputBg} ${inputBorder} ${textPrimary} placeholder:${textSecondary}`}
              maxLength={80}
            />
            <p className={`text-xs ${textSecondary}`}>
              {title.length}/80자
            </p>
          </div>

          <DialogFooter className="gap-2 sm:flex-row sm:justify-end">
            <Button 
              type="button" 
              variant="ghost" 
              onClick={onClose} 
              disabled={isSubmitting}
              className={hoverBg}
            >
              취소
            </Button>
            <Button 
              type="submit" 
              disabled={!title.trim() || isSubmitting}
              className="bg-[#00AEEF] hover:bg-[#0088CC] text-white"
            >
              {isSubmitting ? '저장 중...' : '적용'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}