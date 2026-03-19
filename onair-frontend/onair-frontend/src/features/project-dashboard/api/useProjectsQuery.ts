import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/api';
import { fetchDashboardProjects } from '@/api/dashboardService';
import type {
  DashboardProject,
  NormalizedDashboardProject,
  ProjectType,
  ProjectStatus,
} from '../types/dashboard.types';

const normalizeProjectType = (type: ProjectType): NormalizedDashboardProject['projectType'] => {
  if (type === 'menual') return 'manual';
  return type ?? 'standard';
};

const normalizeProject = (project: DashboardProject): NormalizedDashboardProject => {
  const status: ProjectStatus = 'completed';
  
  return {
    ...project,
    projectType: normalizeProjectType(project.projectType),
    status, // 항상 'completed' 이상의 값이 보장됨
  };
};

export const useProjectsQuery = () => {
  return useQuery({
    queryKey: queryKeys.dashboard.projects(),
    queryFn: async () => {
      const projects = await fetchDashboardProjects();
      return projects.map(normalizeProject);
    },
  });
};

