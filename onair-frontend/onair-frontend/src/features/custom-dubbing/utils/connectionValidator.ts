import type { Node, Edge } from 'reactflow';
import { arePortsCompatible, getNodeDefinition } from './nodeDefinitions';
import type { PortDefinition, NodeData } from '../types/workflow.types';
import type { NodeLibraryItem } from '../types/workflow.types';

export interface ConnectionValidationResult {
  isValid: boolean;
  error?: string;
  warning?: string;
}

export interface ConnectionInfo {
  sourceNode: Node;
  targetNode: Node;
  sourcePort?: PortDefinition;
  targetPort?: PortDefinition;
}

export function validateConnection(
  sourceNode: Node,
  targetNode: Node,
  sourceHandle?: string | null,
  targetHandle?: string | null,
  existingEdges: Edge[] = []
): ConnectionValidationResult {
  // 1. Prevent self-connection
  if (sourceNode.id === targetNode.id) {
    return {
      isValid: false,
      error: '노드를 자기 자신에게 연결할 수 없습니다.'
    };
  }

  // 2. Get node definitions
  const sourceNodeData = sourceNode.data as NodeData;
  const targetNodeData = targetNode.data as NodeData;
  const sourceNodeDef = getNodeDefinition(sourceNodeData.agentType);
  const targetNodeDef = getNodeDefinition(targetNodeData.agentType);

  if (!sourceNodeDef || !targetNodeDef) {
    return {
      isValid: false,
      error: '노드 정의를 찾을 수 없습니다.'
    };
  }

  // 3. Find specific ports if handles are provided
  let sourcePort: PortDefinition | undefined;
  let targetPort: PortDefinition | undefined;

  if (sourceHandle) {
    sourcePort = sourceNodeDef.outputs.find(port => port.id === sourceHandle);
  }
  if (targetHandle) {
    targetPort = targetNodeDef.inputs.find(port => port.id === targetHandle);
  }

  // 4. If no specific ports, use default logic (first available ports)
  if (!sourcePort && sourceNodeDef.outputs.length > 0) {
    sourcePort = sourceNodeDef.outputs[0];
  }
  if (!targetPort && targetNodeDef.inputs.length > 0) {
    targetPort = targetNodeDef.inputs[0];
  }

  // 5. Check if output node (no outputs) can be connected
  if (!sourcePort) {
    return {
      isValid: false,
      error: `${sourceNodeDef.label}은(는) 출력 포트가 없어 연결할 수 없습니다.`
    };
  }

  // 6. Check if input node (no inputs) can be connected
  if (!targetPort) {
    return {
      isValid: false,
      error: `${targetNodeDef.label}은(는) 입력 포트가 없어 연결할 수 없습니다.`
    };
  }

  // 7. Check port compatibility
  if (!arePortsCompatible(sourcePort, targetPort)) {
    return {
      isValid: false,
      error: `포트 타입이 호환되지 않습니다: ${sourcePort.type} → ${targetPort.type}`
    };
  }

  // 8. Check maximum connections for target port
  if (targetPort.maxConnections === 1) {
    const existingConnections = existingEdges.filter(edge => 
      edge.target === targetNode.id && edge.targetHandle === targetHandle
    );
    
    if (existingConnections.length >= 1) {
      return {
        isValid: false,
        error: `${targetPort.label} 포트는 하나의 연결만 허용됩니다.`
      };
    }
  }

  // 9. Enforce custom workflow restrictions
  if (
    targetNodeDef.type === 'audio_output' &&
    !['seperate', 'stt'].includes(sourceNodeDef.type)
  ) {
    return {
      isValid: false,
      error: '오디오 내보내기 노드는 음원 분리 또는 음성-텍스트 변환 노드와만 연결할 수 있습니다.',
    };
  }

  // STT 노드는 번역 에이전트와 텍스트 내보내기로만 연결 가능
  if (sourceNodeDef.type === 'stt' &&
    !['trans', 'text_output'].includes(targetNodeDef.type)
  ) {
    return {
      isValid: false,
      error: '음성-텍스트 변환 노드는 번역 에이전트 또는 텍스트 내보내기 노드로만 연결할 수 있습니다.',
    };
  }

  // 운율 추출 노드는 TTS로만 연결 가능
  if (sourceNodeDef.type === 'prosody' &&
    targetNodeDef.type !== 'tts'
  ) {
    return {
      isValid: false,
      error: '운율 추출 노드는 음성 합성 노드로만 연결할 수 있습니다.',
    };
  }

  // 운율 추출 노드는 STT 이후에만 올 수 있음 (워크플로우 순서 검증)
  if (targetNodeDef.type === 'prosody') {
    if (!['seperate', 'audio_input'].includes(sourceNodeDef.type)) {
      return {
        isValid: false,
        error: '운율 추출 노드는 오디오 출력 노드(음원 분리, 오디오 입력)에서만 연결할 수 있습니다.',
      };
    }
  }

  // 텍스트 내보내기는 STT와 번역 에이전트에서만 연결 가능
  if (targetNodeDef.type === 'text_output' &&
    !['stt', 'trans'].includes(sourceNodeDef.type)
  ) {
    return {
      isValid: false,
      error: '텍스트 내보내기 노드는 음성-텍스트 변환 또는 번역 에이전트 노드에서만 연결할 수 있습니다.',
    };
  }

  // 유사도 평가 에이전트 연결 규칙
  if (targetNodeDef.type === 'similarity' && targetPort) {
    if (targetPort.id === 'generated_audio_in' && sourceNodeDef.type !== 'tts') {
      return {
        isValid: false,
        error: '유사도 평가의 더빙 음성 입력은 음성 합성 노드에서만 연결할 수 있습니다.',
      };
    }
  }

  if (
    targetNodeDef.type === 'quality' &&
    sourceNodeDef.type !== 'tts'
  ) {
    return {
      isValid: false,
      error: '품질 평가는 음성 합성 노드와만 연결할 수 있습니다.',
    };
  }

  // Review agent specific connection rules
  if (targetNodeDef.type === 'review' && targetPort) {
    if (targetPort.id === 'quality_metrics_in' && sourceNodeDef.type !== 'quality') {
      return {
        isValid: false,
        error: '리뷰 에이전트의 품질 점수 입력은 품질 평가 노드에서만 연결할 수 있습니다.'
      };
    }
    if (targetPort.id === 'similarity_score_in' && sourceNodeDef.type !== 'similarity') {
      return {
        isValid: false,
        error: '리뷰 에이전트의 유사도 점수 입력은 유사도 평가 노드에서만 연결할 수 있습니다.'
      };
    }
    if (targetPort.id === 'audio_in' && sourceNodeDef.type !== 'tts') {
      return {
        isValid: false,
        error: '리뷰 에이전트의 오디오 입력은 음성 합성 노드에서만 연결할 수 있습니다.'
      };
    }
  }

  // 9. Check for cycles (basic cycle detection)
  const hasCycle = detectCycle(sourceNode.id, targetNode.id, existingEdges);
  if (hasCycle) {
    return {
      isValid: false,
      error: '순환 연결은 허용되지 않습니다.'
    };
  }

  // 10. Check workflow logic (optional warnings)
  const logicWarning = checkWorkflowLogic(sourceNodeDef, targetNodeDef);
  if (logicWarning) {
    return {
      isValid: true,
      warning: logicWarning
    };
  }

  return { isValid: true };
}

