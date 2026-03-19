# Implementation Plan: ON-AIR Frontend 프로젝트 구조

**Branch**: `feature/onair-frontend-structure` | **Date**: 2025-01-29 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/1-onair-frontend-structure/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

ON-AIR React 애플리케이션의 기초 인프라를 구축합니다. Vite + TypeScript + React 18 기반으로 Feature-first 폴더 구조를 설정하고, Zustand와 TanStack Query를 사용한 상태 관리 아키텍처를 구성합니다. 듀얼 UX (매뉴얼/커스텀 모드)를 지원하는 라우팅 시스템과 다크 모드 테마 시스템을 포함합니다.

## Technical Context

**Language/Version**: TypeScript 5.3+, Node.js 18+
**Primary Dependencies**:
- React 18.3+
- Vite 5.1+
- React Router v6
- Zustand 4.5+
- TanStack Query v5
- Emotion (CSS-in-JS)
- Axios
- Socket.io-client (WebSocket 통신)

**Storage**:
- LocalStorage (auth tokens, theme preferences)
- SessionStorage (wizard state)
- TanStack Query cache (server state)

**Testing**:
- Vitest (unit tests)
- React Testing Library (component tests)
- MSW (API mocking)
- Playwright (E2E - 추후 추가)

**Target Platform**: Modern browsers (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)

**Project Type**: Web application (SPA - Single Page Application)

**Performance Goals**:
- FCP (First Contentful Paint) < 1.5초
- TTI (Time to Interactive) < 3초
- 100개 노드 렌더링 < 500ms
- 노드 드래그 60 FPS 유지
- 노드 리렌더링 0개 (React.memo 적용 시)
- WebSocket 메시지 반영 < 100ms

**Constraints**:
- 번들 크기 < 500KB (gzipped)
- TypeScript strict 모드 필수
- 모든 색상은 theme token 사용
- Props drilling 3단계 제한
- Zustand 스토어 100줄 제한
- 캔버스 노드 React.memo 적용 필수
- 노드 콜백 useCallback 메모이제이션 필수
- WebSocket 연결 실패 시 최대 5회 재시도

**Scale/Scope**:
- 5개 주요 feature (auth, dashboard, manual-dubbing, custom-dubbing, results)
- ~20개 공통 컴포넌트 (atoms + molecules + organisms)
- ~10개 페이지
- 6개 Zustand stores
- 1개 WebSocket 연결 관리자

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Based on `.specify/memory/constitution.md`:

### I. TypeScript 엄격성 (Type Safety First)
- [x] TypeScript strict 모드 활성화 (`tsconfig.json`)
- [x] 모든 컴포넌트 props 타입 정의
- [x] API 응답 타입 정의 (`api/types/`)
- [x] `any` 사용 시 주석 필수
- [ ] **Phase 1 검증**: 모든 타입 정의 파일 생성 확인

### II. 컴포넌트 모듈화 (Component Modularity)
- [x] Feature-first 폴더 구조 설계
- [x] 3단계 계층 (Feature → Container → Presentational)
- [ ] **Phase 1 검증**: Props drilling 3단계 제한 준수 확인
- [ ] **Phase 1 검증**: 200줄 초과 컴포넌트 없음 확인

### III. 상태 분리 (State Separation - NON-NEGOTIABLE)
- [x] Zustand stores 설계 (전역 UI 상태)
- [x] TanStack Query 설계 (서버 상태)
- [x] 각 상태 유형별 도구 명확히 분리
- [x] Zustand 스토어 100줄 제한 설계
- [ ] **Phase 1 검증**: Store 파일별 줄 수 확인

### IV. 100ms 인터랙티브 피드백 (Immediate Feedback)
- [x] 인터랙션 상태 타입 정의 (idle, hover, active, loading, success, error)
- [ ] **Phase 1 검증**: 모든 버튼/인터랙티브 요소에 피드백 구현

### V. 성능 벤치마크 (Performance Targets)
- [x] 코드 분할 전략 (라우트 레벨 lazy loading)
- [x] 번들 크기 목표 설정 (< 500KB gzipped)
- [x] 메모이제이션 전략 (React.memo, useCallback, useMemo)
- [x] WebSocket 실시간 통신 설계
- [ ] **Phase 1 검증**: Vite bundle analyzer 설정
- [ ] **Phase 1 검증**: FCP/TTI 측정 도구 추가
- [ ] **Phase 1 검증**: React DevTools로 리렌더링 최적화 확인

