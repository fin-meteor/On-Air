# Implementation Tasks: AI 더빙 결과 확인 페이지

**Feature**: 4-results-page
**Branch**: `4-results-page`
**Duration**: 2-3일 (16-24시간)
**Parent**: 1-onair-frontend-structure

---

## Overview

이 문서는 AI 더빙 결과 확인 페이지를 구현하기 위한 실행 가능한 작업 목록입니다. 각 User Story는 독립적으로 구현 및 테스트 가능하도록 구성되었습니다.

### User Stories (Priority Order)
1. **[US1] AI 추천 최상위 결과 확인** (P1) - 최상위 결과 표시 및 오디오 재생
2. **[US2] 전체 더빙 후보 비교** (P1) - 비교 테이블 및 정렬 기능
3. **[US3] 최종 결과물 내보내기** (P1) - 파일 다운로드 기능
4. **[US4] 프로젝트 컨텍스트 관리** (P2) - 네비게이션 및 페이지 헤더

### Implementation Strategy
- **MVP Scope**: US1 (최상위 결과 확인)만 구현하면 기본 기능 작동
- **Incremental Delivery**: 각 User Story 완료 시마다 사용자에게 가치 제공
- **Parallel Execution**: [P] 표시된 작업은 병렬 실행 가능

---

## Phase 1: Setup & Project Initialization

### Goal
프로젝트 구조 생성 및 필수 의존성 설치

### Tasks

- [ ] T001 Install WaveSurfer.js audio player library in package.json
- [ ] T002 Install file-saver library for file downloads in package.json
- [ ] T003 Create results feature directory structure at src/features/results/{pages,components,hooks,stores,types,utils,mocks}
- [ ] T004 [P] Create TypeScript types file at src/features/results/types/results.types.ts
- [ ] T005 [P] Create mock data file at src/features/results/mocks/resultsData.ts
- [ ] T006 [P] Create Zustand store file at src/features/results/stores/resultsStore.ts
- [ ] T007 Add sample audio files to public/mock/ directory for development

**Completion Criteria**:
- ✅ All dependencies installed and listed in package.json
- ✅ Directory structure matches plan.md specification
- ✅ Types file compiles without errors
- ✅ Mock data conforms to defined types
- ✅ Store exports all required actions

---

## Phase 2: Foundational Components

### Goal
기본 레이아웃 및 공통 유틸리티 구현 (모든 User Story의 선행 요구사항)

### Tasks

- [ ] T008 Create main ResultsPage layout component at src/features/results/pages/ResultsPage.tsx
- [ ] T009 Add route configuration for /projects/:projectId/results in App.tsx
- [ ] T010 [P] Create export formatters utility at src/features/results/utils/exportFormatters.ts
- [ ] T011 [P] Create audio helpers utility at src/features/results/utils/audioHelpers.ts
- [ ] T012 Create useResultsData hook for data loading at src/features/results/hooks/useResultsData.ts

**Completion Criteria**:
- ✅ ResultsPage renders without errors
- ✅ Route navigation works (navigate to /projects/proj_001/results)
- ✅ Export formatters handle all formats (TXT, SRT, VTT, JSON)
- ✅ Utilities have unit tests passing

**Blocking**: This phase MUST complete before starting User Story phases

---

## Phase 3: User Story 1 - AI 추천 최상위 결과 확인 (P1)

### Story Goal
사용자가 AI가 선택한 최상위 더빙 결과를 즉시 확인하고 오디오를 재생하며 평가 지표를 이해할 수 있다.

### Independent Test Criteria
1. 페이지 로드 시 최상위 결과가 "AI 추천 최상위 결과" 배지와 함께 표시됨
2. 재생 버튼 클릭 시 오디오가 재생되고 waveform이 표시됨
3. 평가 지표(종합 점수, 유사도, MOS, WER)가 명확히 구분되어 표시됨
4. 지표명 hover 시 툴팁이 표시됨
5. 스크립트 전문과 AI 리뷰가 표시됨

### Tasks

- [ ] T013 [US1] Copy TopRecommendation component from Figma.bak to src/features/results/components/TopRecommendation.tsx
- [ ] T014 [US1] Update TopRecommendation imports to use results types
- [ ] T015 [US1] Remove mock data from TopRecommendation and use props
- [ ] T016 [P] [US1] Create AudioPlayer component at src/features/results/components/AudioPlayer.tsx
- [ ] T017 [P] [US1] Create EvaluationMetrics component at src/features/results/components/EvaluationMetrics.tsx
- [ ] T018 [US1] Create useAudioPlayer hook with WaveSurfer integration at src/features/results/hooks/useAudioPlayer.ts
- [ ] T019 [US1] Integrate AudioPlayer into TopRecommendation component
- [ ] T020 [US1] Add Tooltip components for evaluation metrics in EvaluationMetrics
- [ ] T021 [US1] Connect TopRecommendation to ResultsPage with topCandidate prop
- [ ] T022 [US1] Add waveform visualization styling for dark/light modes
- [ ] T023 [US1] Implement play/pause toggle in AudioPlayer
- [ ] T024 [US1] Add current time and duration display in AudioPlayer

