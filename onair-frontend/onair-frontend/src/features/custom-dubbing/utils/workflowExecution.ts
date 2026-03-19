import type { Node, Edge } from 'reactflow';

export interface ExecutionOrder {
  order: string[]; // Node IDs in execution order
  isValid: boolean;
  error?: string;
  levels: string[][]; // Nodes that can be executed in parallel at each level
}

/**
 * Performs topological sort on workflow nodes using Kahn's algorithm
 * Returns the execution order and detects cycles
 */
export function calculateExecutionOrder(
  nodes: Node[],
  edges: Edge[]
): ExecutionOrder {
  // Handle empty workflow
  if (nodes.length === 0) {
    return {
      order: [],
      isValid: true,
      levels: [],
    };
  }

  // Build adjacency list and calculate in-degrees
  const adjacencyList = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  // Initialize all nodes
  nodes.forEach((node) => {
    adjacencyList.set(node.id, []);
    inDegree.set(node.id, 0);
  });

  // Build graph from edges
  edges.forEach((edge) => {
    const from = edge.source;
    const to = edge.target;

    // Add edge to adjacency list
    const neighbors = adjacencyList.get(from) || [];
    neighbors.push(to);
    adjacencyList.set(from, neighbors);

    // Increment in-degree of target node
    inDegree.set(to, (inDegree.get(to) || 0) + 1);
  });

  // Find all nodes with in-degree 0 (starting nodes)
  const queue: string[] = [];
  inDegree.forEach((degree, nodeId) => {
    if (degree === 0) {
      queue.push(nodeId);
    }
  });

  // If no starting nodes, there's a cycle or disconnected graph
  if (queue.length === 0 && nodes.length > 0) {
    return {
      order: [],
      isValid: false,
      error: '시작 노드가 없습니다. 순환 참조가 있거나 모든 노드가 연결되어 있지 않습니다.',
      levels: [],
    };
  }

  // Perform topological sort level by level
  const order: string[] = [];
  const levels: string[][] = [];
  const processedInDegree = new Map(inDegree);

  while (queue.length > 0) {
    // All nodes in current queue can be executed in parallel
    const currentLevel = [...queue];
    levels.push(currentLevel);

    // Process all nodes in current level
    const nextQueue: string[] = [];

    currentLevel.forEach((nodeId) => {
      order.push(nodeId);

      // Reduce in-degree of all neighbors
      const neighbors = adjacencyList.get(nodeId) || [];
      neighbors.forEach((neighborId) => {
        const newDegree = (processedInDegree.get(neighborId) || 0) - 1;
        processedInDegree.set(neighborId, newDegree);

        // If neighbor now has in-degree 0, add to next queue
        if (newDegree === 0 && !nextQueue.includes(neighborId)) {
          nextQueue.push(neighborId);
        }
      });
    });

    // Clear current queue and set to next level
    queue.length = 0;
    queue.push(...nextQueue);
  }

  // Check if all nodes were processed (detect cycles)
  if (order.length !== nodes.length) {
    const unprocessedNodes = nodes
      .filter((node) => !order.includes(node.id))
      .map((node) => (node.data as any).label || node.id);

    return {
      order: [],
      isValid: false,
      error: `순환 참조 감지: 다음 노드들을 실행할 수 없습니다 - ${unprocessedNodes.join(', ')}`,
      levels: [],
    };
  }

  return {
    order,
    isValid: true,
    levels,
  };
}

/**
 * Get nodes that can be executed in parallel
 */
export function getParallelExecutableNodes(
  nodes: Node[],
  edges: Edge[]
): Map<number, string[]> {
  const result = calculateExecutionOrder(nodes, edges);
  const parallelMap = new Map<number, string[]>();

  if (result.isValid) {
    result.levels.forEach((level, index) => {
      parallelMap.set(index, level);
    });
  }

  return parallelMap;
}

/**
 * Check if a workflow has any cycles
 */
export function hasWorkflowCycle(nodes: Node[], edges: Edge[]): boolean {
  const result = calculateExecutionOrder(nodes, edges);
  return !result.isValid;
}

/**
 * Get dependencies for a specific node
 */
export function getNodeDependencies(
  nodeId: string,
  edges: Edge[]
): string[] {
  return edges
    .filter((edge) => edge.target === nodeId)
    .map((edge) => edge.source);
}

/**
 * Get dependent nodes (nodes that depend on this node)
 */
export function getNodeDependents(
  nodeId: string,
  edges: Edge[]
): string[] {
  return edges
    .filter((edge) => edge.source === nodeId)
    .map((edge) => edge.target);
}

/**
 * Validate if workflow is ready for execution
 */
export interface WorkflowValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateWorkflow(
  nodes: Node[],
  edges: Edge[]
): WorkflowValidation {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check if there are any nodes
  if (nodes.length === 0) {
    errors.push('워크플로우에 노드가 없습니다');
    return { isValid: false, errors, warnings };
  }

  // Check for cycles
  const executionOrder = calculateExecutionOrder(nodes, edges);
  if (!executionOrder.isValid) {
    errors.push(executionOrder.error || '워크플로우 실행 순서를 계산할 수 없습니다');
  }

  // Check for disconnected nodes
  const connectedNodeIds = new Set<string>();
  edges.forEach((edge) => {
    connectedNodeIds.add(edge.source);
    connectedNodeIds.add(edge.target);
  });

  const disconnectedNodes = nodes.filter(
    (node) => !connectedNodeIds.has(node.id) && node.type !== 'sticky-note'
  );

  if (disconnectedNodes.length > 0) {
    warnings.push(
      `${disconnectedNodes.length}개의 연결되지 않은 노드가 있습니다`
    );
  }

  // Check for nodes with required inputs not connected
  nodes.forEach((node) => {
    if (node.type === 'sticky-note') return;

    const nodeData = node.data as any;
    const requiredInputs = nodeData.inputs?.filter((input: any) => input.required) || [];

    if (requiredInputs.length > 0) {
      const connectedInputs = edges.filter((edge) => edge.target === node.id);

      if (connectedInputs.length === 0) {
        warnings.push(
          `노드 "${nodeData.label}"의 필수 입력이 연결되지 않았습니다`
        );
      }
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Estimate execution time based on node count and connections
 */
export function estimateExecutionTime(
  nodes: Node[],
  edges: Edge[]
): number {
  const executionOrder = calculateExecutionOrder(nodes, edges);

  if (!executionOrder.isValid) {
    return 0;
  }

  // Estimate based on levels (parallel execution)
  // Assume average 2 seconds per level
  const estimatedSeconds = executionOrder.levels.length * 2;

  return estimatedSeconds;
}
