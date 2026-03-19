# Feature Specification: AI 더빙 결과 확인 페이지

**Feature Branch**: `4-results-page`
**Created**: 2025-01-30
**Status**: Draft
**Parent**: 1-onair-frontend-structure
**Input**: "AI 더빙 결과확인 페이지 - 메뉴얼/커스텀 더빙 결과물 확인 및 산출물(음성, 텍스트) 다운로드"
**Reference**: Figma 디자인 (`src/styles/ON-AIR_Figma.bak/components/`)

## User Scenarios & Testing

### User Story 1 - AI 추천 최상위 결과 확인 (Priority: P1)

사용자가 AI가 자동으로 선택한 최상위 더빙 결과를 즉시 확인하고 평가 지표를 이해할 수 있어야 한다.

**Why this priority**: 대부분의 사용자는 AI 추천 결과를 그대로 사용하므로, 최상위 결과의 가시성과 명확성이 핵심 UX이다.

**Independent Test**: 결과 페이지 로딩 시 최상위 결과가 가장 먼저 표시되고, 오디오 재생 및 스크립트 확인이 가능한지 테스트할 수 있다.

**Acceptance Scenarios**:

1. **Given** 더빙 처리가 완료되어 결과 페이지에 접속했을 때, **When** 페이지가 로드되면, **Then** AI 추천 최상위 결과가 페이지 상단에 "AI 추천 최상위 결과" 배지와 함께 강조 표시된다.
2. **Given** 최상위 결과 섹션에서, **When** 재생 버튼을 클릭하면, **Then** 더빙된 오디오가 즉시 재생되고 waveform이 시각적으로 표시된다.
3. **Given** 최상위 결과를 확인할 때, **When** 평가 지표 영역을 보면, **Then** 종합 점수(큰 숫자), 유사도(%), 음질 MOS(5점 척도), 발음 정확도 WER(%)가 명확히 구분되어 표시된다.
4. **Given** 평가 지표를 확인할 때, **When** 각 지표명(유사도, MOS, WER)에 마우스를 올리면, **Then** 해당 지표의 의미를 설명하는 툴팁이 표시된다.
5. **Given** 최상위 결과 섹션에서, **When** 스크립트 영역을 확인하면, **Then** 최종 생성된 더빙 스크립트 전문과 AI 리뷰 요약이 표시된다.

---

### User Story 2 - 전체 더빙 후보 비교 (Priority: P1)

사용자가 생성된 모든 더빙 후보를 비교하고 원하는 결과를 선택할 수 있어야 한다.

**Why this priority**: 커스텀 더빙 사용자는 여러 번역/음성 조합을 비교하여 최적의 결과를 선택하고 싶어 한다.

**Independent Test**: 비교 테이블에서 후보 선택, 정렬, 미리듣기 기능이 정상 작동하는지 테스트할 수 있다.

**Acceptance Scenarios**:

1. **Given** 여러 더빙 후보가 생성되었을 때, **When** 비교 테이블을 확인하면, **Then** 모든 후보가 라디오 버튼, 후보명, 미리듣기, 종합 점수, 유사도, 음질, 발음 정확도 컬럼으로 표시된다.
2. **Given** 비교 테이블에서, **When** 각 컬럼 헤더(종합 점수, 유사도, 음질, 발음 정확도)를 클릭하면, **Then** 해당 기준으로 오름차순/내림차순 정렬된다.
3. **Given** 비교 테이블에서, **When** 특정 후보의 미리듣기 버튼을 클릭하면, **Then** 해당 더빙 오디오가 즉시 재생된다.
4. **Given** 비교 테이블에서, **When** 후보 행을 클릭하거나 라디오 버튼을 선택하면, **Then** 해당 후보가 최종 선택 후보로 지정되고 시각적으로 강조 표시된다.
5. **Given** 비교 테이블에서, **When** 종합 점수 컬럼을 확인하면, **Then** 점수와 함께 진행률 바가 시각적으로 표시된다.
6. **Given** 비교 테이블에서, **When** 음질 컬럼을 확인하면, **Then** MOS 점수가 별점(★) 아이콘과 숫자(/5.0)로 함께 표시된다.

