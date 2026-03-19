# Research & Architecture Decisions

**Feature**: ON-AIR Frontend 프로젝트 구조
**Phase**: 0 (Research)
**Date**: 2025-01-30
**Related**: [spec.md](./spec.md) | [plan.md](./plan.md)

---

## Overview

이 문서는 ON-AIR React 애플리케이션을 위한 기술 스택 선정 과정에서 고려한 대안들과 최종 결정 사항을 기록합니다. 모든 결정은 [Constitution](../../.specify/memory/constitution.md)의 원칙을 따르며, 프로젝트의 요구사항과 제약사항을 반영합니다.

---

## 1. State Management Choice

### 문제 정의

ON-AIR 애플리케이션은 세 가지 유형의 상태를 관리해야 합니다:
1. **서버 상태**: 프로젝트 목록, 워크플로우 데이터, AI 에이전트 응답
2. **전역 UI 상태**: 테마(다크/라이트), 사이드바 열림/닫힘, 모달 상태
3. **로컬 상태**: 컴포넌트 내부 상태 (폼 입력, 드롭다운 열림 등)

Constitution 원칙 III에 따라, **상태 유형별 도구를 명확히 분리**해야 합니다.

### 고려한 대안들

#### Option A: Redux Toolkit (RTK) + RTK Query
**장점**:
- 생태계 성숙도 높음 (참고 자료 많음)
- DevTools 강력함
- 서버/클라이언트 상태를 하나의 스토어에서 관리

**단점**:
- Boilerplate 코드 여전히 존재 (slice, reducer, action)
- 번들 크기 증가 (RTK + RTK Query ≈ 50KB)
- 서버 상태와 UI 상태가 혼재되어 Constitution 위반 가능성

**Constitution 충돌**: ❌ 원칙 III (상태 분리) - RTK는 모든 상태를 한 스토어에 넣는 경향

#### Option B: Zustand + SWR
**장점**:
- Zustand: 가볍고 간결함 (2KB), 직관적 API
- SWR: 자동 재검증, 캐싱 우수

**단점**:
- SWR은 mutation 지원이 약함 (POST/PUT/DELETE 시 수동 처리 필요)
- React Query에 비해 에코시스템 작음

**Constitution 충돌**: ⚠️ 원칙 III (상태 분리) - 분리는 가능하나, mutation 처리가 번거로움

#### Option C: Zustand + TanStack Query (선택됨) ✅
**장점**:
- **명확한 책임 분리**: Zustand (UI), TanStack Query (서버)
- TanStack Query v5: 강력한 mutation, optimistic update, query invalidation
- 번들 크기 최적화 (Zustand 2KB + TanStack Query 15KB ≈ 17KB)
- TypeScript 지원 우수
- DevTools 제공 (각각 독립)

**단점**:
- 두 라이브러리를 학습해야 함 (하지만 각각 API가 단순)
- 상태가 두 곳에 분산 (하지만 이것이 Constitution 원칙)

**Constitution 준수**: ✅ 원칙 III (상태 분리) 완벽 준수

### 최종 결정

**Zustand (UI) + TanStack Query (Server)**

#### 결정 근거

1. **Constitution 원칙 III 완벽 준수**:
   ```typescript
   // ✅ 서버 상태 - TanStack Query
   const { data: projects } = useProjects();

   // ✅ 전역 UI 상태 - Zustand
   const { theme, toggleTheme } = useThemeStore();

   // ✅ 로컬 상태 - useState
   const [isOpen, setIsOpen] = useState(false);
   ```

2. **번들 크기 제약 충족**: 17KB < 50KB (Redux Toolkit)

3. **개발자 경험**: Zustand의 간결함 + TanStack Query의 강력함

4. **성능 목표 달성**:
   - TanStack Query의 자동 캐싱으로 불필요한 API 호출 감소
   - Zustand의 선택적 리렌더링으로 성능 최적화

#### 사용 가이드라인

```typescript
// Zustand Store 예시 (100줄 제한 준수)
// src/stores/themeStore.ts
interface ThemeStore {
  mode: 'dark' | 'light';
  toggleMode: () => void;
}

export const useThemeStore = create<ThemeStore>((set) => ({
  mode: 'dark',
  toggleMode: () => set((state) => ({
    mode: state.mode === 'dark' ? 'light' : 'dark'
  })),
}));

// TanStack Query 예시
// src/api/endpoints/projects.api.ts
export const useProjects = () => {
  return useQuery({
    queryKey: ['projects'],
    queryFn: fetchProjects,
    staleTime: 5 * 60 * 1000, // 5분
  });
};
```

