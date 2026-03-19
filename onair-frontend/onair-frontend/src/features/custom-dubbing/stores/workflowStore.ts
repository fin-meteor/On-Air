import { create } from 'zustand';
import type {
  WorkflowNode as DashboardWorkflowNode,
  WorkflowResponse,
} from '@/features/project-dashboard/types/dashboard.types';

interface WorkflowStore {
  // 저장 상태
  isSaved: boolean;
  lastSavedAt: Date | null;
  workflowId: string | null;
  hasUnsavedChanges: boolean;

  // 워크플로우 메타데이터
  workflowName: string;
  workflowDescription?: string;
  projectId?: string;

  // 대시보드 연동 상태
  dashboardWorkflowNodes: DashboardWorkflowNode[];
  dashboardWorkflowStatus: WorkflowResponse['status'] | null;

  // Actions
  setSaved: (workflowId: string, savedAt: Date) => void;
  setUnsaved: () => void;
  setWorkflowName: (name: string) => void;
  setWorkflowDescription: (description?: string) => void;
  setProjectId: (projectId?: string) => void;
  markAsChanged: () => void;
  loadDashboardWorkflow: (
    response: WorkflowResponse,
    meta: { projectId: string; title?: string; description?: string },
  ) => void;
  resetDashboardWorkflow: () => void;
  reset: () => void;
}

export const useWorkflowStore = create<WorkflowStore>((set) => ({
  isSaved: false,
  lastSavedAt: null,
  workflowId: null,
  hasUnsavedChanges: false,
  workflowName: '커스텀 더빙 워크플로우',
  workflowDescription: undefined,
  projectId: undefined,
  dashboardWorkflowNodes: [],
  dashboardWorkflowStatus: null,

  setSaved: (workflowId, savedAt) => {
    set({
      isSaved: true,
      lastSavedAt: savedAt,
      workflowId,
      hasUnsavedChanges: false,
    });
  },

  setUnsaved: () => {
    set({
      isSaved: false,
      lastSavedAt: null,
      workflowId: null,
      hasUnsavedChanges: true,
    });
  },

  setWorkflowName: (name) => {
    set({ workflowName: name });
  },

  setWorkflowDescription: (description) => {
    set({ workflowDescription: description });
  },

  setProjectId: (projectId) => {
    set({ projectId });
  },

  markAsChanged: () => {
    set((state) => ({
      hasUnsavedChanges: state.workflowId !== null, // 저장된 워크플로우가 있을 때만 변경사항으로 표시
    }));
  },

  loadDashboardWorkflow: (response, meta) => {
    set({
      projectId: meta.projectId,
      workflowName: meta.title ?? '커스텀 더빙 워크플로우',
      workflowDescription: meta.description,
      dashboardWorkflowNodes: response.workflows ?? [],
      dashboardWorkflowStatus: response.status,
    });
  },

  resetDashboardWorkflow: () => {
    set({
      dashboardWorkflowNodes: [],
      dashboardWorkflowStatus: null,
    });
  },

  reset: () => {
    set({
      isSaved: false,
      lastSavedAt: null,
      workflowId: null,
      hasUnsavedChanges: false,
      workflowName: '커스텀 더빙 워크플로우',
      workflowDescription: undefined,
      projectId: undefined,
      dashboardWorkflowNodes: [],
      dashboardWorkflowStatus: null,
    });
  },
}));

