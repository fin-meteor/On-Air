# Research: AI 더빙 결과 확인 페이지

**Feature**: 4-results-page
**Date**: 2025-01-30

## Research Overview

이 문서는 AI 더빙 결과 확인 페이지 구현을 위한 기술 조사 및 의사결정 내역을 담고 있습니다.

## 1. Audio Player Library Selection

### Decision: WaveSurfer.js v7

### Rationale
1. **Waveform Visualization**: 오디오 파형을 시각적으로 표시하여 사용자 경험 향상
2. **React Integration**: React hooks 및 컴포넌트와 쉽게 통합 가능
3. **Customization**: 색상, 높이, 진행률 표시 등 완전한 커스터마이징 지원
4. **Performance**: Web Audio API 기반으로 성능 우수
5. **Bundle Size**: ~70KB (gzipped) - 합리적인 크기
6. **Active Maintenance**: 활발한 개발 및 커뮤니티 지원

### Alternatives Considered

#### Option A: HTML5 Audio만 사용
- **장점**: 추가 의존성 없음, 가벼움
- **단점**: Waveform 시각화 불가, UI 커스터마이징 제한적
- **결론**: UX 요구사항 미충족

#### Option B: Howler.js
- **장점**: 가볍고 크로스 브라우저 호환성 우수
- **단점**: Waveform 시각화 없음, 별도 라이브러리 필요
- **결론**: WaveSurfer가 올인원 솔루션 제공

#### Option C: Tone.js
- **장점**: 강력한 오디오 처리 기능
- **단점**: 무겁고(~200KB), 오버스펙, 학습 곡선 높음
- **결론**: 재생만 필요한 경우 과도함

### Implementation Considerations
```typescript
// Basic WaveSurfer setup
import WaveSurfer from 'wavesurfer.js';

const wavesurfer = WaveSurfer.create({
  container: '#waveform',
  waveColor: '#00AEEF',
  progressColor: '#0088CC',
  height: 64,
  barWidth: 2,
  barGap: 1,
  responsive: true,
});

wavesurfer.load(audioUrl);
```

---

## 2. File Export Strategy

### Decision: Client-Side Export with file-saver

### Rationale
1. **Immediate Download**: 서버 왕복 없이 즉시 다운로드 가능
2. **Server Load**: 백엔드 부하 감소
3. **Offline Capability**: 데이터가 클라이언트에 있으면 오프라인 다운로드 가능
4. **Flexibility**: 형식 변환 로직을 프론트엔드에서 완전히 제어
5. **Cost**: CDN 대역폭 비용 절감

### Alternatives Considered

#### Option A: Server-Side Export
- **장점**: 서버에서 전문적인 변환 가능, 클라이언트 부하 없음
- **단점**: 추가 API 필요, 서버 부하 증가, 대기 시간 발생
- **결론**: 간단한 형식 변환은 클라이언트로 충분

#### Option B: Hybrid Approach
- **장점**: 오디오는 서버, 스크립트는 클라이언트
- **단점**: 일관성 부족, 복잡성 증가
- **결론**: 단일 전략 유지가 더 명확

### Script Format Conversion

#### TXT Format
```typescript
// 단순 텍스트 출력
const textContent = script;
const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
FileSaver.saveAs(blob, filename);
```

#### SRT Format (SubRip)
```typescript
// 자막 형식 (1부터 시작하는 인덱스, 타임스탬프, 텍스트)
function convertToSRT(timestamps: TimestampSegment[]): string {
  return timestamps.map((seg, idx) => {
    const start = formatTime(seg.start); // 00:00:00,000
    const end = formatTime(seg.end);
    return `${idx + 1}\n${start} --> ${end}\n${seg.text}\n`;
  }).join('\n');
}
```

#### VTT Format (WebVTT)
```typescript
// 웹 자막 표준
function convertToVTT(timestamps: TimestampSegment[]): string {
  return 'WEBVTT\n\n' + timestamps.map((seg, idx) => {
    const start = formatTime(seg.start); // 00:00:00.000
    const end = formatTime(seg.end);
    return `${idx + 1}\n${start} --> ${end}\n${seg.text}`;
  }).join('\n\n');
}
```