---

## 2. Styling Solution

### 문제 정의

ON-AIR는 **다크 모드 우선** 디자인 시스템을 사용하며, Figma Make를 통해 생성된 CSS를 통합해야 합니다. 또한 Constitution에서 **모든 색상은 theme token 사용**을 요구합니다.

### 고려한 대안들

#### Option A: Tailwind CSS
**장점**:
- 빠른 프로토타이핑
- 번들 크기 최적화 (미사용 클래스 자동 제거)
- 유틸리티 우선 접근

**단점**:
- Theme token 적용이 복잡 (theme.extend 필요)
- Figma CSS와의 통합 어려움
- 동적 스타일링 제한 (임의 색상 사용 유혹)

**Constitution 충돌**: ⚠️ 임의 색상 사용 가능성 (예: `text-[#FF5733]`)

#### Option B: Styled-Components
**장점**:
- CSS-in-JS로 완전한 JavaScript 제어
- Theme 지원 우수
- 컴포넌트 스타일 캡슐화

**단점**:
- 번들 크기 증가 (16KB)
- Runtime overhead (스타일 생성 시 성능 영향)
- Vite와의 호환성 이슈 (추가 플러그인 필요)

**Constitution 충돌**: ⚠️ 원칙 V (성능) - Runtime overhead

#### Option C: Emotion (선택됨) ✅
**장점**:
- Styled-Components와 유사한 API
- 더 작은 번들 크기 (12KB)
- Vite 네이티브 지원
- Theme 지원 우수 (`@emotion/react` ThemeProvider)
- Figma CSS import 가능

**단점**:
- Styled-Components보다 생태계 작음 (하지만 충분히 성숙)

**Constitution 준수**: ✅ 원칙 V (성능), 테마 시스템 원칙

### 최종 결정

**Emotion (CSS-in-JS with Theme Support)**

#### 결정 근거

1. **Theme Token 강제**: ThemeProvider로 임의 색상 사용 방지
   ```typescript
   // ✅ Theme token 사용
   const Button = styled.button`
     background: ${({ theme }) => theme.colors.primary};
   `;

   // ❌ 임의 색상 (ESLint rule로 차단)
   const BadButton = styled.button`
     background: #FF5733; // ESLint error
   `;
   ```

2. **다크 모드 지원**: ThemeProvider의 theme 객체 전환만으로 전체 앱 테마 변경

3. **Figma CSS 통합**:
   ```typescript
   // src/styles/figma/variables.css import
   import figmaColors from './figma/variables.css';

   // Theme에 통합
   export const theme = {
     colors: {
       ...figmaColors,
       primary: figmaColors.primaryBlue,
     },
   };
   ```

4. **번들 크기 목표 충족**: 12KB < 16KB (Styled-Components)

#### 사용 가이드라인

```typescript
// src/styles/theme.ts
export const darkTheme = {
  colors: {
    primary: '#4F46E5',
    background: '#1A1A1A',
    text: '#FFFFFF',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
  },
};

// src/shared/components/Button.tsx
import styled from '@emotion/styled';

const StyledButton = styled.button`
  background: ${({ theme }) => theme.colors.primary};
  padding: ${({ theme }) => theme.spacing.md};
  color: ${({ theme }) => theme.colors.text};
`;
```

---

## 3. Routing Strategy

### 문제 정의

ON-AIR는 **듀얼 UX 모드** (매뉴얼/커스텀)를 지원하며, 인증이 필요한 보호된 라우트를 포함합니다. 또한 초기 로딩 성능(FCP < 1.5초)을 위해 **코드 분할**이 필수입니다.

### 고려한 대안들

#### Option A: Next.js (App Router)
**장점**:
- 파일 기반 라우팅 (자동 라우트 생성)
- SSR/SSG 지원 (SEO 최적화)
- API Routes (백엔드 통합)

**단점**:
- 백엔드가 이미 Spring Boot로 존재 (API Routes 불필요)
- SSR 불필요 (내부 도구용 애플리케이션)
- 번들 크기 증가 (Next.js runtime ≈ 100KB)
- Vite 사용 불가 (Next.js 자체 빌드 시스템)

**Constitution 충돌**: ❌ 원칙 V (성능) - 불필요한 기능으로 번들 증가

#### Option B: React Router v6 (선택됨) ✅
**장점**:
- SPA에 최적화된 라이브러리
- 작은 번들 크기 (10KB)
- Vite와 완벽 호환
- 선언적 라우팅 + 프로그래밍 방식 네비게이션
- Lazy loading 네이티브 지원 (`React.lazy`)

