# Quickstart: AI 더빙 결과 확인 페이지

**Feature**: 4-results-page
**Date**: 2025-01-30

## Overview

이 가이드는 AI 더빙 결과 확인 페이지를 빠르게 시작하고 구현하기 위한 단계별 안내서입니다.

---

## Prerequisites

### 필수 사항
- ✅ Node.js 18+ 설치
- ✅ 프로젝트 메인 브랜치 최신 상태
- ✅ 필요한 의존성 설치 완료

### 확인 사항
```bash
# Node 버전 확인
node --version  # v18.0.0 이상

# 프로젝트 루트에서
npm install

# 기존 의존성 확인
npm list react react-dom @tanstack/react-query zustand
```

---

## Step 1: 브랜치 체크아웃

```bash
# 4-results-page 브랜치로 이동
git checkout 4-results-page

# 최신 변경사항 확인
git pull origin 4-results-page

# 브랜치 확인
git branch  # * 4-results-page
```

---

## Step 2: 의존성 설치

### 새로운 패키지 설치
```bash
# 오디오 플레이어 라이브러리
npm install wavesurfer.js@^7.7.0

# 파일 다운로드 라이브러리 (이미 설치되어 있을 수 있음)
npm install file-saver
npm install -D @types/file-saver
```

### 설치 확인
```bash
npm list wavesurfer.js file-saver
```

---

## Step 3: 디렉토리 구조 생성

```bash
# features 디렉토리 생성
mkdir -p src/features/results/{pages,components,hooks,stores,types,utils,mocks}

# 생성 확인
ls -la src/features/results/
```

예상 디렉토리 구조:
```
src/features/results/
├── pages/
├── components/
├── hooks/
├── stores/
├── types/
├── utils/
└── mocks/
```

---

## Step 4: 타입 정의 생성

**파일**: `src/features/results/types/results.types.ts`

```typescript
export interface ProjectResults {
  projectId: string;
  projectName: string;
  projectType: 'manual' | 'custom';
  completedAt: string;
  topRecommendation: string;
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
  overall: number;
  similarity: number;
  mos: number;
  wer: number;
}

export interface TimestampSegment {
  start: number;
  end: number;
  text: string;
}

export type AudioFormat = 'mp3-128' | 'mp3-320' | 'wav' | 'flac';
export type ScriptFormat = 'txt' | 'srt' | 'vtt' | 'json';
export type SortableColumn = 'overall' | 'similarity' | 'mos' | 'wer';
export type SortDirection = 'asc' | 'desc';
```

---

## Step 5: Mock 데이터 생성

**파일**: `src/features/results/mocks/resultsData.ts`

```typescript
import type { ProjectResults } from '../types/results.types';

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
      audioUrl: '/mock/audio1.mp3', // public 폴더에 샘플 오디오 추가
      script: '안녕하세요, 여러분! 오늘은 정말 멋진 날씨네요. 이 영상에서는 AI 더빙 기술에 대해 자세히 알아보겠습니다. 최신 기술을 활용하면 원본 화자의 감정과 억양을 거의 완벽하게 재현할 수 있습니다.',
      scores: {
        overall: 92,
        similarity: 95,
        mos: 4.5,
        wer: 98,
      },
      aiReview: '원본의 리듬을 거의 완벽하게 재현했으며, 음질과 발음 모두 매우 우수하여 즉시 사용 가능한 수준입니다.',
      timestamps: [
        { start: 0, end: 2.5, text: '안녕하세요, 여러분!' },
        { start: 2.5, end: 5.0, text: '오늘은 정말 멋진 날씨네요.' },
        { start: 5.0, end: 9.5, text: '이 영상에서는 AI 더빙 기술에 대해 자세히 알아보겠습니다.' },
      ],
    },
    {
      id: 'cand_002',
      name: '번역 후보 2 - 자연스러운 톤',
      audioUrl: '/mock/audio2.mp3',
      script: '여러분 안녕하세요! 오늘 날씨가 참 좋네요. 이번 영상에서 AI 더빙에 대해 알아볼게요.',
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

---

## Step 6: Zustand Store 생성

**파일**: `src/features/results/stores/resultsStore.ts`

```typescript
import { create } from 'zustand';
import type { SortableColumn, SortDirection, AudioFormat, ScriptFormat } from '../types/results.types';

interface ResultsState {
  selectedCandidateId: string | null;
  audioPlayingId: string | null;
  audioCurrentTime: number;
  audioDuration: number;
  sortColumn: SortableColumn | null;
  sortDirection: SortDirection;
  selectedAudioFormat: AudioFormat;
  selectedScriptFormat: ScriptFormat;