### 디자인 시스템 원칙
- [x] 다크 모드 테마 시스템 설계
- [x] 디자인 토큰 구조 설계 (`styles/theme.ts`)
- [ ] **Phase 2 (별도 spec)**: Figma 코드 통합
- [ ] **Phase 2 (별도 spec)**: 아토믹 컴포넌트 구현

### 테스트 전략
- [x] 테스트 도구 선정 (Vitest + RTL)
- [ ] **Phase 1 검증**: 테스트 설정 파일 생성
- [ ] **Phase 2**: 70-20-10 피라미드 달성 (별도 feature)

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
onair-frontend/                    # Frontend React 애플리케이션 (이 feature의 범위)
├── src/
│   ├── features/                  # Feature-based modules
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── stores/
│   │   │   ├── types/
│   │   │   └── pages/
│   │   ├── project-dashboard/
│   │   ├── manual-dubbing/
│   │   ├── custom-dubbing/
│   │   └── result-comparison/
│   │
│   ├── shared/                    # Reusable shared code
│   │   ├── components/            # atoms/ molecules/ organisms/ templates/
│   │   ├── hooks/
│   │   ├── utils/
│   │   ├── types/
│   │   └── websocket/             # WebSocket 관련 유틸리티
│   │
│   ├── api/                       # API client layer
│   │   ├── client.ts              # Axios instance
│   │   ├── interceptors.ts
│   │   ├── endpoints/
│   │   │   ├── projects.api.ts
│   │   │   ├── workflows.api.ts
│   │   │   └── agents.api.ts
│   │   └── types/
│   │       ├── requests.types.ts
│   │       ├── responses.types.ts
│   │       └── generated.ts
│   │
│   ├── stores/                    # Global Zustand stores
│   │   ├── authStore.ts
│   │   ├── themeStore.ts
│   │   ├── uiStore.ts
│   │   └── websocketStore.ts
│   │
│   ├── styles/                    # Global styles & theme
│   │   ├── tokens/                # Design tokens (Phase 2: 별도 spec)
│   │   │   ├── colors.ts
│   │   │   ├── spacing.ts
│   │   │   ├── typography.ts
│   │   │   └── index.ts
│   │   ├── theme.ts               # Theme object
│   │   ├── globalStyles.ts
│   │   └── figma/                 # Figma Make outputs (Phase 2: 별도 spec)
│   │
│   ├── routes/                    # Route configuration
│   │   ├── index.tsx              # Router setup
│   │   ├── ProtectedRoute.tsx
│   │   └── routes.ts              # Route constants
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── public/
│   ├── favicon.ico
│   └── assets/
│
├── src/test/                      # Test utilities
│   ├── setup.ts
│   ├── utils.tsx
│   └── mocks/
│       ├── handlers/
│       └── server.ts
│
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── vitest.config.ts
├── .eslintrc.cjs
├── .prettierrc
└── README.md
```

**Structure Decision**:

Web application (SPA) 구조를 선택했습니다. Backend는 이미 별도 저장소에 존재하므로 (`onair_backend/backend` 브랜치), frontend만 이 저장소에서 관리합니다.

**Key Design Decisions**:

1. **Feature-first organization**: 각 feature는 독립적인 폴더에 components, hooks, stores, types를 포함하여 응집도를 높입니다.

2. **Shared layer**: 공통 요소는 `shared/` 디렉토리에 모아 재사용성을 높입니다. 아토믹 디자인 패턴은 Phase 2 (별도 spec)에서 구현합니다.

3. **API layer separation**: API 호출 로직을 `api/` 디렉토리로 분리하여 백엔드 의존성을 명확히 관리합니다.

4. **Design tokens structure**: `styles/tokens/`는 Phase 2 (디자인 시스템 spec)에서 상세 구현하지만, 디렉토리 구조는 미리 정의합니다.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

**N/A** - 모든 Constitution 원칙을 준수합니다. 위반 사항이 없습니다.

---

## Phase 0: Research & Architecture Decisions

**Output**: `research.md`

모든 기술 결정사항을 문서화합니다:

1. **State Management Choice**
   - TanStack Query vs RTK Query vs SWR
   - Zustand vs Jotai vs Redux Toolkit
   - 결정: Zustand (UI) + TanStack Query (Server)

2. **Styling Solution**
   - Styled-components vs Emotion vs Tailwind
   - 결정: Emotion (CSS-in-JS with theme support)

3. **Routing Strategy**
   - React Router vs Next.js routing
   - 결정: React Router v6 (SPA)

4. **Code Splitting Approach**
   - Route-level vs Component-level
   - 결정: Route-level (lazy loading all pages)

5. **Testing Strategy**
   - Vitest vs Jest
   - 결정: Vitest (faster, Vite native)

**상세 내용은 `research.md` 참조**

---

## Phase 1: Data Model & Contracts

**Outputs**: `data-model.md`, `contracts/`, `quickstart.md`

### Data Model

주요 엔티티:

1. **Route** - 애플리케이션 라우트 정의
2. **Store** - Zustand 상태 저장소
3. **Query** - TanStack Query 훅
4. **Component** - React 컴포넌트
5. **Theme** - 디자인 시스템 토큰

**상세 내용은 `data-model.md` 참조**

### Contracts

Frontend는 REST API를 소비하므로:

- `contracts/backend-api.openapi.yaml` - Backend API 스펙 (참조용)
- `contracts/ai-agents-api.openapi.yaml` - AI Agents API 스펙 (참조용)

Frontend에서 정의할 타입:
- `src/api/types/requests.types.ts` - 요청 타입
- `src/api/types/responses.types.ts` - 응답 타입

### Quickstart

**상세 내용은 `quickstart.md` 참조**

간단 요약:
```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev

