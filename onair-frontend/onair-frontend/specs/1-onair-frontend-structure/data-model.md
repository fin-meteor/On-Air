# Data Model & Architecture Entities

**Feature**: ON-AIR Frontend 프로젝트 구조
**Phase**: 1 (Data Model & Contracts)
**Date**: 2025-01-30
**Related**: [spec.md](./spec.md) | [plan.md](./plan.md) | [research.md](./research.md)

---

## Overview

이 문서는 ON-AIR React 애플리케이션의 데이터 모델과 아키텍처 엔티티를 정의합니다. 크게 두 가지 범주로 나뉩니다:

1. **Frontend Architecture Entities**: React 애플리케이션의 구조적 요소 (Route, Store, Query, Component, Theme)
2. **Domain Entities**: 비즈니스 도메인 모델 (Project, Workflow, Node, Agent, Result)

모든 타입 정의는 TypeScript strict 모드를 준수하며, Constitution 원칙을 따릅니다.

---

## Part 1: Frontend Architecture Entities

### 1.1 Route (라우트)

**정의**: 애플리케이션의 URL 경로와 해당 페이지 컴포넌트의 매핑

**목적**:
- 사용자 네비게이션 정의
- 코드 분할 경계 설정
- 접근 제어 (인증 필요 여부)

**TypeScript 정의**:

```typescript
// src/routes/types.ts

/**
 * 라우트 정의 타입
 */
export interface RouteDefinition {
  /** URL 경로 (예: "/dashboard", "/project/:id") */
  path: string;

  /** 페이지 컴포넌트 (lazy loaded) */
  element: React.LazyExoticComponent<React.ComponentType<any>>;

  /** 인증 필요 여부 */
  protected: boolean;

  /** 브레드크럼 라벨 (선택) */
  label?: string;

  /** 부모 라우트 경로 (선택, 중첩 라우트) */
  parentPath?: string;

  /** 메타데이터 (페이지 타이틀 등) */
  meta?: RouteMeta;
}

export interface RouteMeta {
  title: string;
  description?: string;
  requiresRole?: UserRole[];
}

/**
 * 라우트 상수 (타입 안정성)
 */
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/dashboard',
  PROJECT: '/project/:id',
  PROJECT_DETAIL: '/project/:projectId',
  MANUAL_DUBBING: '/project/:projectId/manual',
  CUSTOM_DUBBING: '/project/:projectId/custom',
  RESULTS: '/project/:projectId/results',
} as const;

export type RouteKey = keyof typeof ROUTES;
export type RoutePath = typeof ROUTES[RouteKey];
```

**예시**:

```typescript
// src/routes/index.tsx
import { lazy } from 'react';
import { ROUTES } from './types';

const Dashboard = lazy(() => import('@/features/project-dashboard/pages/Dashboard'));
const ManualDubbing = lazy(() => import('@/features/manual-dubbing/pages/ManualDubbing'));

export const routes: RouteDefinition[] = [
  {
    path: ROUTES.DASHBOARD,
    element: Dashboard,
    protected: true,
    label: 'Dashboard',
    meta: { title: 'ON-AIR | Dashboard' },
  },
  {
    path: ROUTES.MANUAL_DUBBING,
    element: ManualDubbing,
    protected: true,
    label: 'Manual Dubbing',
    parentPath: ROUTES.PROJECT_DETAIL,
    meta: { title: 'ON-AIR | Manual Dubbing' },
  },
];
```

**검증 규칙**:
- ✅ 모든 라우트는 `ROUTES` 상수로 정의 (magic string 금지)
- ✅ `protected: true`인 라우트는 ProtectedRoute 래퍼 필수
- ✅ 모든 페이지 컴포넌트는 lazy loading 사용

---

### 1.2 Store (Zustand 스토어)

**정의**: 전역 UI 상태를 관리하는 Zustand 스토어

**목적**:
- 컴포넌트 간 공유되는 UI 상태 관리
- Props drilling 방지
- 서버 상태와의 명확한 분리 (Constitution 원칙 III)