  setSelectedCandidate: (id: string) => void;
  toggleAudio: (id: string) => void;
  updateAudioTime: (time: number, duration: number) => void;
  setSortConfig: (column: SortableColumn, direction: SortDirection) => void;
  setAudioFormat: (format: AudioFormat) => void;
  setScriptFormat: (format: ScriptFormat) => void;
  reset: () => void;
}

export const useResultsStore = create<ResultsState>((set) => ({
  selectedCandidateId: null,
  audioPlayingId: null,
  audioCurrentTime: 0,
  audioDuration: 0,
  sortColumn: null,
  sortDirection: 'desc',
  selectedAudioFormat: 'mp3-320',
  selectedScriptFormat: 'txt',

  setSelectedCandidate: (id) => set({ selectedCandidateId: id }),

  toggleAudio: (id) => set((state) => ({
    audioPlayingId: state.audioPlayingId === id ? null : id,
  })),

  updateAudioTime: (time, duration) => set({
    audioCurrentTime: time,
    audioDuration: duration,
  }),

  setSortConfig: (column, direction) => set({
    sortColumn: column,
    sortDirection: direction,
  }),

  setAudioFormat: (format) => set({ selectedAudioFormat: format }),

  setScriptFormat: (format) => set({ selectedScriptFormat: format }),

  reset: () => set({
    selectedCandidateId: null,
    audioPlayingId: null,
    audioCurrentTime: 0,
    audioDuration: 0,
    sortColumn: null,
    sortDirection: 'desc',
    selectedAudioFormat: 'mp3-320',
    selectedScriptFormat: 'txt',
  }),
}));
```

---

## Step 7: Figma 컴포넌트 이전

### 복사할 파일
```bash
# Figma.bak에서 results 컴포넌트 복사
cp src/styles/ON-AIR_Figma.bak/src/components/ProjectResults.tsx \
   src/features/results/pages/ResultsPage.tsx

cp src/styles/ON-AIR_Figma.bak/src/components/results/TopRecommendation.tsx \
   src/features/results/components/TopRecommendation.tsx

cp src/styles/ON-AIR_Figma.bak/src/components/results/ComparisonTable.tsx \
   src/features/results/components/ComparisonTable.tsx

cp src/styles/ON-AIR_Figma.bak/src/components/results/ExportSection.tsx \
   src/features/results/components/ExportSection.tsx
```

### 수정 사항
각 파일에서:
1. Import 경로 수정 (Figma → features)
2. Mock 데이터 제거
3. Props 타입을 results.types.ts에서 import
4. Store 연동 추가

---

## Step 8: 기본 페이지 설정

**파일**: `src/features/results/pages/ResultsPage.tsx`

```typescript
import { useParams } from 'react-router-dom';
import { mockProjectResults } from '../mocks/resultsData';
import { TopRecommendation } from '../components/TopRecommendation';
import { ComparisonTable } from '../components/ComparisonTable';
import { ExportSection } from '../components/ExportSection';
import { useResultsStore } from '../stores/resultsStore';

export function ResultsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const { selectedCandidateId, setSelectedCandidate } = useResultsStore();

  // TODO: Replace with React Query
  const data = mockProjectResults;

  const topCandidate = data.candidates.find(
    (c) => c.id === data.topRecommendation
  );

  const selectedCandidate = data.candidates.find(
    (c) => c.id === selectedCandidateId
  ) || data.candidates[0];

  return (
    <div className="min-h-screen bg-[#141414]">
      {/* Header */}
      <div className="border-b border-[#2A2A2A] bg-[#1A1A1A]">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <h1 className="text-3xl text-[#E0E0E0]">
            프로젝트 결과: {data.projectName}
          </h1>
          <p className="text-[#A0A0A0] mt-1">
            AI 더빙 완료 - 최종 결과물을 확인하세요
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-8 py-8">
        {topCandidate && (
          <TopRecommendation isDark={true} result={topCandidate} />
        )}

        <ComparisonTable
          isDark={true}
          candidates={data.candidates}
          selectedId={selectedCandidateId || data.candidates[0].id}
          onSelect={setSelectedCandidate}
        />

        <ExportSection
          isDark={true}
          selectedCandidateName={selectedCandidate.name}
        />
      </div>
    </div>
  );
}
```

---

## Step 9: 라우팅 설정

**파일**: `src/App.tsx` (기존 파일 수정)

```typescript
import { ResultsPage } from '@/features/results/pages/ResultsPage';