# 3. Run tests
npm run test

# 4. Type check
npm run type-check

# 5. Build
npm run build
```

---

## Implementation Phases

### Phase 1: 프로젝트 스캐폴딩 (Day 1-2)
- [ ] Vite + React + TypeScript 프로젝트 초기화
- [ ] 폴더 구조 생성
- [ ] 기본 설정 파일 (tsconfig, vite.config, package.json)
- [ ] Git 설정 (.gitignore)

### Phase 2: 라우팅 인프라 (Day 2-3)
- [ ] React Router 설정
- [ ] Route constants 정의
- [ ] ProtectedRoute 컴포넌트
- [ ] Lazy loading 설정

### Phase 3: 상태 관리 설정 (Day 3-4)
- [ ] Zustand stores (auth, theme, ui)
- [ ] TanStack Query 설정
- [ ] Query key factories

### Phase 4: 테마 시스템 (Day 4-5)
- [ ] Theme tokens 정의 (기본)
- [ ] Global styles
- [ ] ThemeProvider 설정

### Phase 5: API 클라이언트 (Day 5-6)
- [ ] Axios instance
- [ ] Interceptors (auth token, error handling)
- [ ] API endpoint 함수 (기본)

### Phase 6: 기본 컴포넌트 (Day 6-7)
- [ ] Button
- [ ] Modal
- [ ] Input
- [ ] LoadingSpinner

### Phase 7: WebSocket 통신 설정 (Day 7-8)
- [ ] Socket.io-client 설치 및 설정
- [ ] WebSocket 연결 관리자 구현
- [ ] 실시간 노드 상태 동기화 훅
- [ ] 연결 상태 관리 Zustand 스토어

### Phase 8: 성능 최적화 (Day 8-9)
- [ ] React.memo 노드 컴포넌트 래핑
- [ ] useCallback 콜백 함수 메모이제이션
- [ ] useMemo 복잡한 계산 캐싱
- [ ] 리렌더링 최적화 검증

### Phase 9: 테스트 설정 (Day 9)
- [ ] Vitest 설정
- [ ] RTL 설정
- [ ] MSW 설정

**상세 작업 내역은 `/speckit.tasks` 명령으로 생성될 `tasks.md` 참조**

---

## Success Metrics

Plan 단계 완료 기준:

- [x] `plan.md` 작성 완료
- [x] `research.md` 작성 완료
- [x] `data-model.md` 작성 완료
- [x] `contracts/` 디렉토리 및 파일 생성
  - [x] `backend-api.openapi.yaml` 작성
  - [x] `ai-agents-api.openapi.yaml` 작성
- [x] `quickstart.md` 작성 완료
- [x] `tasks.md` 작성 완료 (Phase 2)
- [x] Constitution Check 모두 통과

Implementation 단계 완료 기준 (별도 문서):

- [ ] `npm run dev` 실행 시 개발 서버 시작
- [ ] `npm run type-check` 오류 없이 통과
- [ ] `npm run lint` 오류 없이 통과
- [ ] 기본 라우팅 작동 (/, /dashboard)
- [ ] 번들 크기 < 500KB (gzipped)
