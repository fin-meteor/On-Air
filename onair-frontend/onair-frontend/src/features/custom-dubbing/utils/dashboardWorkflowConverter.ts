import type { Node, Edge } from 'reactflow';
import type { WorkflowNode as DashboardWorkflowNode } from '@/features/project-dashboard/types/dashboard.types';
import type { AIAgentType, NodeData } from '../types/workflow.types';
import { getNodeDefinition } from './nodeDefinitions';

/**
 * 대시보드 워크플로우 응답을 React Flow 형식으로 변환
 */
export function convertDashboardWorkflowToReactFlow(
  dashboardNodes: DashboardWorkflowNode[],
  isDark: boolean = true
): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const nodeIdMap = new Map<string, string>(); // node_id → React Flow id 매핑

  // 1. 노드 변환
  dashboardNodes.forEach((dashboardNode) => {
    const reactFlowId = dashboardNode.node_id;
    nodeIdMap.set(dashboardNode.node_id, reactFlowId);

    // memo가 있으면 sticky-note 노드로 처리
    if (dashboardNode.memo) {
      nodes.push({
        id: reactFlowId,
        type: 'sticky-note',
        position: {
          x: parseFloat(dashboardNode.position_x) || 0,
          y: parseFloat(dashboardNode.position_y) || 0,
        },
        data: {
          text: dashboardNode.memo,
          isDark,
          onTextChange: () => {},
          onDelete: () => {},
        },
      });
      return;
    }

    // AI Agent 노드 처리
    const agentType = dashboardNode.type as AIAgentType;
    const nodeDefinition = getNodeDefinition(agentType);

    if (!nodeDefinition) {
      console.warn(`Unknown node type: ${agentType}, skipping node ${reactFlowId}`);
      return;
    }

    const nodeData: NodeData = {
      label: nodeDefinition.label,
      agentType,
      category: nodeDefinition.category,
      status: 'idle',
      icon: nodeDefinition.icon, // 추가
      inputs: nodeDefinition.inputs || [],
      outputs: nodeDefinition.outputs || [],
      config: {},
      isDark,
    };

    nodes.push({
      id: reactFlowId,
      type: 'ai-agent',
      position: {
        x: parseFloat(dashboardNode.position_x) || 0,
        y: parseFloat(dashboardNode.position_y) || 0,
      },
      data: nodeData,
    });
  });

  // 2. 엣지 변환 (target 필드 사용)
  dashboardNodes.forEach((dashboardNode) => {
    if (dashboardNode.target) {
      const sourceId = nodeIdMap.get(dashboardNode.node_id);
      const targetId = nodeIdMap.get(dashboardNode.target);

      if (sourceId && targetId) {
        // source 노드와 target 노드 찾기
        const sourceNode = nodes.find(n => n.id === sourceId);
        const targetNode = nodes.find(n => n.id === targetId);

        if (sourceNode && targetNode) {
          // source 노드의 첫 번째 output과 target 노드의 첫 번째 input 연결
          const sourceData = sourceNode.data as NodeData;
          const targetData = targetNode.data as NodeData;

          const sourceOutput = sourceData.outputs?.[0];
          const targetInput = targetData.inputs?.[0];

          if (sourceOutput && targetInput) {
            edges.push({
              id: `edge-${sourceId}-${targetId}`,
              source: sourceId,
              target: targetId,
              sourceHandle: sourceOutput.id,
              targetHandle: targetInput.id,
            });
          } else {
            // output/input이 없어도 기본 연결 생성
            edges.push({
              id: `edge-${sourceId}-${targetId}`,
              source: sourceId,
              target: targetId,
            });
          }
        }
      }
    }
  });

  return { nodes, edges };
}