**단점**:
- 파일 기반 라우팅 없음 (수동 라우트 정의 필요)

**Constitution 준수**: ✅ 원칙 V (성능), FR-003 (React Router 사용)

#### Option C: TanStack Router
**장점**:
- Type-safe routing
- 코드 생성 기반
- 매우 작은 번들 크기

**단점**:
- 생태계 미성숙 (참고 자료 부족)
- 학습 곡선 높음

### 최종 결정

**React Router v6 (SPA)**

#### 결정 근거

1. **프로젝트 요구사항 충족**:
   - 백엔드 분리 (SSR 불필요)
   - 내부 도구용 (SEO 불필요)
   - SPA 최적화

2. **보호된 라우트 구현 간편**:
   ```typescript
   // src/routes/ProtectedRoute.tsx
   const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
     const { isAuthenticated } = useAuthStore();
     return isAuthenticated ? children : <Navigate to="/login" />;
   };

   // src/routes/index.tsx
   <Route path="/dashboard" element={
     <ProtectedRoute>
       <Dashboard />
     </ProtectedRoute>
   } />
   ```

3. **Lazy Loading 지원**:
   ```typescript
   const Dashboard = lazy(() => import('@/features/project-dashboard/pages/Dashboard'));
   const ManualDubbing = lazy(() => import('@/features/manual-dubbing/pages/ManualDubbing'));
   ```

4. **번들 크기 목표**: 10KB (가장 작음)

#### 라우트 구조 설계

```typescript
// src/routes/routes.ts
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  PROJECT: '/project/:id',
  MANUAL_DUBBING: '/project/:id/manual',
  CUSTOM_DUBBING: '/project/:id/custom',
  RESULTS: '/project/:id/results',
} as const;
```

---

## 4. Code Splitting Approach

### 문제 정의

번들 크기 제약(< 500KB gzipped)과 FCP 목표(< 1.5초)를 충족하려면 **전략적인 코드 분할**이 필요합니다.

### 고려한 대안들

#### Option A: Component-level Splitting
**접근**: 개별 컴포넌트를 lazy loading

**장점**:
- 매우 세밀한 제어
- 큰 컴포넌트만 분할 가능

**단점**:
- 관리 복잡도 높음 (어떤 컴포넌트를 분할할지 결정 어려움)
- 과도한 분할 시 HTTP 요청 증가
- 사용자 경험 저하 (컴포넌트마다 로딩 스피너)

#### Option B: Route-level Splitting (선택됨) ✅
**접근**: 페이지(라우트) 단위로 lazy loading

**장점**:
- 명확한 분할 기준 (각 페이지 = 1개 chunk)
- 사용자가 해당 페이지 방문 시에만 로드
- 관리 간편 (라우트 정의 시 자동)
- 자연스러운 로딩 경험 (페이지 전환 시)

**단점**:
- 페이지 내 거대 컴포넌트는 별도 처리 필요 (예: React Flow 캔버스)

**Constitution 준수**: ✅ 원칙 V (성능), FR-005 (Lazy loading)

#### Option C: Hybrid Approach
**접근**: Route-level + 특정 무거운 컴포넌트 분할

**고려 대상**:
- React Flow (커스텀 더빙 캔버스 전용)
- 차트 라이브러리 (결과 비교 전용)

### 최종 결정

**Route-level Splitting (+ 선택적 Component-level)**

#### 결정 근거

1. **명확한 분할 경계**: 각 feature의 페이지 단위
   ```typescript
   // 자동 분할되는 청크:
   // - auth.chunk.js (login, signup)
   // - dashboard.chunk.js
   // - manual-dubbing.chunk.js
   // - custom-dubbing.chunk.js
   // - results.chunk.js
   ```

2. **초기 번들 최소화**:
   - Initial bundle: 앱 기본 구조 + 공통 컴포넌트
   - 나머지: 사용자가 방문할 때 로드

3. **선택적 Component Splitting**:
   ```typescript
   // 무거운 라이브러리만 별도 분할
   const ReactFlow = lazy(() => import('reactflow'));
   const ChartLib = lazy(() => import('recharts'));
   ```

4. **Vite의 자동 최적화**:
   - 공통 의존성 자동 추출 (vendor.chunk.js)
   - 중복 코드 제거

#### 예상 번들 구조