**TypeScript 정의**:

```typescript
// src/stores/types.ts

/**
 * 기본 스토어 인터페이스
 */
export interface BaseStore {
  /** 스토어 초기화 */
  reset: () => void;
}

/**
 * 테마 스토어
 */
export interface ThemeStore extends BaseStore {
  mode: 'dark' | 'light';
  toggleMode: () => void;
  setMode: (mode: 'dark' | 'light') => void;
}

/**
 * UI 스토어 (사이드바, 모달 등)
 */
export interface UiStore extends BaseStore {
  sidebar: {
    isOpen: boolean;
    toggle: () => void;
    open: () => void;
    close: () => void;
  };
  modal: {
    activeModal: ModalType | null;
    modalProps: Record<string, any>;
    openModal: (type: ModalType, props?: Record<string, any>) => void;
    closeModal: () => void;
  };
}

export type ModalType =
  | 'createProject'
  | 'deleteProject'
  | 'exportResults'
  | 'settings';

/**
 * 인증 스토어
 */
export interface AuthStore extends BaseStore {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;

  login: (tokens: Tokens, user: User) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}
```

**예시**:

```typescript
// src/stores/themeStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ThemeStore } from './types';

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      mode: 'dark', // 기본값: 다크 모드

      toggleMode: () =>
        set((state) => ({
          mode: state.mode === 'dark' ? 'light' : 'dark',
        })),

      setMode: (mode) => set({ mode }),

      reset: () => set({ mode: 'dark' }),
    }),
    {
      name: 'theme-storage', // LocalStorage key
    }
  )
);
```

**검증 규칙**:
- ✅ 각 스토어 파일은 100줄 이하 (Constitution 제약)
- ✅ 서버 데이터는 Zustand에 저장 금지 (TanStack Query 사용)
- ✅ 모든 action은 명시적 함수로 정의 (setState 직접 노출 금지)
- ✅ Persist가 필요한 경우 `persist` 미들웨어 사용

---

### 1.3 Query (TanStack Query)

**정의**: 서버 상태를 관리하는 TanStack Query 훅

**목적**:
- API 요청/응답 캐싱
- 로딩/에러 상태 자동 관리
- 데이터 재검증 및 무효화
- Optimistic updates

**TypeScript 정의**:

```typescript
// src/api/types/queries.types.ts

/**
 * Query Key Factory (타입 안정성)
 */
export const queryKeys = {
  // Projects
  projects: {
    all: ['projects'] as const,
    lists: () => [...queryKeys.projects.all, 'list'] as const,
    list: (filters: ProjectFilters) =>
      [...queryKeys.projects.lists(), filters] as const,
    details: () => [...queryKeys.projects.all, 'detail'] as const,
    detail: (id: string) =>
      [...queryKeys.projects.details(), id] as const,
  },

  // Workflows
  workflows: {
    all: ['workflows'] as const,
    byProject: (projectId: string) =>
      [...queryKeys.workflows.all, 'project', projectId] as const,
    detail: (id: string) =>
      [...queryKeys.workflows.all, 'detail', id] as const,
  },

  // Agents
  agents: {
    all: ['agents'] as const,
    available: () => [...queryKeys.agents.all, 'available'] as const,
  },
} as const;

/**
 * Query Options 타입
 */
export interface QueryConfig<TData, TError = ApiError> {
  /** 캐시 유지 시간 (ms) */
  staleTime?: number;

  /** 캐시 만료 시간 (ms) */
  cacheTime?: number;

  /** 재시도 횟수 */
  retry?: number | boolean;

  /** 에러 발생 시 콜백 */
  onError?: (error: TError) => void;

  /** 성공 시 콜백 */
  onSuccess?: (data: TData) => void;

  /** 쿼리 활성화 여부 */
  enabled?: boolean;
}
```

**예시**:

