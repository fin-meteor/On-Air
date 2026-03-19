# Implementation Plan: AI 더빙 결과 확인 페이지

**Feature**: 4-results-page
**Parent**: 1-onair-frontend-structure
**Target**: 현재 브랜치 `4-results-page`에서 작업
**Duration**: 2-3일 예상

## Implementation Strategy

### 🎯 **개발 방향**
- **Design-First Approach**: 기존 Figma 디자인을 정확히 구현
- **Component Reuse**: Figma.bak의 기존 컴포넌트를 features로 이전 및 통합
- **Data-Driven UI**: Mock 데이터로 시작하여 백엔드 연동 준비
- **Accessibility Focus**: 키보드 네비게이션 및 스크린 리더 지원

### 📋 **Phase 구성**

#### **Phase 1: 기본 레이아웃 및 컴포넌트 구조** (Day 1)
- Figma.bak 컴포넌트 이전 및 통합
- ResultsPage 메인 레이아웃 구성
- PageHeader 컴포넌트 구현
- Mock 데이터 타입 정의

#### **Phase 2: 최상위 결과 섹션 구현** (Day 1-2)
- TopRecommendation 컴포넌트 구현
- AudioPlayer 통합 (HTML5 Audio API)
- EvaluationMetrics 시각화
- Tooltip 및 Progress Bar 구현

#### **Phase 3: 비교 테이블 구현** (Day 2)
- ComparisonTable 컴포넌트 구현
- 정렬 로직 (클라이언트 사이드)
- 라디오 선택 상태 관리
- 미리듣기 기능

#### **Phase 4: 내보내기 섹션 구현** (Day 2-3)
- ExportSection 컴포넌트 구현
- 파일 형식 선택 UI
- 다운로드 헬퍼 함수
- 파일명 생성 로직

#### **Phase 5: 상태 관리 및 통합** (Day 3)
- Zustand store 구현
- 결과 데이터 로딩 훅
- 오디오 플레이어 상태 관리
- 전체 플로우 통합

#### **Phase 6: 접근성 및 최적화** (Day 3)
- 키보드 네비게이션 구현
- ARIA 레이블 추가
- 성능 최적화 (React.memo)
- 다크/라이트 모드 검증

## Dependencies

### Frontend Dependencies 추가
```json
{
  "wavesurfer.js": "^7.7.0",
  "file-saver": "^2.0.5"
}
```

**Note**: 대부분의 UI 컴포넌트(Button, Card, Table, Progress 등)는 이미 프로젝트에 설치되어 있음

### Backend Dependencies (구현 대기)
- Results data endpoint: `/api/projects/{projectId}/results`
- Export audio endpoint: `/api/projects/{projectId}/results/{candidateId}/export/audio`
- Export script endpoint: `/api/projects/{projectId}/results/{candidateId}/export/script`

## Architecture Decisions

### 1. **Component Migration Strategy**
- **선택**: Figma.bak 컴포넌트를 features/results로 이전
- **이유**:
  - 디자인이 이미 검증됨
  - 스타일 일관성 유지
  - 개발 시간 단축
- **대안**: 처음부터 새로 작성 (시간 소요 증가)

### 2. **Audio Player Implementation**
- **선택**: wavesurfer.js
- **이유**:
  - Waveform 시각화 제공
  - 커스터마이징 가능
  - React 통합 용이
- **대안**: HTML5 Audio만 사용 (waveform 없음)

### 3. **State Management**
- **선택**: Zustand (로컬 상태) + React Query (서버 상태)
- **이유**:
  - Zustand: 선택된 후보 ID, 오디오 재생 상태 관리
  - React Query: 결과 데이터 캐싱 및 리페칭
- **구조**:
  ```typescript
  // 로컬 상태
  - selectedCandidateId
  - audioPlayingId
  - sortConfig

  // 서버 상태 (React Query)
  - projectResults
  - candidateAudio
  ```

### 4. **File Export Strategy**
- **선택**: 클라이언트 사이드 다운로드 (file-saver)
- **이유**:
  - 즉시 다운로드 가능
  - 서버 부하 감소
  - 오프라인 지원 가능
