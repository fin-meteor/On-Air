<!--
Sync Impact Report:
Version: 1.0.0 (Initial)
Modified Principles: N/A (Initial creation)
Added Sections: All sections (initial constitution)
Removed Sections: None
Templates Requiring Updates: None (new constitution)
Follow-up TODOs: None
-->

# ON-AIR Frontend Constitution

> **핵심 원칙**: 워크플로우 편집기의 복잡성을 직관적인 사용자 경험으로 변환하고, 타입 안정성과 성능을 통해 전문가급 도구를 제공한다.

---

## Core Principles

### I. TypeScript 엄격성 (Type Safety First)

모든 코드는 `strict: true` 모드에서 작성되며, `any` 타입 사용은 명시적인 주석과 함께 예외적으로만 허용된다.

**적용 규칙**:
- 모든 컴포넌트 props는 `interface` 또는 `type`으로 정의
- API 응답은 자동 생성된 타입 또는 수동 정의된 schema 사용
- 이벤트 핸들러는 명시적인 타입 시그니처 필요
- Zustand store, TanStack Query 훅 모두 제네릭 타입 지정 필수
- `any` 사용 시 반드시 `@ts-expect-error` 또는 `@ts-ignore`와 함께 이유 명시

**근거**: 타입 안정성은 런타임 오류를 컴파일 타임에 잡아내고, 리팩토링 신뢰도를 높이며, 자동 완성과 IntelliSense를 통해 개발 생산성을 극대화한다.

### II. 컴포넌트 모듈화 (Component Modularity)

노드 기반 UI는 Feature → Container → Presentational 3단계 계층으로 구성되며, 각 컴포넌트는 단일 책임 원칙을 따른다.

**적용 규칙**:
- 컴포지션 우선: 상속 대신 합성(composition) 사용
- Props drilling 3단계 초과 시 Context 또는 상태 관리 도구 사용
- 200줄 초과 컴포넌트는 분리 검토
- 비즈니스 로직과 UI 로직은 커스텀 훅으로 분리
- Feature-first 폴더 구조: `features/[feature-name]/components/`

**근거**: 모듈화된 컴포넌트는 재사용성을 높이고, 테스트를 용이하게 하며, 팀 협업 시 병렬 작업을 가능하게 한다.

### III. 상태 분리 (State Separation - NON-NEGOTIABLE)

상태의 출처와 생명주기에 따라 관리 도구를 엄격히 분리한다.

**적용 규칙**:
- **서버 데이터**: TanStack Query (캐싱, 재검증, 동기화 자동화)
- **전역 UI 상태**: Zustand (테마, 사이드바, 모달 등)
- **복잡한 로컬 상태**: Zustand (feature-scoped, 예: Canvas 상태)
- **폼 상태**: React Hook Form (유효성 검사, 성능 최적화)
- **컴포넌트 로컬 상태**: useState (단일 컴포넌트 내 격리)
- 하나의 스토어는 100줄을 넘지 않도록 설계
- 리렌더링 최적화를 위해 필요한 상태만 선택적 구독

**근거**: 상태 분리는 데이터 흐름을 명확하게 하고, 각 도구의 장점을 최대한 활용하며, 불필요한 리렌더링을 방지하여 성능을 최적화한다.

### IV. 100ms 인터랙티브 피드백 (Immediate Feedback)

모든 사용자 액션은 100ms 이내에 시각적 피드백을 제공해야 한다.

**적용 규칙**:
- **즉각적** (0-100ms): Hover, focus, active states
- **빠름** (100-300ms): 드래그 시작, 버튼 클릭
- **로딩** (300ms+): 스피너 표시, 진행률 바
- **완료**: 토스트 알림, 체크 아이콘, 성공 애니메이션
- 노드 실행 상태는 실시간으로 시각화 (idle, running, success, error)
- 에러 상태는 명확한 메시지와 함께 표시

**근거**: 즉각적인 피드백은 사용자 경험의 핵심이며, 시스템이 응답하고 있다는 확신을 주어 신뢰도를 높인다.

### V. 성능 벤치마크 (Performance Targets)

명확한 성능 목표를 설정하고 측정한다.