**Acceptance Tests**:
1. Navigate to /projects/proj_001/results
2. Verify "AI 추천 최상위 결과" badge displays with Sparkles icon
3. Click play button → audio plays, waveform animates
4. Hover over "유사도" → tooltip shows "원본 음성의 운율(리듬, 억양)과의 유사 정도"
5. Verify all 4 metrics display: Overall score (92), Similarity (95%), MOS (4.5/5.0), WER (98%)
6. Verify script text displays completely
7. Verify AI review summary displays

**Dependencies**: Phase 2 완료 필요

**Parallel Opportunities**: T016, T017은 병렬 실행 가능

---

## Phase 4: User Story 2 - 전체 더빙 후보 비교 (P1)

### Story Goal
사용자가 생성된 모든 더빙 후보를 비교하고 정렬하며 원하는 결과를 선택할 수 있다.

### Independent Test Criteria
1. 비교 테이블에 모든 후보가 표시됨
2. 컬럼 헤더 클릭 시 정렬 작동 (오름차순/내림차순)
3. 미리듣기 버튼 클릭 시 오디오 재생
4. 후보 선택 시 시각적 강조 표시
5. 진행률 바 및 별점 아이콘으로 점수 시각화

### Tasks

- [ ] T025 [US2] Copy ComparisonTable component from Figma.bak to src/features/results/components/ComparisonTable.tsx
- [ ] T026 [US2] Update ComparisonTable imports to use results types
- [ ] T027 [US2] Remove mock data from ComparisonTable and use props
- [ ] T028 [US2] Implement sorting logic with useMemo for performance at ComparisonTable.tsx
- [ ] T029 [US2] Connect sortColumn and sortDirection from resultsStore
- [ ] T030 [US2] Implement column header click handlers for sorting
- [ ] T031 [US2] Add sort direction indicator icons (ArrowUpDown) to headers
- [ ] T032 [P] [US2] Implement radio selection with selectedCandidateId from store
- [ ] T033 [P] [US2] Add row click handler to select candidate
- [ ] T034 [US2] Add visual highlighting for selected row (background color)
- [ ] T035 [US2] Implement preview audio playback buttons in table
- [ ] T036 [US2] Connect preview buttons to audioPlayingId store state
- [ ] T037 [US2] Add Progress bar component for overall score column
- [ ] T038 [US2] Add Star rating component for MOS column
- [ ] T039 [US2] Connect ComparisonTable to ResultsPage with candidates prop

**Acceptance Tests**:
1. Verify all 3 candidates display in table
2. Click "종합 점수" header → table sorts by overall score descending
3. Click again → sorts ascending
4. Click "유사도" header → table sorts by similarity
5. Click radio button on row 2 → row 2 highlights with blue background
6. Click play button on row 3 → audio plays
7. Verify progress bars display proportional to scores
8. Verify star icons display (4.5 = 4 filled stars + half star)

**Dependencies**: Phase 2 완료 필요

**Parallel Opportunities**: T032, T033은 병렬 실행 가능

---

## Phase 5: User Story 3 - 최종 결과물 내보내기 (P1)

### Story Goal
사용자가 선택한 더빙 결과를 원하는 형식(오디오, 스크립트)으로 다운로드할 수 있다.

### Independent Test Criteria
1. 선택된 후보명이 표시됨
2. 오디오 형식 드롭다운에 4개 옵션 표시
3. 스크립트 형식 드롭다운에 4개 옵션 표시
4. 다운로드 버튼 클릭 시 파일 다운로드
5. 파일명 형식: "프로젝트명_후보명_타임스탬프.확장자"

### Tasks

- [ ] T040 [US3] Copy ExportSection component from Figma.bak to src/features/results/components/ExportSection.tsx
- [ ] T041 [US3] Update ExportSection imports to use results types
- [ ] T042 [US3] Remove mock data from ExportSection and use props
- [ ] T043 [US3] Create useFileExport hook at src/features/results/hooks/useFileExport.ts
- [ ] T044 [P] [US3] Implement convertToSRT function in exportFormatters.ts
- [ ] T045 [P] [US3] Implement convertToVTT function in exportFormatters.ts
- [ ] T046 [P] [US3] Implement convertToJSON function in exportFormatters.ts
- [ ] T047 [P] [US3] Implement generateFilename function in exportFormatters.ts
- [ ] T048 [US3] Connect audioFormat and scriptFormat from resultsStore
- [ ] T049 [US3] Implement audio format Select dropdown with 4 options
- [ ] T050 [US3] Implement script format Select dropdown with 4 options
- [ ] T051 [US3] Implement exportAudio function using file-saver in useFileExport
- [ ] T052 [US3] Implement exportScript function with format conversion in useFileExport
- [ ] T053 [US3] Connect "오디오 다운로드" button to exportAudio handler
- [ ] T054 [US3] Connect "스크립트 다운로드" button to exportScript handler
- [ ] T055 [US3] Display selected candidate name in Alert component
- [ ] T056 [US3] Connect ExportSection to ResultsPage with selectedCandidate prop