```typescript
// src/api/endpoints/projects.api.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../types/queries.types';
import { apiClient } from '../client';

/**
 * 프로젝트 목록 조회
 */
export const useProjects = (filters?: ProjectFilters) => {
  return useQuery({
    queryKey: queryKeys.projects.list(filters || {}),
    queryFn: () => apiClient.get<Project[]>('/projects', { params: filters }),
    staleTime: 5 * 60 * 1000, // 5분
    select: (response) => response.data, // 응답에서 data 추출
  });
};

/**
 * 프로젝트 상세 조회
 */
export const useProject = (id: string) => {
  return useQuery({
    queryKey: queryKeys.projects.detail(id),
    queryFn: () => apiClient.get<Project>(`/projects/${id}`),
    staleTime: 3 * 60 * 1000, // 3분
    enabled: !!id, // id가 있을 때만 실행
  });
};

/**
 * 프로젝트 생성 (Mutation)
 */
export const useCreateProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateProjectRequest) =>
      apiClient.post<Project>('/projects', data),

    onSuccess: () => {
      // 프로젝트 목록 쿼리 무효화 (자동 재검증)
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.lists()
      });
    },
  });
};
```

**검증 규칙**:
- ✅ 모든 Query Key는 `queryKeys` factory에서 생성
- ✅ `staleTime` 명시적 설정 (기본값: 5분)
- ✅ Mutation 성공 시 관련 쿼리 무효화
- ✅ `enabled` 옵션으로 조건부 실행 관리

---

### 1.4 Component (React 컴포넌트)

**정의**: React UI 컴포넌트 (3단계 계층: Feature → Container → Presentational)

**목적**:
- 재사용 가능한 UI 빌딩 블록
- 비즈니스 로직과 UI 로직 분리
- 테스트 가능한 작은 단위

**TypeScript 정의**:

```typescript
// src/shared/types/component.types.ts

/**
 * 기본 컴포넌트 Props
 */
export interface BaseComponentProps {
  /** CSS class name */
  className?: string;

  /** 데이터 테스트 ID (테스트용) */
  'data-testid'?: string;

  /** 자식 요소 */
  children?: React.ReactNode;
}

/**
 * 인터랙션 상태 (Constitution 원칙 IV - 100ms 피드백)
 */
export type InteractionState =
  | 'idle'
  | 'hover'
  | 'active'
  | 'loading'
  | 'success'
  | 'error'
  | 'disabled';

/**
 * 버튼 컴포넌트 Props 예시
 */
export interface ButtonProps extends BaseComponentProps {
  variant: 'primary' | 'secondary' | 'ghost' | 'danger';
  size: 'sm' | 'md' | 'lg';
  state?: InteractionState;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

/**
 * 컴포넌트 계층 구분
 */
export type ComponentLayer =
  | 'page'           // Feature 페이지
  | 'container'      // 상태 연결 컨테이너
  | 'presentational' // 순수 UI 컴포넌트
  | 'atom'           // 아토믹 디자인 (Phase 2)
  | 'molecule'
  | 'organism';
```

**예시**:

```typescript
// src/shared/components/Button/Button.tsx (Presentational)
import styled from '@emotion/styled';
import { ButtonProps, InteractionState } from '@/shared/types';

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  state = 'idle',
  children,
  onClick,
  disabled,
  leftIcon,
  rightIcon,
  ...props
}) => {
  const isLoading = state === 'loading';
  const isDisabled = disabled || isLoading;

  return (
    <StyledButton
      variant={variant}
      size={size}
      state={state}
      onClick={isDisabled ? undefined : onClick}
      disabled={isDisabled}
      {...props}
    >
      {leftIcon && <IconWrapper>{leftIcon}</IconWrapper>}
      {isLoading ? <Spinner /> : children}
      {rightIcon && <IconWrapper>{rightIcon}</IconWrapper>}
    </StyledButton>
  );
};

const StyledButton = styled.button<{
  variant: string;
  size: string;
  state: InteractionState;
}>`
  background: ${({ theme, variant, state }) => {
    if (state === 'disabled') return theme.colors.disabled;
    if (state === 'loading') return theme.colors.loading;
    return theme.colors[variant];
  }};

  padding: ${({ theme, size }) => theme.spacing[size]};

  /* 100ms 피드백: 호버/클릭 시 즉각 반응 */
  transition: all 0.1s ease-out;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: ${({ theme }) => theme.shadows.hover};
  }

  &:active:not(:disabled) {
    transform: translateY(0);
  }