---

### User Story 3 - 최종 결과물 내보내기 (Priority: P1)

사용자가 선택한 더빙 결과를 원하는 형식으로 다운로드할 수 있어야 한다.

**Why this priority**: 결과물 다운로드는 전체 워크플로우의 최종 목표이자 핵심 가치 제공 지점이다.

**Independent Test**: 오디오/스크립트 형식 선택 후 다운로드 버튼 클릭 시 적절한 형식의 파일이 다운로드되는지 확인할 수 있다.

**Acceptance Scenarios**:

1. **Given** 최종 후보를 선택한 상태에서, **When** 내보내기 섹션을 확인하면, **Then** 현재 선택된 후보명이 강조 표시되고 오디오/스크립트 다운로드 옵션이 제공된다.
2. **Given** 오디오 다운로드 영역에서, **When** 파일 형식 드롭다운을 열면, **Then** MP3 128kbps, MP3 320kbps, WAV(무손실), FLAC(무손실) 옵션이 표시된다.
3. **Given** 오디오 형식을 선택한 후, **When** "오디오 다운로드" 버튼을 클릭하면, **Then** 선택한 형식의 오디오 파일이 즉시 다운로드된다.
4. **Given** 스크립트 다운로드 영역에서, **When** 파일 형식 드롭다운을 열면, **Then** TXT(텍스트), SRT(자막), VTT(웹 자막), JSON(타임스탬프 포함) 옵션이 표시된다.
5. **Given** 스크립트 형식을 선택한 후, **When** "스크립트 다운로드" 버튼을 클릭하면, **Then** 선택한 형식의 스크립트 파일이 즉시 다운로드된다.
6. **Given** 다운로드 진행 중일 때, **When** 파일 생성이 완료되면, **Then** 브라우저의 기본 다운로드 폴더에 "프로젝트명_후보명_타임스탬프.확장자" 형식의 파일이 저장된다.

---

### User Story 4 - 프로젝트 컨텍스트 관리 (Priority: P2)

사용자가 결과 페이지에서 프로젝트 정보를 확인하고 다른 작업으로 쉽게 이동할 수 있어야 한다.

**Why this priority**: 사용자는 결과 확인 후 워크플로우 수정, 프로젝트 대시보드 복귀 등의 작업을 수행할 수 있어야 한다.

**Independent Test**: 페이지 헤더의 네비게이션 버튼들이 적절한 페이지로 이동시키는지 테스트할 수 있다.

**Acceptance Scenarios**:

1. **Given** 결과 페이지 상단에서, **When** 페이지 헤더를 확인하면, **Then** 프로젝트명, "뒤로" 버튼, "워크플로우 편집" 버튼, "공유" 버튼이 표시된다.
2. **Given** 페이지 헤더에서, **When** "뒤로" 버튼을 클릭하면, **Then** 이전 페이지(메뉴얼/커스텀 더빙 페이지 또는 대시보드)로 이동한다.
3. **Given** 페이지 헤더에서 (커스텀 더빙 결과인 경우), **When** "워크플로우 편집" 버튼을 클릭하면, **Then** 해당 프로젝트의 커스텀 더빙 워크플로우 편집기로 이동한다.
4. **Given** 페이지 헤더에서, **When** "공유" 버튼을 클릭하면, **Then** 결과 공유 다이얼로그가 표시된다.

---

### Edge Cases

- **더빙 후보가 1개만 있는 경우**: 비교 테이블은 표시하되 정렬 기능은 비활성화
  - **해결**: 단일 후보도 테이블에 표시하여 일관된 UX 유지
- **오디오 재생 실패**: 파일 손상 또는 형식 불일치로 재생 불가
  - **해결**: 재생 버튼에 에러 아이콘 표시 및 "오디오 재생 불가" 메시지 제공
