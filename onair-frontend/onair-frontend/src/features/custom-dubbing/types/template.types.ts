import type { Node, Edge } from 'reactflow';

/**
 * Template difficulty levels
 */
export type TemplateDifficulty = 'beginner' | 'intermediate' | 'advanced';

/**
 * Template categories
 */
export type TemplateCategory =
  | 'basic'        // 기본 더빙
  | 'quality'      // 품질 분석 포함
  | 'comparison'   // 다중 비교
  | 'advanced';    // 고급 워크플로우

/**
 * Template metadata
 */
export interface TemplateMetadata {
  id: string;
  title: string;
  description: string;
  author?: string;
  version: string;
  createdAt: number;
  updatedAt: number;
  category: TemplateCategory;
  difficulty: TemplateDifficulty;
  tags: string[];
  estimatedTime?: number; // 예상 실행 시간 (초)
  nodeCount: number;
  thumbnail?: string; // Base64 or URL
}

/**
 * Complete workflow template
 */
export interface WorkflowTemplate {
  metadata: TemplateMetadata;
  nodes: Node[];
  edges: Edge[];
  viewport?: {
    x: number;
    y: number;
    zoom: number;
  };
}

/**
 * User-saved template
 */
export interface UserTemplate extends WorkflowTemplate {
  isFavorite?: boolean;
  usageCount?: number;
  lastUsed?: number;
}

/**
 * Template library item (for display in UI)
 */
export interface TemplateLibraryItem {
  id: string;
  title: string;
  description: string;
  category: TemplateCategory;
  difficulty: TemplateDifficulty;
  tags: string[];
  thumbnail?: string;
  nodeCount: number;
  estimatedTime?: number;
  isUserTemplate?: boolean;
  isFavorite?: boolean;
  usageCount?: number;
}

/**
 * Template validation result
 */
export interface TemplateValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  metadata: {
    nodeCount: number;
    edgeCount: number;
    hasStartNode: boolean;
    hasEndNode: boolean;
    hasCycles: boolean;
  };
}

/**
 * Template filter options
 */
export interface TemplateFilters {
  category?: TemplateCategory;
  difficulty?: TemplateDifficulty;
  tags?: string[];
  searchQuery?: string;
  onlyFavorites?: boolean;
  onlyUserTemplates?: boolean;
}

/**
 * Template sort options
 */
export type TemplateSortBy =
  | 'name'
  | 'created'
  | 'updated'
  | 'usage'
  | 'difficulty';

export interface TemplateSortOptions {
  sortBy: TemplateSortBy;
  order: 'asc' | 'desc';
}