`;
```

**검증 규칙**:
- ✅ Props는 명시적 인터페이스로 정의 (any 금지)
- ✅ 컴포넌트는 200줄 이하 (Constitution 제약)
- ✅ Props drilling 3단계 제한 (넘으면 Zustand 또는 Context 사용)
- ✅ 인터랙션 피드백은 100ms 이내 (transition 활용)
- ✅ 모든 색상은 theme token 사용 (임의 색상 금지)

---

### 1.5 Theme (디자인 시스템)

**정의**: 애플리케이션의 디자인 토큰 및 테마 객체

**목적**:
- 일관된 디자인 언어
- 다크/라이트 모드 전환
- Figma 디자인과 코드 동기화

**TypeScript 정의**:

```typescript
// src/styles/theme.ts

/**
 * 컬러 토큰
 */
export interface ColorTokens {
  // Primary
  primary: string;
  primaryHover: string;
  primaryActive: string;

  // Semantic
  success: string;
  warning: string;
  error: string;
  info: string;

  // Neutral
  background: string;
  surface: string;
  border: string;
  text: string;
  textSecondary: string;
  disabled: string;

  // Interactive
  hover: string;
  active: string;
  focus: string;
}

/**
 * 간격 토큰
 */
export interface SpacingTokens {
  xs: string;   // 4px
  sm: string;   // 8px
  md: string;   // 16px
  lg: string;   // 24px
  xl: string;   // 32px
  xxl: string;  // 48px
}

/**
 * 타이포그래피 토큰
 */
export interface TypographyTokens {
  fontFamily: {
    primary: string;
    mono: string;
  };
  fontSize: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
  };
  fontWeight: {
    regular: number;
    medium: number;
    semibold: number;
    bold: number;
  };
  lineHeight: {
    tight: number;
    normal: number;
    relaxed: number;
  };
}

/**
 * 전체 테마 타입
 */
export interface Theme {
  colors: ColorTokens;
  spacing: SpacingTokens;
  typography: TypographyTokens;
  borderRadius: {
    sm: string;
    md: string;
    lg: string;
    full: string;
  };
  shadows: {
    sm: string;
    md: string;
    lg: string;
    hover: string;
  };
  zIndex: {
    dropdown: number;
    modal: number;
    tooltip: number;
    toast: number;
  };
}
```

**예시**:

```typescript
// src/styles/tokens/colors.ts
export const darkColors: ColorTokens = {
  primary: '#4F46E5',
  primaryHover: '#6366F1',
  primaryActive: '#3730A3',

  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  background: '#0A0A0A',
  surface: '#1A1A1A',
  border: '#2A2A2A',
  text: '#FFFFFF',
  textSecondary: '#A3A3A3',
  disabled: '#525252',

  hover: '#262626',
  active: '#3A3A3A',
  focus: '#4F46E5',
};

export const lightColors: ColorTokens = {
  primary: '#4F46E5',
  primaryHover: '#6366F1',
  primaryActive: '#3730A3',

  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  background: '#FFFFFF',
  surface: '#F9FAFB',
  border: '#E5E7EB',
  text: '#111827',
  textSecondary: '#6B7280',
  disabled: '#D1D5DB',

  hover: '#F3F4F6',
  active: '#E5E7EB',
  focus: '#4F46E5',
};

// src/styles/theme.ts
export const createTheme = (mode: 'dark' | 'light'): Theme => ({
  colors: mode === 'dark' ? darkColors : lightColors,
  spacing: spacingTokens,
  typography: typographyTokens,
  // ... 나머지 토큰
});
```

