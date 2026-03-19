import { ChevronUp, ChevronDown, Terminal, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import type { WorkflowLogEntry } from '../../types/workflow.types';

interface BottomPanelProps {
  isOpen: boolean;
  onToggle: () => void;
  logs: WorkflowLogEntry[];
  isDark: boolean;
}

export function BottomPanel({ isOpen, onToggle, logs, isDark }: BottomPanelProps) {
  const getLogIcon = (type: WorkflowLogEntry['type']) => {
    switch (type) {
      case 'error':
        return <AlertCircle className="w-4 h-4 text-[#F87171]" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-[#FBBF24]" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-[#4ADE80]" />;
      default:
        return <Info className="w-4 h-4 text-[#00AEEF]" />;
    }
  };

  const getLogColor = (type: WorkflowLogEntry['type']) => {
    switch (type) {
      case 'error':
        return 'text-[#F87171]';
      case 'warning':
        return 'text-[#FBBF24]';
      case 'success':
        return 'text-[#4ADE80]';
      default:
        return isDark ? 'text-[#E0E0E0]' : 'text-foreground';
    }
  };

  const getLogStats = () => {
    const stats = logs.reduce((acc, log) => {
      acc[log.type] = (acc[log.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return stats;
  };

  const stats = getLogStats();

  return (
    <div className={`relative ${isDark ? 'bg-[#121212] border-[#2A2A2A]' : 'bg-white border-border'} border-t`}>
      <button
        onClick={onToggle}
        className={`w-full h-10 flex items-center justify-between px-4 transition-colors ${
          isDark ? 'hover:bg-[#1A1A1A]' : 'hover:bg-gray-50'
        }`}
      >
        <div className="flex items-center gap-3">
          <Terminal className="w-4 h-4 text-[#00AEEF]" />
          <span className={isDark ? 'text-[#E0E0E0]' : 'text-foreground'}>실행 로그</span>
          {logs.length > 0 && (
            <div className="flex items-center gap-2 text-xs">
              <span className={isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground'}>총 {logs.length}개</span>
              {stats.error > 0 && (
                <span className="text-[#F87171]">오류 {stats.error}</span>
              )}
              {stats.warning > 0 && (
                <span className="text-[#FBBF24]">경고 {stats.warning}</span>
              )}
              {stats.success > 0 && (
                <span className="text-[#4ADE80]">성공 {stats.success}</span>
              )}
            </div>
          )}
        </div>
        {isOpen ? (
          <ChevronDown className={`w-4 h-4 ${isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground'}`} />
        ) : (
          <ChevronUp className={`w-4 h-4 ${isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground'}`} />
        )}
      </button>

      {isOpen && (
        <div className={`h-64 ${isDark ? 'bg-[#1A1A1A]' : 'bg-gray-50'}`}>
          <ScrollArea className="h-full">
            <div className="p-4 font-mono text-xs flex flex-col gap-2">
              {logs.length === 0 ? (
                <div className={`text-center py-8 ${isDark ? 'text-[#666666]' : 'text-muted-foreground'}`}>
                  <Terminal className="w-8 h-8 opacity-50 mx-auto mb-2" />
                  <p>아직 실행 로그가 없습니다.</p>
                  <p>AI 에이전트 워크플로우를 실행하면 여기서 실시간 로그를 확인할 수 있습니다.</p>
                </div>
              ) : (
                logs.map((log, index) => (
                  <div
                    key={index}
                    className={`flex items-start gap-3 py-1 ${
                      log.nodeId ? 'pl-2 border-l-2 border-[#00AEEF]/30' : ''
                    }`}
                  >
                    {getLogIcon(log.type)}
                    <span className={isDark ? 'text-[#666666]' : 'text-muted-foreground'}>
                      [{log.timestamp}]
                    </span>
                    {log.nodeId && (
                      <span className={`px-1 rounded text-[10px] bg-[#00AEEF]/10 ${
                        isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground'
                      }`}>
                        {log.nodeId}
                      </span>
                    )}
                    <span className={`flex-1 ${getLogColor(log.type)}`}>
                      {log.message}
                    </span>
                    {log.details !== undefined && log.details !== null && (
                      <span className={isDark ? 'text-[#666666]' : 'text-muted-foreground'}>
                        {typeof log.details === 'string' ? log.details : JSON.stringify(log.details)}
                      </span>
                    )}
                  </div>
                ))
              )}
              
              {/* Auto-scroll to bottom */}
              {logs.length > 0 && (
                <div ref={(el) => el?.scrollIntoView({ behavior: 'smooth' })} />
              )}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  );
}