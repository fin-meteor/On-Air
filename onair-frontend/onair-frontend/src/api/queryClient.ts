import { QueryClient } from '@tanstack/react-query';
import { queryKeys } from './queryKeys';

/**
 * TanStack Query Client 설정
 *
 * 전역 기본 옵션:
 * - 캐시 시간: 5분
 * - 자동 리패치: 포커스/재연결 시
 * - 재시도: 1회
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 30초 동안 최신 데이터로 간주 (대시보드 최신성 요구)
      staleTime: 1000 * 30,

      // 캐시는 5분간 유지 후 정리
      gcTime: 1000 * 60 * 5,

      // 포커스/재연결 시에만 필요하면 리패치
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchOnMount: 'always',

      // 실패 시 2회까지 재시도 (지수 백오프)
      retry: 2,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 8000),
      structuralSharing: true,
    },
    mutations: {
      // Mutation 실패 시 즉시 사용자에게 오류 표기
      retry: false,
    },
  },
});

export const invalidateDashboardProjects = async () => {
  await queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.projects() });
};

export const refetchDashboardProjects = async () => {
  await queryClient.refetchQueries({
    queryKey: queryKeys.dashboard.projects(),
    type: 'active',
  });
};