- **다운로드 실패**: 네트워크 오류로 파일 생성/전송 실패
  - **해결**: 재시도 버튼 제공 및 대체 다운로드 링크 생성
- **매우 긴 스크립트**: 스크롤 영역이 과도하게 길어지는 경우
  - **해결**: 최대 높이 제한(max-h-64) 및 스크롤 영역 제공
- **평가 지표 누락**: 일부 평가 데이터가 없는 경우
  - **해결**: "평가 데이터 없음" 표시 및 사용 가능한 지표만 표시

## Requirements

### Functional Requirements

- **FR-001**: 결과 페이지는 프로젝트 헤더, AI 추천 최상위 결과, 전체 후보 비교 테이블, 내보내기 섹션의 4개 주요 영역으로 구성되어야 한다.
- **FR-002**: AI 추천 최상위 결과 섹션은 오디오 플레이어, 최종 스크립트, 종합 점수, 세부 평가 지표(유사도, MOS, WER), AI 리뷰 요약을 포함한다.
- **FR-003**: 오디오 플레이어는 재생/일시정지, waveform 시각화, 현재 시간/전체 시간 표시 기능을 제공한다.
- **FR-004**: 세부 평가 지표는 유사도(%), 음질 MOS(1-5점), 발음 정확도 WER(%)로 구성되며, 각 지표는 진행률 바로 시각화된다.
- **FR-005**: 각 평가 지표명은 툴팁을 제공하여 사용자가 지표의 의미를 이해할 수 있도록 한다.
- **FR-006**: 전체 후보 비교 테이블은 선택(라디오), 후보명, 미리듣기, 종합 점수, 유사도, 음질, 발음 정확도 컬럼을 포함한다.
- **FR-007**: 비교 테이블은 숫자 기반 컬럼(종합 점수, 유사도, 음질, 발음 정확도)에 대해 오름차순/내림차순 정렬을 지원한다.
- **FR-008**: 사용자는 비교 테이블에서 후보 행 클릭 또는 라디오 버튼으로 최종 후보를 선택할 수 있다.
- **FR-009**: 선택된 후보는 시각적으로 강조 표시되며(배경색 변경), 내보내기 섹션에 반영된다.
- **FR-010**: 내보내기 섹션은 현재 선택된 후보명을 표시하고, 오디오와 스크립트 각각의 다운로드 옵션을 제공한다.
- **FR-011**: 오디오 다운로드는 MP3 128kbps, MP3 320kbps, WAV(무손실), FLAC(무손실) 형식을 지원한다.
- **FR-012**: 스크립트 다운로드는 TXT(텍스트), SRT(자막), VTT(웹 자막), JSON(타임스탬프 포함) 형식을 지원한다.
- **FR-013**: 다운로드 파일명은 "프로젝트명_후보명_타임스탬프.확장자" 형식을 따른다.
- **FR-014**: 페이지 헤더는 프로젝트명, 뒤로 버튼, 워크플로우 편집 버튼(커스텀 더빙만), 공유 버튼을 포함한다.
- **FR-015**: 다크 모드와 라이트 모드를 모두 지원하며, 사용자 설정에 따라 테마가 적용된다.

### Data Requirements

**입력 데이터 (프로젝트 결과 데이터)**:
- 프로젝트 메타데이터: 프로젝트 ID, 프로젝트명, 처리 완료 시각, 프로젝트 타입(manual/custom)
- 더빙 후보 목록:
  - 후보 ID, 후보명
  - 오디오 파일 URL
  - 최종 스크립트 텍스트
  - 평가 지표: 종합 점수, 유사도(%), MOS(1-5), WER(%)
  - AI 리뷰 요약 (최상위 후보만)
  - 타임스탬프 데이터 (SRT/VTT/JSON 생성용)

