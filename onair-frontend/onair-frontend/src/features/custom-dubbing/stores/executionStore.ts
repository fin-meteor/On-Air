import { create } from 'zustand';
import type { Node, Edge } from 'reactflow';

export interface NodeExecutionState {
  nodeId: string;
  status: 'idle' | 'running' | 'completed' | 'error' | 'paused';
  progress: number; // 0-100
  startTime?: number;
  endTime?: number;
  result?: any;
  error?: string;
  message?: string;
}

export interface WorkflowExecution {
  id: string;
  status: 'idle' | 'running' | 'paused' | 'completed' | 'error' | 'stopped';
  startTime?: number;
  endTime?: number;
  pauseTime?: number;
  nodes: Node[];
  edges: Edge[];
  nodeStates: Record<string, NodeExecutionState>;
  overallProgress: number; // 0-100
  currentLevel: number;
  totalLevels: number;
  error?: string;
}

interface ExecutionStore {
  // Current execution
  currentExecution: WorkflowExecution | null;

  // Execution history
  executionHistory: WorkflowExecution[];

  // Actions
  startExecution: (id: string, nodes: Node[], edges: Edge[], totalLevels: number) => void;
  pauseExecution: () => void;
  resumeExecution: () => void;
  stopExecution: () => void;
  completeExecution: () => void;

  // Node state updates
  updateNodeState: (nodeId: string, state: Partial<NodeExecutionState>) => void;
  setNodeStatus: (nodeId: string, status: NodeExecutionState['status']) => void;
  setNodeProgress: (nodeId: string, progress: number, message?: string) => void;
  setNodeResult: (nodeId: string, result: any) => void;
  setNodeError: (nodeId: string, error: string) => void;

  // Overall progress
  updateOverallProgress: () => void;
  setCurrentLevel: (level: number) => void;

  // Reset
  resetExecution: () => void;
  clearHistory: () => void;

  // Get execution by ID
  getExecutionById: (id: string) => WorkflowExecution | undefined;
}

export const useExecutionStore = create<ExecutionStore>((set, get) => ({
  currentExecution: null,
  executionHistory: [],

  startExecution: (id, nodes, edges, totalLevels) => {
    const nodeStates: Record<string, NodeExecutionState> = {};

    nodes.forEach((node) => {
      if (node.type === 'ai-agent') {
        nodeStates[node.id] = {
          nodeId: node.id,
          status: 'idle',
          progress: 0,
        };
      }
    });

    const execution: WorkflowExecution = {
      id,
      status: 'running',
      startTime: Date.now(),
      nodes,
      edges,
      nodeStates,
      overallProgress: 0,
      currentLevel: 0,
      totalLevels,
    };

    set({ currentExecution: execution });
  },

  pauseExecution: () => {
    const { currentExecution } = get();
    if (!currentExecution) return;

    set({
      currentExecution: {
        ...currentExecution,
        status: 'paused',
        pauseTime: Date.now(),
      },
    });
  },

  resumeExecution: () => {
    const { currentExecution } = get();
    if (!currentExecution) return;

    set({
      currentExecution: {
        ...currentExecution,
        status: 'running',
        pauseTime: undefined,
      },
    });
  },

  stopExecution: () => {
    const { currentExecution, executionHistory } = get();
    if (!currentExecution) return;

    const stoppedExecution: WorkflowExecution = {
      ...currentExecution,
      status: 'stopped',
      endTime: Date.now(),
    };

    set({
      currentExecution: null,
      executionHistory: [...executionHistory, stoppedExecution],
    });
  },

  completeExecution: () => {
    const { currentExecution, executionHistory } = get();
    if (!currentExecution) return;

    const completedExecution: WorkflowExecution = {
      ...currentExecution,
      status: 'completed',
      endTime: Date.now(),
      overallProgress: 100,
    };

    set({
      currentExecution: null,
      executionHistory: [...executionHistory, completedExecution],
    });
  },

  updateNodeState: (nodeId, state) => {
    const { currentExecution } = get();
    if (!currentExecution) return;

    const existingState = currentExecution.nodeStates[nodeId] || {
      nodeId,
      status: 'idle',
      progress: 0,
    };

    set({
      currentExecution: {
        ...currentExecution,
        nodeStates: {
          ...currentExecution.nodeStates,
          [nodeId]: {
            ...existingState,
            ...state,
          },
        },
      },
    });

    // Auto-update overall progress
    get().updateOverallProgress();
  },

  setNodeStatus: (nodeId, status) => {
    const { currentExecution } = get();
    if (!currentExecution) return;

    const updates: Partial<NodeExecutionState> = { status };

    if (status === 'running' && !currentExecution.nodeStates[nodeId]?.startTime) {
      updates.startTime = Date.now();
    } else if ((status === 'completed' || status === 'error') && !currentExecution.nodeStates[nodeId]?.endTime) {
      updates.endTime = Date.now();
      updates.progress = status === 'completed' ? 100 : currentExecution.nodeStates[nodeId]?.progress || 0;
    }

    get().updateNodeState(nodeId, updates);
  },

  setNodeProgress: (nodeId, progress, message) => {
    get().updateNodeState(nodeId, { progress, message });
  },

  setNodeResult: (nodeId, result) => {
    get().updateNodeState(nodeId, { result, status: 'completed', progress: 100, endTime: Date.now() });
  },

  setNodeError: (nodeId, error) => {
    get().updateNodeState(nodeId, { error, status: 'error', endTime: Date.now() });
  },

  updateOverallProgress: () => {
    const { currentExecution } = get();
    if (!currentExecution) return;

    const nodeStates = Object.values(currentExecution.nodeStates);
    if (nodeStates.length === 0) return;

    const totalProgress = nodeStates.reduce((sum, state) => sum + state.progress, 0);
    const overallProgress = Math.round(totalProgress / nodeStates.length);

    set({
      currentExecution: {
        ...currentExecution,
        overallProgress,
      },
    });
  },

  setCurrentLevel: (level) => {
    const { currentExecution } = get();
    if (!currentExecution) return;

    set({
      currentExecution: {
        ...currentExecution,
        currentLevel: level,
      },
    });
  },

  resetExecution: () => {
    set({ currentExecution: null });
  },

  clearHistory: () => {
    set({ executionHistory: [] });
  },

  getExecutionById: (id) => {
    const { currentExecution, executionHistory } = get();

    if (currentExecution?.id === id) {
      return currentExecution;
    }

    return executionHistory.find((exec) => exec.id === id);
  },
}));
