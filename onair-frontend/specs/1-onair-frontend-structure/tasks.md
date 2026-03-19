# Implementation Tasks: ON-AIR Frontend 프로젝트 구조

**Feature**: ON-AIR Frontend 프로젝트 구조
**Branch**: `feature/onair-frontend-structure`
**Phase**: 2 (Implementation Tasks)
**Date**: 2025-01-30
**Related**: [spec.md](./spec.md) | [plan.md](./plan.md)

---

## Overview

이 문서는 plan.md의 Implementation Phases를 구체적인 작업 단위로 분해합니다. 각 작업은 체크리스트 형태로 관리되며, 실제 구현 시 하나씩 완료해 나갑니다.

**전체 예상 기간**: 7일 (실제 개발 시간: ~40시간)

---

## 작업 우선순위 정의

- **P0 (Critical)**: 프로젝트 실행에 필수적인 작업
- **P1 (High)**: 핵심 기능 구현에 필요한 작업
- **P2 (Medium)**: 개발 편의성을 위한 작업
- **P3 (Low)**: 선택적 개선 사항

---

## Git Commit Convention (커밋 규칙)

프로젝트 전체에 적용되는 커밋 메시지 규칙입니다.

### 커밋 메시지 형식

```
[자기분야 파트]<타입>(<스코프>): <주제>

본문 내용 (선택)

바닥글 (선택 - 이슈 연결 등)
```

### 예시

```
[FE]feat(auth): 로그인 페이지 구현

- LoginPage 컴포넌트 생성
- useAuthStore 연동
- 폼 유효성 검사 추가

Closes #123
```

### 타입 (Type)

- `feat`: 새로운 기능 추가
- `fix`: 버그 수정
- `docs`: 문서 수정
- `style`: 코드 포맷팅 (세미콜론, 들여�기 등)
- `refactor`: 코드 리팩토링
- `test`: 테스트 코드 추가/수정
- `chore`: 빌드 설정, 패키지 설치 등
- `perf`: 성능 개선
- `ci`: CI/CD 설정

### 스코프 (Scope)

- `auth`: 인증 관련
- `dashboard`: 대시보드 관련
- `dubbing`: 더빙 기능 관련
- `api`: API 관련
- `ui`: UI 컴포넌트 관련
- `config`: 설정 파일 관련

### 커밋 타이밍

각 Task 완료 시 커밋을 권장합니다. 문서에서 **"🔖 커밋 타이밍"** 표시가 있으면 커밋하시면 됩니다.

---

## Phase 1: 프로젝트 스캐폴딩 (Day 1-2)

**목표**: Vite + React + TypeScript 프로젝트 초기화 및 기본 설정

### Task 1.1: Vite 프로젝트 초기화 [P0]

**예상 시간**: 30분

**작업 내용**:
```bash
npm create vite@latest onair-frontend -- --template react-ts
cd onair-frontend
npm install
```

**체크리스트**:
- [ ] Vite 프로젝트 생성
- [ ] 기본 템플릿 파일 정리 (App.css, index.css 등 제거)
- [ ] `npm run dev` 실행 확인

**완료 조건**: 개발 서버가 http://localhost:3000에서 정상 작동

---

### Task 1.2: 폴더 구조 생성 [P0]

**예상 시간**: 20분

**작업 내용**:
```bash
mkdir -p src/{features,shared,api,stores,styles,routes}
mkdir -p src/features/{auth,project-dashboard,manual-dubbing,custom-dubbing,result-comparison}
mkdir -p src/shared/{components,hooks,utils,types}
mkdir -p src/api/{endpoints,types}
mkdir -p src/styles/tokens
mkdir -p src/test/mocks/handlers
mkdir -p public/assets
```

**체크리스트**:
- [ ] `src/features/` 디렉토리 생성
- [ ] `src/shared/` 디렉토리 생성
- [ ] `src/api/` 디렉토리 생성
- [ ] `src/stores/` 디렉토리 생성
- [ ] `src/styles/` 디렉토리 생성
- [ ] `src/routes/` 디렉토리 생성
- [ ] `src/test/` 디렉토리 생성

**완료 조건**: 모든 디렉토리가 생성되고 `tree` 명령으로 확인 가능

---

### Task 1.3: TypeScript 설정 (Strict 모드) [P0]

**예상 시간**: 30분

**파일**: `tsconfig.json`, `tsconfig.node.json`