function detectCycle(
  sourceNodeId: string, 
  targetNodeId: string, 
  edges: Edge[]
): boolean {
  // Simple cycle detection: check if target node can reach source node
  const visited = new Set<string>();
  const stack = [targetNodeId];

  while (stack.length > 0) {
    const currentNodeId = stack.pop()!;
    
    if (currentNodeId === sourceNodeId) {
      return true; // Cycle detected
    }
    
    if (visited.has(currentNodeId)) {
      continue;
    }
    
    visited.add(currentNodeId);
    
    // Find all nodes that this node connects to
    const outgoingEdges = edges.filter(edge => edge.source === currentNodeId);
    for (const edge of outgoingEdges) {
      stack.push(edge.target);
    }
  }

  return false;
}

function checkWorkflowLogic(
  sourceNodeDef: NodeLibraryItem,
  targetNodeDef: NodeLibraryItem
): string | undefined {
  // Check for common workflow patterns and provide helpful warnings
  
  // Input nodes should generally come first
  if (sourceNodeDef.category === 'output' && targetNodeDef.category !== 'output') {
    return '출력 노드에서 다른 노드로 연결하는 것은 일반적이지 않습니다.';
  }
  
  // Quality/similarity evaluation should come after generation
  if (sourceNodeDef.category === 'input' && targetNodeDef.category === 'evaluation') {
    return '평가 노드는 일반적으로 생성 단계 이후에 연결됩니다.';
  }
  
  // STT should come after audio processing
  if (sourceNodeDef.type === 'audio_input' && targetNodeDef.type === 'stt') {
    return '음성 분리를 먼저 수행하는 것이 더 나은 결과를 얻을 수 있습니다.';
  }

  return undefined;
}

export function getConnectionInfo(
  sourceNode: Node,
  targetNode: Node,
  sourceHandle?: string | null,
  targetHandle?: string | null
): ConnectionInfo {
  const sourceNodeData = sourceNode.data as NodeData;
  const targetNodeData = targetNode.data as NodeData;
  const sourceNodeDef = getNodeDefinition(sourceNodeData.agentType);
  const targetNodeDef = getNodeDefinition(targetNodeData.agentType);

  let sourcePort: PortDefinition | undefined;
  let targetPort: PortDefinition | undefined;

  if (sourceHandle && sourceNodeDef) {
    sourcePort = sourceNodeDef.outputs.find(port => port.id === sourceHandle);
  }
  if (targetHandle && targetNodeDef) {
    targetPort = targetNodeDef.inputs.find(port => port.id === targetHandle);
  }

  return {
    sourceNode,
    targetNode,
    sourcePort,
    targetPort
  };
}