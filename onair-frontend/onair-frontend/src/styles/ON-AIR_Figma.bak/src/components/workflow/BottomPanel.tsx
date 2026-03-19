import React from 'react';
import { ChevronUp, ChevronDown, Terminal, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';

interface BottomPanelProps {
  isOpen: boolean;
  onToggle: () => void;
  logs: Array<{ type: 'info' | 'error' | 'success', message: string, timestamp: string }>;
  isDark: boolean;
}

export function BottomPanel({ isOpen, onToggle, logs, isDark }: BottomPanelProps) {
  const getLogIcon = (type: string) => {
    switch (type) {
      case 'error':
        return <AlertCircle className="w-4 h-4 text-[#F87171]" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-[#4ADE80]" />;
      default:
        return <Info className="w-4 h-4 text-[#3B82F6]" />;
    }
  };

  const getLogColor = (type: string) => {
    switch (type) {
      case 'error':
        return 'text-[#F87171]';
      case 'success':
        return 'text-[#4ADE80]';
      default:
        return isDark ? 'text-[#E0E0E0]' : 'text-foreground';
    }
  };

  const bgColor = isDark ? 'bg-[#121212]' : 'bg-background';
  const bgHover = isDark ? 'hover:bg-[#1A1A1A]' : 'hover:bg-muted/50';
  const surfaceBg = isDark ? 'bg-[#1A1A1A]' : 'bg-muted/30';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const textMuted = isDark ? 'text-[#666666]' : 'text-muted-foreground';

  return (
    <div className={`relative ${bgColor} border-t ${borderColor}`}>
      <button
        onClick={onToggle}
        className={`w-full h-10 flex items-center justify-between px-4 ${bgHover} transition-colors`}
      >
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#00AEEF]" />
          <span className={textPrimary}>콘솔</span>
          {logs.length > 0 && (
            <span className={`${textSecondary} text-xs`}>({logs.length} 로그)</span>
          )}
        </div>
        {isOpen ? (
          <ChevronDown className={`w-4 h-4 ${textSecondary}`} />
        ) : (
          <ChevronUp className={`w-4 h-4 ${textSecondary}`} />
        )}
      </button>

      {isOpen && (
        <div className={`h-64 ${surfaceBg}`}>
          <ScrollArea className="h-full">
            <div className="p-4 font-mono text-xs space-y-2">
              {logs.length === 0 ? (
                <div className={textMuted}>아직 로그가 없습니다. "실행"을 클릭하여 워크플로우를 시작하세요.</div>
              ) : (
                logs.map((log, index) => (
                  <div key={index} className="flex items-start gap-3">
                    {getLogIcon(log.type)}
                    <span className={textMuted}>[{log.timestamp}]</span>
                    <span className={getLogColor(log.type)}>{log.message}</span>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  );
}
