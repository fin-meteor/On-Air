export type ProjectStatus = 'completed';

export type ProjectType = 'manual' | 'custom' | 'standard' | 'menual';
export type NormalizedProjectType = Exclude<ProjectType, 'menual'>;

export interface DashboardProject {
  projectId: string;
  title: string;
  description?: string;
  projectType: ProjectType;
  status?: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

export type NormalizedDashboardProject = Omit<DashboardProject, 'projectType'> & {
  projectType: NormalizedProjectType;
};

export interface DashboardProjectsResponse {
  projects: DashboardProject[];
}

export interface DashboardFilters {
  search?: string;
  status?: ProjectStatus | 'all';
  sort?: 'recent' | 'oldest' | 'name';
}

export interface ProjectEditRequest {
  project_id: string;
}

export type WorkflowNodeType = string;

export interface WorkflowNode {
  workflow_id: string;
  node_id: string;
  type: WorkflowNodeType;
  position_x: string;
  position_y: string;
  target?: string;
  memo?: string;
}

export interface WorkflowResponse {
  status: 'ok' | 'error';
  workflows: WorkflowNode[];
  message?: string;
}

export interface ProjectNameChangeRequest {
  project_id: string;
  title: string;
}

export interface ProjectDeleteRequest {
  project_id: string;
}

export interface ProjectStartRequest {
  mode: 'manual' | 'custom';
}

export interface ProjectStartResponse {
  projectId: string;
}

