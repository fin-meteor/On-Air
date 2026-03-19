import { useCallback } from 'react';
import type { Node, Edge } from 'reactflow';
import { saveWorkflow} from '../api/workflowService';
import { useWorkflowStore } from '../stores/workflowStore';
import type { WorkflowLogEntry } from '../types/workflow.types';

interface UseWorkflowSaveProps {
  nodes: Node[];
  edges: Edge[];
  addLog: (type: WorkflowLogEntry['type'], message: string, nodeId?: string) => void;
}

/**
 * 워크플로우 저장 관련 로직을 관리하는 커스텀 훅
 */
export function useWorkflowSave({
  nodes,
  edges,
  addLog,
}: UseWorkflowSaveProps) {
  const {
    workflowId,
    workflowName,
    workflowDescription,
    projectId, // 주석 해제
    setProjectId, // 추가 필요
    setSaved,
    markAsChanged,
  } = useWorkflowStore();

  /**
   * 워크플로우 저장
   */
  const handleSave = useCallback(async (): Promise<boolean> => {
    if (nodes.length === 0) {
      addLog('warning', '저장할 노드가 없습니다.');
      return false;
    }

    try {
      addLog('info', '워크플로우 저장 중...');

      const request = {
        projectId: projectId || null, // projectId가 있으면 사용, 없으면 null
        nodes,
        edges,
        title: workflowName,
        description: workflowDescription || '커스텀 더빙 워크플로우',
        projectType: 'custom',
      };

      // projectId가 있든 없든 같은 saveWorkflow 함수 사용
      const response = await saveWorkflow(request);

      if (response.success) {
        // 응답에서 받은 projectId를 저장
        if (response.projectId) {
          setProjectId(response.projectId);
          setSaved(response.projectId, new Date());
        } else {
          setSaved(workflowId || 'new', new Date());
        }
        addLog('success', `워크플로우가 저장되었습니다: ${workflowName}`);
        return true;
      } else {
        throw new Error(response.message || '저장에 실패했습니다.');
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '워크플로우 저장에 실패했습니다.';
      addLog('error', `워크플로우 저장 실패: ${errorMessage}`);
      return false;
    }
  }, [nodes, edges, workflowId, workflowName, workflowDescription, projectId, addLog, setSaved, setProjectId]);

  /**
   * 워크플로우 저장 (이름과 설명 포함)
   */
  const handleSaveWithMetadata = useCallback(async (
    name: string,
    description?: string
  ): Promise<boolean> => {
    // 이름과 설명을 임시로 설정
    useWorkflowStore.getState().setWorkflowName(name);
    if (description !== undefined) {
      useWorkflowStore.getState().setWorkflowDescription(description);
    }

    return handleSave();
  }, [handleSave]);

  return {
    handleSave,
    handleSaveWithMetadata,
    workflowId,
    isSaved: useWorkflowStore((state) => state.isSaved),
    hasUnsavedChanges: useWorkflowStore((state) => state.hasUnsavedChanges),
    markAsChanged,
  };
}