**적용 규칙**:
- **React Flow**: 100개 노드 렌더링 < 500ms, 드래그 60 FPS 유지
- **번들 크기**: < 500KB (gzipped)
- **FCP** (First Contentful Paint): < 1.5초
- **TTI** (Time to Interactive): < 3초
- 노드가 50개 초과 시 가상화 및 메모이제이션 적용
- 라우트 레벨 + 기능 레벨 코드 분할
- React DevTools Profiler로 불필요한 리렌더링 확인

**근거**: 측정 가능한 성능 목표는 최적화의 방향을 제시하고, 성능 저하를 조기에 발견하여 사용자 경험을 보장한다.

## 디자인 시스템 원칙

### 다크 모드 우선 (Dark Mode First)

Figma에서 정의된 색상 토큰을 엄격히 따르며, 임의의 색상 값을 사용하지 않는다.

**적용 규칙**:
- 모든 색상은 `theme.colors.*` 토큰 사용
- 색상 대비비 최소 4.5:1 (WCAG AA)
- 키보드 네비게이션 지원 (Tab, Enter, Escape)
- 스크린 리더 호환성 (ARIA labels, roles)
- 노드 타입별 색상 구분 (input, processing, ai, output, evaluation)

**근거**: 일관된 디자인 시스템은 시각적 통일성을 제공하고, 유지보수를 용이하게 하며, 접근성을 보장한다.

### 듀얼 모드 UX (Dual Mode Experience)

'매뉴얼 더빙'과 '커스텀 더빙' 모드는 명확히 구분되되, 공통 디자인 언어를 공유한다.

**적용 규칙**:
- 모드 전환 시 사용자에게 명확한 경고 (unsaved changes)
- 매뉴얼 모드에서 생성된 워크플로우는 커스텀 모드에서 편집 가능
- 커스텀 모드의 복잡한 워크플로우는 매뉴얼 모드에서 "고급 워크플로우" 표시
- 공통 컴포넌트 (Button, Modal, Input 등)는 양쪽 모드에서 동일하게 사용

**근거**: 초보자와 전문가 모두를 만족시키는 이중 경험은 사용자층을 확대하고, 학습 곡선을 낮추며, 사용자가 성장함에 따라 더 고급 기능을 사용할 수 있게 한다.

## 테스트 전략

### 70-20-10 테스트 피라미드 (Test Pyramid)

70% 단위/통합, 20% 기능, 10% E2E 비율을 목표로 한다.

**적용 규칙**:
- **단위 테스트** (Vitest + RTL): 모든 커스텀 훅, 유틸리티 함수
- **통합 테스트** (RTL + MSW): Zustand 스토어 actions, TanStack Query 훅
- **기능 테스트** (RTL): 핵심 컴포넌트 (노드, 캔버스, 폼)
- **E2E 테스트** (Playwright): Critical user flows (워크플로우 생성 및 실행)
- 커버리지 목표: Statements > 80%, Branches > 75%

**근거**: 테스트 피라미드는 빠른 피드백 루프를 제공하고, 리팩토링 신뢰도를 높이며, 프로덕션 버그를 최소화한다.

## Governance

### 헌법 준수 (Constitution Compliance)

이 Constitution은 모든 개발 관행과 코드 리뷰에서 최우선으로 적용된다.

**적용 규칙**:
- 모든 PR은 Constitution 원칙 준수 여부를 확인
- 원칙 위반 시 명확한 이유와 함께 예외 승인 필요
- Constitution 수정은 팀 논의 후 문서화 및 버전 업데이트 필요
- 복잡성 증가는 반드시 정당화되어야 함 (YAGNI 원칙)

### 개발 체크리스트

**PR 제출 전 필수 확인**:
- [ ] TypeScript 컴파일 오류 없음 (`npm run type-check`)
- [ ] Linting 통과 (`npm run lint`)
- [ ] 테스트 통과 (`npm run test`)
- [ ] 번들 크기 확인 (`npm run build`)
- [ ] 접근성 검사 (axe DevTools)

**새 기능 추가 시**:
- [ ] Feature branch에서 작업
- [ ] 관련 타입 정의 추가
- [ ] 단위/통합 테스트 작성
- [ ] 성능 프로파일링 (React DevTools Profiler)

**새 API 통합 시**:
- [ ] API 타입 정의 추가
- [ ] TanStack Query 훅 작성
- [ ] MSW 핸들러 추가
- [ ] 에러 핸들링 테스트

---

**Version**: 1.0.0 | **Ratified**: 2025-01-29 | **Last Amended**: 2025-01-29
