# Feature Specification: ON-AIR Frontend 프로젝트 구조

**Feature Branch**: `1-onair-frontend-structure`
**Created**: 2025-01-29
**Status**: Draft
**Input**: "ON-AIR React 애플리케이션의 기본 구조를 만들어 줘. 이 애플리케이션은 전문가 수준의 에이전트 기반 AI 더빙 플랫폼이야."

## User Scenarios & Testing

### User Story 1 - 프로젝트 초기 설정 (Priority: P1)

개발자가 ON-AIR 프론트엔드 프로젝트를 클론하고 즉시 개발을 시작할 수 있어야 한다.

**Why this priority**: 프로젝트 구조가 없으면 어떤 개발도 시작할 수 없으므로 최우선 순위다.

**Independent Test**: `npm install && npm run dev`를 실행했을 때 개발 서버가 성공적으로 시작되고, 기본 라우팅이 작동하는지 확인할 수 있다.

**Acceptance Scenarios**:

1. **Given** 개발자가 프로젝트를 클론했을 때, **When** `npm install`을 실행하면, **Then** 모든 의존성이 오류 없이 설치된다.
2. **Given** 의존성이 설치되었을 때, **When** `npm run dev`를 실행하면, **Then** 개발 서버가 http://localhost:3000에서 시작된다.
3. **Given** 개발 서버가 실행 중일 때, **When** 브라우저에서 접속하면, **Then** 기본 대시보드 페이지가 표시된다.
4. **Given** TypeScript strict 모드가 활성화되었을 때, **When** `npm run type-check`를 실행하면, **Then** 타입 오류 없이 통과한다.

---

### User Story 2 - Feature-first 폴더 구조로 신규 기능 추가 (Priority: P2)

개발자가 새로운 기능을 추가할 때 명확한 위치를 알고, 기존 코드와 충돌 없이 작업할 수 있어야 한다.

**Why this priority**: 팀원들이 병렬로 작업하기 위해서는 명확한 폴더 구조가 필요하다.

**Independent Test**: 새로운 기능을 `features/` 디렉토리에 추가했을 때, 기존 기능들과 독립적으로 import되고 실행되는지 확인할 수 있다.

**Acceptance Scenarios**:

1. **Given** 개발자가 새 기능을 추가할 때, **When** `features/new-feature/` 디렉토리를 생성하면, **Then** 해당 디렉토리 내에 components, hooks, stores, types 하위 폴더를 자유롭게 구성할 수 있다.
2. **Given** 기능별 라우트가 필요할 때, **When** React Router lazy loading을 사용하면, **Then** 초기 번들 크기 증가 없이 새 라우트를 추가할 수 있다.
3. **Given** 공통 컴포넌트가 필요할 때, **When** `shared/components/`에 추가하면, **Then** 모든 feature에서 import하여 사용할 수 있다.

---

### User Story 2.5 - 캔버스 성능 최적화 (Priority: P2)

개발자가 캔버스에서 노드를 조작할 때 다른 노드들이 불필요하게 리렌더링되지 않도록 최적화되어야 한다.

**Why this priority**: 100개 이상의 노드가 있는 복잡한 워크플로우에서 성능 저하 없이 작업할 수 있어야 한다.

**Independent Test**: 100개 노드 캔버스에서 하나의 노드를 드래그할 때 다른 노드들의 리렌더링 여부를 React DevTools로 확인할 수 있다.

**Acceptance Scenarios**:

1. **Given** 캔버스에 100개의 노드가 있을 때, **When** 하나의 노드를 드래그하면, **Then** 해당 노드만 리렌더링되고 다른 노드들은 리렌더링되지 않는다.
2. **Given** 노드 컴포넌트가 정의될 때, **When** React.memo로 래핑하면, **Then** props가 변경되지 않은 경우 리렌더링이 방지된다.
3. **Given** 노드에 콜백 함수를 전달할 때, **When** useCallback을 사용하면, **Then** 함수 참조가 안정적으로 유지된다.

---

### User Story 2.6 - 실시간 노드 상태 동기화 (Priority: P2)

사용자가 커스텀 더빙 캔버스에서 노드를 실행할 때 실시간으로 상태 변화를 확인할 수 있어야 한다.

**Why this priority**: 노드 기반 워크플로우에서 실행 상태의 실시간 피드백은 사용자 경험의 핵심이다.