#### JSON Format
```typescript
// 구조화된 데이터
const jsonData = {
  fullScript: script,
  segments: timestamps,
  metadata: {
    projectId,
    candidateId,
    exportedAt: new Date().toISOString(),
  },
};
const blob = new Blob([JSON.stringify(jsonData, null, 2)], {
  type: 'application/json',
});
```

### Audio Format Handling
- **서버 제공**: 오디오 형식 변환은 서버에서 수행 (FFmpeg 등)
- **클라이언트 역할**: URL 기반 다운로드만 처리
- **이유**: 오디오 인코딩은 클라이언트에서 비효율적

---

## 3. Table Sorting Strategy

### Decision: Client-Side Sorting with useMemo

### Rationale
1. **Data Size**: 일반적으로 후보 10개 미만, 최대 50개 예상
2. **Instant Feedback**: 서버 왕복 없이 즉시 반응
3. **Simplicity**: 추가 API 불필요
4. **Performance**: useMemo로 최적화 시 성능 문제 없음

### Implementation
```typescript
const sortedCandidates = useMemo(() => {
  if (!sortColumn) return candidates;

  return [...candidates].sort((a, b) => {
    const aVal = a[sortColumn];
    const bVal = b[sortColumn];

    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
    }

    return 0;
  });
}, [candidates, sortColumn, sortDirection]);
```

### Alternatives Considered

#### Option A: Server-Side Sorting
- **사용 사례**: 후보 100개 초과 시
- **장점**: 클라이언트 부하 없음, 페이지네이션과 결합 가능
- **단점**: 현재 불필요, API 복잡도 증가

#### Option B: Virtual Scrolling (react-window)
- **사용 사례**: 후보 1000개 이상 시
- **장점**: 대량 데이터 처리 가능
- **단점**: 현재 과도한 최적화, 번들 크기 증가

---

## 4. State Management Architecture

### Decision: Zustand (Local State) + React Query (Server State)

### Rationale

#### Zustand for UI State
1. **Lightweight**: Redux보다 훨씬 가벼움 (~3KB)
2. **Simple API**: Boilerplate 최소화
3. **TypeScript**: 완전한 타입 지원
4. **Performance**: 선택적 구독으로 불필요한 리렌더 방지
5. **Already Used**: 프로젝트에서 이미 사용 중

**관리 대상**:
- 선택된 후보 ID
- 오디오 재생 상태
- 테이블 정렬 설정
- 파일 형식 선택

#### React Query for Server State
1. **Caching**: 자동 캐싱 및 재검증
2. **Loading States**: 로딩/에러 상태 자동 관리
3. **Refetching**: 백그라운드 리페칭
4. **Optimistic Updates**: 낙관적 업데이트 지원
5. **Already Used**: 프로젝트에서 이미 사용 중

**관리 대상**:
- 프로젝트 결과 데이터
- 오디오 파일 URL

### Alternatives Considered

#### Option A: 모든 상태를 Zustand로
- **단점**: 서버 캐싱, 리페칭 로직 직접 구현 필요
- **결론**: React Query가 이미 해결한 문제를 재발명

#### Option B: Redux Toolkit + RTK Query
- **장점**: 강력한 기능, 대규모 앱에 적합
- **단점**: Boilerplate 많음, 학습 곡선, 현재 앱 규모에 과도
- **결론**: Zustand + React Query 조합이 더 간결

---

## 5. Accessibility Implementation

### Decision: WCAG 2.1 AA Compliance

### Key Requirements

#### 1. Keyboard Navigation
```typescript
// 전역 키보드 이벤트
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement) return;

    switch (e.key) {
      case ' ': // Space
        e.preventDefault();
        toggleAudio();
        break;
      case 'ArrowUp':
      case 'ArrowDown':
        // 테이블 행 이동
        break;
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, []);
```

#### 2. ARIA Labels
```tsx
// 오디오 플레이어
<button
  aria-label={`${candidateName} ${isPlaying ? '일시정지' : '재생'}`}
  aria-pressed={isPlaying}
  onClick={togglePlay}
>

// 진행률 바
<div
  role="progressbar"
  aria-valuemin={0}
  aria-valuemax={100}
  aria-valuenow={score}
  aria-label={`${metricName} ${score}점`}
>

// 정렬 가능한 테이블 헤더
<th
  aria-sort={sortColumn === 'overall' ? sortDirection : 'none'}
  onClick={() => handleSort('overall')}
>
```

