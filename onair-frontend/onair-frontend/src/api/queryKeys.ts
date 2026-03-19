/**
 * TanStack Query Key Factory
 *
 * 모든 query key를 중앙에서 관리하여 타입 안정성과 일관성을 확보합니다.
 *
 * @example
 * // 프로젝트 목록 조회
 * useQuery({ queryKey: queryKeys.projects.list(), ... })
 *
 * // 특정 프로젝트 조회
 * useQuery({ queryKey: queryKeys.projects.detail(projectId), ... })
 */

export const queryKeys = {
  /**
   * 대시보드 전용 Query Keys
   */
  dashboard: {
    all: ['dashboard'] as const,
    projects: () => [...queryKeys.dashboard.all, 'projects'] as const,
    project: (projectId: string) => [...queryKeys.dashboard.projects(), projectId] as const,
    workflows: (projectId: string) => [...queryKeys.dashboard.project(projectId), 'workflows'] as const,
    stats: () => [...queryKeys.dashboard.all, 'stats'] as const,
  },

  /**
   * 인증 관련 Query Keys
   */
  auth: {
    all: ['auth'] as const,
    me: () => [...queryKeys.auth.all, 'me'] as const,
  },

  /**
   * 프로젝트 관련 Query Keys
   */
  projects: {
    all: ['projects'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.projects.all, 'list', filters] as const,
    detail: (id: string) => [...queryKeys.projects.all, 'detail', id] as const,
    workflows: (projectId: string) =>
      [...queryKeys.projects.detail(projectId), 'workflows'] as const,
  },

  /**
   * 워크플로우 관련 Query Keys
   */
  workflows: {
    all: ['workflows'] as const,
    detail: (id: string) => [...queryKeys.workflows.all, 'detail', id] as const,
    execution: (workflowId: string, executionId: string) =>
      [...queryKeys.workflows.detail(workflowId), 'execution', executionId] as const,
    status: (executionId: string) =>
      [...queryKeys.workflows.all, 'status', executionId] as const,
  },

  /**
   * AI 에이전트 관련 Query Keys
   */
  agents: {
    all: ['agents'] as const,
    quality: (audioPath: string) =>
      [...queryKeys.agents.all, 'quality', audioPath] as const,
    transcription: (audioPath: string) =>
      [...queryKeys.agents.all, 'transcription', audioPath] as const,
    translation: (text: string, targetLang: string) =>
      [...queryKeys.agents.all, 'translation', text, targetLang] as const,
  },

  /**
   * 결과 비교 관련 Query Keys
   */
  results: {
    all: ['results'] as const,
    comparison: (projectId: string, resultIds: string[]) =>
      [...queryKeys.results.all, 'comparison', projectId, ...resultIds] as const,
    evaluation: (resultId: string) =>
      [...queryKeys.results.all, 'evaluation', resultId] as const,
  },
} as const;