- **구현**:
  - 오디오: Blob URL로 다운로드
  - 스크립트: 클라이언트에서 형식 변환 (TXT/SRT/VTT/JSON)

### 5. **Sorting Logic**
- **선택**: 클라이언트 사이드 정렬
- **이유**:
  - 후보 개수 제한적 (일반적으로 10개 미만)
  - 즉시 반응
  - 서버 부하 없음
- **최적화**: useMemo로 정렬 결과 캐싱

### 6. **Theme Management**
- **선택**: 부모 컴포넌트에서 isDark prop 전달
- **이유**:
  - 기존 앱 테마 시스템과 일관성
  - 컴포넌트 재사용성 향상
- **대안**: Context API (오버엔지니어링)

## Technical Implementation

### Data Types
```typescript
// types/results.types.ts
export interface ProjectResults {
  projectId: string;
  projectName: string;
  projectType: 'manual' | 'custom';
  completedAt: string;
  topRecommendation: string; // candidate ID
  candidates: DubbingCandidate[];
}

export interface DubbingCandidate {
  id: string;
  name: string;
  audioUrl: string;
  script: string;
  timestamps?: TimestampSegment[];
  scores: EvaluationScores;
  aiReview?: string;
}

export interface EvaluationScores {
  overall: number; // 0-100
  similarity: number; // 0-100
  mos: number; // 0-5
  wer: number; // 0-100
}

export interface TimestampSegment {
  start: number; // seconds
  end: number; // seconds
  text: string;
}
```

### Store Structure
```typescript
// stores/resultsStore.ts
interface ResultsState {
  // Selected state
  selectedCandidateId: string | null;

  // Audio player state
  audioPlayingId: string | null;
  audioCurrentTime: number;
  audioDuration: number;

  // Table state
  sortColumn: keyof DubbingCandidate | null;
  sortDirection: 'asc' | 'desc';

  // Export state
  selectedAudioFormat: AudioFormat;
  selectedScriptFormat: ScriptFormat;

  // Actions
  setSelectedCandidate: (id: string) => void;
  toggleAudio: (id: string) => void;
  updateAudioTime: (time: number, duration: number) => void;
  setSortConfig: (column: string, direction: 'asc' | 'desc') => void;
  setAudioFormat: (format: AudioFormat) => void;
  setScriptFormat: (format: ScriptFormat) => void;
}

type AudioFormat = 'mp3-128' | 'mp3-320' | 'wav' | 'flac';
type ScriptFormat = 'txt' | 'srt' | 'vtt' | 'json';
```

### Hooks
```typescript
// hooks/useResultsData.ts
export const useResultsData = (projectId: string) => {
  return useQuery({
    queryKey: ['projectResults', projectId],
    queryFn: () => resultsAPI.getProjectResults(projectId),
    staleTime: 5 * 60 * 1000, // 5분
  });
};

// hooks/useAudioPlayer.ts
export const useAudioPlayer = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);

  const play = (audioUrl: string) => { /* ... */ };
  const pause = () => { /* ... */ };
  const seek = (time: number) => { /* ... */ };

  return { play, pause, seek, audioRef, wavesurferRef };
};

// hooks/useFileExport.ts
export const useFileExport = () => {
  const exportAudio = (audioUrl: string, format: AudioFormat, filename: string) => {
    // Fetch audio blob and download using file-saver
  };

  const exportScript = (
    script: string,
    timestamps: TimestampSegment[] | undefined,
    format: ScriptFormat,
    filename: string
  ) => {
    // Convert to format and download
  };

  return { exportAudio, exportScript };
};
```