**Independent Test**: 노드 실행 시 WebSocket 메시지가 전송되고 UI가 업데이트되는지 확인할 수 있다.

**Acceptance Scenarios**:

1. **Given** 사용자가 커스텀 더빙 페이지에 접속할 때, **When** 페이지가 로드되면, **Then** WebSocket 연결이 자동으로 설정된다.
2. **Given** WebSocket이 연결된 상태에서, **When** 노드를 실행하면, **Then** 노드 상태가 실시간으로 업데이트된다.
3. **Given** WebSocket 연결이 끊어졌을 때, **When** 3초가 지나면, **Then** 자동으로 재연결이 시도된다.
4. **Given** 노드 실행이 완료되었을 때, **When** 백엔드에서 상태를 전송하면, **Then** 100ms 이내에 UI에 반영된다.

---

### User Story 3 - 라우팅 및 네비게이션 (Priority: P2)

사용자가 애플리케이션 내에서 페이지 간 이동할 때 자연스럽고 빠른 경험을 제공해야 한다.

**Why this priority**: 라우팅은 사용자 경험의 기본이며, 잘못 설계하면 나중에 전체 구조를 바꿔야 한다.

**Independent Test**: 대시보드 → 프로젝트 상세 → 매뉴얼/커스텀 더빙 모드로 네비게이션이 작동하는지 확인할 수 있다.

**Acceptance Scenarios**:

1. **Given** 사용자가 로그인하지 않았을 때, **When** 보호된 라우트에 접근하면, **Then** 로그인 페이지로 리다이렉트된다.
2. **Given** 사용자가 대시보드에 있을 때, **When** 프로젝트를 클릭하면, **Then** 해당 프로젝트의 상세 페이지로 이동한다.
3. **Given** 프로젝트 상세 페이지에서, **When** "매뉴얼 더빙" 버튼을 클릭하면, **Then** 5단계 마법사 화면으로 이동한다.
4. **Given** 프로젝트 상세 페이지에서, **When** "커스텀 더빙" 버튼을 클릭하면, **Then** 노드 기반 캔버스 화면으로 이동한다.

---

### User Story 4 - 상태 관리 인프라 (Priority: P2)

개발자가 UI 상태와 서버 상태를 명확히 분리하여 관리할 수 있어야 한다.

**Why this priority**: 상태 관리가 제대로 설계되지 않으면 성능 문제와 버그의 주요 원인이 된다.

**Independent Test**: Zustand 스토어와 TanStack Query 훅이 독립적으로 작동하는지 확인할 수 있다.

**Acceptance Scenarios**:

1. **Given** 사용자가 테마를 변경할 때, **When** Zustand themeStore의 `toggleMode()`를 호출하면, **Then** 전체 앱의 테마가 다크/라이트 모드로 전환된다.
2. **Given** 프로젝트 목록을 불러올 때, **When** TanStack Query의 `useProjects()` 훅을 사용하면, **Then** 자동으로 캐싱되고 5분 후 stale 상태가 된다.
3. **Given** 서버 데이터가 변경되었을 때, **When** mutation이 성공하면, **Then** 관련 쿼리가 자동으로 무효화되고 재검증된다.

---

### User Story 5 - 공통 컴포넌트 라이브러리 (Priority: P3)

개발자가 디자인 시스템에 맞춘 일관된 UI 컴포넌트를 재사용할 수 있어야 한다.

**Why this priority**: 공통 컴포넌트는 개발 속도를 높이고 디자인 일관성을 보장하지만, 초기에는 각 feature별로 만들고 나중에 공통화할 수 있다.

**Independent Test**: Button, Modal, Input 등 공통 컴포넌트가 다양한 variant와 props로 작동하는지 확인할 수 있다.

**Acceptance Scenarios**:

1. **Given** 개발자가 버튼이 필요할 때, **When** `<Button variant="primary">` 를 사용하면, **Then** Figma에 정의된 primary 스타일이 적용된다.
2. **Given** 모달이 열렸을 때, **When** ESC 키를 누르면, **Then** 모달이 닫힌다.
3. **Given** 모든 컴포넌트에서, **When** theme.colors.*를 사용하면, **Then** 임의의 색상 값 없이 디자인 시스템 토큰만 사용된다.

