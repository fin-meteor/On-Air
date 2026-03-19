import { Profiler } from 'react';
import type { ProfilerOnRenderCallback } from 'react';
import { profileComponent } from '@/shared/utils/performanceMonitor';

interface PerformanceProfilerProps {
  id: string;
  children: React.ReactNode;
  onRender?: ProfilerOnRenderCallback;
}

/**
 * Constitution 원칙 V를 준수하는 성능 프로파일링 컴포넌트
 * React DevTools Profiler를 래핑하여 자동화된 성능 모니터링 제공
 */
export const PerformanceProfiler: React.FC<PerformanceProfilerProps> = ({
  id,
  children,
  onRender
}) => {
  const handleRender: ProfilerOnRenderCallback = (
    id,
    phase,
    actualDuration,
    baseDuration,
    startTime,
    commitTime
  ) => {
    // Constitution 성능 목표 검증
    profileComponent(id, phase, actualDuration, baseDuration, startTime, commitTime);
    
    // 커스텀 onRender 콜백 실행
    onRender?.(id, phase, actualDuration, baseDuration, startTime, commitTime);
  };

  // 프로덕션에서는 프로파일링 비활성화
  if (import.meta.env.DEV !== true) {
    return <>{children}</>;
  }

  return (
    <Profiler id={id} onRender={handleRender}>
      {children}
    </Profiler>
  );
};