**Acceptance Tests**:
1. Select candidate 2 from table
2. Verify ExportSection shows "번역 후보 2 - 자연스러운 톤"
3. Open audio format dropdown → verify 4 options (MP3 128kbps, MP3 320kbps, WAV, FLAC)
4. Select MP3 320kbps
5. Click "오디오 다운로드" → file downloads as "애니메이션_더빙_프로젝트_번역_후보_2_1234567890.mp3"
6. Open script format dropdown → verify 4 options (TXT, SRT, VTT, JSON)
7. Select SRT
8. Click "스크립트 다운로드" → file downloads with proper SRT format
9. Open downloaded SRT → verify timestamp format "00:00:00,000 --> 00:00:02,500"

**Dependencies**: Phase 2 완료 필요

**Parallel Opportunities**: T044, T045, T046, T047은 병렬 실행 가능

---

## Phase 6: User Story 4 - 프로젝트 컨텍스트 관리 (P2)

### Story Goal
사용자가 결과 페이지에서 프로젝트 정보를 확인하고 다른 작업으로 쉽게 이동할 수 있다.

### Independent Test Criteria
1. 페이지 헤더에 프로젝트명 표시
2. "뒤로" 버튼으로 이전 페이지 이동
3. "워크플로우 편집" 버튼으로 편집기 이동 (커스텀 더빙만)
4. "공유" 버튼 클릭 시 다이얼로그 표시

### Tasks

- [ ] T057 [US4] Create PageHeader component at src/features/results/components/PageHeader.tsx
- [ ] T058 [US4] Add project name and subtitle to PageHeader
- [ ] T059 [P] [US4] Add "뒤로" button with ArrowLeft icon to PageHeader
- [ ] T060 [P] [US4] Add "워크플로우 편집" button with Edit icon to PageHeader
- [ ] T061 [P] [US4] Add "공유" button with Share2 icon to PageHeader
- [ ] T062 [US4] Implement onBack handler using useNavigate hook
- [ ] T063 [US4] Implement onEditWorkflow handler with conditional rendering for custom projects
- [ ] T064 [US4] Create ShareDialog component (placeholder) at src/features/results/components/ShareDialog.tsx
- [ ] T065 [US4] Connect PageHeader to ResultsPage with project data
- [ ] T066 [US4] Add conditional button display based on projectType

**Acceptance Tests**:
1. Navigate to /projects/proj_001/results
2. Verify header shows "프로젝트 결과: 애니메이션 더빙 프로젝트"
3. Verify subtitle shows "AI 더빙 완료 - 최종 결과물을 확인하세요"
4. Click "뒤로" button → navigates to previous page
5. Verify "워크플로우 편집" button displays (project type is custom)
6. Click "워크플로우 편집" → navigates to /custom-dubbing?projectId=proj_001
7. Click "공유" button → ShareDialog opens

**Dependencies**: Phase 2 완료 필요

**Parallel Opportunities**: T059, T060, T061은 병렬 실행 가능

---

## Phase 7: Polish & Cross-Cutting Concerns

### Goal
접근성, 성능 최적화, 다크/라이트 모드 검증

### Tasks

- [ ] T067 Add React.memo to TopRecommendation component for performance
- [ ] T068 Add React.memo to ComparisonTable component for performance
- [ ] T069 Add React.memo to ExportSection component for performance
- [ ] T070 [P] Implement keyboard shortcuts (Space for play/pause) in AudioPlayer
- [ ] T071 [P] Add ARIA labels to all audio player controls
- [ ] T072 [P] Add ARIA labels to table headers with aria-sort attributes
- [ ] T073 [P] Add ARIA labels to radio buttons with aria-checked
- [ ] T074 Add focus management for keyboard navigation
- [ ] T075 Test and fix color contrast for WCAG AA compliance in dark mode
- [ ] T076 Test and fix color contrast for WCAG AA compliance in light mode
- [ ] T077 [P] Add loading states to ResultsPage during data fetch
- [ ] T078 [P] Add error boundary for ResultsPage
- [ ] T079 Implement audio preloading for top 3 candidates
- [ ] T080 Add tooltip delay (300ms) to evaluation metrics
- [ ] T081 Verify all components support isDark prop
- [ ] T082 Test complete user flow: load → play audio → sort table → select candidate → download