---

### Edge Cases

- **번들 크기 초과**: 코드 분할 없이 모든 기능을 한 번들에 포함하면 초기 로딩이 느려진다.
  - **해결**: 라우트 레벨 lazy loading 적용
- **타입 충돌**: 여러 feature에서 같은 이름의 타입을 정의하면 충돌 가능
  - **해결**: Feature별 namespace 사용 또는 명확한 이름 규칙
- **순환 의존성**: feature 간 직접 import 시 순환 참조 발생 가능
  - **해결**: shared layer를 통한 공통 요소 추출

## Requirements

### Functional Requirements

- **FR-001**: 시스템은 React 18+, TypeScript 5+, Vite 기반으로 구성되어야 한다.
- **FR-002**: Feature-first 폴더 구조를 사용하여 `features/`, `shared/`, `api/`, `stores/`, `styles/` 디렉토리로 구성되어야 한다.
- **FR-003**: React Router v6를 사용하여 선언적 라우팅을 구현해야 한다.
- **FR-004**: 인증이 필요한 라우트는 ProtectedRoute 컴포넌트로 보호되어야 한다.
- **FR-005**: 모든 페이지 컴포넌트는 lazy loading을 사용하여 코드 분할되어야 한다.
- **FR-006**: Zustand를 사용하여 전역 UI 상태(테마, 사이드바, 모달 등)를 관리해야 한다.
- **FR-007**: TanStack Query v5를 사용하여 서버 상태(프로젝트, 워크플로우 등)를 관리해야 한다.
- **FR-008**: Emotion을 사용하여 CSS-in-JS 스타일링을 구현해야 한다.
- **FR-009**: 다크 모드 테마 시스템을 기본으로 제공해야 한다.
- **FR-010**: Axios 인스턴스를 사용하여 API 클라이언트를 구성해야 한다.
- **FR-011**: 401 Unauthorized 응답 시 자동으로 토큰 갱신을 시도해야 한다.
- **FR-012**: TypeScript strict 모드가 활성화되어야 하며, 모든 타입 체크를 통과해야 한다.
- **FR-013**: 모든 캔버스 노드 컴포넌트는 React.memo로 래핑되어 불필요한 리렌더링을 방지해야 한다.
- **FR-014**: 노드에 전달되는 콜백 함수들은 useCallback을 사용하여 메모이제이션되어야 한다.
- **FR-015**: 복잡한 계산이나 변환 로직은 useMemo를 사용하여 캐싱되어야 한다.
- **FR-016**: 커스텀 더빙 캔버스에서 WebSocket을 통한 실시간 노드 상태 동기화를 제공해야 한다.
- **FR-017**: WebSocket 연결 상태 관리 및 자동 재연결 기능을 구현해야 한다.

### Key Entities

- **Route**: 애플리케이션의 URL 경로 및 해당 페이지 컴포넌트
  - Attributes: path, element, protected (boolean)
- **Store**: Zustand 기반 상태 관리 저장소
  - Attributes: state, actions, persist (boolean)
- **Query**: TanStack Query 기반 서버 데이터 훅
  - Attributes: queryKey, queryFn, staleTime, cacheTime
- **Component**: React 컴포넌트
  - Attributes: type (page/container/presentational), lazy (boolean)
- **Theme**: 디자인 시스템 토큰
  - Attributes: colors, spacing, typography, borderRadius
- **WebSocketConnection**: 실시간 통신 연결
  - Attributes: url, status, reconnectAttempts, messageQueue
- **NodeState**: 캔버스 노드 실행 상태
  - Attributes: nodeId, status, progress, result, error

## Success Criteria

### Measurable Outcomes

- **SC-001**: 개발자가 프로젝트를 클론하고 `npm install && npm run dev`를 실행하여 30초 이내에 개발 서버가 시작된다.
- **SC-002**: TypeScript strict 모드에서 타입 오류 없이 `npm run type-check`가 통과한다.
- **SC-003**: 초기 번들 크기가 500KB (gzipped) 이하이다.
- **SC-004**: FCP (First Contentful Paint)가 1.5초 이내이다.
- **SC-005**: ESLint 규칙을 통과하며 `npm run lint`가 오류 없이 완료된다.
- **SC-006**: 모든 라우트가 lazy loading을 사용하여 각각 독립적인 chunk로 분리된다.
- **SC-007**: 개발자가 새 feature를 추가할 때 기존 코드 수정 없이 `features/new-feature/` 디렉토리만 추가하면 된다.
- **SC-008**: 100개 노드 캔버스에서 하나의 노드를 드래그할 때 다른 노드들이 리렌더링되지 않는다.
- **SC-009**: WebSocket 연결이 끊어졌을 때 3초 이내에 자동 재연결이 시도된다.
- **SC-010**: 노드 실행 상태 변경이 WebSocket을 통해 100ms 이내에 UI에 반영된다.