#### 3. Focus Management
- 페이지 로드 시 `<h1>` 또는 Skip Link로 포커스
- 모달 열릴 때 첫 번째 포커스 가능 요소로 이동
- 모달 닫힐 때 트리거 요소로 포커스 복귀

#### 4. Color Contrast
- 다크 모드: 텍스트 #E0E0E0 on 배경 #1A1A1A (대비율 12.63:1)
- 라이트 모드: 텍스트 #000000 on 배경 #FFFFFF (대비율 21:1)
- Accent Color #00AEEF: 충분한 대비 유지

### Testing Tools
- axe DevTools (자동 접근성 테스트)
- NVDA/JAWS (스크린 리더 테스트)
- Keyboard Navigation Manual Test

---

## 6. Performance Optimization Strategies

### Decision: Multi-Level Optimization

#### 1. Component Memoization
```typescript
// 컴포넌트 메모이제이션
export const TopRecommendation = React.memo(({ result, isDark }) => {
  // ...
}, (prevProps, nextProps) => {
  return prevProps.result.id === nextProps.result.id &&
         prevProps.isDark === nextProps.isDark;
});

export const ComparisonTable = React.memo(({ candidates, selectedId }) => {
  // ...
});
```

#### 2. Computed Value Memoization
```typescript
// 정렬된 데이터 메모이제이션
const sortedCandidates = useMemo(() => {
  return sortCandidates(candidates, sortColumn, sortDirection);
}, [candidates, sortColumn, sortDirection]);

// 파일명 메모이제이션
const filename = useMemo(() => {
  return generateFilename(projectName, candidateName, format);
}, [projectName, candidateName, format]);
```

#### 3. Lazy Loading
```typescript
// WaveSurfer 지연 초기화 (재생 버튼 클릭 시)
const initWaveSurfer = useCallback(() => {
  if (!wavesurferRef.current && containerRef.current) {
    wavesurferRef.current = WaveSurfer.create({
      container: containerRef.current,
      // ...
    });
  }
}, []);

// 이미지 지연 로딩
<img loading="lazy" src={thumbnail} alt={title} />
```

#### 4. Data Prefetching
```typescript
// 상위 3개 후보 오디오 프리페치
useEffect(() => {
  const topCandidates = candidates.slice(0, 3);
  topCandidates.forEach((candidate) => {
    const audio = new Audio(candidate.audioUrl);
    audio.preload = 'metadata';
  });
}, [candidates]);
```

### Performance Targets
- **Initial Load**: 2초 이내 (텍스트 데이터 렌더링)
- **Audio Play**: 500ms 이내 (재생 시작)
- **Table Sort**: 100ms 이내 (100개 후보 기준)
- **Download**: 1초 이내 (다운로드 대화상자 표시)

---

## 7. Error Handling Strategy

### Decision: Layered Error Handling

#### Layer 1: Network Errors (React Query)
```typescript
const { data, error, isLoading } = useQuery({
  queryKey: ['projectResults', projectId],
  queryFn: () => resultsAPI.getProjectResults(projectId),
  retry: 3,
  retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  onError: (error) => {
    toast.error('결과를 불러오는데 실패했습니다.');
  },
});
```

#### Layer 2: Audio Playback Errors
```typescript
const handleAudioError = (e: Event) => {
  const audio = e.target as HTMLAudioElement;
  const error = audio.error;

  switch (error?.code) {
    case MediaError.MEDIA_ERR_ABORTED:
      toast.error('재생이 중단되었습니다.');
      break;
    case MediaError.MEDIA_ERR_NETWORK:
      toast.error('네트워크 오류로 재생할 수 없습니다.');
      break;
    case MediaError.MEDIA_ERR_DECODE:
      toast.error('오디오 파일이 손상되었습니다.');
      break;
    case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
      toast.error('지원하지 않는 오디오 형식입니다.');
      break;
  }
};
```

