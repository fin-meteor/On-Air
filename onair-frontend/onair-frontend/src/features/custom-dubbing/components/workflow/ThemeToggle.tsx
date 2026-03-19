import { Sun, Moon } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
}

export function ThemeToggle({ isDark, onToggle }: ThemeToggleProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={onToggle}
      className={`h-9 w-9 ${isDark ? 'text-[#A0A0A0] hover:text-[#E0E0E0] hover:bg-[#242424]' : 'text-muted-foreground hover:text-foreground hover:bg-accent'}`}
      title={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
    >
      {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </Button>
  );
}