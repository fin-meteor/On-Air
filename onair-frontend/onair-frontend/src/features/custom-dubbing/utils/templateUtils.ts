import type { Node, Edge } from 'reactflow';
import type {
  WorkflowTemplate,
  TemplateMetadata,
  TemplateValidation,
  UserTemplate,
  TemplateLibraryItem
} from '../types/template.types';
import { hasWorkflowCycle } from './workflowExecution';
import { getNodeDefinition } from './nodeDefinitions';
import type { AIAgentType } from '../types/workflow.types';

/**
 * Current template schema version
 */
export const TEMPLATE_VERSION = '1.0.0';

/**
 * Generate unique template ID
 */
export function generateTemplateId(): string {
  return `tmpl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create template metadata
 */
export function createTemplateMetadata(
  title: string,
  description: string,
  nodes: Node[],
  options?: Partial<TemplateMetadata>
): TemplateMetadata {
  const now = Date.now();

  return {
    id: options?.id || generateTemplateId(),
    title,
    description,
    author: options?.author,
    version: TEMPLATE_VERSION,
    createdAt: options?.createdAt || now,
    updatedAt: now,
    category: options?.category || 'basic',
    difficulty: options?.difficulty || 'beginner',
    tags: options?.tags || [],
    estimatedTime: options?.estimatedTime,
    nodeCount: nodes.length,
    thumbnail: options?.thumbnail
  };
}

/**
 * Serialize workflow to template
 */
export function serializeWorkflowToTemplate(
  nodes: Node[],
  edges: Edge[],
  metadata: TemplateMetadata,
  viewport?: { x: number; y: number; zoom: number }
): WorkflowTemplate {
  // Clean nodes - remove runtime state
  const cleanedNodes = nodes.map(node => ({
    ...node,
    selected: false,
    data: {
      ...node.data,
      status: 'idle',
      resultPreview: undefined,
      highlightedPorts: undefined,
      disabled: false
    }
  }));

  // Clean edges
  const cleanedEdges = edges.map(edge => ({
    ...edge,
    selected: false,
    animated: false
  }));

  return {
    metadata: {
      ...metadata,
      nodeCount: cleanedNodes.length,
      updatedAt: Date.now()
    },
    nodes: cleanedNodes,
    edges: cleanedEdges,
    viewport
  };
}

/**
 * Deserialize template to workflow
 */
export function deserializeTemplateToWorkflow(
  template: WorkflowTemplate,
  isDark: boolean = true
): { nodes: Node[]; edges: Edge[] } {
  // Restore nodes with fresh IDs to avoid conflicts
  const nodeIdMap = new Map<string, string>();

  const restoredNodes = template.nodes.map(node => {
    const newId = `node-${Date.now()}-${Math.random()}`;
    nodeIdMap.set(node.id, newId);

    // Get node definition to ensure inputs and outputs are set
    const nodeData = node.data as any;
    const agentType = nodeData?.agentType as AIAgentType | undefined;
    const nodeDefinition = agentType ? getNodeDefinition(agentType) : undefined;

    return {
      ...node,
      id: newId,
      data: {
        ...node.data,
        // Ensure inputs and outputs are set from node definition
        inputs: nodeDefinition?.inputs || nodeData?.inputs || [],
        outputs: nodeDefinition?.outputs || nodeData?.outputs || [],
        status: 'idle',
        isDark,
        selected: false
      }
    };
  });

  // Update edge references with new node IDs
  const restoredEdges = template.edges.map((edge, index) => ({
    ...edge,
    id: `edge-${Date.now()}-${index}`,
    source: nodeIdMap.get(edge.source) || edge.source,
    target: nodeIdMap.get(edge.target) || edge.target,
    selected: false
  }));

  return {
    nodes: restoredNodes,
    edges: restoredEdges
  };
}

/**
 * Validate template structure
 */
export function validateTemplate(template: WorkflowTemplate): TemplateValidation {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Validate metadata
  if (!template.metadata.id) {
    errors.push('템플릿 ID가 없습니다');
  }

  if (!template.metadata.title || template.metadata.title.trim() === '') {
    errors.push('템플릿 제목이 없습니다');
  }

  if (!template.metadata.version) {
    errors.push('템플릿 버전 정보가 없습니다');
  }

  // Validate nodes
  if (template.nodes.length === 0) {
    errors.push('템플릿에 노드가 없습니다');
  }

  // Check for duplicate node IDs
  const nodeIds = new Set<string>();
  template.nodes.forEach(node => {
    if (nodeIds.has(node.id)) {
      errors.push(`중복된 노드 ID: ${node.id}`);
    }
    nodeIds.add(node.id);
  });

  // Validate edges
  const nodeIdSet = new Set(template.nodes.map(n => n.id));
  template.edges.forEach((edge, index) => {
    if (!nodeIdSet.has(edge.source)) {
      errors.push(`엣지 ${index}: 소스 노드 ${edge.source}를 찾을 수 없습니다`);
    }
    if (!nodeIdSet.has(edge.target)) {
      errors.push(`엣지 ${index}: 타겟 노드 ${edge.target}를 찾을 수 없습니다`);
    }
  });

  // Check for start and end nodes
  const inputNodes = template.nodes.filter(n =>
    n.type === 'ai-agent' && (n.data as any).category === 'input'
  );
  const outputNodes = template.nodes.filter(n =>
    n.type === 'ai-agent' && (n.data as any).category === 'output'
  );

  const hasStartNode = inputNodes.length > 0;
  const hasEndNode = outputNodes.length > 0;

  if (!hasStartNode) {
    warnings.push('입력 노드가 없습니다');
  }

  if (!hasEndNode) {
    warnings.push('출력 노드가 없습니다');
  }

  // Check for cycles
  const hasCycles = hasWorkflowCycle(template.nodes, template.edges);

  if (hasCycles) {
    errors.push('워크플로우에 순환 참조가 있습니다');
  }

  // Check for disconnected nodes
  const connectedNodeIds = new Set<string>();
  template.edges.forEach(edge => {
    connectedNodeIds.add(edge.source);
    connectedNodeIds.add(edge.target);
  });

  const disconnectedNodes = template.nodes.filter(
    node => !connectedNodeIds.has(node.id) && node.type !== 'sticky-note'
  );

  if (disconnectedNodes.length > 0) {
    warnings.push(`${disconnectedNodes.length}개의 연결되지 않은 노드가 있습니다`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    metadata: {
      nodeCount: template.nodes.length,
      edgeCount: template.edges.length,
      hasStartNode,
      hasEndNode,
      hasCycles
    }
  };
}

/**
 * Export template to JSON string
 */
export function exportTemplateToJSON(template: WorkflowTemplate): string {
  return JSON.stringify(template, null, 2);
}

/**
 * Import template from JSON string
 */
export function importTemplateFromJSON(json: string): WorkflowTemplate {
  try {
    const template = JSON.parse(json) as WorkflowTemplate;

    // Validate structure
    if (!template.metadata || !template.nodes || !template.edges) {
      throw new Error('잘못된 템플릿 형식입니다');
    }

    // Validate template
    const validation = validateTemplate(template);
    if (!validation.isValid) {
      throw new Error(`템플릿 검증 실패: ${validation.errors.join(', ')}`);
    }

    return template;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`템플릿 가져오기 실패: ${error.message}`);
    }
    throw new Error('템플릿 가져오기 실패: 알 수 없는 오류');
  }
}

/**
 * Download template as file
 */
export function downloadTemplate(template: WorkflowTemplate): void {
  const json = exportTemplateToJSON(template);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `${template.metadata.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${Date.now()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Upload template from file
 */
export function uploadTemplate(file: File): Promise<WorkflowTemplate> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const json = event.target?.result as string;
        const template = importTemplateFromJSON(json);
        resolve(template);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => {
      reject(new Error('파일 읽기 실패'));
    };

    reader.readAsText(file);
  });
}