// 기존 라우트에 추가
<Route path="/projects/:projectId/results" element={<ResultsPage />} />
```

---

## Step 10: 개발 서버 실행

```bash
# 개발 서버 시작
npm run dev

# 브라우저에서 확인
# http://localhost:5173/projects/proj_001/results
```

---

## Step 11: 기능 검증

### 체크리스트

#### 페이지 렌더링
- [ ] 프로젝트 헤더 표시
- [ ] 최상위 결과 섹션 표시
- [ ] 비교 테이블 표시
- [ ] 내보내기 섹션 표시

#### 최상위 결과
- [ ] 오디오 플레이어 렌더링
- [ ] 종합 점수 표시
- [ ] 세부 평가 지표 표시 (유사도, MOS, WER)
- [ ] 스크립트 텍스트 표시
- [ ] AI 리뷰 요약 표시

#### 비교 테이블
- [ ] 모든 후보 행 표시
- [ ] 라디오 버튼 선택 가능
- [ ] 컬럼 헤더 클릭 시 정렬 작동
- [ ] 선택된 행 강조 표시

#### 내보내기
- [ ] 선택된 후보명 표시
- [ ] 오디오 형식 드롭다운 작동
- [ ] 스크립트 형식 드롭다운 작동

---

## Step 12: 다음 단계

### Phase 2: 오디오 플레이어 구현
```bash
# AudioPlayer 컴포넌트 생성
touch src/features/results/components/AudioPlayer.tsx

# useAudioPlayer 훅 생성
touch src/features/results/hooks/useAudioPlayer.ts
```

### Phase 3: 파일 다운로드 구현
```bash
# exportHelpers 유틸리티 생성
touch src/features/results/utils/exportHelpers.ts

# useFileExport 훅 생성
touch src/features/results/hooks/useFileExport.ts
```

### Phase 4: React Query 통합
```bash
# API 서비스 생성
mkdir -p src/features/results/api
touch src/features/results/api/resultsAPI.ts

# useResultsData 훅 생성
touch src/features/results/hooks/useResultsData.ts
```

---

## Troubleshooting

### 문제 1: WaveSurfer 타입 오류
```bash
# 타입 정의 설치
npm install -D @types/wavesurfer.js
```

### 문제 2: UI 컴포넌트 없음
```bash
# shadcn/ui 컴포넌트 확인
ls src/shared/components/ui/

# 필요한 컴포넌트 설치
npx shadcn-ui@latest add button card table progress
```

### 문제 3: 오디오 파일 404
```bash
# public 폴더에 샘플 오디오 추가
mkdir -p public/mock
# 샘플 MP3 파일을 public/mock/audio1.mp3로 복사
```

### 문제 4: 라우팅 안 됨
```typescript
// React Router 설정 확인
// App.tsx에서 BrowserRouter 사용 확인
import { BrowserRouter } from 'react-router-dom';

<BrowserRouter>
  <Routes>
    {/* ... */}
  </Routes>
</BrowserRouter>
```

---

## Quick Reference

### 주요 명령어
```bash
# 개발 서버
npm run dev

# 빌드
npm run build

# 타입 체크
npm run type-check

# 린트
npm run lint
```

### 주요 파일 경로
```
src/features/results/
├── pages/ResultsPage.tsx              # 메인 페이지
├── types/results.types.ts             # 타입 정의
├── stores/resultsStore.ts             # Zustand store
├── mocks/resultsData.ts               # Mock 데이터
└── components/
    ├── TopRecommendation.tsx          # 최상위 결과
    ├── ComparisonTable.tsx            # 비교 테이블
    └── ExportSection.tsx              # 내보내기
```

### 유용한 링크
- [WaveSurfer.js Docs](https://wavesurfer.xyz/)
- [Zustand Docs](https://zustand-demo.pmnd.rs/)
- [TanStack Query Docs](https://tanstack.com/query/latest)
- [shadcn/ui Docs](https://ui.shadcn.com/)

---

## Summary

이 Quickstart 가이드를 따라 다음을 완료했습니다:

1. ✅ 브랜치 체크아웃 및 의존성 설치
2. ✅ 디렉토리 구조 생성
3. ✅ 타입 정의 및 Mock 데이터 준비
4. ✅ Zustand Store 설정
5. ✅ Figma 컴포넌트 이전
6. ✅ 기본 페이지 구현
7. ✅ 라우팅 설정
8. ✅ 개발 서버 실행 및 검증

**다음 단계**: [plan.md](./plan.md)의 Phase 2부터 진행하세요!

---

**마지막 업데이트**: 2025-01-30
**작성자**: ON-AIR Team