**Completion Criteria**:
- ✅ All components memoized properly
- ✅ Keyboard navigation works (Tab, Space, Arrow keys)
- ✅ All interactive elements have ARIA labels
- ✅ Color contrast meets WCAG AA (4.5:1 minimum)
- ✅ Loading and error states handle gracefully
- ✅ Complete user flow works end-to-end

**Parallel Opportunities**: T070-T073, T077-T078은 병렬 실행 가능

---

## Task Dependencies

### Dependency Graph (Story Completion Order)

```
Phase 1 (Setup)
    ↓
Phase 2 (Foundational) ← BLOCKING: Must complete before all user stories
    ↓
    ├─→ Phase 3 (US1) → Independent ✓
    ├─→ Phase 4 (US2) → Independent ✓
    ├─→ Phase 5 (US3) → Independent ✓
    └─→ Phase 6 (US4) → Independent ✓
         ↓
Phase 7 (Polish) ← Depends on: All user stories
```

### Story Independence
- **US1, US2, US3, US4**: 모두 독립적으로 구현 가능
- **Best Practice**: US1 → US2 → US3 → US4 순서 권장 (우선순위 기반)
- **MVP**: US1만 구현해도 핵심 기능 작동

---

## Parallel Execution Examples

### Phase 3 (US1) - Parallel Tasks
```bash
# Terminal 1
# T016: AudioPlayer component
code src/features/results/components/AudioPlayer.tsx

# Terminal 2
# T017: EvaluationMetrics component
code src/features/results/components/EvaluationMetrics.tsx
```

### Phase 4 (US2) - Parallel Tasks
```bash
# Terminal 1
# T032: Radio selection
# Work on ComparisonTable radio button logic

# Terminal 2
# T033: Row click handler
# Work on ComparisonTable row click logic
```

### Phase 5 (US3) - Parallel Tasks
```bash
# Terminal 1
# T044: convertToSRT function
code src/features/results/utils/exportFormatters.ts

# Terminal 2
# T045: convertToVTT function
# Add VTT conversion to same file

# Terminal 3
# T046: convertToJSON function
# Add JSON conversion to same file

# Terminal 4
# T047: generateFilename function
# Add filename generator to same file
```

---

## MVP Scope Recommendation

**Minimum Viable Product**: Implement **Phase 3 (US1) only**

This provides:
- ✅ View top AI recommendation
- ✅ Play audio with waveform
- ✅ See evaluation scores
- ✅ Read script and AI review

**Value**: 사용자가 최상위 결과를 즉시 확인하고 품질을 평가할 수 있음

**Next Increments**:
1. Add US2 (comparison table) for power users
2. Add US3 (export) for final deliverables
3. Add US4 (navigation) for workflow integration

---

## Task Summary

**Total Tasks**: 82
- Phase 1 (Setup): 7 tasks
- Phase 2 (Foundational): 5 tasks
- Phase 3 (US1): 12 tasks
- Phase 4 (US2): 15 tasks
- Phase 5 (US3): 17 tasks
- Phase 6 (US4): 10 tasks
- Phase 7 (Polish): 16 tasks

**Parallel Tasks**: 27 tasks marked with [P]

**Estimated Effort**:
- Sequential execution: ~24 hours
- Parallel execution: ~16 hours (with 2-3 developers)

---

## Testing Checklist

Each User Story has Independent Test Criteria in its phase. Use these for validation:

### US1 Testing
- [ ] Page loads and displays top recommendation
- [ ] Audio plays on button click
- [ ] Waveform visualizes correctly
- [ ] All 4 metrics display
- [ ] Tooltips show on hover

### US2 Testing
- [ ] Table shows all candidates
- [ ] Sorting works on all columns
- [ ] Preview audio plays
- [ ] Selection highlights row
- [ ] Progress bars and stars display

### US3 Testing
- [ ] Selected candidate name shows
- [ ] Format dropdowns work
- [ ] Audio downloads correctly
- [ ] Script downloads in correct format
- [ ] Filename follows naming convention

### US4 Testing
- [ ] Header shows project name
- [ ] Back button navigates
- [ ] Edit workflow button shows for custom projects
- [ ] Share dialog opens

---

## Notes

- **Figma Components**: TopRecommendation, ComparisonTable, ExportSection은 Figma.bak에서 복사하여 수정
- **Mock Data**: 백엔드 구현 전까지 mockProjectResults 사용
- **Type Safety**: 모든 컴포넌트는 results.types.ts의 타입 사용
- **State Management**: Zustand store는 UI 상태만 관리, 서버 데이터는 React Query 사용 예정
- **Accessibility**: 모든 인터랙티브 요소는 키보드로 접근 가능해야 함

---

**Last Updated**: 2025-01-30
**Status**: Ready for Implementation