/**
 * Convert template to library item
 */
export function templateToLibraryItem(
  template: WorkflowTemplate,
  isUserTemplate: boolean = false
): TemplateLibraryItem {
  const userTemplate = template as UserTemplate;

  return {
    id: template.metadata.id,
    title: template.metadata.title,
    description: template.metadata.description,
    category: template.metadata.category,
    difficulty: template.metadata.difficulty,
    tags: template.metadata.tags,
    thumbnail: template.metadata.thumbnail,
    nodeCount: template.metadata.nodeCount,
    estimatedTime: template.metadata.estimatedTime,
    isUserTemplate,
    isFavorite: userTemplate.isFavorite,
    usageCount: userTemplate.usageCount
  };
}

/**
 * Generate thumbnail from nodes (simple implementation)
 */
export function generateTemplateThumbnail(nodes: Node[]): string | undefined {
  // This is a placeholder - in a real implementation, you'd capture
  // a canvas screenshot or generate an SVG representation
  if (nodes.length === 0) return undefined;

  // For now, return a data structure that can be used to render a mini preview
  const minX = Math.min(...nodes.map(n => n.position.x));
  const minY = Math.min(...nodes.map(n => n.position.y));
  const maxX = Math.max(...nodes.map(n => n.position.x + 200)); // Assume node width
  const maxY = Math.max(...nodes.map(n => n.position.y + 100)); // Assume node height

  const width = maxX - minX;
  const height = maxY - minY;

  // Return metadata that can be used to render thumbnail
  return JSON.stringify({
    width,
    height,
    nodePositions: nodes.map(n => ({
      x: (n.position.x - minX) / width,
      y: (n.position.y - minY) / height,
      type: n.type
    }))
  });
}
