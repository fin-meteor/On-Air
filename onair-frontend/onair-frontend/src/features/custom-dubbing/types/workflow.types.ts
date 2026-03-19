// Workflow and Node Type Definitions for Custom Dubbing

export interface WorkflowNode {
  id: string;
  type: AIAgentType;
  position: { x: number; y: number };
  data: NodeData;
}

export interface NodeData {
  label: string;
  agentType: AIAgentType;
  category: NodeCategory;
  status: NodeStatus;
  icon: string;
  isDark: boolean;
  config?: Record<string, unknown>; // any → unknown
  inputs?: PortDefinition[];
  outputs?: PortDefinition[];
  resultPreview?: string;
  disabled?: boolean;
  // Connection UI state
  highlightedPorts?: string[]; // Port IDs to highlight during connection dragging
  // Execution data
  executionTime?: number;
  lastExecuted?: Date;
  errorMessage?: string;
  // Callbacks
  onNameChange?: (nodeId: string, newName: string) => void;
  onRunNode?: (nodeId: string) => void;
  onViewData?: (nodeId: string) => void;
  onToggleDisable?: (nodeId: string) => void;
  onDuplicate?: (nodeId: string) => void;
  onDelete?: (nodeId: string) => void;
  onAddAndConnect?: (sourceNodeId: string, nodeData: unknown) => void; // any → unknown
  onConfigChange?: (nodeId: string, config: Record<string, unknown>) => void; // any → unknown
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  type?: string;
  style?: Record<string, unknown>; // any → unknown
  animated?: boolean;
}

export interface PortDefinition {
  id: string;
  type: DataPortType;
  required: boolean;
  description: string;
  label: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  maxConnections?: number; // 1 for single, undefined for unlimited
  compatibleTypes?: DataPortType[]; // backward compatibility
  validation?: PortValidation;
}

export interface PortValidation {
  schema?: unknown; // any → unknown (JSON schema for data validation)
  customValidator?: (data: unknown) => ValidationResult; // any → unknown
}

export interface ValidationResult {
  isValid: boolean;
  errors?: string[];
  warnings?: string[];
}

export type AIAgentType = 
  | 'audio_input'        // audio-input → audio_input
  | 'seperate'           // audio-separation-agent → seperate
  | 'stt'                // stt-agent → stt
  | 'prosody'            // prosody-extract-agent → prosody
  | 'trans'              // translation-agent → trans
  | 'tts'                // tts-agent → tts
  | 'similarity'         // similarity-agent → similarity
  | 'quality'            // quality-agent → quality
  | 'review'             // review-agent → review
  | 'audio_output'       // audio-output → audio_output
  | 'text_output'        // text-export → text_output
  | 'report-output'      // 유지 (사용 여부 확인 필요)
  | 'sticky-note';       // 변경 없음

export type NodeCategory = 
  | 'input'
  | 'preprocessing' 
  | 'generation'
  | 'evaluation'
  | 'output'
  | 'utility';

export type NodeStatus = 
  | 'idle'
  | 'running'
  | 'completed'
  | 'error'
  | 'disabled';

export type DataPortType = 
  | 'audio'
  | 'text'
  | 'metadata'
  | 'config'
  | 'score'
  | 'file'
  | 'prosody'
  | 'translation-candidates'
  | 'quality-metrics'
  | 'similarity-score'
  | 'execution-state';

// Workflow execution related types
export interface WorkflowExecution {
  id: string;
  workflowId: string;
  status: ExecutionStatus;
  startTime: Date;
  endTime?: Date;
  progress: number;
  currentNode?: string;
  results: Record<string, unknown>; // any → unknown
  errors: ExecutionError[];
}

export type ExecutionStatus = 
  | 'idle'
  | 'running'
  | 'paused'
  | 'completed'
  | 'error'
  | 'stopped';

export interface ExecutionError {
  nodeId: string;
  message: string;
  timestamp: Date;
  details?: unknown; // any → unknown
}

export interface NodeExecutionState {
  status: NodeStatus;
  progress: number;
  startTime?: Date;
  endTime?: Date;
  result?: unknown; // any → unknown
  error?: string;
}

// Template related types
export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  author: string;
  version: string;
  thumbnail?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  metadata: TemplateMetadata;
}

export interface TemplateMetadata {
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: number; // in minutes
  requiredAgents: AIAgentType[];
}

// Node library types
export interface NodeLibraryItem {
  type: AIAgentType;
  label: string;
  icon: string;
  category: NodeCategory;
  description: string;
  inputs: PortDefinition[];
  outputs: PortDefinition[];
  hidden?: boolean;
  configSchema?: unknown; // any → unknown (Zod schema)
}

// Log types
export interface WorkflowLogEntry {
  type: 'info' | 'warning' | 'error' | 'success';
  message: string;
  timestamp: string;
  nodeId?: string;
  details?: unknown; // any → unknown
}