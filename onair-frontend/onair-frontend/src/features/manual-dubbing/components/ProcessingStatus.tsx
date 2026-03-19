import { Loader2 } from 'lucide-react';
import type { ProcessingStage } from '../types/manualDubbing.types';

/**
 * ProcessingStatus Props
 */
interface ProcessingStatusProps {
  /** 현재 처리 단계 */
  currentStage: ProcessingStage | null;
  /** 전체 진행률 (0-100) */
  overallProgress: number;
  /** 처리 중 여부 */
  isProcessing: boolean;
  /** WebSocket 연결 상태 */
  connectionStatus: 'disconnected' | 'connecting' | 'connected' | 'error' | 'reconnecting';
  /** 예상 소요 시간 (초) */
  estimatedTime?: number;
  /** 시작 시간 */
  startTime?: string;
  /** 에러 메시지 */
  error?: string | null;
  /** 다크 모드 여부 */
  isDark?: boolean;
}

/**
 * 실시간 처리 상태 표시 컴포넌트 (단순화 버전)
 */
export function ProcessingStatus({
  // isProcessing,
  error,
  isDark = false,
}: ProcessingStatusProps) {
  // 에러 상태
  if (error) {
    return (
      <div className={`w-full flex flex-col items-center justify-center gap-4 p-12 rounded-lg border ${
        isDark ? 'bg-[#1A1A1A] border-[#333333]' : 'bg-card border-border'
      }`}>
        <div className={`text-lg font-semibold ${isDark ? 'text-[#F87171]' : 'text-red-600'}`}>
          처리 중 오류가 발생했습니다
        </div>
        <div className={`text-sm text-center ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
          {error}
        </div>
      </div>
    );
  }

  // 처리 중 상태 (단순화)
  return (
    <div className={`w-full flex flex-col items-center justify-center gap-6 p-12 rounded-lg border ${
      isDark ? 'bg-[#1A1A1A] border-[#333333]' : 'bg-card border-border'
    }`}>
      {/* 로딩 스피너 */}
      <Loader2 
        className={`w-16 h-16 animate-spin ${isDark ? 'text-[#00AEEF]' : 'text-[#00AEEF]'}`} 
      />
      
      {/* 텍스트 */}
      <div className="flex flex-col items-center gap-2">
        <h3 className={`text-xl font-semibold ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
          더빙중입니다
        </h3>
        <p className={`text-sm ${isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground'}`}>
          잠시만 기다려 주세요...
        </p>
      </div>
    </div>
  );
}