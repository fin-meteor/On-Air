/**
 * 애플리케이션 라우트 상수 정의
 *
 * 모든 라우트 경로를 중앙에서 관리하여 타입 안정성과 유지보수성을 확보합니다.
 */

/**
 * 라우트 경로 타입
 */
export type RoutePath = string;

/**
 * 동적 파라미터를 포함한 라우트를 위한 헬퍼 함수 타입
 */
export type RouteBuilder<T extends Record<string, string>> = (params: T) => string;

/**
 * 애플리케이션 라우트 경로 상수
 */
export const ROUTES = {
  // 인증 관련
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',

  // 대시보드
  DASHBOARD: '/dashboard',

  // 프로젝트 관련
  PROJECT: '/project/:projectId',
  MANUAL_DUBBING: '/project/:projectId/manual',
  CUSTOM_DUBBING: '/project/:projectId/custom',
  RESULTS: '/project/:projectId/results',
  CUSTOM_RESULTS: '/project/:projectId/results/custom',
  
  // 단순 접근 라우트 (개발/테스트용)
  MANUAL_DUBBING_SIMPLE: '/manual-dubbing',
  CUSTOM_DUBBING_SIMPLE: '/custom-dubbing',
} as const;

/**
 * 라우트 키 타입 (타입 안정성 확보)
 */
export type RouteKey = keyof typeof ROUTES;

/**
 * 동적 라우트 빌더 함수들
 *
 * 파라미터를 받아서 실제 경로를 생성합니다.
 */
export const RouteBuilders = {
  /**
   * 프로젝트 상세 경로 생성
   */
  project: (projectId: string): string =>
    `/project/${projectId}`,

  /**
   * 매뉴얼 더빙 경로 생성
   */
  manualDubbing: (projectId: string): string =>
    `/project/${projectId}/manual`,

  /**
   * 커스텀 더빙 경로 생성
   */
  customDubbing: (projectId: string): string =>
    `/project/${projectId}/custom`,

  /**
   * 결과 비교 경로 생성
   */
  results: (projectId: string): string =>
    `/project/${projectId}/results`,

  /**
   * 커스텀 결과 경로 생성
   */
  customResults: (projectId: string): string =>
    `/project/${projectId}/results/custom`,
} as const;

/**
 * 인증이 필요한 라우트 목록
 */
export const PROTECTED_ROUTES: RouteKey[] = [
  'DASHBOARD',
  'PROJECT',
  'MANUAL_DUBBING',
  'CUSTOM_DUBBING',
  'RESULTS',
  'CUSTOM_RESULTS',
];

/**
 * 인증된 사용자가 접근하면 안 되는 라우트 (리다이렉트)
 */
export const AUTH_ROUTES: RouteKey[] = [
  'LOGIN',
  'SIGNUP',
];
