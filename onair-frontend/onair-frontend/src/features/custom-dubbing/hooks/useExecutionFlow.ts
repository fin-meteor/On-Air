  import { useCallback} from 'react';
  import type { Node, Edge } from 'reactflow';
  import {
    calculateExecutionOrder,
    validateWorkflow,
    estimateExecutionTime
  } from '../utils/workflowExecution';
  import { useExecutionStore } from '../stores/executionStore';
  import { executeWorkflow } from '../api/workflowService';
  import { useWorkflowStore } from '../stores/workflowStore';
  import type { WorkflowLogEntry } from '../types/workflow.types';

  interface UseExecutionFlowProps {
    nodes: Node[];
    edges: Edge[];
    addLog: (type: WorkflowLogEntry['type'], message: string, nodeId?: string) => void;
    setIsPanelOpen: (open: boolean) => void;
  }

  /**
   * 워크플로우 실행 관련 로직을 관리하는 커스텀 훅
   * 
   * 스펙 요구사항:
   * - 실행 로직 분리
   * - useCallback 메모이제이션 필수
   */
  export function useExecutionFlow({
  nodes,
  edges,
  addLog,
  setIsPanelOpen,
}: UseExecutionFlowProps) {
  const {
    currentExecution,
    startExecution,
    completeExecution,
  } = useExecutionStore();
  
  const { workflowId, projectId } = useWorkflowStore();

  const handleRun = useCallback(async () => {
    if (nodes.length === 0) {
      addLog('warning', '실행할 노드가 없습니다. 노드를 추가해주세요.');
      return;
    }

    const validation = validateWorkflow(nodes, edges);

    if (!validation.isValid) {
      addLog('error', '워크플로우 검증 실패:');
      validation.errors.forEach(error => addLog('error', `  - ${error}`));
      return;
    }

    if (validation.warnings.length > 0) {
      validation.warnings.forEach(warning => addLog('warning', warning));
    }

    const executionOrder = calculateExecutionOrder(nodes, edges);

    if (!executionOrder.isValid) {
      addLog('error', executionOrder.error || '실행 순서를 계산할 수 없습니다');
      return;
    }

    const estimatedTime = estimateExecutionTime(nodes, edges);

    setIsPanelOpen(true);
    addLog('info', `커스텀 더빙 워크플로우 실행 시작 (예상 시간: ${estimatedTime}초)`);
    addLog('info', `실행 순서: ${executionOrder.levels.length}개 레벨, ${executionOrder.order.length}개 노드`);

    try {
      addLog('info', '백엔드에 실행 요청 중...');

      const workflowName = useWorkflowStore.getState().workflowName || '커스텀 더빙 워크플로우';
      const workflowDescription = useWorkflowStore.getState().workflowDescription || '커스텀 더빙 워크플로우 실행';

      const audioInputNode = nodes.find(
        (node) => 
          node.type === 'ai-agent' && 
          (node.data as { agentType?: string })?.agentType === 'audio_input'
      );

      let file: File | undefined;
      if (audioInputNode) {
        const config = (audioInputNode.data as { config?: { file?: File } })?.config;
        const fileInput = document.getElementById(
          `file-upload-${audioInputNode.id}`
        ) as HTMLInputElement;
        
        if (fileInput?.files?.[0]) {
          file = fileInput.files[0];
        } else if (config?.file instanceof File) {
          file = config.file;
        }
      }
      
      // 실행 요청 (백엔드가 결과를 모두 처리함)
      const executeResponse = await executeWorkflow(
        {
          nodes,
          edges,
          title: workflowName,
          description: workflowDescription,
          projectType: 'custom',
          projectId: projectId || null,
        },
        file
      );

      if (!executeResponse.success || !executeResponse.project_id) {
        throw new Error(executeResponse.message || '실행 요청에 실패했습니다.');
      }

      const newProjectId = executeResponse.project_id;
      addLog('info', `프로젝트 ID: ${newProjectId}`);

      // 실행 시작 상태
      startExecution(newProjectId, nodes, edges, executionOrder.levels.length);

      // 폴링 없이 즉시 완료 처리
      completeExecution();
      addLog('success', '워크플로우 실행 완료');

    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '워크플로우 실행에 실패했습니다.';
      addLog('error', `워크플로우 실행 실패: ${errorMessage}`);
    }
  }, [nodes, edges, addLog, setIsPanelOpen, workflowId, projectId, startExecution, completeExecution]);

  // cleanup도 필요 없어짐
  const cleanup = useCallback(() => {}, []);

  return {
    handleRun,
    isExecuting: currentExecution?.status === 'running',
    cleanup,
  };
}