**작업 내용**:
```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting - STRICT MODE */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,

    /* Path Alias */
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

**체크리스트**:
- [ ] `strict: true` 설정
- [ ] Path alias (`@/*`) 설정
- [ ] `noUnusedLocals`, `noUnusedParameters` 활성화
- [ ] `npm run type-check` 스크립트 추가 (`tsc --noEmit`)

**완료 조건**: `npm run type-check` 실행 시 에러 없음

---

### Task 1.4: 주요 의존성 설치 [P0]

**예상 시간**: 20분

**작업 내용**:
```bash
# 라우팅
npm install react-router-dom

# 상태 관리
npm install zustand @tanstack/react-query

# 스타일링
npm install @emotion/react @emotion/styled

# API
npm install axios

# 폼
npm install react-hook-form @hookform/resolvers zod

# 유틸리티
npm install date-fns

# WebSocket 통신
npm install socket.io-client
npm install -D @types/socket.io-client

# Dev dependencies
npm install -D @types/node
npm install -D @tanstack/react-query-devtools
```

**체크리스트**:
- [ ] React Router v6 설치
- [ ] Zustand 설치
- [ ] TanStack Query v5 설치
- [ ] Emotion 설치
- [ ] Axios 설치
- [ ] React Hook Form + Zod 설치
- [ ] Socket.io-client 설치
- [ ] DevTools 설치
- [ ] `package.json`에 모든 의존성 추가 확인

**완료 조건**: `npm install` 실행 후 모든 패키지 정상 설치

---

### Task 1.5: Vite 설정 (Path Alias) [P0]

**예상 시간**: 15분

**파일**: `vite.config.ts`

**작업 내용**:
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
  },
});
```

**체크리스트**:
- [ ] Path alias 설정 추가
- [ ] 포트 3000 설정
- [ ] React 플러그인 확인

**완료 조건**: `import { something } from '@/...'` 형태로 import 가능

---

### Task 1.6: 환경 변수 설정 [P1]

**예상 시간**: 15분

**파일**: `.env.development`, `.env.production`, `.env.example`, `src/vite-env.d.ts`

**작업 내용**:
```bash
# .env.development
VITE_API_BASE_URL=http://localhost:8081/api
VITE_QUALITY_AGENT_URL=http://localhost:8008
```

```typescript
// src/vite-env.d.ts
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_QUALITY_AGENT_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

**체크리스트**:
- [ ] `.env.development` 생성
- [ ] `.env.production` 생성
- [ ] `.env.example` 생성 (git 커밋용)
- [ ] `src/vite-env.d.ts` 타입 정의 추가
- [ ] `.gitignore`에 `.env.local` 추가

**완료 조건**: `import.meta.env.VITE_API_BASE_URL` 타입 체크 통과

---

### Task 1.7: Git 설정 [P1]

**예상 시간**: 10분

**파일**: `.gitignore`

**작업 내용**:
```
# dependencies
node_modules/

# build output
dist/
dist-ssr/
*.local

# environment
.env.local
.env.production.local

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# testing
coverage/

# misc
.cache/
```

**체크리스트**:
- [ ] `.gitignore` 파일 업데이트
- [ ] 불필요한 파일이 git에 추가되지 않는지 확인

**완료 조건**: 불필요한 파일이 git에 추가되지 않음

**🔖 커밋 타이밍**: Task 1.7 완료 후
```
[FE]chore(config): 프로젝트 초기 설정

- Vite 프로젝트 초기화
- 폴더 구조 생성
- TypeScript strict 모드 설정
- 의존성 설치 및 환경 변수 설정
- .gitignore 설정
```

---

## Phase 2: 라우팅 인프라 (Day 2-3)

**목표**: React Router 설정 및 기본 페이지 구조 생성

### Task 2.1: 라우트 상수 정의 [P0]

**예상 시간**: 20분

**파일**: `src/routes/routes.ts`

**작업 내용**:
```typescript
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

**체크리스트**:
- [ ] `ROUTES` 상수 정의
- [ ] 타입 안정성 추가 (`as const`)
- [ ] 유틸리티 타입 정의 (`RouteKey`, `RoutePath`)

**완료 조건**: 타입 체크 통과

---

### Task 2.2: ProtectedRoute 컴포넌트 [P0]

**예상 시간**: 30분

**파일**: `src/routes/ProtectedRoute.tsx`

**작업 내용**:
```typescript
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { ROUTES } from './routes';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  return <>{children}</>;
};
```

**체크리스트**:
- [ ] `ProtectedRoute` 컴포넌트 생성
- [ ] `useAuthStore`에서 인증 상태 가져오기
- [ ] 미인증 시 로그인 페이지로 리다이렉트
- [ ] 타입 정의 추가

**완료 조건**: 타입 체크 통과 (authStore는 Phase 3에서 구현)

---

### Task 2.3: 기본 페이지 컴포넌트 생성 (Placeholder) [P1]

**예상 시간**: 40분

**파일들**:
- `src/features/auth/pages/LoginPage.tsx`
- `src/features/auth/pages/SignupPage.tsx`
- `src/features/project-dashboard/pages/Dashboard.tsx`
- `src/features/manual-dubbing/pages/ManualDubbing.tsx`
- `src/features/custom-dubbing/pages/CustomDubbing.tsx`
- `src/features/result-comparison/pages/Results.tsx`

**작업 내용** (각 페이지):
```typescript
// src/features/auth/pages/LoginPage.tsx
export const LoginPage = () => {
  return (
    <div>
      <h1>Login Page</h1>
      <p>TODO: Implement login form</p>
    </div>
  );
};
```

**체크리스트**:
- [ ] LoginPage 생성
- [ ] SignupPage 생성
- [ ] Dashboard 생성
- [ ] ManualDubbing 생성
- [ ] CustomDubbing 생성
- [ ] Results 생성
- [ ] 각 페이지에 간단한 제목 표시

**완료 조건**: 각 페이지가 독립적으로 렌더링 가능

---

### Task 2.4: Router 설정 [P0]

**예상 시간**: 45분

**파일**: `src/routes/index.tsx`

**작업 내용**:
```typescript
import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { ROUTES } from './routes';

// Lazy loading
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const Dashboard = lazy(() => import('@/features/project-dashboard/pages/Dashboard'));
const ManualDubbing = lazy(() => import('@/features/manual-dubbing/pages/ManualDubbing'));
const CustomDubbing = lazy(() => import('@/features/custom-dubbing/pages/CustomDubbing'));
const Results = lazy(() => import('@/features/result-comparison/pages/Results'));

const router = createBrowserRouter([
  {
    path: ROUTES.LOGIN,
    element: (
      <Suspense fallback={<div>Loading...</div>}>
        <LoginPage />
      </Suspense>
    ),
  },
  {
    path: ROUTES.DASHBOARD,
    element: (
      <Suspense fallback={<div>Loading...</div>}>
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Suspense>
    ),
  },
  // ... 나머지 라우트
]);

export const AppRouter = () => {
  return <RouterProvider router={router} />;
};
```

**체크리스트**:
- [ ] `createBrowserRouter` 설정
- [ ] 모든 페이지 lazy loading 적용
- [ ] `Suspense` fallback 추가
- [ ] 보호된 라우트에 `ProtectedRoute` 래퍼 적용
- [ ] 404 페이지 추가 (선택)

**완료 조건**: 모든 라우트 접근 가능

---

### Task 2.5: App.tsx에 Router 통합 [P0]

**예상 시간**: 15분

**파일**: `src/App.tsx`

**작업 내용**:
```typescript
import { AppRouter } from './routes';

function App() {
  return <AppRouter />;
}

export default App;
```

**체크리스트**:
- [ ] 기존 App.tsx 내용 정리
- [ ] `AppRouter` import 및 렌더링
- [ ] 불필요한 CSS 파일 제거

**완료 조건**: `npm run dev` 실행 시 로그인 페이지 표시

---

## Phase 3: 상태 관리 설정 (Day 3-4)

**목표**: Zustand 스토어 및 TanStack Query 설정

### Task 3.1: Auth Store 생성 [P0]

**예상 시간**: 45분

**파일**: `src/stores/authStore.ts`

**작업 내용**:
```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  username: string;
}

interface Tokens {
  accessToken: string;
  refreshToken: string;
}

interface AuthStore {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;

  login: (tokens: Tokens, user: User) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      login: (tokens, user) =>
        set({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          user,
          isAuthenticated: true,
        }),

      logout: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        }),

      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),

      reset: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'auth-storage',
    }
  )
);
```

**체크리스트**:
- [ ] User 타입 정의
- [ ] AuthStore 인터페이스 정의
- [ ] `login`, `logout`, `updateUser` 액션 구현
- [ ] `persist` 미들웨어 적용 (LocalStorage)
- [ ] 100줄 이하 확인 (Constitution)

**완료 조건**: 타입 체크 통과, 100줄 이하

---

### Task 3.2: Theme Store 생성 [P1]

**예상 시간**: 30분

**파일**: `src/stores/themeStore.ts`

**작업 내용**:
```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ThemeStore {
  mode: 'dark' | 'light';
  toggleMode: () => void;
  setMode: (mode: 'dark' | 'light') => void;
  reset: () => void;
}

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
      name: 'theme-storage',
    }
  )
);
```

**체크리스트**:
- [ ] ThemeStore 인터페이스 정의
- [ ] `toggleMode`, `setMode` 액션 구현
- [ ] 기본값 'dark' 설정
- [ ] `persist` 미들웨어 적용

**완료 조건**: 타입 체크 통과

---

### Task 3.3: UI Store 생성 [P1]

**예상 시간**: 40분

**파일**: `src/stores/uiStore.ts`

**작업 내용**:
```typescript
import { create } from 'zustand';

type ModalType = 'createProject' | 'deleteProject' | 'exportResults' | 'settings';

interface UiStore {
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
  reset: () => void;
}

export const useUiStore = create<UiStore>((set) => ({
  sidebar: {
    isOpen: true,
    toggle: () =>
      set((state) => ({
        sidebar: { ...state.sidebar, isOpen: !state.sidebar.isOpen },
      })),
    open: () =>
      set((state) => ({
        sidebar: { ...state.sidebar, isOpen: true },
      })),
    close: () =>
      set((state) => ({
        sidebar: { ...state.sidebar, isOpen: false },
      })),
  },

  modal: {
    activeModal: null,
    modalProps: {},
    openModal: (type, props = {}) =>
      set((state) => ({
        modal: { ...state.modal, activeModal: type, modalProps: props },
      })),
    closeModal: () =>
      set((state) => ({
        modal: { ...state.modal, activeModal: null, modalProps: {} },
      })),
  },

  reset: () =>
    set({
      sidebar: { isOpen: true, toggle: () => {}, open: () => {}, close: () => {} },
      modal: { activeModal: null, modalProps: {}, openModal: () => {}, closeModal: () => {} },
    }),
}));
```

**체크리스트**:
- [ ] ModalType 정의
- [ ] UiStore 인터페이스 정의
- [ ] Sidebar 상태 및 액션 구현
- [ ] Modal 상태 및 액션 구현
- [ ] 100줄 이하 확인

**완료 조건**: 타입 체크 통과, 100줄 이하

---

### Task 3.4: TanStack Query 설정 [P0]

**예상 시간**: 30분

**파일**: `src/api/queryClient.ts`, `src/App.tsx`

**작업 내용**:
```typescript
// src/api/queryClient.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5분
      cacheTime: 10 * 60 * 1000, // 10분
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
```

```typescript
// src/App.tsx
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { queryClient } from './api/queryClient';
import { AppRouter } from './routes';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppRouter />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
```

**체크리스트**:
- [ ] `QueryClient` 생성 및 설정
- [ ] `staleTime`, `cacheTime` 설정
- [ ] `QueryClientProvider`로 App 래핑
- [ ] `ReactQueryDevtools` 추가

**완료 조건**: React Query DevTools 브라우저에서 확인 가능

---

### Task 3.5: Query Key Factory 생성 [P1]

**예상 시간**: 30분

**파일**: `src/api/types/queries.types.ts`

**작업 내용**:
```typescript
export const queryKeys = {
  projects: {
    all: ['projects'] as const,
    lists: () => [...queryKeys.projects.all, 'list'] as const,
    list: (filters: Record<string, any>) =>
      [...queryKeys.projects.lists(), filters] as const,
    details: () => [...queryKeys.projects.all, 'detail'] as const,
    detail: (id: string) =>
      [...queryKeys.projects.details(), id] as const,
  },

  workflows: {
    all: ['workflows'] as const,
    byProject: (projectId: string) =>
      [...queryKeys.workflows.all, 'project', projectId] as const,
    detail: (id: string) =>
      [...queryKeys.workflows.all, 'detail', id] as const,
  },

  agents: {
    all: ['agents'] as const,
    available: () => [...queryKeys.agents.all, 'available'] as const,
  },
} as const;
```

**체크리스트**:
- [ ] Projects query keys 정의
- [ ] Workflows query keys 정의
- [ ] Agents query keys 정의
- [ ] 타입 안정성 확인 (`as const`)

**완료 조건**: 타입 체크 통과

---

## Phase 4: 테마 시스템 (Day 4-5)

**목표**: Emotion 테마 시스템 구축

### Task 4.1: 디자인 토큰 정의 [P1]

**예상 시간**: 60분

**파일**: `src/styles/tokens/colors.ts`, `src/styles/tokens/spacing.ts`, `src/styles/tokens/typography.ts`

**작업 내용**:
```typescript
// src/styles/tokens/colors.ts
export const darkColors = {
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

export const lightColors = {
  // ... light theme colors
};
```

**체크리스트**:
- [ ] `colors.ts` 생성 (dark/light)
- [ ] `spacing.ts` 생성 (xs, sm, md, lg, xl, xxl)
- [ ] `typography.ts` 생성 (fontFamily, fontSize, fontWeight, lineHeight)
- [ ] `index.ts` 생성 (토큰 export)

**완료 조건**: 모든 토큰이 타입 체크 통과

---

### Task 4.2: Theme 객체 생성 [P1]

**예상 시간**: 40분

**파일**: `src/styles/theme.ts`

**작업 내용**:
```typescript
import { darkColors, lightColors } from './tokens/colors';
import { spacing } from './tokens/spacing';
import { typography } from './tokens/typography';

export interface Theme {
  colors: typeof darkColors;
  spacing: typeof spacing;
  typography: typeof typography;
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

export const createTheme = (mode: 'dark' | 'light'): Theme => ({
  colors: mode === 'dark' ? darkColors : lightColors,
  spacing,
  typography,
  borderRadius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    full: '9999px',
  },
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    hover: '0 8px 16px -4px rgba(0, 0, 0, 0.2)',
  },
  zIndex: {
    dropdown: 1000,
    modal: 2000,
    tooltip: 3000,
    toast: 4000,
  },
});

export const darkTheme = createTheme('dark');
export const lightTheme = createTheme('light');
```

**체크리스트**:
- [ ] Theme 인터페이스 정의
- [ ] `createTheme` 함수 구현
- [ ] `darkTheme`, `lightTheme` export

**완료 조건**: 타입 체크 통과

---

### Task 4.3: Emotion ThemeProvider 설정 [P1]

**예상 시간**: 30분

**파일**: `src/App.tsx`

**작업 내용**:
```typescript
import { ThemeProvider } from '@emotion/react';
import { useThemeStore } from '@/stores/themeStore';
import { darkTheme, lightTheme } from '@/styles/theme';

function App() {
  const { mode } = useThemeStore();
  const theme = mode === 'dark' ? darkTheme : lightTheme;

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <AppRouter />
      </ThemeProvider>
      <ReactQueryDevtools />
    </QueryClientProvider>
  );
}
```

**체크리스트**:
- [ ] `ThemeProvider` import 및 설정
- [ ] `useThemeStore`에서 mode 가져오기
- [ ] 모드에 따라 theme 전환
- [ ] Emotion types 추가 (`@emotion/react` 타입 확장)

**완료 조건**: 테마가 앱 전체에 적용됨

---

### Task 4.4: Global Styles 정의 [P1]

**예상 시간**: 30분

**파일**: `src/styles/globalStyles.ts`

**작업 내용**:
```typescript
import { css } from '@emotion/react';
import { Theme } from './theme';

export const globalStyles = (theme: Theme) => css`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html,
  body,
  #root {
    width: 100%;
    height: 100%;
  }

  body {
    font-family: ${theme.typography.fontFamily.primary};
    font-size: ${theme.typography.fontSize.base};
    line-height: ${theme.typography.lineHeight.normal};
    color: ${theme.colors.text};
    background-color: ${theme.colors.background};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  button {
    font-family: inherit;
    cursor: pointer;
  }
`;
```

**체크리스트**:
- [ ] Reset CSS 추가
- [ ] 기본 폰트, 색상 설정
- [ ] `App.tsx`에서 `<Global styles={globalStyles(theme)} />` 추가

**완료 조건**: 글로벌 스타일이 앱에 적용됨

---

## Phase 5: API 클라이언트 (Day 5-6)

**목표**: Axios 클라이언트 및 인터셉터 설정

### Task 5.1: Axios 인스턴스 생성 [P0]

**예상 시간**: 30분

**파일**: `src/api/client.ts`

**작업 내용**:
```typescript
import axios from 'axios';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});
```

**체크리스트**:
- [ ] Axios 인스턴스 생성
- [ ] `baseURL` 환경 변수 사용
- [ ] Timeout 설정 (10초)
- [ ] 기본 헤더 설정

**완료 조건**: `apiClient.get('/test')` 형태로 사용 가능

---

### Task 5.2: Request Interceptor (토큰 추가) [P0]

**예상 시간**: 30분

**파일**: `src/api/interceptors.ts`

**작업 내용**:
```typescript
import { apiClient } from './client';
import { useAuthStore } from '@/stores/authStore';

// Request interceptor - 토큰 추가
apiClient.interceptors.request.use(
  (config) => {
    const { accessToken } = useAuthStore.getState();

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
```

**체크리스트**:
- [ ] Request interceptor 추가
- [ ] AccessToken 자동 추가
- [ ] Zustand에서 토큰 가져오기 (`getState()`)

**완료 조건**: 모든 API 요청에 토큰 자동 포함

---

### Task 5.3: Response Interceptor (에러 처리) [P0]

**예상 시간**: 45분

**파일**: `src/api/interceptors.ts`

**작업 내용**:
```typescript
// Response interceptor - 에러 처리
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // 401 Unauthorized - 토큰 갱신 시도
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const { refreshToken } = useAuthStore.getState();

        // 토큰 갱신 API 호출
        const response = await apiClient.post('/auth/refresh', {
          refreshToken,
        });

        const { accessToken } = response.data;
        useAuthStore.getState().login(
          { accessToken, refreshToken },
          useAuthStore.getState().user!
        );

        // 원래 요청 재시도
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // 토큰 갱신 실패 - 로그아웃
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
```

**체크리스트**:
- [ ] Response interceptor 추가
- [ ] 401 에러 시 토큰 갱신 로직
- [ ] 갱신 실패 시 로그아웃 및 리다이렉트
- [ ] 무한 루프 방지 (`_retry` 플래그)

**완료 조건**: 401 에러 시 자동 토큰 갱신

---

### Task 5.4: API 타입 정의 (기본) [P1]

**예상 시간**: 60분

**파일**: `src/api/types/project.types.ts`, `src/api/types/workflow.types.ts`, `src/api/types/user.types.ts`

**작업 내용**:
```typescript
// src/api/types/project.types.ts
export interface Project {
  id: string;
  name: string;
  description: string | null;
  sourceMedia: MediaFile;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  owner: User;
  workflowCount: number;
}

export type ProjectStatus =
  | 'draft'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'archived';

export interface CreateProjectRequest {
  name: string;
  description?: string;
  sourceMediaId: string;
}

// ... 나머지 타입
```

**체크리스트**:
- [ ] Project 타입 정의
- [ ] Workflow 타입 정의
- [ ] User 타입 정의
- [ ] Request/Response 타입 분리

**완료 조건**: 타입 체크 통과

---

### Task 5.5: 샘플 API 엔드포인트 함수 [P1]

**예상 시간**: 40분

**파일**: `src/api/endpoints/projects.api.ts`

**작업 내용**:
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../client';
import { queryKeys } from '../types/queries.types';
import type { Project, CreateProjectRequest } from '../types/project.types';

// 프로젝트 목록 조회
export const useProjects = () => {
  return useQuery({
    queryKey: queryKeys.projects.lists(),
    queryFn: async () => {
      const response = await apiClient.get<Project[]>('/projects');
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

// 프로젝트 생성
export const useCreateProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateProjectRequest) => {
      const response = await apiClient.post<Project>('/projects', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.lists(),
      });
    },
  });
};
```

**체크리스트**:
- [ ] `useProjects` 쿼리 훅 구현
- [ ] `useCreateProject` 뮤테이션 훅 구현
- [ ] Query key factory 사용
- [ ] Mutation 성공 시 쿼리 무효화

**완료 조건**: 타입 체크 통과

---

## Phase 6: 기본 컴포넌트 (Day 6-7)

**목표**: 공통 UI 컴포넌트 구현

### 🎨 Figma Make 베이스 코드 추가 (Phase 6 시작 전)

**이 Phase를 시작하기 전에**, Figma Make에서 받아온 베이스 코드를 추가하세요.

#### 추가 위치

```bash
# Figma Make 코드를 다운로드 받은 후
mkdir -p src/styles/figma/base-components

# 다운로드한 파일을 복사
cp -r ~/Downloads/figma-export/* src/styles/figma/base-components/
```

**폴더 구조**:
```
src/styles/figma/
└── base-components/          ← Figma Make 원본 코드 (참조용)
    ├── Button.tsx
    ├── Input.tsx
    ├── Modal.tsx
    ├── Card.tsx
    └── styles.css
```

#### 사용 방법

⚠️ **중요**: Figma Make 코드를 **그대로 복사하지 않습니다**!

**올바른 방법**:
1. `src/styles/figma/base-components/Button.tsx` 확인
2. 스타일 값 추출 (색상, 간격, 폰트 크기 등)
3. `src/shared/components/Button/Button.tsx`에서 Emotion + Theme으로 구현
4. Figma Make 코드는 참조용으로 보관

**변환 예시**:
```tsx
// ❌ Figma Make 원본 (src/styles/figma/base-components/Button.tsx)
<button style={{ backgroundColor: '#4F46E5', padding: '12px' }}>Click</button>

// ✅ 프로젝트 컴포넌트 (src/shared/components/Button/Button.tsx)
const StyledButton = styled.button`
  background: ${({ theme }) => theme.colors.primary};  // #4F46E5 → theme
  padding: ${({ theme }) => theme.spacing.md};         // 12px → theme
`;
```

**상세 가이드**: [`figma-integration-guide.md`](./figma-integration-guide.md) 참조

---

### Task 6.1: Button 컴포넌트 [P1]

**예상 시간**: 60분

**파일**: `src/shared/components/Button/Button.tsx`, `src/shared/components/Button/index.ts`

**작업 내용**:
```typescript
import styled from '@emotion/styled';
import type { Theme } from '@/styles/theme';

export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  children: React.ReactNode;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  children,
  onClick,
  type = 'button',
  className,
}) => {
  return (
    <StyledButton
      variant={variant}
      size={size}
      disabled={disabled || loading}
      onClick={onClick}
      type={type}
      className={className}
    >
      {loading ? 'Loading...' : children}
    </StyledButton>
  );
};

const StyledButton = styled.button<{
  variant: string;
  size: string;
}>`
  background: ${({ theme, variant }) => {
    if (variant === 'primary') return theme.colors.primary;
    if (variant === 'danger') return theme.colors.error;
    return 'transparent';
  }};

  color: ${({ theme }) => theme.colors.text};
  padding: ${({ theme, size }) => {
    if (size === 'sm') return `${theme.spacing.xs} ${theme.spacing.sm}`;
    if (size === 'lg') return `${theme.spacing.md} ${theme.spacing.lg}`;
    return `${theme.spacing.sm} ${theme.spacing.md}`;
  }};

  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};

  transition: all 0.1s ease-out;
  cursor: pointer;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: ${({ theme }) => theme.shadows.hover};
  }

  &:active:not(:disabled) {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
```

**체크리스트**:
- [ ] ButtonProps 인터페이스 정의
- [ ] Button 컴포넌트 구현
- [ ] Emotion styled 사용
- [ ] Theme token 사용 (임의 색상 금지)
- [ ] 100ms 피드백 (transition: 0.1s)
- [ ] variant, size prop 지원
- [ ] loading, disabled 상태 처리
- [ ] `index.ts` export 파일 생성

**완료 조건**: 200줄 이하, 타입 체크 통과

---

### Task 6.2: Input 컴포넌트 [P1]

**예상 시간**: 50분

**파일**: `src/shared/components/Input/Input.tsx`

**작업 내용**:
```typescript
import styled from '@emotion/styled';

export interface InputProps {
  type?: 'text' | 'email' | 'password' | 'number';
  placeholder?: string;
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  error?: string;
  label?: string;
  required?: boolean;
  className?: string;
}

export const Input: React.FC<InputProps> = ({
  type = 'text',
  placeholder,
  value,
  onChange,
  disabled,
  error,
  label,
  required,
  className,
}) => {
  return (
    <Container className={className}>
      {label && (
        <Label>
          {label}
          {required && <Required>*</Required>}
        </Label>
      )}
      <StyledInput
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        hasError={!!error}
      />
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </Container>
  );
};

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const Label = styled.label`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.text};
`;

const Required = styled.span`
  color: ${({ theme }) => theme.colors.error};
  margin-left: ${({ theme }) => theme.spacing.xs};
`;

const StyledInput = styled.input<{ hasError: boolean }>`
  padding: ${({ theme }) => theme.spacing.sm};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid
    ${({ theme, hasError }) =>
      hasError ? theme.colors.error : theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.typography.fontSize.base};

  transition: border-color 0.1s ease-out;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.focus};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &::placeholder {
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const ErrorMessage = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.error};
`;
```

**체크리스트**:
- [ ] InputProps 정의
- [ ] label, error, required 지원
- [ ] Theme token 사용
- [ ] Focus 상태 스타일링
- [ ] Error 상태 스타일링

**완료 조건**: 200줄 이하, 타입 체크 통과

---

### Task 6.3: Modal 컴포넌트 [P2]

**예상 시간**: 60분

**파일**: `src/shared/components/Modal/Modal.tsx`

**작업 내용**:
```typescript
import { useEffect } from 'react';
import styled from '@emotion/styled';
import { createPortal } from 'react-dom';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  width?: string;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  width = '500px',
}) => {
  // ESC 키로 닫기
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <Overlay onClick={onClose}>
      <ModalContent onClick={(e) => e.stopPropagation()} width={width}>
        {title && <ModalHeader>{title}</ModalHeader>}
        <ModalBody>{children}</ModalBody>
      </ModalContent>
    </Overlay>,
    document.body
  );
};

const Overlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: ${({ theme }) => theme.zIndex.modal};
`;

const ModalContent = styled.div<{ width: string }>`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  width: ${({ width }) => width};
  max-width: 90vw;
  max-height: 90vh;
  overflow: auto;
`;

const ModalHeader = styled.div`
  padding: ${({ theme }) => theme.spacing.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const ModalBody = styled.div`
  padding: ${({ theme }) => theme.spacing.md};
`;
```

**체크리스트**:
- [ ] ModalProps 정의
- [ ] Portal 사용 (createPortal)
- [ ] ESC 키로 닫기
- [ ] Overlay 클릭 시 닫기
- [ ] Body scroll 방지
- [ ] Theme token 사용

**완료 조건**: 200줄 이하, 타입 체크 통과

---

### Task 6.4: LoadingSpinner 컴포넌트 [P2]

**예상 시간**: 30분

**파일**: `src/shared/components/LoadingSpinner/LoadingSpinner.tsx`

**작업 내용**:
```typescript
import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';

export interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  className,
}) => {
  return <Spinner size={size} className={className} />;
};

const spin = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;

const Spinner = styled.div<{ size: string }>`
  border: 3px solid ${({ theme }) => theme.colors.border};
  border-top-color: ${({ theme }) => theme.colors.primary};
  border-radius: 50%;
  width: ${({ size }) => {
    if (size === 'sm') return '20px';
    if (size === 'lg') return '40px';
    return '30px';
  }};
  height: ${({ size }) => {
    if (size === 'sm') return '20px';
    if (size === 'lg') return '40px';
    return '30px';
  }};
  animation: ${spin} 0.8s linear infinite;
`;
```

**체크리스트**:
- [ ] LoadingSpinnerProps 정의
- [ ] Keyframe animation 구현
- [ ] size prop 지원
- [ ] Theme token 사용

**완료 조건**: 타입 체크 통과

---

## Phase 7: WebSocket 통신 설정 (Day 7-8)

**목표**: 실시간 노드 상태 동기화를 위한 WebSocket 통신 구축

### Task 7.1: WebSocket 연결 관리자 구현 [P1]

**예상 시간**: 90분

**파일**: `src/shared/websocket/WebSocketManager.ts`

**작업 내용**:
```typescript
// src/shared/websocket/WebSocketManager.ts
import { io, Socket } from 'socket.io-client';

export type WebSocketStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface NodeStateMessage {
  nodeId: string;
  workflowId: string;
  status: 'idle' | 'running' | 'completed' | 'error';
  progress?: number;
  result?: any;
  error?: string;
}

export class WebSocketManager {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private messageQueue: any[] = [];
  private maxQueueSize = 1000;

  constructor(private url: string) {}

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.socket = io(this.url, {
        autoConnect: false,
        reconnection: false, // 수동 재연결 관리
      });

      this.socket.on('connect', () => {
        this.reconnectAttempts = 0;
        this.flushMessageQueue();
        resolve();
      });

      this.socket.on('disconnect', () => {
        this.handleDisconnect();
      });

      this.socket.on('connect_error', (error) => {
        reject(error);
      });

      this.socket.connect();
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  sendMessage(message: any): void {
    if (this.socket?.connected) {
      this.socket.emit('message', message);
    } else {
      this.queueMessage(message);
    }
  }

  subscribeToNodeStates(callback: (message: NodeStateMessage) => void): void {
    this.socket?.on('nodeState', callback);
  }

  unsubscribeFromNodeStates(): void {
    this.socket?.off('nodeState');
  }

  private handleDisconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      setTimeout(() => {
        this.reconnectAttempts++;
        this.connect().catch(() => {
          // 재연결 실패 시 다시 시도
        });
      }, this.reconnectDelay * Math.pow(2, this.reconnectAttempts));
    }
  }

  private queueMessage(message: any): void {
    if (this.messageQueue.length >= this.maxQueueSize) {
      this.messageQueue.shift(); // 가장 오래된 메시지 제거
    }
    this.messageQueue.push(message);
  }

  private flushMessageQueue(): void {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      this.sendMessage(message);
    }
  }

  get status(): WebSocketStatus {
    if (!this.socket) return 'disconnected';
    if (this.socket.connected) return 'connected';
    if (this.socket.connecting) return 'connecting';
    return 'error';
  }
}
```

**체크리스트**:
- [ ] WebSocket 연결 관리 클래스 구현
- [ ] 자동 재연결 로직 구현
- [ ] 메시지 큐 시스템 구현
- [ ] 타입 안정성 확인

### Task 7.2: WebSocket Zustand 스토어 구현 [P1]

**예상 시간**: 60분

**파일**: `src/stores/websocketStore.ts`

**작업 내용**:
```typescript
// src/stores/websocketStore.ts
import { create } from 'zustand';
import { WebSocketManager, WebSocketStatus, NodeStateMessage } from '@/shared/websocket/WebSocketManager';

interface WebSocketState {
  manager: WebSocketManager | null;
  status: WebSocketStatus;
  nodeStates: Record<string, NodeStateMessage>;
  
  // Actions
  connect: (url: string) => Promise<void>;
  disconnect: () => void;
  updateNodeState: (nodeState: NodeStateMessage) => void;
  getNodeState: (nodeId: string) => NodeStateMessage | undefined;
}

export const useWebSocketStore = create<WebSocketState>((set, get) => ({
  manager: null,
  status: 'disconnected',
  nodeStates: {},

  connect: async (url: string) => {
    const manager = new WebSocketManager(url);
    
    set({ manager, status: 'connecting' });
    
    try {
      await manager.connect();
      set({ status: 'connected' });
      
      // 노드 상태 업데이트 구독
      manager.subscribeToNodeStates((nodeState) => {
        get().updateNodeState(nodeState);
      });
    } catch (error) {
      set({ status: 'error' });
      throw error;
    }
  },

  disconnect: () => {
    const { manager } = get();
    if (manager) {
      manager.disconnect();
      set({ 
        manager: null, 
        status: 'disconnected',
        nodeStates: {}
      });
    }
  },

  updateNodeState: (nodeState: NodeStateMessage) => {
    set((state) => ({
      nodeStates: {
        ...state.nodeStates,
        [nodeState.nodeId]: nodeState,
      },
    }));
  },

  getNodeState: (nodeId: string) => {
    return get().nodeStates[nodeId];
  },
}));
```

**체크리스트**:
- [ ] WebSocket 상태 관리 스토어 구현
- [ ] 노드 상태 업데이트 로직 구현
- [ ] 연결/해제 액션 구현
- [ ] 100줄 이하 확인

### Task 7.3: 실시간 노드 상태 동기화 훅 구현 [P1]

**예상 시간**: 45분

**파일**: `src/shared/hooks/useNodeState.ts`

**작업 내용**:
```typescript
// src/shared/hooks/useNodeState.ts
import { useEffect } from 'react';
import { useWebSocketStore } from '@/stores/websocketStore';
import type { NodeStateMessage } from '@/shared/websocket/WebSocketManager';

export const useNodeState = (nodeId: string) => {
  const { getNodeState } = useWebSocketStore();
  
  return getNodeState(nodeId);
};

export const useWebSocketConnection = (workflowId?: string) => {
  const { connect, disconnect, status } = useWebSocketStore();

  useEffect(() => {
    if (workflowId) {
      const wsUrl = `${import.meta.env.VITE_WEBSOCKET_URL}?workflowId=${workflowId}`;
      connect(wsUrl).catch(console.error);

      return () => {
        disconnect();
      };
    }
  }, [workflowId, connect, disconnect]);

  return status;
};

export const useNodeStates = (nodeIds: string[]) => {
  const { nodeStates } = useWebSocketStore();
  
  return nodeIds.map(nodeId => nodeStates[nodeId]).filter(Boolean);
};
```

**체크리스트**:
- [ ] 개별 노드 상태 조회 훅 구현
- [ ] WebSocket 연결 관리 훅 구현
- [ ] 다중 노드 상태 조회 훅 구현
- [ ] 타입 안정성 확인

**완료 조건**: WebSocket 연결 및 노드 상태 동기화 테스트 통과

---

## Phase 8: 성능 최적화 (Day 8-9)

**목표**: React.memo, useCallback, useMemo를 활용한 렌더링 최적화

### Task 8.1: 노드 컴포넌트 메모이제이션 [P1]

**예상 시간**: 60분

**파일**: `src/features/custom-dubbing/components/WorkflowNode.tsx`

**작업 내용**:
```typescript
// src/features/custom-dubbing/components/WorkflowNode.tsx
import React, { memo, useCallback, useMemo } from 'react';
import { Handle, Position } from 'reactflow';
import { useNodeState } from '@/shared/hooks/useNodeState';

interface WorkflowNodeProps {
  id: string;
  data: {
    label: string;
    type: string;
    config?: Record<string, any>;
  };
  selected?: boolean;
  onNodeClick?: (nodeId: string) => void;
  onConfigChange?: (nodeId: string, config: Record<string, any>) => void;
}

const WorkflowNode = memo<WorkflowNodeProps>(({ 
  id, 
  data, 
  selected, 
  onNodeClick, 
  onConfigChange 
}) => {
  const nodeState = useNodeState(id);

  // 콜백 함수 메모이제이션
  const handleClick = useCallback(() => {
    onNodeClick?.(id);
  }, [id, onNodeClick]);

  const handleConfigChange = useCallback((config: Record<string, any>) => {
    onConfigChange?.(id, config);
  }, [id, onConfigChange]);

  // 복잡한 계산 메모이제이션
  const nodeStyle = useMemo(() => ({
    border: selected ? '2px solid #4F46E5' : '1px solid #E5E7EB',
    backgroundColor: nodeState?.status === 'running' 
      ? '#FEF3C7' 
      : nodeState?.status === 'completed'
      ? '#D1FAE5'
      : nodeState?.status === 'error'
      ? '#FEE2E2'
      : '#FFFFFF',
    opacity: nodeState?.status === 'running' ? 0.8 : 1,
  }), [selected, nodeState?.status]);

  const progressPercentage = useMemo(() => {
    return nodeState?.progress ?? 0;
  }, [nodeState?.progress]);

  return (
    <div 
      className="workflow-node" 
      style={nodeStyle}
      onClick={handleClick}
    >
      <Handle type="target" position={Position.Top} />
      
      <div className="node-header">
        <span className="node-label">{data.label}</span>
        <span className="node-type">{data.type}</span>
      </div>
      
      {nodeState?.status === 'running' && (
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      )}
      
      {nodeState?.error && (
        <div className="error-message">{nodeState.error}</div>
      )}
      
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
});

WorkflowNode.displayName = 'WorkflowNode';

export default WorkflowNode;
```

**체크리스트**:
- [ ] React.memo로 컴포넌트 래핑
- [ ] useCallback으로 콜백 함수 메모이제이션
- [ ] useMemo로 복잡한 계산 메모이제이션
- [ ] displayName 설정 (디버깅용)

### Task 8.2: 캔버스 컨테이너 최적화 [P1]

**예상 시간**: 45분

**파일**: `src/features/custom-dubbing/components/WorkflowCanvas.tsx`

**작업 내용**:
```typescript
// src/features/custom-dubbing/components/WorkflowCanvas.tsx
import React, { memo, useCallback, useMemo } from 'react';
import ReactFlow, { 
  Node, 
  Edge, 
  useNodesState, 
  useEdgesState,
  addEdge,
  Connection,
  ConnectionMode
} from 'reactflow';
import WorkflowNode from './WorkflowNode';

interface WorkflowCanvasProps {
  initialNodes: Node[];
  initialEdges: Edge[];
  onNodesChange?: (nodes: Node[]) => void;
  onEdgesChange?: (edges: Edge[]) => void;
}

const nodeTypes = {
  workflowNode: WorkflowNode,
};

const WorkflowCanvas = memo<WorkflowCanvasProps>(({
  initialNodes,
  initialEdges,
  onNodesChange,
  onEdgesChange
}) => {
  const [nodes, , onNodesChangeInternal] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChangeInternal] = useEdgesState(initialEdges);

  // 연결 생성 콜백 메모이제이션
  const onConnect = useCallback((connection: Connection) => {
    setEdges((eds) => addEdge(connection, eds));
  }, [setEdges]);

  // 노드 클릭 핸들러 메모이제이션
  const onNodeClick = useCallback((nodeId: string) => {
    console.log('Node clicked:', nodeId);
  }, []);

  // 노드 설정 변경 핸들러 메모이제이션
  const onConfigChange = useCallback((nodeId: string, config: Record<string, any>) => {
    console.log('Config changed:', nodeId, config);
  }, []);

  // ReactFlow 프로퍼티 메모이제이션
  const reactFlowProps = useMemo(() => ({
    nodes,
    edges,
    onNodesChange: onNodesChangeInternal,
    onEdgesChange: onEdgesChangeInternal,
    onConnect,
    nodeTypes,
    connectionMode: ConnectionMode.Loose,
    fitView: true,
  }), [nodes, edges, onNodesChangeInternal, onEdgesChangeInternal, onConnect]);

  return (
    <div className="workflow-canvas">
      <ReactFlow {...reactFlowProps} />
    </div>
  );
});

WorkflowCanvas.displayName = 'WorkflowCanvas';

export default WorkflowCanvas;
```

**체크리스트**:
- [ ] 캔버스 컨테이너 memo 적용
- [ ] 이벤트 핸들러 useCallback 적용
- [ ] ReactFlow props useMemo 적용
- [ ] 노드 타입 정의 메모이제이션

### Task 8.3: 리렌더링 최적화 검증 [P2]

**예상 시간**: 30분

**파일**: `src/shared/utils/performanceMonitor.ts`

**작업 내용**:
```typescript
// src/shared/utils/performanceMonitor.ts
export const logRenderCount = (componentName: string) => {
  if (process.env.NODE_ENV === 'development') {
    const renderCount = React.useRef(0);
    renderCount.current++;
    console.log(`${componentName} rendered ${renderCount.current} times`);
  }
};

export const measureRenderTime = (componentName: string, fn: () => void) => {
  if (process.env.NODE_ENV === 'development') {
    const start = performance.now();
    fn();
    const end = performance.now();
    console.log(`${componentName} render time: ${end - start}ms`);
  }
};
```

**체크리스트**:
- [ ] 렌더링 카운트 모니터링 유틸리티 구현
- [ ] 렌더링 시간 측정 유틸리티 구현
- [ ] React DevTools Profiler 사용법 문서화
- [ ] 성능 검증 체크리스트 작성

**완료 조건**: 100개 노드 캔버스에서 하나의 노드 드래그 시 다른 노드들 리렌더링 0개

---

## Phase 9: 테스트 설정 (Day 9)

**목표**: Vitest + React Testing Library + MSW 설정

### Task 9.1: Vitest 설정 [P1]

**예상 시간**: 30분

**파일**: `vitest.config.ts`, `src/test/setup.ts`

**작업 내용**:
```bash
npm install -D vitest @vitest/ui jsdom
npm install -D @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

```typescript
// src/test/setup.ts
import { expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';

// Cleanup after each test
afterEach(() => {
  cleanup();
});
```

**체크리스트**:
- [ ] Vitest 설치
- [ ] Testing Library 설치
- [ ] `vitest.config.ts` 생성
- [ ] `setup.ts` 생성
- [ ] `globals: true` 설정 (describe, it, expect 전역 사용)

**완료 조건**: `npm run test` 실행 가능

---

### Task 7.2: MSW 설정 [P1]

**예상 시간**: 45분

**파일**: `src/test/mocks/server.ts`, `src/test/mocks/handlers/index.ts`

**작업 내용**:
```bash
npm install -D msw
```

```typescript
// src/test/mocks/handlers/projects.handler.ts
import { http, HttpResponse } from 'msw';

export const projectsHandlers = [
  http.get('/api/projects', () => {
    return HttpResponse.json([
      {
        id: '1',
        name: 'Test Project',
        description: 'Test description',
        status: 'draft',
      },
    ]);
  }),

  http.post('/api/projects', async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({
      id: '2',
      ...body,
      status: 'draft',
      createdAt: new Date().toISOString(),
    }, { status: 201 });
  }),
];
```

```typescript
// src/test/mocks/server.ts
import { setupServer } from 'msw/node';
import { projectsHandlers } from './handlers/projects.handler';

export const server = setupServer(...projectsHandlers);
```

```typescript
// src/test/setup.ts에 추가
import { server } from './mocks/server';

// Start server before all tests
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));

// Reset handlers after each test
afterEach(() => server.resetHandlers());

// Clean up after all tests
afterAll(() => server.close());
```

**체크리스트**:
- [ ] MSW 설치
- [ ] MSW 서버 설정
- [ ] Projects handler 생성
- [ ] `setup.ts`에서 서버 시작/종료

**완료 조건**: 테스트에서 MSW로 API 모킹 가능

---

### Task 7.3: 테스트 유틸리티 함수 [P2]

**예상 시간**: 30분

**파일**: `src/test/utils.tsx`

**작업 내용**:
```typescript
import { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@emotion/react';
import { darkTheme } from '@/styles/theme';

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });

interface AllTheProvidersProps {
  children: React.ReactNode;
}

const AllTheProviders = ({ children }: AllTheProvidersProps) => {
  const testQueryClient = createTestQueryClient();

  return (
    <QueryClientProvider client={testQueryClient}>
      <ThemeProvider theme={darkTheme}>
        {children}
      </ThemeProvider>
    </QueryClientProvider>
  );
};

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

export * from '@testing-library/react';
export { customRender as render };
```

**체크리스트**:
- [ ] Custom render 함수 생성
- [ ] 모든 Provider 래핑
- [ ] 테스트용 QueryClient 생성 (retry 비활성화)

**완료 조건**: 테스트에서 `render()`로 컴포넌트 렌더링 가능

---

### Task 7.4: 샘플 테스트 작성 [P2]

**예상 시간**: 40분

**파일**: `src/shared/components/Button/Button.test.tsx`

**작업 내용**:
```typescript
import { render, screen } from '@/test/utils';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();

    render(<Button onClick={onClick}>Click me</Button>);

    await user.click(screen.getByText('Click me'));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick when disabled', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();

    render(
      <Button onClick={onClick} disabled>
        Click me
      </Button>
    );

    await user.click(screen.getByText('Click me'));

    expect(onClick).not.toHaveBeenCalled();
  });

  it('shows loading text when loading', () => {
    render(<Button loading>Click me</Button>);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});
```

**체크리스트**:
- [ ] Button 컴포넌트 테스트 작성
- [ ] Render, click, disabled, loading 테스트
- [ ] `npm run test` 실행하여 통과 확인

**완료 조건**: 모든 테스트 통과

---

### Task 7.5: package.json 스크립트 추가 [P1]

**예상 시간**: 10분

**파일**: `package.json`

**작업 내용**:
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "type-check": "tsc --noEmit",
    "type-check:watch": "tsc --noEmit --watch",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "lint:fix": "eslint . --ext ts,tsx --fix",
    "format": "prettier --write \"src/**/*.{ts,tsx,json,css,md}\"",
    "format:check": "prettier --check \"src/**/*.{ts,tsx,json,css,md}\"",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest run --coverage"
  }
}
```

**체크리스트**:
- [ ] 모든 스크립트 추가
- [ ] 각 스크립트 실행하여 동작 확인

**완료 조건**: 모든 스크립트 정상 실행

---

## Phase 8: ESLint & Prettier 설정 (선택)

**목표**: 코드 품질 도구 설정

### Task 8.1: ESLint 설정 [P2]

**예상 시간**: 30분

**파일**: `.eslintrc.cjs`

**작업 내용**:
```bash
npm install -D eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin
npm install -D eslint-plugin-react eslint-plugin-react-hooks
```

```javascript
module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
  ],
  ignorePatterns: ['dist', '.eslintrc.cjs'],
  parser: '@typescript-eslint/parser',
  plugins: ['react-refresh'],
  rules: {
    'react-refresh/only-export-components': [
      'warn',
      { allowConstantExport: true },
    ],
    '@typescript-eslint/no-explicit-any': 'error', // any 사용 금지
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
  },
};
```

**체크리스트**:
- [ ] ESLint 설치
- [ ] `.eslintrc.cjs` 생성
- [ ] `no-explicit-any` 규칙 추가 (Constitution)
- [ ] `npm run lint` 실행하여 확인

**완료 조건**: ESLint 실행 시 에러 없음

---

### Task 8.2: Prettier 설정 [P2]

**예상 시간**: 20분

**파일**: `.prettierrc`, `.prettierignore`

**작업 내용**:
```bash
npm install -D prettier
```

```json
// .prettierrc
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 80,
  "arrowParens": "always"
}
```

```
# .prettierignore
node_modules
dist
coverage
.vite
```

**체크리스트**:
- [ ] Prettier 설치
- [ ] `.prettierrc` 생성
- [ ] `.prettierignore` 생성
- [ ] `npm run format` 실행하여 확인

**완료 조건**: 모든 파일 포맷팅 완료

---

## 최종 검증 (Final Verification)

### Checklist

**프로젝트 실행**:
- [ ] `npm install` 성공
- [ ] `npm run dev` 성공 (http://localhost:3000 접속 가능)
- [ ] Hot Module Replacement 작동
- [ ] 모든 라우트 접근 가능

**타입 체크**:
- [ ] `npm run type-check` 에러 없음
- [ ] TypeScript strict 모드 활성화 확인
- [ ] Path alias (`@/...`) 정상 작동

**코드 품질**:
- [ ] `npm run lint` 에러 없음
- [ ] `npm run format:check` 에러 없음

**테스트**:
- [ ] `npm run test` 모든 테스트 통과
- [ ] MSW 모킹 정상 작동

**빌드**:
- [ ] `npm run build` 성공
- [ ] 빌드 출력 `dist/` 디렉토리 생성
- [ ] 번들 크기 < 500KB (gzipped) 확인

**Constitution 준수**:
- [ ] TypeScript strict 모드 활성화
- [ ] 모든 컴포넌트 200줄 이하
- [ ] 모든 Zustand 스토어 100줄 이하
- [ ] Props drilling 3단계 이하
- [ ] 모든 색상은 theme token 사용
- [ ] 100ms 인터랙티브 피드백 (transition: 0.1s)

---

## 작업 진행 가이드

### 일일 체크리스트

**Day 1**:
- [ ] Task 1.1 ~ 1.7 (Phase 1 완료)
- [ ] 🔖 커밋 타이밍 (Task 1.7 완료 후)

**Day 2**:
- [ ] Task 2.1 ~ 2.5 (Phase 2 완료)
- [ ] 라우팅 동작 확인

**Day 3**:
- [ ] Task 3.1 ~ 3.5 (Phase 3 완료)
- [ ] 상태 관리 동작 확인

**Day 4**:
- [ ] Task 4.1 ~ 4.4 (Phase 4 완료)
- [ ] 테마 전환 동작 확인

**Day 5**:
- [ ] Task 5.1 ~ 5.5 (Phase 5 완료)
- [ ] API 호출 테스트

**Day 6**:
- [ ] Task 6.1 ~ 6.4 (Phase 6 완료)
- [ ] 컴포넌트 렌더링 확인

**Day 7**:
- [ ] Task 7.1 ~ 7.5 (Phase 7 완료)
- [ ] 최종 검증

---

## 우선순위별 작업 순서

### P0 (Critical) - 반드시 완료

1. Task 1.1: Vite 프로젝트 초기화
2. Task 1.2: 폴더 구조 생성
3. Task 1.3: TypeScript 설정
4. Task 1.4: 의존성 설치
5. Task 1.5: Vite 설정
6. Task 2.1: 라우트 상수 정의
7. Task 2.2: ProtectedRoute
8. Task 2.4: Router 설정
9. Task 2.5: App.tsx 통합
10. Task 3.1: Auth Store
11. Task 3.4: TanStack Query 설정
12. Task 5.1: Axios 인스턴스
13. Task 5.2: Request Interceptor
14. Task 5.3: Response Interceptor

### P1 (High) - 핵심 기능

1. Task 1.6: 환경 변수 설정
2. Task 1.7: Git 설정
3. Task 2.3: 기본 페이지 생성
4. Task 3.2: Theme Store
5. Task 3.3: UI Store
6. Task 3.5: Query Key Factory
7. Task 4.1: 디자인 토큰
8. Task 4.2: Theme 객체
9. Task 4.3: ThemeProvider 설정
10. Task 4.4: Global Styles
11. Task 5.4: API 타입 정의
12. Task 5.5: API 엔드포인트
13. Task 6.1: Button 컴포넌트
14. Task 6.2: Input 컴포넌트
15. Task 7.1: Vitest 설정
16. Task 7.2: MSW 설정
17. Task 7.5: package.json 스크립트

### P2 (Medium) - 개선 사항

1. Task 6.3: Modal 컴포넌트
2. Task 6.4: LoadingSpinner
3. Task 7.3: 테스트 유틸리티
4. Task 7.4: 샘플 테스트
5. Task 8.1: ESLint 설정
6. Task 8.2: Prettier 설정

---

## Notes

- 각 Task 완료 시 체크박스에 표시
- 🔖 커밋 타이밍 표시가 있는 부분에서 Git 커밋 수행
- 막히는 부분이 있으면 팀원과 상의
- Constitution 원칙을 항상 염두에 두고 작업
- 테스트 먼저 작성하는 TDD 방식 권장 (선택)

---

**다음 단계**: 이 tasks.md를 기반으로 `/speckit.implement` 명령 실행 (실제 구현 시작)