#### Layer 3: Download Errors
```typescript
const handleDownloadError = (error: Error) => {
  if (error.message.includes('network')) {
    toast.error('네트워크 오류로 다운로드에 실패했습니다. 다시 시도해주세요.');
  } else if (error.message.includes('quota')) {
    toast.error('저장 공간이 부족합니다.');
  } else {
    toast.error('다운로드 중 오류가 발생했습니다.');
  }
};
```

#### Layer 4: Fallbacks
- 오디오 재생 실패 → 다운로드 버튼으로 대체
- 타임스탬프 없음 → 전체 스크립트로 단일 세그먼트
- 평가 지표 누락 → "데이터 없음" 표시

---

## 8. Browser Compatibility

### Target Browsers
- Chrome/Edge (Chromium) 90+
- Firefox 88+
- Safari 14+

### Key Compatibility Considerations

#### Audio Codecs
- **MP3**: 모든 브라우저 지원 (기본 형식)
- **WAV**: 모든 브라우저 지원
- **FLAC**: Chrome 90+, Edge 90+, Safari 14.1+

#### Web Audio API
- WaveSurfer.js 요구사항: Chrome 90+, Firefox 88+, Safari 14+

#### File Download
- file-saver 라이브러리가 모든 주요 브라우저 지원

#### Fallbacks
```typescript
// Web Audio API 미지원 시 폴백
if (!window.AudioContext && !window.webkitAudioContext) {
  // HTML5 Audio만 사용 (waveform 없음)
}

// File download API 미지원 시
if (!window.Blob || !window.URL) {
  // 서버 사이드 다운로드로 폴백
}
```

---

## 9. Testing Approach

### Unit Tests (Vitest)
```typescript
// 형식 변환 함수
describe('convertToSRT', () => {
  it('should convert timestamps to SRT format', () => {
    const timestamps = [
      { start: 0, end: 2.5, text: 'Hello' },
      { start: 2.5, end: 5.0, text: 'World' },
    ];
    const srt = convertToSRT(timestamps);
    expect(srt).toContain('1\n00:00:00,000 --> 00:00:02,500\nHello');
  });
});

// 정렬 로직
describe('sortCandidates', () => {
  it('should sort by overall score descending', () => {
    const sorted = sortCandidates(candidates, 'overall', 'desc');
    expect(sorted[0].scores.overall).toBeGreaterThan(sorted[1].scores.overall);
  });
});
```

### Component Tests (React Testing Library)
```typescript
describe('TopRecommendation', () => {
  it('should render audio player and metrics', () => {
    render(<TopRecommendation result={mockResult} isDark={true} />);
    expect(screen.getByRole('button', { name: /재생/i })).toBeInTheDocument();
    expect(screen.getByText(/종합 점수/i)).toBeInTheDocument();
  });

  it('should play audio on button click', async () => {
    render(<TopRecommendation result={mockResult} isDark={true} />);
    const playButton = screen.getByRole('button', { name: /재생/i });
    await userEvent.click(playButton);
    // Assert audio is playing
  });
});
```

### Accessibility Tests (axe-core)
```typescript
import { axe } from 'jest-axe';

it('should have no accessibility violations', async () => {
  const { container } = render(<ResultsPage />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

---

## Summary

이 조사를 통해 다음 기술 스택과 전략이 결정되었습니다:

### Technology Stack
- **Audio Player**: WaveSurfer.js v7
- **File Export**: file-saver
- **State Management**: Zustand (UI) + React Query (Server)
- **Testing**: Vitest + React Testing Library + axe-core

### Key Strategies
1. **Client-Side First**: 스크립트 형식 변환, 테이블 정렬
2. **Performance**: Memoization, Lazy Loading, Prefetching
3. **Accessibility**: WCAG 2.1 AA 준수, 키보드 네비게이션
4. **Error Handling**: 계층별 에러 처리 및 폴백

### Risk Mitigation
- 브라우저 호환성: 폴백 제공
- 대용량 파일: Blob URL 즉시 해제
- 타임스탬프 부재: 단일 세그먼트 폴백
- 오디오 재생 실패: 다운로드 대체

이 결정들은 사용자 경험, 성능, 유지보수성, 접근성 사이의 균형을 고려하여 내려졌습니다.
