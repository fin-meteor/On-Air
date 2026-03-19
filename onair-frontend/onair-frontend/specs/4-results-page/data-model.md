# Data Model: AI 더빙 결과 확인 페이지

**Feature**: 4-results-page
**Date**: 2025-01-30

## Overview

이 문서는 AI 더빙 결과 확인 페이지에서 사용되는 모든 데이터 엔티티와 타입을 정의합니다.

---

## Core Entities

### 1. ProjectResults

프로젝트의 전체 더빙 결과 데이터

```typescript
interface ProjectResults {
  /** 프로젝트 고유 식별자 */
  projectId: string;

  /** 프로젝트명 */
  projectName: string;

  /** 프로젝트 타입 */
  projectType: 'manual' | 'custom';

  /** 처리 완료 시각 (ISO 8601 형식) */
  completedAt: string;

  /** AI 추천 최상위 후보 ID */
  topRecommendation: string;

  /** 모든 더빙 후보 목록 */
  candidates: DubbingCandidate[];
}
```

**Validation Rules**:
- `projectId`: 필수, 비어있지 않음
- `projectName`: 필수, 1-100자
- `projectType`: 'manual' 또는 'custom'만 허용
- `completedAt`: 유효한 ISO 8601 날짜 문자열
- `topRecommendation`: candidates 배열에 존재하는 ID
- `candidates`: 최소 1개 이상의 후보 포함

**Relationships**:
- `topRecommendation` → `DubbingCandidate.id` (1:1)
- `candidates` → `DubbingCandidate[]` (1:N)

---

### 2. DubbingCandidate

개별 더빙 후보 데이터

```typescript
interface DubbingCandidate {
  /** 후보 고유 식별자 */
  id: string;

  /** 후보 표시 이름 */
  name: string;

  /** 오디오 파일 URL (CDN/서버) */
  audioUrl: string;

  /** 최종 생성된 스크립트 전문 */
  script: string;

  /** 타임스탬프 세그먼트 (자막용, 선택적) */
  timestamps?: TimestampSegment[];

  /** 평가 점수 */
  scores: EvaluationScores;

  /** AI 리뷰 요약 (최상위 후보만, 선택적) */
  aiReview?: string;
}
```

**Validation Rules**:
- `id`: 필수, 비어있지 않음, 프로젝트 내 고유
- `name`: 필수, 1-200자
- `audioUrl`: 필수, 유효한 URL 형식
- `script`: 필수, 1자 이상
- `timestamps`: 선택적, 제공 시 start < end 보장
- `scores`: 필수, EvaluationScores 타입
- `aiReview`: 선택적, 1-1000자

**Relationships**:
- `timestamps` → `TimestampSegment[]` (1:N, 선택적)
- `scores` → `EvaluationScores` (1:1)

---

### 3. EvaluationScores

더빙 품질 평가 점수

```typescript
interface EvaluationScores {
  /** 종합 점수 (0-100) */
  overall: number;

  /** 유사도 점수 (0-100, %) */
  similarity: number;

  /** 음질 점수 - Mean Opinion Score (0-5) */
  mos: number;

  /** 발음 정확도 - Word Error Rate (0-100, %) */
  wer: number;
}
```

**Validation Rules**:
- `overall`: 0 이상 100 이하 정수
- `similarity`: 0 이상 100 이하 정수
- `mos`: 0 이상 5 이하 실수 (소수점 첫째 자리)
- `wer`: 0 이상 100 이하 정수

**Business Logic**:
- `overall`: 종합 점수는 similarity, mos, wer의 가중 평균
  - 가중치: similarity(40%) + mos(30%) + wer(30%)
- 점수가 높을수록 품질이 우수함
- WER은 "낮을수록" 좋지만, 표시는 "정확도"로 변환 (100 - WER)

---

### 4. TimestampSegment

타임스탬프가 포함된 스크립트 세그먼트

```typescript
interface TimestampSegment {
  /** 세그먼트 시작 시간 (초 단위) */
  start: number;

  /** 세그먼트 종료 시간 (초 단위) */
  end: number;

  /** 세그먼트 텍스트 */
  text: string;
}
```

**Validation Rules**:
- `start`: 0 이상 실수
- `end`: start보다 큰 실수
- `text`: 필수, 1자 이상
- 세그먼트 순서: 이전 세그먼트의 end <= 현재 세그먼트의 start

**Use Cases**:
- SRT 자막 파일 생성
- VTT 자막 파일 생성
- JSON 타임스탬프 데이터 내보내기
- 오디오 플레이어 구간 표시 (미래 기능)

---

## State Management Entities

### 5. ResultsState (Zustand Store)

클라이언트 사이드 UI 상태