**검증 규칙**:
- ✅ 모든 색상은 `colors` 토큰에서만 사용
- ✅ 다크/라이트 모드 모두 정의
- ✅ Figma 디자인 토큰과 동기화 (Phase 2에서 자동화)

---

## Part 2: Domain Entities

### 2.1 Project (프로젝트)

**정의**: 사용자가 생성하는 더빙 프로젝트

**속성**:

```typescript
// src/api/types/project.types.ts

export interface Project {
  id: string;
  name: string;
  description: string | null;

  /** 원본 미디어 파일 정보 */
  sourceMedia: MediaFile;

  /** 프로젝트 상태 */
  status: ProjectStatus;

  /** 생성 일시 */
  createdAt: string; // ISO 8601

  /** 수정 일시 */
  updatedAt: string;

  /** 소유자 정보 */
  owner: User;

  /** 관련 워크플로우 개수 */
  workflowCount: number;
}

export type ProjectStatus =
  | 'draft'       // 초안
  | 'processing'  // 처리 중
  | 'completed'   // 완료
  | 'failed'      // 실패
  | 'archived';   // 보관됨

export interface MediaFile {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  size: number; // bytes
  duration: number | null; // 초 (오디오/비디오만)
  uploadedAt: string;
}

export interface CreateProjectRequest {
  name: string;
  description?: string;
  sourceMediaId: string; // 사전에 업로드된 미디어 ID
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
  status?: ProjectStatus;
}
```

**관계**:
- Project `1 : N` Workflow
- Project `N : 1` User (owner)

---

### 2.2 Workflow (워크플로우)

**정의**: 프로젝트 내에서 사용자가 설계한 AI 더빙 파이프라인

**속성**:

```typescript
// src/api/types/workflow.types.ts

export interface Workflow {
  id: string;
  projectId: string;
  name: string;

  /** 워크플로우 타입 (매뉴얼/커스텀) */
  type: WorkflowType;

  /** 노드 및 연결 정보 (커스텀 모드만) */
  graph: WorkflowGraph | null;

  /** 실행 상태 */
  status: WorkflowStatus;

  /** 실행 진행률 (0-100) */
  progress: number;

  /** 생성/실행 일시 */
  createdAt: string;
  executedAt: string | null;
  completedAt: string | null;

  /** 결과 데이터 */
  results: WorkflowResult | null;
}

export type WorkflowType = 'manual' | 'custom';

export type WorkflowStatus =
  | 'idle'       // 대기 중
  | 'running'    // 실행 중
  | 'paused'     // 일시정지
  | 'completed'  // 완료
  | 'failed'     // 실패
  | 'cancelled'; // 취소됨

/**
 * 워크플로우 그래프 (노드 기반 파이프라인)
 */
export interface WorkflowGraph {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export interface WorkflowNode {
  id: string;
  type: AgentType;
  position: { x: number; y: number };
  data: Record<string, any>; // 노드별 설정값
  status?: NodeExecutionStatus;
}

export interface WorkflowEdge {
  id: string;
  source: string; // 출발 노드 ID
  target: string; // 도착 노드 ID
  sourceHandle?: string;
  targetHandle?: string;
}

export type NodeExecutionStatus =
  | 'pending'
  | 'running'
  | 'success'
  | 'error';

export interface WorkflowResult {
  /** 생성된 더빙 오디오 파일들 */
  outputs: MediaFile[];

  /** 평가 점수 */
  evaluations: EvaluationResult[];

  /** 실행 로그 */
  logs: ExecutionLog[];
}
```

**관계**:
- Workflow `N : 1` Project
- Workflow `1 : N` WorkflowNode
- WorkflowNode `N : N` WorkflowEdge
- WorkflowNode `N : 1` Agent

---

### 2.3 Agent (AI 에이전트)

**정의**: 워크플로우에서 사용 가능한 AI 에이전트 (노드 타입)

