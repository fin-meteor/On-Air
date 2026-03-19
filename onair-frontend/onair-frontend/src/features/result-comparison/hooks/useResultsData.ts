import { useQuery } from '@tanstack/react-query';
import type { ProjectResults } from '../types/results.types';
import { getProjectResults } from '../api/resultsService';

/**
 * useResultsData Hook
 *
 * 프로젝트 결과 데이터를 로딩하는 React Query 훅
 *
 * @param projectId - 프로젝트 ID
 * @returns React Query result with ProjectResults data
 *
 * @example
 * ```tsx
 * function ResultsPage() {
 *   const { projectId } = useParams();
 *   const { data, isLoading, error } = useResultsData(projectId);
 *
 *   if (isLoading) return <LoadingSpinner />;
 *   if (error) return <ErrorMessage />;
 *
 *   return <ResultsView data={data} />;
 * }
 * ```
 */
export function useResultsData(projectId: string | undefined) {
  return useQuery({
    queryKey: ['project-results', projectId],
    queryFn: async (): Promise<ProjectResults | null> => {
      if (!projectId) {
        throw new Error('프로젝트 ID가 필요합니다.');
      }

      return getProjectResults(projectId);
    },
    enabled: !!projectId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
  });
}

/**
 * prefetchResultsData
 *
 * 결과 데이터를 미리 로딩하여 캐시에 저장
 * (예: 프로젝트 목록에서 미리 로딩)
 *
 * @example
 * ```tsx
 * import { queryClient } from '@/api/queryClient';
 * import { prefetchResultsData } from '@/features/result-comparison/hooks/useResultsData';
 *
 * // In project list hover
 * const handleProjectHover = (projectId: string) => {
 *   prefetchResultsData(queryClient, projectId);
 * };
 * ```
 */
export async function prefetchResultsData(
  queryClient: any,
  projectId: string
): Promise<void> {
  await queryClient.prefetchQuery({
    queryKey: ['project-results', projectId],
    queryFn: () => getProjectResults(projectId),
    staleTime: 5 * 60 * 1000,
  });
}