```typescript
interface ResultsState {
  /** 현재 선택된 후보 ID */
  selectedCandidateId: string | null;

  /** 현재 재생 중인 오디오 후보 ID */
  audioPlayingId: string | null;

  /** 오디오 현재 재생 시간 (초) */
  audioCurrentTime: number;

  /** 오디오 전체 길이 (초) */
  audioDuration: number;

  /** 테이블 정렬 컬럼 */
  sortColumn: SortableColumn | null;

  /** 테이블 정렬 방향 */
  sortDirection: 'asc' | 'desc';

  /** 선택된 오디오 파일 형식 */
  selectedAudioFormat: AudioFormat;

  /** 선택된 스크립트 파일 형식 */
  selectedScriptFormat: ScriptFormat;

  // Actions
  setSelectedCandidate: (id: string) => void;
  toggleAudio: (id: string) => void;
  updateAudioTime: (time: number, duration: number) => void;
  setSortConfig: (column: SortableColumn, direction: 'asc' | 'desc') => void;
  setAudioFormat: (format: AudioFormat) => void;
  setScriptFormat: (format: ScriptFormat) => void;
  reset: () => void;
}
```

**State Transitions**:

1. **후보 선택 플로우**:
   ```
   selectedCandidateId: null
   → (사용자가 후보 클릭)
   → selectedCandidateId: 'cand_001'
   → (내보내기 섹션 업데이트)
   ```

2. **오디오 재생 플로우**:
   ```
   audioPlayingId: null
   → (재생 버튼 클릭)
   → audioPlayingId: 'cand_001', audioCurrentTime: 0
   → (재생 중)
   → audioCurrentTime 증가
   → (일시정지/종료)
   → audioPlayingId: null
   ```

3. **정렬 플로우**:
   ```
   sortColumn: null, sortDirection: 'desc'
   → (컬럼 헤더 클릭)
   → sortColumn: 'overall', sortDirection: 'desc'
   → (같은 컬럼 재클릭)
   → sortDirection: 'asc'
   ```

---

## Type Definitions

### 6. Supporting Types

```typescript
/** 정렬 가능한 컬럼 타입 */
type SortableColumn = 'overall' | 'similarity' | 'mos' | 'wer';

/** 오디오 파일 형식 */
type AudioFormat = 'mp3-128' | 'mp3-320' | 'wav' | 'flac';

/** 스크립트 파일 형식 */
type ScriptFormat = 'txt' | 'srt' | 'vtt' | 'json';

/** 프로젝트 타입 */
type ProjectType = 'manual' | 'custom';

/** 정렬 방향 */
type SortDirection = 'asc' | 'desc';
```

### 7. API Response Types

#### GetProjectResultsResponse
```typescript
interface GetProjectResultsResponse {
  success: boolean;
  data: ProjectResults;
  error?: {
    code: string;
    message: string;
  };
}
```

#### ExportAudioResponse
```typescript
// Response: Binary blob
type ExportAudioResponse = Blob;
```

#### ExportScriptResponse
```typescript
// Response: Text/JSON content
type ExportScriptResponse = Blob;
```

---

## Mock Data Examples

### Example 1: Custom Dubbing Project

```typescript
const mockCustomProject: ProjectResults = {
  projectId: 'proj_custom_001',
  projectName: '애니메이션 더빙 프로젝트',
  projectType: 'custom',
  completedAt: '2025-01-30T14:30:00Z',
  topRecommendation: 'cand_001',
  candidates: [
    {
      id: 'cand_001',
      name: '번역 후보 1 - 높은 톤',
      audioUrl: 'https://cdn.example.com/audio/cand_001.mp3',
      script: '안녕하세요, 여러분! 오늘은 정말 멋진 날씨네요. 이 영상에서는 AI 더빙 기술에 대해 자세히 알아보겠습니다.',
      timestamps: [
        { start: 0, end: 2.5, text: '안녕하세요, 여러분!' },
        { start: 2.5, end: 5.0, text: '오늘은 정말 멋진 날씨네요.' },
        { start: 5.0, end: 9.5, text: '이 영상에서는 AI 더빙 기술에 대해 자세히 알아보겠습니다.' },
      ],
      scores: {
        overall: 92,
        similarity: 95,
        mos: 4.5,
        wer: 98,
      },
      aiReview: '원본의 리듬을 거의 완벽하게 재현했으며, 음질과 발음 모두 매우 우수하여 즉시 사용 가능한 수준입니다.',
    },
    {
      id: 'cand_002',
      name: '번역 후보 2 - 자연스러운 톤',
      audioUrl: 'https://cdn.example.com/audio/cand_002.mp3',
      script: '여러분 안녕하세요! 오늘 날씨가 참 좋네요. 이번 영상에서 AI 더빙에 대해 알아볼게요.',
      timestamps: [
        { start: 0, end: 2.0, text: '여러분 안녕하세요!' },
        { start: 2.0, end: 4.5, text: '오늘 날씨가 참 좋네요.' },
        { start: 4.5, end: 8.0, text: '이번 영상에서 AI 더빙에 대해 알아볼게요.' },
      ],
      scores: {
        overall: 88,
        similarity: 90,
        mos: 4.3,
        wer: 96,
      },
    },
  ],
};
```