**출력 데이터 (다운로드 파일)**:
- 오디오 파일: MP3/WAV/FLAC 형식의 바이너리 파일
- 스크립트 파일:
  - TXT: 순수 텍스트
  - SRT: 자막 형식 (타임스탬프 + 텍스트)
  - VTT: 웹 자막 형식 (WebVTT 스펙)
  - JSON: 타임스탬프와 텍스트의 구조화된 데이터

### UI/UX Requirements

- **UX-001**: 다크 모드 기본값을 적용하되, 라이트 모드에서도 모든 요소가 가독성을 유지한다.
- **UX-002**: 최상위 결과 섹션은 "AI 추천" 배지와 accent color(#00AEEF)로 강조한다.
- **UX-003**: 오디오 플레이어의 waveform은 재생 진행에 따라 동적으로 업데이트된다.
- **UX-004**: 비교 테이블의 선택된 행은 배경색(#00AEEF/10 또는 #00AEEF/5)으로 구분한다.
- **UX-005**: 정렬 가능한 컬럼 헤더는 화살표 아이콘으로 정렬 가능성을 시각적으로 표시한다.
- **UX-006**: 진행률 바와 별점 아이콘으로 숫자 데이터를 직관적으로 시각화한다.
- **UX-007**: 툴팁은 hover 시 300ms 지연 후 표시되며, 간결한 설명(1-2문장)을 제공한다.
- **UX-008**: 다운로드 버튼은 accent color(#00AEEF)를 사용하여 CTA로 강조한다.
- **UX-009**: 페이지 레이아웃은 최대 너비 7xl(max-w-7xl)로 제한하여 대형 모니터에서 가독성을 유지한다.
- **UX-010**: 모든 인터랙티브 요소는 hover/focus 상태에서 시각적 피드백을 제공한다.

### Performance Requirements

- **PERF-001**: 결과 페이지는 초기 로드 후 2초 이내에 모든 텍스트 데이터를 렌더링해야 한다.
- **PERF-002**: 오디오 플레이어는 재생 버튼 클릭 후 500ms 이내에 재생을 시작해야 한다.
- **PERF-003**: 비교 테이블 정렬은 100개 후보 기준 100ms 이내에 완료되어야 한다.
- **PERF-004**: 파일 다운로드는 버튼 클릭 후 1초 이내에 다운로드 대화상자가 표시되어야 한다.

### Accessibility Requirements

- **A11Y-001**: 모든 오디오 플레이어 컨트롤은 키보드로 접근 가능해야 한다 (Space: 재생/일시정지).
- **A11Y-002**: 비교 테이블은 스크린 리더가 각 셀의 의미를 이해할 수 있도록 적절한 ARIA 레이블을 포함한다.
- **A11Y-003**: 다운로드 버튼은 현재 선택된 형식을 ARIA 속성으로 명시한다.
- **A11Y-004**: 색상만으로 정보를 전달하지 않으며, 선택 상태는 배경색 + 라디오 체크로 이중 표시한다.

## Success Criteria

- 사용자가 결과 페이지 접속 후 3초 이내에 최상위 결과의 오디오를 재생하고 평가 지표를 확인할 수 있다.
- 사용자가 10개 이상의 더빙 후보 중 원하는 결과를 비교 테이블에서 5초 이내에 찾고 선택할 수 있다.
- 사용자가 선택한 결과물을 원하는 형식으로 10초 이내에 다운로드를 완료할 수 있다.
- 평가 지표의 의미를 모르는 사용자도 툴팁을 통해 이해하고 품질을 판단할 수 있다.
- 페이지의 모든 핵심 기능(재생, 선택, 다운로드)이 키보드만으로도 접근 가능하다.
- 다크 모드와 라이트 모드 모두에서 텍스트 대비율이 WCAG AA 기준을 충족한다.

## Implementation Notes

### Design Reference

Figma 디자인 파일을 그대로 구현:
- `ProjectResults.tsx`: 메인 페이지 레이아웃
- `TopRecommendation.tsx`: AI 추천 최상위 결과 섹션
- `ComparisonTable.tsx`: 전체 후보 비교 테이블
- `ExportSection.tsx`: 내보내기 섹션

기존 Figma 컴포넌트의 스타일, 색상, 간격을 정확히 유지한다.

### Component Structure

```
src/features/results/
├── pages/
│   └── ResultsPage.tsx (메인 페이지)
├── components/
│   ├── PageHeader.tsx (프로젝트 헤더)
│   ├── TopRecommendation.tsx (최상위 결과)
│   ├── AudioPlayer.tsx (오디오 플레이어)
│   ├── EvaluationMetrics.tsx (평가 지표)
│   ├── ComparisonTable.tsx (비교 테이블)
│   └── ExportSection.tsx (내보내기)
├── hooks/
│   ├── useResultsData.ts (결과 데이터 로딩)
│   ├── useAudioPlayer.ts (오디오 재생 제어)
│   └── useFileExport.ts (파일 다운로드)
└── utils/
    ├── formatters.ts (점수, 시간 포맷팅)
    └── exportHelpers.ts (파일 생성 유틸리티)
```

### State Management

- 전역 상태: 현재 프로젝트 ID, 선택된 후보 ID
- 로컬 상태: 오디오 재생 상태, 테이블 정렬 기준, 선택된 파일 형식

### Assumptions

- 더빙 처리 완료 후 결과 데이터는 이미 백엔드에서 제공된다고 가정한다.
- 오디오 파일 URL은 CDN 또는 서버에서 스트리밍 가능한 형태로 제공된다고 가정한다.
- 타임스탬프 데이터는 STT 단계에서 생성되어 결과 데이터에 포함된다고 가정한다.
- 사용자는 결과 페이지에 접근하기 전 인증되었다고 가정한다.
- 다운로드 파일 형식 변환은 프론트엔드에서 처리하거나 백엔드 API를 통해 제공된다고 가정한다.

## API Requirements (Backend Interface)

### Get Project Results API
- **GET** `/api/projects/{projectId}/results`
  - Response:
    ```typescript
    {
      projectId: string;
      projectName: string;
      projectType: 'manual' | 'custom';
      completedAt: string; // ISO 8601
      topRecommendation: string; // candidate ID
      candidates: Array<{
        id: string;
        name: string;
        audioUrl: string;
        script: string;
        timestamps?: Array<{ start: number; end: number; text: string }>;
        scores: {
          overall: number; // 0-100
          similarity: number; // 0-100
          mos: number; // 0-5
          wer: number; // 0-100
        };
        aiReview?: string;
      }>;
    }
    ```
  - Status: 🚧 Backend 구현 대기

### Export Audio API
- **GET** `/api/projects/{projectId}/results/{candidateId}/export/audio?format={format}`
  - Query Params: `format` = `mp3-128` | `mp3-320` | `wav` | `flac`
  - Response: Audio file binary (Content-Type based on format)
  - Status: 🚧 Backend 구현 대기

### Export Script API
- **GET** `/api/projects/{projectId}/results/{candidateId}/export/script?format={format}`
  - Query Params: `format` = `txt` | `srt` | `vtt` | `json`
  - Response: Text/JSON file (Content-Type based on format)
  - Status: 🚧 Backend 구현 대기

## Dependencies

- **Manual Dubbing Feature** (2-manual-dubbing-feature): 메뉴얼 더빙 결과 데이터 구조 공유
- **Custom Dubbing Feature** (3-custom-dubbing): 커스텀 더빙 결과 데이터 구조 공유
- **Backend Results API**: 프로젝트 결과 데이터 제공
- **Backend Export API**: 파일 형식 변환 및 다운로드

## Out of Scope

- 결과 공유 기능 (향후 구현)
- 결과 편집 기능 (재번역, 음성 조정 등)
- 결과 히스토리 비교 (이전 버전과 비교)
- 사용자 피드백 수집 (평가 지표에 대한 만족도)
- 협업 기능 (팀원과 결과 공유 및 코멘트)