## Assumptions

- Figma Make를 통해 생성된 CSS 파일은 `styles/figma-generated/` 디렉토리에 이미 준비되어 있다고 가정
- 백엔드 API는 http://localhost:8081/api에서 실행 중이며, CORS가 설정되어 있다고 가정
- AI 에이전트들은 각각 독립적인 포트에서 실행 중이다고 가정
- 개발자들은 Node.js 18+ 및 npm 9+를 사용한다고 가정

## Dependencies

### 외부 서비스
- 백엔드 Spring Boot API (포트 8081)
- Quality Agent (포트 8008)
- Whisper Agent
- Translation Agent
- Similarity Agent

### 개발 도구
- Node.js 18+
- npm 9+
- Git

## Out of Scope

다음 항목들은 이 스펙의 범위를 벗어나며, 별도의 feature 스펙으로 다뤄질 예정:

- **실제 기능 구현**: 매뉴얼 더빙, 커스텀 더빙, 결과 비교 등의 실제 비즈니스 로직
- **API 엔드포인트 상세 구현**: API 호출 함수의 세부 로직
- **테스트 코드 작성**: 단위/통합/E2E 테스트는 별도 작업
- **Storybook 설정**: 컴포넌트 문서화 도구는 별도 작업
- **CI/CD 파이프라인**: 배포 자동화는 별도 작업
- **에러 바운더리**: 전역 에러 처리는 별도 작업
- **국제화 (i18n)**: 다국어 지원은 별도 작업

## Technical Constraints

- TypeScript strict 모드 필수
- 모든 색상은 theme token 사용 (임의 색상 금지)
- Props drilling 3단계 초과 금지
- 컴포넌트 200줄 초과 시 분리 필수
- Zustand 스토어 100줄 제한
- 번들 크기 500KB (gzipped) 제한
- FCP < 1.5초, TTI < 3초
- 캔버스 노드 컴포넌트 React.memo 적용 필수
- 노드 콜백 함수 useCallback 메모이제이션 필수
- 복잡한 계산 로직 useMemo 캐싱 필수
- WebSocket 연결 실패 시 최대 5회 재시도
- WebSocket 메시지 큐 최대 1000개 제한

## Implementation Notes

### 폴더 구조 상세

```
onair-frontend/
├── src/
│   ├── features/              # Feature-based modules
│   │   ├── auth/
│   │   ├── project-dashboard/
│   │   ├── manual-dubbing/
│   │   ├── custom-dubbing/
│   │   └── result-comparison/
│   ├── shared/                # Reusable code
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── utils/
│   │   └── types/
│   ├── api/                   # API client layer
│   │   ├── client.ts
│   │   ├── endpoints/
│   │   └── types/
│   ├── stores/                # Global Zustand stores
│   ├── styles/                # Global styles & theme
│   ├── routes/                # Route configuration
│   ├── App.tsx
│   └── main.tsx
├── public/
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

### 우선순위 구현 순서

1. **Phase 1**: 프로젝트 스캐폴딩, 의존성 설치, TypeScript 설정
2. **Phase 2**: 라우팅 인프라 (React Router, ProtectedRoute)
3. **Phase 3**: 상태 관리 (Zustand stores, TanStack Query setup)
4. **Phase 4**: 테마 시스템 및 전역 스타일
5. **Phase 5**: API 클라이언트 및 인터셉터
6. **Phase 6**: 공통 컴포넌트 (Button, Modal, Input)
7. **Phase 7**: Feature 폴더 구조 템플릿

## Related Documents

- Constitution: `here/.specify/memory/constitution.md`
- CLAUDE.md: 프로젝트 전체 컨텍스트
- 기술 스택 상세: 별도 문서 예정