**속성**:

```typescript
// src/api/types/agent.types.ts

export interface Agent {
  id: string;
  name: string;
  type: AgentType;
  description: string;

  /** 입력 포트 정의 */
  inputs: AgentPort[];

  /** 출력 포트 정의 */
  outputs: AgentPort[];

  /** 설정 가능한 파라미터 */
  parameters: AgentParameter[];

  /** 에이전트 상태 (온라인/오프라인) */
  status: AgentStatus;

  /** 에이전트 서버 URL */
  endpoint: string;
}

export type AgentType =
  | 'audio_separation'    // 음성 분리
  | 'whisper'             // STT
  | 'prosody_extract'     // 운율 추출
  | 'translation'         // 번역
  | 'tts'                 // 음성 합성 (미구현)
  | 'similarity'          // 유사도 평가
  | 'quality'             // 품질 평가
  | 'review';             // 리뷰 종합 (미구현)

export type AgentStatus = 'online' | 'offline' | 'error';

export interface AgentPort {
  id: string;
  name: string;
  type: 'audio' | 'text' | 'json' | 'metadata';
  required: boolean;
}

export interface AgentParameter {
  id: string;
  name: string;
  type: 'string' | 'number' | 'boolean' | 'select';
  defaultValue: any;
  options?: Array<{ label: string; value: any }>;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
}
```

**관계**:
- Agent는 독립적 엔티티 (미리 정의된 타입들)
- WorkflowNode `N : 1` Agent (참조 관계)

---

### 2.4 Evaluation (평가 결과)

**정의**: AI 에이전트가 생성한 더빙 결과의 평가 점수

**속성**:

```typescript
// src/api/types/evaluation.types.ts

export interface EvaluationResult {
  id: string;
  workflowId: string;
  outputFileId: string; // 평가 대상 오디오 파일

  /** 평가 타입 */
  type: EvaluationType;

  /** 점수 (0-100) */
  score: number;

  /** 상세 메트릭 */
  metrics: EvaluationMetrics;

  /** 평가 일시 */
  evaluatedAt: string;
}

export type EvaluationType =
  | 'quality'    // 품질 (MOS, WER)
  | 'similarity'; // 유사도 (Prosody 비교)

/**
 * 품질 평가 메트릭
 */
export interface QualityMetrics {
  /** MOS (Mean Opinion Score) - 음질 */
  mos: number;

  /** WER (Word Error Rate) - 텍스트 정확도 */
  wer: number;

  /** CER (Character Error Rate) */
  cer: number;
}

/**
 * 유사도 평가 메트릭
 */
export interface SimilarityMetrics {
  /** 전체 유사도 점수 (0-100) */
  overall: number;

  /** Pause 유사도 (가중치: 0.3) */
  pause: number;

  /** Speaking rate 유사도 (가중치: 0.3) */
  speakingRate: number;

  /** Pitch 유사도 (가중치: 0.2) */
  pitch: number;

  /** Energy 유사도 (가중치: 0.2) */
  energy: number;
}

export type EvaluationMetrics = QualityMetrics | SimilarityMetrics;
```

---

### 2.5 User (사용자)

**정의**: ON-AIR 플랫폼 사용자 (인증/프로필)

**속성**:

```typescript
// src/api/types/user.types.ts

export interface User {
  id: string;
  email: string;
  username: string;

  /** 사용자 역할 */
  role: UserRole;

  /** 프로필 이미지 URL */
  avatarUrl: string | null;

  /** 가입 일시 */
  createdAt: string;

  /** 마지막 로그인 */
  lastLoginAt: string | null;
}

export type UserRole = 'user' | 'admin';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  tokens: Tokens;
}

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}
```

---

## Part 3: 상태 흐름도