### Example 2: Manual Dubbing Project (Single Candidate)

```typescript
const mockManualProject: ProjectResults = {
  projectId: 'proj_manual_001',
  projectName: '프레젠테이션 영상 더빙',
  projectType: 'manual',
  completedAt: '2025-01-30T10:15:00Z',
  topRecommendation: 'cand_auto',
  candidates: [
    {
      id: 'cand_auto',
      name: '자동 생성 결과',
      audioUrl: 'https://cdn.example.com/audio/manual_001.mp3',
      script: 'Good morning everyone. Today we will discuss the latest trends in artificial intelligence.',
      scores: {
        overall: 85,
        similarity: 88,
        mos: 4.0,
        wer: 94,
      },
      aiReview: '전반적으로 우수한 품질입니다. 약간의 억양 차이가 있지만 실용적인 수준입니다.',
    },
  ],
};
```

---

## Data Flow Diagram

```
┌─────────────────┐
│  Backend API    │
│  /api/projects/ │
│  {id}/results   │
└────────┬────────┘
         │
         │ HTTP GET
         ▼
┌─────────────────────┐
│  React Query Cache  │
│  queryKey:          │
│  ['projectResults', │
│   projectId]        │
└────────┬────────────┘
         │
         │ data
         ▼
┌─────────────────────┐
│  ResultsPage        │
│  Component          │
└────────┬────────────┘
         │
         ├─────────────────────┐
         │                     │
         ▼                     ▼
┌──────────────────┐  ┌──────────────────┐
│ TopRecommendation│  │ ComparisonTable  │
│ (display top)    │  │ (display all)    │
└──────────────────┘  └────────┬─────────┘
                               │
                               │ selection
                               ▼
                      ┌─────────────────┐
                      │  Zustand Store  │
                      │  selectedId     │
                      └────────┬────────┘
                               │
                               ▼
                      ┌─────────────────┐
                      │  ExportSection  │
                      │  (download)     │
                      └─────────────────┘
```

---

## Validation Schema (Zod)

```typescript
import { z } from 'zod';

export const TimestampSegmentSchema = z.object({
  start: z.number().min(0),
  end: z.number(),
  text: z.string().min(1),
}).refine((data) => data.end > data.start, {
  message: 'end must be greater than start',
});

export const EvaluationScoresSchema = z.object({
  overall: z.number().int().min(0).max(100),
  similarity: z.number().int().min(0).max(100),
  mos: z.number().min(0).max(5),
  wer: z.number().int().min(0).max(100),
});

export const DubbingCandidateSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(200),
  audioUrl: z.string().url(),
  script: z.string().min(1),
  timestamps: z.array(TimestampSegmentSchema).optional(),
  scores: EvaluationScoresSchema,
  aiReview: z.string().min(1).max(1000).optional(),
});

export const ProjectResultsSchema = z.object({
  projectId: z.string().min(1),
  projectName: z.string().min(1).max(100),
  projectType: z.enum(['manual', 'custom']),
  completedAt: z.string().datetime(),
  topRecommendation: z.string().min(1),
  candidates: z.array(DubbingCandidateSchema).min(1),
}).refine((data) => {
  return data.candidates.some((c) => c.id === data.topRecommendation);
}, {
  message: 'topRecommendation must match a candidate ID',
});
```

---

## Index and Query Optimization

### Backend Database Indexes (권장사항)

```sql
-- 프로젝트 결과 조회 최적화
CREATE INDEX idx_project_results_project_id ON project_results(project_id);
CREATE INDEX idx_project_results_completed_at ON project_results(completed_at DESC);

-- 후보 조회 최적화
CREATE INDEX idx_candidates_project_id ON dubbing_candidates(project_id);
CREATE INDEX idx_candidates_overall_score ON dubbing_candidates(overall_score DESC);
```

### Frontend Query Keys

```typescript
// React Query 캐시 키 구조
const queryKeys = {
  projectResults: (projectId: string) => ['projectResults', projectId] as const,
  candidateAudio: (candidateId: string) => ['candidateAudio', candidateId] as const,
};
```

---

## Summary

### Entity Relationships
- 1 ProjectResults : N DubbingCandidate
- 1 DubbingCandidate : N TimestampSegment (optional)
- 1 DubbingCandidate : 1 EvaluationScores

### Key Constraints
- 모든 ID는 고유해야 함
- topRecommendation은 candidates에 존재해야 함
- 타임스탬프는 순차적이어야 함 (start_n <= end_n < start_n+1)
- 평가 점수는 정의된 범위 내에 있어야 함

### State Management
- **Server State**: React Query (프로젝트 결과 데이터)
- **UI State**: Zustand (선택, 재생, 정렬, 형식)
- **Derived State**: useMemo (정렬된 후보, 파일명)

이 데이터 모델은 프론트엔드 구현의 기반이 되며, 백엔드 API 계약의 기준이 됩니다.