### Export Format Utilities
```typescript
// utils/exportFormatters.ts
export const convertToSRT = (script: string, timestamps?: TimestampSegment[]): string => {
  if (!timestamps) return script;

  return timestamps.map((seg, idx) => {
    const startTime = formatSRTTime(seg.start);
    const endTime = formatSRTTime(seg.end);
    return `${idx + 1}\n${startTime} --> ${endTime}\n${seg.text}\n`;
  }).join('\n');
};

export const convertToVTT = (script: string, timestamps?: TimestampSegment[]): string => {
  if (!timestamps) return `WEBVTT\n\n${script}`;

  return 'WEBVTT\n\n' + timestamps.map((seg, idx) => {
    const startTime = formatVTTTime(seg.start);
    const endTime = formatVTTTime(seg.end);
    return `${idx + 1}\n${startTime} --> ${endTime}\n${seg.text}`;
  }).join('\n\n');
};

export const convertToJSON = (script: string, timestamps?: TimestampSegment[]): string => {
  return JSON.stringify({
    fullScript: script,
    segments: timestamps || [],
    generatedAt: new Date().toISOString(),
  }, null, 2);
};

export const generateFilename = (
  projectName: string,
  candidateName: string,
  format: string
): string => {
  const sanitized = `${projectName}_${candidateName}`
    .replace(/[^a-zA-Z0-9가-힣_-]/g, '_')
    .toLowerCase();
  const timestamp = new Date().getTime();
  return `${sanitized}_${timestamp}.${format}`;
};
```

## File Structure
```
src/features/results/
├── pages/
│   └── ResultsPage.tsx                 # 메인 페이지
├── components/
│   ├── PageHeader.tsx                  # 프로젝트 헤더
│   ├── TopRecommendation.tsx           # 최상위 결과 (from Figma.bak)
│   ├── AudioPlayer.tsx                 # 오디오 플레이어
│   ├── EvaluationMetrics.tsx           # 평가 지표 표시
│   ├── ComparisonTable.tsx             # 비교 테이블 (from Figma.bak)
│   └── ExportSection.tsx               # 내보내기 (from Figma.bak)
├── hooks/
│   ├── useResultsData.ts               # 결과 데이터 로딩
│   ├── useAudioPlayer.ts               # 오디오 재생 제어
│   └── useFileExport.ts                # 파일 다운로드
├── stores/
│   └── resultsStore.ts                 # 결과 페이지 상태
├── types/
│   └── results.types.ts                # 타입 정의
└── utils/
    ├── exportFormatters.ts             # 형식 변환
    └── audioHelpers.ts                 # 오디오 유틸리티
```

## Performance Considerations

### 1. **Component Optimization**
- React.memo 적용:
  - TopRecommendation (props 변경 시에만 리렌더)
  - ComparisonTable (정렬/선택 시에만 리렌더)
  - ExportSection (형식 선택 시에만 리렌더)
- useMemo 적용:
  - 정렬된 후보 목록
  - 파일명 생성

### 2. **Audio Player Optimization**
- WaveSurfer 지연 로딩
- 오디오 파일 프리페칭 (상위 3개 후보)
- 재생 중이 아닌 플레이어 언로드

### 3. **Data Loading**
- React Query 캐싱 (5분)
- 초기 로드: 메타데이터 + 상위 결과만
- 지연 로드: 나머지 후보 오디오

### 4. **Bundle Size**
- wavesurfer.js: ~70KB (gzipped)
- file-saver: ~5KB (gzipped)
- **총 증가**: ~75KB (허용 범위 내)

### 5. **Render Optimization**
- 비교 테이블 가상화 (후보 50개 초과 시)
- 스크립트 텍스트 lazy 렌더링
- Tooltip 지연 마운트

## Accessibility Implementation

### 1. **Keyboard Navigation**
```typescript
// 키보드 단축키
- Space: 오디오 재생/일시정지
- Tab: 요소 간 이동
- Enter: 후보 선택
- Arrow Up/Down: 테이블 행 이동
- Escape: 모달/드롭다운 닫기
```

### 2. **ARIA Labels**
```tsx
// 오디오 플레이어
<button
  aria-label={isPlaying ? "일시정지" : "재생"}
  aria-pressed={isPlaying}
>

// 비교 테이블
<table aria-label="더빙 후보 비교 테이블">
  <th aria-sort={sortDirection}>

// 라디오 그룹
<div role="radiogroup" aria-label="최종 후보 선택">
  <input
    type="radio"
    aria-checked={isSelected}
  />
```

