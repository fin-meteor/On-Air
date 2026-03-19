// import { apiClient } from './index';
// import type {
//   DashboardProject,
//   DashboardProjectsResponse,
//   ProjectDeleteRequest,
//   ProjectEditRequest,
//   ProjectNameChangeRequest,
//   ProjectStartRequest,
//   ProjectStartResponse,
//   WorkflowResponse,
// } from '@/features/project-dashboard/types/dashboard.types';

// const DASHBOARD_BASE_URL = '/dashboard/project';

// export const fetchDashboardProjects = async (): Promise<DashboardProject[]> => {
//   const { data } = await apiClient.get<DashboardProjectsResponse>(DASHBOARD_BASE_URL);
//   return data.projects ?? [];
// };

// export const fetchProjectWorkflows = async (
//   payload: ProjectEditRequest,
// ): Promise<WorkflowResponse> => {
//   const { data } = await apiClient.post<WorkflowResponse>(`${DASHBOARD_BASE_URL}/edit`, payload);
//   return data;
// };

// export const startDashboardProject = async (
//   payload: ProjectStartRequest,
// ): Promise<ProjectStartResponse> => {
//   const { data } = await apiClient.post<ProjectStartResponse>(`${DASHBOARD_BASE_URL}/start`, payload);
//   return data;
// };

// export const renameDashboardProject = async (
//   payload: ProjectNameChangeRequest,
// ): Promise<void> => {
//   await apiClient.patch(`${DASHBOARD_BASE_URL}/namechange`, payload);
// };

// export const deleteDashboardProject = async (payload: ProjectDeleteRequest): Promise<void> => {
//   await apiClient.delete(`${DASHBOARD_BASE_URL}/delete`, {
//     data: payload,
//   });
// };

import { apiClient } from './index';
import type {
  DashboardProject,
  DashboardProjectsResponse,
  ProjectDeleteRequest,
  ProjectEditRequest,
  ProjectNameChangeRequest,
  ProjectStartRequest,
  ProjectStartResponse,
  WorkflowResponse,
  ProjectStatus, // ✅ 추가

} from '@/features/project-dashboard/types/dashboard.types';

const DASHBOARD_BASE_URL = '/dashboard/project'; // ✅ 백엔드 경로 확인 필요

// ✅ Mock 데이터 추가
const MOCK_PROJECTS: DashboardProject[] = [
  {
    projectId: 'mock-1',
    title: '완료된 프로젝트 1',
    description: '테스트용 완료 프로젝트',
    projectType: 'manual',
    status: 'completed',
    createdAt: '2025-01-10T09:00:00Z',
    updatedAt: '2025-01-15T10:30:00Z',
  },
  {
    projectId: 'mock-2',
    title: '완료된 커스텀 프로젝트',
    description: '커스텀 더빙 테스트',
    projectType: 'custom',
    status: 'completed',
    createdAt: '2025-01-12T11:00:00Z',
    updatedAt: '2025-01-14T14:20:00Z',
  },
  {
    projectId: 'mock-3',
    title: '진행 중인 프로젝트',
    description: '처리 중인 프로젝트',
    projectType: 'manual',
    status: 'completed',
    createdAt: '2025-01-20T08:00:00Z',
    updatedAt: '2025-01-20T09:15:00Z',
  },
];

// 개발 모드에서 Mock 사용 여부 (환경 변수 또는 localStorage로 제어)
const USE_MOCK_DATA = import.meta.env.DEV && 
  (import.meta.env.VITE_USE_MOCK === 'true' || localStorage.getItem('useMockData') === 'true');

export const fetchDashboardProjects = async (): Promise<DashboardProject[]> => {
  if (USE_MOCK_DATA) {
    console.log('🔧 [MOCK] Using mock dashboard projects');
    return Promise.resolve(MOCK_PROJECTS);
  }

  // ✅ 실제 백엔드 API 호출
  const { data } = await apiClient.get<DashboardProjectsResponse>(DASHBOARD_BASE_URL);
  
  // ✅ 백엔드 응답을 안전하게 처리 (status 필드가 없어도 됨)
  const projects = (data.projects ?? []).map((project) => ({
    ...project,
    // status 필드가 없으면 undefined로 유지 (normalizeProject에서 처리)
    status: project.status as ProjectStatus | undefined,
  }));
  
  return projects;
};

export const fetchProjectWorkflows = async (
  payload: ProjectEditRequest,
): Promise<WorkflowResponse> => {
  const { data } = await apiClient.post<WorkflowResponse>(`${DASHBOARD_BASE_URL}/edit`, payload);
  return data;
};

export const startDashboardProject = async (
  payload: ProjectStartRequest,
): Promise<ProjectStartResponse> => {
  const { data } = await apiClient.post<ProjectStartResponse>(`${DASHBOARD_BASE_URL}/start`, payload);
  return data;
};

export const renameDashboardProject = async (
  payload: ProjectNameChangeRequest,
): Promise<void> => {
  await apiClient.patch(`${DASHBOARD_BASE_URL}/namechange`, payload);
};

export const deleteDashboardProject = async (payload: ProjectDeleteRequest): Promise<void> => {
  await apiClient.delete(`${DASHBOARD_BASE_URL}/delete`, {
    data: payload,
  });
};