### 3.1 전체 데이터 흐름

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (React)                         │
│                                                                   │
│  ┌─────────────────┐          ┌─────────────────┐               │
│  │  UI State       │          │  Server State   │               │
│  │  (Zustand)      │          │  (TanStack Q)   │               │
│  │                 │          │                 │               │
│  │ • theme         │          │ • projects      │               │
│  │ • sidebar       │          │ • workflows     │               │
│  │ • modal         │          │ • agents        │               │
│  │ • auth tokens   │          │ • evaluations   │               │
│  └─────────────────┘          └─────────────────┘               │
│           │                            │                         │
│           │                            │ API Calls               │
│           │                            ▼                         │
│           │                   ┌─────────────────┐               │
│           │                   │  Axios Client   │               │
│           │                   │  (Interceptors) │               │
│           │                   └─────────────────┘               │
│           │                            │                         │
└───────────┼────────────────────────────┼─────────────────────────┘
            │                            │
            │ LocalStorage               │ HTTP
            │ (Persist)                  │
            │                            ▼
            │                   ┌─────────────────┐
            │                   │  Backend API    │
            │                   │  (Spring Boot)  │
            │                   │  Port 8081      │
            │                   └─────────────────┘
            │                            │
            │                            │ Orchestrates
            │                            ▼
            │                   ┌─────────────────┐
            │                   │  AI Agents      │
            │                   │  (FastAPI)      │
            │                   │                 │
            │                   │ • Quality 8008  │
            │                   │ • Whisper       │
            │                   │ • Translation   │
            │                   │ • Similarity    │
            │                   └─────────────────┘
```

### 3.2 워크플로우 실행 시퀀스

```
User Action (Canvas에서 "실행" 클릭)
    │
    ▼
[React Component] - Mutation 호출
    │
    ▼
[TanStack Query Mutation] - POST /workflows/{id}/execute
    │
    ▼
[Backend API] - 워크플로우 그래프 파싱
    │
    ├─► [Audio Separation Agent] - 음성 정제
    │        │
    │        ▼
    ├─► [Parallel Execution]
    │    ├─► [Whisper Agent] - STT
    │    └─► [Prosody Extract Agent] - 운율 추출
    │         │
    │         ▼
    ├─► [Translation Agent] - 다중 번역 후보 생성
    │         │
    │         ▼
    ├─► [TTS Agent] - 각 번역마다 N개 음성 생성
    │         │
    │         ▼
    ├─► [Parallel Evaluation]
    │    ├─► [Quality Agent] - MOS/WER 평가
    │    └─► [Similarity Agent] - Prosody 유사도 평가
    │         │
    │         ▼
    ├─► [Review Agent] - 최종 종합 평가
    │
    ▼
[TanStack Query] - 자동 쿼리 무효화 및 재검증
    │
    ▼
[React Component] - 결과 UI 업데이트
```

---

## Part 4: 검증 규칙 요약

### TypeScript 타입 규칙

✅ **모든 엔티티는 명시적 인터페이스 정의**
- `any` 사용 금지 (예외 시 주석 필수)
- Request/Response 타입 분리
- Nullable 값은 `| null` 명시

✅ **Enum 대신 Union Type 사용**
```typescript
// ✅ Good
type Status = 'idle' | 'running' | 'completed';

// ❌ Bad (번들 크기 증가)
enum Status { Idle = 'idle', Running = 'running', Completed = 'completed' }
```

✅ **날짜는 ISO 8601 문자열**
```typescript
createdAt: string; // "2025-01-30T12:34:56Z"
```

---

## Next Steps

Phase 1 완료 후 다음 단계:

1. ✅ `data-model.md` 완성 (현재 문서)
2. ⏳ `contracts/` 디렉토리 생성 및 API 스펙 정의
3. ⏳ `quickstart.md` 작성
4. ⏳ `/speckit.tasks` 명령 실행 → `tasks.md` 생성

---

## References

- [Constitution](../../.specify/memory/constitution.md)
- [Spec Document](./spec.md)
- [Plan Document](./plan.md)
- [Research Document](./research.md)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [TanStack Query Type Safety](https://tanstack.com/query/latest/docs/typescript)