### 3. **Screen Reader Support**
- 진행률 바: aria-valuemin, aria-valuemax, aria-valuenow
- 정렬 상태: aria-sort (ascending/descending/none)
- 현재 선택: aria-current="true"

### 4. **Focus Management**
- 페이지 로드 시 헤더로 포커스
- 모달 열림/닫힘 시 포커스 관리
- Skip to content 링크

## Testing Strategy

### Unit Tests
- 형식 변환 함수 (SRT/VTT/JSON)
- 파일명 생성 로직
- 정렬 로직
- 시간 포맷팅

### Component Tests
- TopRecommendation 렌더링
- ComparisonTable 정렬 및 선택
- ExportSection 다운로드 트리거
- AudioPlayer 재생/일시정지

### Integration Tests
- 전체 페이지 렌더링
- 후보 선택 → 내보내기 플로우
- 오디오 재생 → 다른 후보 선택
- 다운로드 버튼 클릭 → 파일 생성

### E2E Tests (선택적)
- 결과 페이지 로딩
- 오디오 재생 및 제어
- 후보 비교 및 선택
- 파일 다운로드

### Accessibility Tests
- axe-core 자동 테스트
- 키보드 네비게이션 테스트
- 스크린 리더 테스트 (NVDA)

## Migration from Figma.bak

### 컴포넌트 이전 계획
1. **직접 복사 (스타일 유지)**:
   - `ProjectResults.tsx` → `pages/ResultsPage.tsx`
   - `TopRecommendation.tsx` → `components/TopRecommendation.tsx`
   - `ComparisonTable.tsx` → `components/ComparisonTable.tsx`
   - `ExportSection.tsx` → `components/ExportSection.tsx`

2. **수정 필요 사항**:
   - Mock 데이터 제거
   - Props 타입 강화
   - Store 연동
   - API 연동 준비

3. **새로 작성**:
   - `PageHeader.tsx` (네비게이션 포함)
   - `useResultsData.ts` (React Query)
   - `useAudioPlayer.ts` (WaveSurfer 통합)
   - `useFileExport.ts` (다운로드 로직)

## API Integration Preparation

### Mock Data for Development
```typescript
// mocks/resultsData.ts
export const mockProjectResults: ProjectResults = {
  projectId: 'proj_001',
  projectName: '애니메이션 더빙 프로젝트',
  projectType: 'custom',
  completedAt: '2025-01-30T10:30:00Z',
  topRecommendation: 'cand_001',
  candidates: [
    {
      id: 'cand_001',
      name: '번역 후보 1 - 높은 톤',
      audioUrl: '/mock/audio1.mp3',
      script: '안녕하세요, 여러분!...',
      scores: {
        overall: 92,
        similarity: 95,
        mos: 4.5,
        wer: 98,
      },
      aiReview: '원본의 리듬을 거의 완벽하게 재현...',
      timestamps: [
        { start: 0, end: 2.5, text: '안녕하세요, 여러분!' },
        // ...
      ],
    },
    // ... more candidates
  ],
};
```

### API Service Skeleton
```typescript
// api/resultsAPI.ts
export const resultsAPI = {
  getProjectResults: async (projectId: string): Promise<ProjectResults> => {
    // TODO: 백엔드 구현 대기
    // return axios.get(`/api/projects/${projectId}/results`);
    return mockProjectResults;
  },

  exportAudio: async (
    projectId: string,
    candidateId: string,
    format: AudioFormat
  ): Promise<Blob> => {
    // TODO: 백엔드 구현 대기
    // return axios.get(`/api/projects/${projectId}/results/${candidateId}/export/audio?format=${format}`, {
    //   responseType: 'blob'
    // });
    throw new Error('Not implemented');
  },

  exportScript: async (
    projectId: string,
    candidateId: string,
    format: ScriptFormat
  ): Promise<Blob> => {
    // TODO: 백엔드 구현 대기
    throw new Error('Not implemented');
  },
};
```

## Risk Mitigation

### Risk 1: 오디오 재생 호환성 이슈
- **위험**: 브라우저별 오디오 코덱 지원 차이
- **완화**: MP3 기본 제공 (모든 브라우저 지원)
- **대체**: 브라우저 감지 및 대체 형식 제공

