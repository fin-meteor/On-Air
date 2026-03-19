import { useRef, useEffect } from 'react';

/**
 * 개발 환경에서 컴포넌트 렌더링 횟수를 추적하는 유틸리티
 * Constitution 원칙 V: 성능 벤치마크 준수
 */
export const useRenderCount = (componentName: string) => {
  const renderCount = useRef(0);
  
  if (import.meta.env.DEV) {
    renderCount.current++;
    console.log(`🔄 ${componentName} rendered ${renderCount.current} times`);
  }
  
  return renderCount.current;
};

/**
 * 컴포넌트 렌더링 시간을 측정하는 훅
 */
export const useRenderTime = (componentName: string) => {
  const startTime = useRef<number>(0);
  
  if (import.meta.env.DEV) {
    startTime.current = performance.now();
    
    useEffect(() => {
      const endTime = performance.now();
      const renderTime = endTime - startTime.current;
      
      if (renderTime > 16) { // 60fps 기준 16ms 초과 시 경고
        console.warn(`⚠️ ${componentName} render time: ${renderTime.toFixed(2)}ms (>16ms)`);
      } else {
        console.log(`✅ ${componentName} render time: ${renderTime.toFixed(2)}ms`);
      }
    });
  }
};

/**
 * Props 변경을 추적하여 불필요한 리렌더링을 감지하는 훅
 */
export const useWhyDidYouUpdate = (name: string, props: Record<string, any>) => {
  const previousProps = useRef<Record<string, any>>({});
  
  useEffect(() => {
    if (previousProps.current && import.meta.env.DEV) {
      const allKeys = Object.keys({ ...previousProps.current, ...props });
      const changedProps: Record<string, { from: any; to: any }> = {};
      
      allKeys.forEach(key => {
        if (previousProps.current![key] !== props[key]) {
          changedProps[key] = {
            from: previousProps.current![key],
            to: props[key],
          };
        }
      });
      
      if (Object.keys(changedProps).length) {
        console.log(`🔍 ${name} re-rendered due to:`, changedProps);
      }
    }
    
    previousProps.current = props;
  }, [name, props]);
};

/**
 * React DevTools Profiler를 프로그래밍적으로 활용하는 유틸리티
 */
export const profileComponent = (
  id: string,
  phase: 'mount' | 'update' | 'nested-update',
  actualDuration: number,
  baseDuration: number,
  startTime: number,
  commitTime: number
) => {
  if (import.meta.env.DEV) {
    // 16ms (60fps) 초과 시 성능 경고
    if (actualDuration > 16) {
      console.warn(`🚨 Performance Warning: ${id} took ${actualDuration.toFixed(2)}ms to ${phase}`);
      console.log({
        phase,
        actualDuration: `${actualDuration.toFixed(2)}ms`,
        baseDuration: `${baseDuration.toFixed(2)}ms`,
        startTime,
        commitTime,
      });
    }
    
    // Constitution 목표: 100개 노드 렌더링 < 500ms 검증
    if (id.includes('canvas') && actualDuration > 500) {
      console.error(`❌ Canvas rendering exceeded 500ms target: ${actualDuration.toFixed(2)}ms`);
    }
  }
};

/**
 * Constitution 목표 달성 검증
 */
export const validateConstitutionTargets = {
  /**
   * 100개 노드 렌더링 < 500ms 검증
   */
  checkNodeRenderingPerformance: (nodeCount: number, renderTime: number) => {
    const target = 500; // 500ms 목표
    const isWithinTarget = renderTime < target;
    
    if (import.meta.env.DEV) {
      if (nodeCount >= 100) {
        if (isWithinTarget) {
          console.log(`✅ 100+ nodes (${nodeCount}) rendered in ${renderTime}ms (target: <${target}ms)`);
        } else {
          console.error(`❌ Constitution violation: ${nodeCount} nodes took ${renderTime}ms (target: <${target}ms)`);
        }
      }
    }
    
    return isWithinTarget;
  },
  
  /**
   * 드래그 60 FPS 유지 검증
   */
  checkDragPerformance: (frameTime: number) => {
    const target = 16.67; // 60fps = 16.67ms per frame
    const isWithinTarget = frameTime <= target;
    
    if (import.meta.env.DEV) {
      if (!isWithinTarget) {
        console.warn(`⚠️ Drag performance below 60 FPS: ${(1000/frameTime).toFixed(1)} FPS`);
      }
    }
    
    return isWithinTarget;
  },
  
  /**
   * 리렌더링 0개 목표 검증 (노드 드래그 시)
   */
  checkZeroReRender: (componentName: string, propsChanged: boolean) => {
    if (import.meta.env.DEV && !propsChanged) {
      console.error(`❌ Constitution violation: ${componentName} re-rendered without props change`);
      return false;
    }
    return true;
  }
};