```
dist/assets/
├── index.[hash].js          # ~50KB (main app shell)
├── vendor.[hash].js         # ~100KB (react, react-dom, react-router)
├── auth.[hash].js           # ~30KB
├── dashboard.[hash].js      # ~40KB
├── manual-dubbing.[hash].js # ~60KB
├── custom-dubbing.[hash].js # ~80KB (React Flow 포함)
└── results.[hash].js        # ~50KB

Total initial: ~150KB (gzipped: ~50KB) ✅
Total max: ~410KB (gzipped: ~140KB) ✅
```

---

## 5. Testing Strategy

### 문제 정의

Constitution 테스트 전략에서 **70-20-10 피라미드**를 요구합니다:
- 70%: Unit + Integration tests
- 20%: Feature tests
- 10%: E2E tests

테스트 도구는 Vite와의 호환성과 실행 속도를 고려해야 합니다.

### 고려한 대안들

#### Option A: Jest + Testing Library
**장점**:
- 생태계 성숙도 최고
- 참고 자료 많음
- Snapshot testing 우수

**단점**:
- Vite와 호환성 낮음 (babel-jest 추가 설정 필요)
- 느린 실행 속도 (특히 TypeScript 프로젝트)
- 설정 복잡도 높음

**Constitution 충돌**: ⚠️ 원칙 V (성능) - 느린 테스트는 개발 속도 저하

#### Option B: Vitest + Testing Library (선택됨) ✅
**장점**:
- Vite 네이티브 지원 (설정 공유)
- Jest 호환 API (마이그레이션 쉬움)
- 매우 빠른 실행 속도 (HMR 기반)
- TypeScript 네이티브 지원
- Watch mode 우수

**단점**:
- Jest보다 생태계 작음 (하지만 빠르게 성장 중)

**Constitution 준수**: ✅ 원칙 V (성능), 테스트 전략

#### Option C: Cypress Component Testing
**장점**:
- E2E + Component 테스트 통합
- 실제 브라우저 환경

**단점**:
- 무거움 (전체 브라우저 실행)
- Unit test에는 과도함

### 최종 결정

**Vitest + React Testing Library + MSW + Playwright**

#### 결정 근거

1. **70-20-10 피라미드 구현**:
   ```
   Vitest + RTL:     70% (단위/통합)
   Vitest + MSW:     20% (기능 테스트 - API mocking)
   Playwright:       10% (E2E - 별도 설정)
   ```

2. **Vite와의 완벽한 통합**:
   ```typescript
   // vitest.config.ts
   import { defineConfig } from 'vitest/config';
   import react from '@vitejs/plugin-react';

   export default defineConfig({
     plugins: [react()],
     test: {
       environment: 'jsdom',
       setupFiles: './src/test/setup.ts',
     },
   });
   ```

3. **빠른 피드백 루프**:
   - Vitest watch mode로 실시간 테스트 실행
   - 수정 후 0.5초 이내 테스트 결과 확인

4. **MSW로 API Mocking**:
   ```typescript
   // src/test/mocks/handlers/projects.handler.ts
   export const projectsHandlers = [
     http.get('/api/projects', () => {
       return HttpResponse.json([
         { id: 1, name: 'Test Project' },
       ]);
     }),
   ];
   ```

#### 테스트 구조 설계

```
src/test/
├── setup.ts                 # Vitest global setup
├── utils.tsx                # Custom render, createWrapper
└── mocks/
    ├── handlers/            # MSW request handlers
    │   ├── projects.handler.ts
    │   ├── workflows.handler.ts
    │   └── index.ts
    └── server.ts            # MSW server setup

// 각 feature의 테스트
src/features/auth/
├── components/
│   └── LoginForm.test.tsx   # RTL unit test
├── hooks/
│   └── useAuth.test.ts      # Hook unit test
└── pages/
    └── LoginPage.test.tsx   # Integration test (MSW 사용)
```

#### 테스트 커버리지 목표