### Risk 2: 대용량 오디오 파일 다운로드
- **위험**: 메모리 부족으로 다운로드 실패
- **완화**: Blob URL 사용 및 즉시 해제
- **대체**: 서버 사이드 다운로드 링크 제공

### Risk 3: WaveSurfer 렌더링 성능
- **위험**: 긴 오디오 파일에서 waveform 렌더링 지연
- **완화**:
  - Lazy 로딩 (재생 버튼 클릭 시 초기화)
  - 샘플링 조정 (픽셀당 샘플 수 감소)
- **대체**: 간단한 진행률 바로 대체

### Risk 4: 타임스탬프 데이터 부재
- **위험**: SRT/VTT 생성 불가
- **완화**: 타임스탬프 없을 경우 전체 스크립트로 단일 세그먼트 생성
- **UI**: 자막 형식 선택 시 경고 표시

## Constitution Compliance

### 원칙 I: 사용자 우선
- ✅ 직관적인 UI (Figma 디자인 기반)
- ✅ 명확한 평가 지표 설명 (툴팁)
- ✅ 간편한 다운로드 (원클릭)

### 원칙 II: 접근성
- ✅ 키보드 네비게이션 완전 지원
- ✅ ARIA 레이블 및 역할
- ✅ 색상 대비 WCAG AA 준수

### 원칙 III: 성능
- ✅ 초기 로드 2초 이내 (텍스트 데이터)
- ✅ 정렬 100ms 이내
- ✅ 오디오 재생 500ms 이내

### 원칙 IV: 코드 품질
- ✅ TypeScript 엄격 모드
- ✅ 컴포넌트 200줄 이하
- ✅ 단위 테스트 커버리지 80%+

### 원칙 V: 확장성
- ✅ Mock → Real API 전환 용이
- ✅ 새로운 평가 지표 추가 가능
- ✅ 파일 형식 확장 가능

## Timeline & Milestones

### Day 1
- [ ] Morning: Figma 컴포넌트 이전 (4시간)
- [ ] Afternoon: 타입 정의 및 mock 데이터 (4시간)

### Day 2
- [ ] Morning: TopRecommendation + AudioPlayer 구현 (4시간)
- [ ] Afternoon: ComparisonTable + 정렬 로직 (4시간)

### Day 3
- [ ] Morning: ExportSection + 다운로드 로직 (3시간)
- [ ] Afternoon: 접근성 개선 및 테스트 (5시간)

**총 소요**: 2-3일 (16-24시간)

## Completion Checklist

### Phase 1: 구조 설정
- [ ] 타입 정의 완료
- [ ] Mock 데이터 준비
- [ ] Store 구현
- [ ] 기본 레이아웃

### Phase 2: 핵심 기능
- [ ] 최상위 결과 표시
- [ ] 오디오 재생
- [ ] 비교 테이블 정렬
- [ ] 후보 선택

### Phase 3: 내보내기
- [ ] 형식 선택 UI
- [ ] 오디오 다운로드
- [ ] 스크립트 다운로드
- [ ] 파일명 생성

### Phase 4: 품질
- [ ] 접근성 검증
- [ ] 성능 최적화
- [ ] 테스트 작성
- [ ] 문서화

## Next Steps

1. **Phase 1 시작**: Figma 컴포넌트 이전 및 타입 정의
2. **Phase 2 진행**: 핵심 UI 구현 (TopRecommendation, ComparisonTable)
3. **Phase 3 완료**: ExportSection 및 다운로드 로직
4. **Phase 4 마무리**: 접근성 및 테스트
5. **통합 테스트**: 전체 플로우 검증
6. **PR 준비**: 문서화 및 리뷰 요청

## Notes

- Figma.bak 컴포넌트는 이미 검증된 디자인이므로 스타일을 정확히 유지
- 오디오 파일 URL은 CDN에서 제공된다고 가정
- 타임스탬프 데이터가 없어도 기본 기능은 작동하도록 fallback 제공
- 백엔드 API 구현 전까지 mock 데이터로 전체 플로우 구현 및 테스트