- **Unit tests**: 80% 이상 (shared/components, hooks, utils)
- **Integration tests**: 60% 이상 (features/*/pages)
- **E2E tests**: 주요 시나리오만 (로그인 → 프로젝트 생성 → 워크플로우 실행)

---

## 6. Additional Architectural Decisions

### 6.1 API Client Architecture

**결정**: Axios 인스턴스 + Interceptors

**이유**:
- TanStack Query와의 완벽 호환
- 전역 에러 처리 (401 → 토큰 갱신, 500 → 토스트 알림)
- TypeScript 타입 지원

```typescript
// src/api/client.ts
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
});

// Request interceptor (토큰 추가)
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor (에러 처리)
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // 토큰 갱신 시도
      const refreshed = await refreshToken();
      if (refreshed) {
        return apiClient.request(error.config);
      }
      // 실패 시 로그아웃
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

### 6.2 Form Handling

**결정**: React Hook Form + Zod (Validation)

**이유**:
- Constitution 원칙 III (폼 상태는 React Hook Form)
- 비제어 컴포넌트로 성능 최적화
- Zod 스키마로 타입 안정성 + 런타임 검증

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

type LoginForm = z.infer<typeof loginSchema>;

const LoginForm = () => {
  const { register, handleSubmit } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginForm) => {
    // 타입 안정성 보장
  };
};
```

### 6.3 Environment Variables

**결정**: Vite의 `import.meta.env` 사용

```typescript
// .env.development
VITE_API_BASE_URL=http://localhost:8081/api
VITE_QUALITY_AGENT_URL=http://localhost:8008

// .env.production
VITE_API_BASE_URL=https://api.onair.ai
```

**타입 정의**:
```typescript
// src/vite-env.d.ts
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_QUALITY_AGENT_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

---

## 7. Technology Stack Summary

### Core Framework
- **React**: 18.3+ (Concurrent features, Suspense)
- **TypeScript**: 5.3+ (strict mode)
- **Vite**: 5.1+ (빌드 도구)

### State Management
- **Zustand**: 4.5+ (전역 UI 상태)
- **TanStack Query**: v5 (서버 상태)
- **React Hook Form**: 7+ (폼 상태)

### Routing & Navigation
- **React Router**: v6 (SPA 라우팅)

### Styling
- **Emotion**: 11+ (CSS-in-JS)

### API Communication
- **Axios**: 1.6+ (HTTP 클라이언트)

### Testing
- **Vitest**: 1+ (단위/통합 테스트)
- **React Testing Library**: 14+ (컴포넌트 테스트)
- **MSW**: 2+ (API mocking)
- **Playwright**: 1+ (E2E - Phase 2)

### Development Tools
- **ESLint**: TypeScript + React rules
- **Prettier**: 코드 포맷팅
- **Husky**: Pre-commit hooks (추후 추가)

---

## 8. Risk Assessment

### 고위험 영역

1. **React Flow 성능** (커스텀 더빙 캔버스)
   - **리스크**: 100개 이상 노드 렌더링 시 FPS 저하
   - **완화 전략**:
     - Virtualization 적용
     - 노드 렌더링 최적화 (memo, useMemo)
     - Web Worker로 레이아웃 계산 오프로드

2. **번들 크기 증가** (의존성 추가)
   - **리스크**: 기능 추가 시 500KB 제약 위반
   - **완화 전략**:
     - Vite bundle analyzer로 지속 모니터링
     - 무거운 라이브러리는 CDN 사용 고려
     - Tree-shaking 최적화

3. **타입 안정성** (API 응답)
   - **리스크**: 백엔드 API 변경 시 런타임 에러
   - **완화 전략**:
     - OpenAPI 스펙에서 TypeScript 타입 자동 생성
     - Zod 런타임 검증 추가

### 중위험 영역

1. **TanStack Query 캐싱 전략**
   - **리스크**: 과도한 캐싱 시 stale 데이터 표시
   - **완화 전략**:
     - staleTime 신중하게 설정 (기본 5분)
     - mutation 후 query invalidation

2. **Zustand 스토어 비대화**
   - **리스크**: 100줄 제약 위반
   - **완화 전략**:
     - 스토어 분리 원칙 준수
     - 복잡한 로직은 hooks로 추출

---

## 9. Next Steps

Phase 0 완료 후 다음 단계:

1. ✅ `research.md` 완성 (현재 문서)
2. ⏳ `data-model.md` 작성 (Phase 1)
3. ⏳ `contracts/` 디렉토리 생성 및 API 스펙 정의 (Phase 1)
4. ⏳ `quickstart.md` 작성 (Phase 1)
5. ⏳ `/speckit.tasks` 명령 실행 → `tasks.md` 생성

---

## 10. References

- [Constitution](../../.specify/memory/constitution.md)
- [Spec Document](./spec.md)
- [Plan Document](./plan.md)
- [TanStack Query Documentation](https://tanstack.com/query/latest)
- [Zustand Documentation](https://docs.pmnd.rs/zustand/getting-started/introduction)
- [Emotion Documentation](https://emotion.sh/docs/introduction)
- [Vitest Documentation](https://vitest.dev/)
