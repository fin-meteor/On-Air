# Task Breakdown: 매뉴얼 더빙 기능

**Feature**: 2-manual-dubbing-feature  
**Timeline**: 4일 예상  
**Priority**: P1 (핵심 기능)

## Git Commit Convention

프로젝트 전체에 적용되는 커밋 메시지 규칙:

```
[FE]<타입>(<스코프>): <주제>

본문 내용 (선택)

🤖 Generated with [Claude Code](https://claude.ai/code)

Co-Authored-By: Claude <noreply@anthropic.com>
```

### 타입 (Type)
- `feat`: 새로운 기능 추가
- `fix`: 버그 수정  
- `refactor`: 코드 리팩토링
- `style`: UI/UX 개선
- `test`: 테스트 코드 추가/수정
- `chore`: 의존성 설치, 설정 변경

### 스코프 (Scope)
- `manual-dubbing`: 매뉴얼 더빙 관련
- `upload`: 파일 업로드 관련
- `websocket`: 실시간 통신 관련
- `ui`: UI 컴포넌트 관련

---

## Phase 1: 파일 업로드 기능 구현

### Task 1.1: 의존성 설치 및 타입 정의 [P1]

**시간**: 30분  
**커밋**: `[FE]chore(manual-dubbing): 매뉴얼 더빙 의존성 설치`

```bash
npm install react-dropzone file-saver react-select mime-types
npm install -D @types/mime-types
```

**체크리스트**:
- [ ] react-dropzone 설치
- [ ] file-saver 설치  
- [ ] react-select 설치
- [ ] mime-types 및 타입 설치
- [ ] package.json 확인

### Task 1.2: 타입 정의 생성 [P1]

**시간**: 45분  
**커밋**: `[FE]feat(manual-dubbing): 핵심 타입 정의 추가`

**파일**: `src/features/manual-dubbing/types/manualDubbing.types.ts`

```typescript
// 주요 타입들
export interface UploadedFile {
  fileId: string;
  originalName: string;
  size: number;
  format: string;
  duration?: number;
  uploadPath: string;
}

export interface DubbingJob {
  jobId: string;
  fileId: string;
  targetLanguage: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  createdAt: string;
  completedAt?: string;
  errorMessage?: string;
}

export interface ProcessingStage {
  stage: 'stt' | 'translation' | 'tts' | 'quality';
  progress: number;
  detailMessage: string;
  error?: string;
}

export interface QualityMetrics {
  mos: number;      // Mean Opinion Score
  accuracy: number; // 정확도 %
  similarity: number; // 유사도 %
}
```

**체크리스트**:
- [ ] 모든 인터페이스 정의
- [ ] export 확인
- [ ] TypeScript 컴파일 테스트

### Task 1.3: 파일 검증 유틸리티 생성 [P1]

**시간**: 30분  
**커밋**: `[FE]feat(upload): 파일 검증 로직 구현`

**파일**: `src/features/manual-dubbing/utils/fileValidation.ts`

```typescript
export const SUPPORTED_FORMATS = ['audio/mp3', 'audio/wav', 'video/mp4'];
export const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

export const validateFile = (file: File) => {
  // 형식 검증
  // 크기 검증  
  // 반환: { isValid: boolean, error?: string }
}
```

**체크리스트**:
- [ ] 파일 형식 검증
- [ ] 파일 크기 검증
- [ ] 에러 메시지 정의
- [ ] 유닛 테스트 작성

### Task 1.4: FileUploadZone 컴포넌트 생성 [P1]

**시간**: 2시간  
**커밋**: `[FE]feat(upload): 드래그앤드롭 파일 업로드 구현`

**파일**: `src/features/manual-dubbing/components/FileUploadZone.tsx`

**핵심 기능**:
- react-dropzone 통합
- 드래그앤드롭 + 클릭 업로드
- 실시간 검증 피드백
- 업로드 진행률 표시
- 파일 변경 기능

**체크리스트**:
- [ ] react-dropzone 설정
- [ ] 드래그 상태 시각화
- [ ] 파일 검증 연동
- [ ] 진행률 바 구현
- [ ] 에러 상태 표시
- [ ] 파일 변경 버튼
- [ ] Constitution 원칙 준수 (테마 토큰)

### Task 1.5: 업로드 API 서비스 구현 [P2]

**시간**: 1시간  
**커밋**: `[FE]feat(upload): 파일 업로드 API 서비스 구현`

**파일**: `src/features/manual-dubbing/api/uploadService.ts`

```typescript
export const uploadFile = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<UploadedFile> => {
  // Multipart 업로드
  // 진행률 콜백
  // 에러 처리
}
```

**체크리스트**:
- [ ] axios 멀티파트 업로드
- [ ] 진행률 콜백 구현  
- [ ] 에러 처리 및 재시도
- [ ] TypeScript 타입 안정성

### Task 1.6: 업로드 상태 관리 (Zustand) [P1]

**시간**: 1시간  
**커밋**: `[FE]feat(manual-dubbing): 업로드 상태 관리 구현`

**파일**: `src/features/manual-dubbing/stores/manualDubbingStore.ts`

```typescript
interface ManualDubbingState {
  // Upload state
  uploadedFile: UploadedFile | null;
  uploadProgress: number;
  uploadError: string | null;
  isUploading: boolean;
  
  // Actions
  uploadFile: (file: File) => Promise<void>;
  resetUpload: () => void;
}
```

**체크리스트**:
- [ ] Zustand 스토어 생성
- [ ] 업로드 액션 구현
- [ ] 에러 상태 관리
- [ ] 리셋 기능 구현

---

## Phase 2: 언어 선택 및 처리 시작

### Task 2.1: LanguageSelector 컴포넌트 [P1]

**시간**: 1시간  
**커밋**: `[FE]feat(manual-dubbing): 언어 선택 컴포넌트 구현`

**파일**: `src/features/manual-dubbing/components/LanguageSelector.tsx`

**기능**:
- react-select 기반 드롭다운
- 6개 언어 지원 (영어, 일본어, 중국어, 스페인어, 프랑스어, 독일어)
- 검색 가능한 선택
- Figma 디자인 시스템 적용

**체크리스트**:
- [ ] react-select 커스터마이징
- [ ] 언어 옵션 데이터 정의
- [ ] 테마 토큰 적용
- [ ] 접근성 고려 (ARIA)

### Task 2.2: 처리 시작 API 구현 [P1]

**시간**: 45분  
**커밋**: `[FE]feat(manual-dubbing): 더빙 처리 시작 API 구현`

**파일**: `src/features/manual-dubbing/api/processingService.ts`

```typescript
export const startProcessing = async (
  fileId: string, 
  targetLanguage: string
): Promise<DubbingJob> => {
  // 처리 시작 요청
  // jobId 반환
}
```

**체크리스트**:
- [ ] API 엔드포인트 연결
- [ ] 요청/응답 타입 정의
- [ ] 에러 처리
- [ ] Mock 응답 준비 (Backend 대기 중)

### Task 2.3: WebSocket 연결 관리 [P1]

**시간**: 2시간  
**커밋**: `[FE]feat(websocket): 실시간 처리 상태 WebSocket 구현`

**파일**: `src/features/manual-dubbing/hooks/useManualDubbingSocket.ts`

```typescript
export const useManualDubbingSocket = (jobId: string) => {
  // WebSocket 연결
  // 상태 메시지 수신
  // 자동 재연결
  // cleanup
}
```

**체크리스트**:
- [ ] Socket.io-client 연결
- [ ] 메시지 타입 정의
- [ ] 재연결 로직 구현
- [ ] React 라이프사이클 연동
- [ ] 에러 상태 처리

---

## Phase 3: 실시간 처리 상태 표시

### Task 3.1: ProcessingStatus 컴포넌트 [P1]

**시간**: 2시간  
**커밋**: `[FE]feat(manual-dubbing): 실시간 처리 상태 표시 구현`

**파일**: `src/features/manual-dubbing/components/ProcessingStatus.tsx`

**기능**:
- 4단계 진행률 (STT → 번역 → TTS → 품질검증)
- 실시간 진행률 바
- 상세 메시지 표시 ("음성 분석 중...", "톤 조절 중...")
- 각 단계별 체크 아이콘

**체크리스트**:
- [ ] 진행률 바 애니메이션
- [ ] 단계별 상태 표시
- [ ] WebSocket 메시지 연동
- [ ] 로딩 스피너 애니메이션
- [ ] 예상 소요 시간 표시

### Task 3.2: 상태 관리 확장 [P1]

**시간**: 45분  
**커밋**: `[FE]feat(manual-dubbing): 처리 상태 관리 확장`

**파일**: `src/features/manual-dubbing/stores/manualDubbingStore.ts` (업데이트)

```typescript
// 기존 상태에 추가
selectedLanguage: string;
processingJob: DubbingJob | null;
processingStage: ProcessingStage;
processingProgress: number;
isProcessing: boolean;

// 액션 추가
selectLanguage: (language: string) => void;
startProcessing: () => Promise<void>;
updateProcessingStatus: (stage: ProcessingStage) => void;
```

**체크리스트**:
- [ ] 처리 상태 추가
- [ ] 언어 선택 액션
- [ ] WebSocket 메시지 처리 액션
- [ ] 상태 초기화 로직

### Task 3.3: ManualDubbingPage 업데이트 [P1]

**시간**: 1시간  
**커밋**: `[FE]refactor(manual-dubbing): 페이지 컴포넌트 실제 기능 연동`

**파일**: `src/features/manual-dubbing/components/ManualDubbingPage.tsx` (업데이트)

**변경사항**:
- 기존 mock 데이터 → 실제 store 연동
- FileUploadZone 컴포넌트 교체
- LanguageSelector 컴포넌트 교체  
- ProcessingStatus 컴포넌트 교체

**체크리스트**:
- [ ] 모든 하위 컴포넌트 연동
- [ ] store 액션 연결
- [ ] 조건부 렌더링 로직
- [ ] 에러 상태 처리

---

## Phase 4: 결과 표시 및 다운로드

### Task 4.1: 결과 조회 API [P1]

**시간**: 30분  
**커밋**: `[FE]feat(manual-dubbing): 더빙 결과 조회 API 구현`

**파일**: `src/features/manual-dubbing/api/resultService.ts`

```typescript
export const getResult = async (jobId: string): Promise<{
  qualityMetrics: QualityMetrics;
  downloadUrl: string;
}> => {
  // 결과 조회 API
}
```

**체크리스트**:
- [ ] API 엔드포인트 정의
- [ ] 응답 타입 검증
- [ ] Mock 응답 데이터

### Task 4.2: ResultDisplay 컴포넌트 [P1]

**시간**: 1.5시간  
**커밋**: `[FE]feat(manual-dubbing): 더빙 결과 표시 구현`

**파일**: `src/features/manual-dubbing/components/ResultDisplay.tsx`

**기능**:
- 품질 지표 표시 (MOS, 정확도, 유사도)
- 그래프 또는 숫자 형태 시각화
- 다운로드 버튼
- 대시보드 복귀 버튼

**체크리스트**:
- [ ] 품질 지표 카드 디자인
- [ ] 수치 시각화 (진행률 바 스타일)
- [ ] 다운로드 버튼 구현
- [ ] 네비게이션 버튼

### Task 4.3: 파일 다운로드 기능 [P1]

**시간**: 45분  
**커밋**: `[FE]feat(manual-dubbing): 더빙 파일 다운로드 구현`

**파일**: `src/features/manual-dubbing/utils/downloadHelper.ts`

```typescript
export const downloadDubbingFile = async (
  downloadUrl: string,
  fileName: string
): Promise<void> => {
  // file-saver 사용
  // 진행률 표시 (선택사항)
}
```

**체크리스트**:
- [ ] file-saver 라이브러리 활용
- [ ] 파일명 자동 생성
- [ ] 다운로드 에러 처리
- [ ] 브라우저 호환성 테스트

### Task 4.4: 상태 관리 완성 [P1]

**시간**: 30분  
**커밋**: `[FE]feat(manual-dubbing): 최종 상태 관리 완성`

**파일**: `src/features/manual-dubbing/stores/manualDubbingStore.ts` (최종 업데이트)

```typescript
// 결과 상태 추가
qualityMetrics: QualityMetrics | null;
downloadUrl: string | null;
isCompleted: boolean;

// 액션 추가  
setResult: (metrics: QualityMetrics, url: string) => void;
downloadResult: () => Promise<void>;
reset: () => void; // 전체 초기화
```

**체크리스트**:
- [ ] 결과 상태 추가
- [ ] 다운로드 액션 구현
- [ ] 전체 리셋 기능
- [ ] 상태 유효성 검증

---

## Phase 5: 통합 테스트 및 최적화

### Task 5.1: 에러 처리 강화 [P1]

**시간**: 1시간  
**커밋**: `[FE]feat(manual-dubbing): 포괄적 에러 처리 구현`

**파일**: `src/features/manual-dubbing/components/ErrorDisplay.tsx`

**기능**:
- 단계별 에러 메시지
- 재시도 옵션
- 이전 단계 복귀
- 에러 리포팅 (선택사항)

**체크리스트**:
- [ ] 에러 타입별 메시지 정의
- [ ] 재시도 로직 구현
- [ ] 사용자 액션 옵션
- [ ] 에러 로깅

### Task 5.2: 전체 플로우 통합 테스트 [P2]

**시간**: 1시간  
**커밋**: `[FE]test(manual-dubbing): 통합 테스트 추가`

**파일**: `src/features/manual-dubbing/__tests__/ManualDubbingFlow.test.tsx`

**테스트 시나리오**:
- 정상 플로우 (업로드 → 처리 → 다운로드)
- 에러 시나리오 (업로드 실패, 처리 실패)
- WebSocket 연결 에러
- 파일 검증 실패

**체크리스트**:
- [ ] React Testing Library 활용
- [ ] MSW 모킹 설정
- [ ] WebSocket 모킹
- [ ] 에러 시나리오 테스트

### Task 5.3: 성능 최적화 [P3]

**시간**: 45분  
**커밋**: `[FE]perf(manual-dubbing): 성능 최적화 적용`

**최적화 항목**:
- React.memo 적용
- useCallback 메모이제이션
- 불필요한 리렌더링 방지
- 업로드 진행률 throttling

**체크리스트**:
- [ ] 컴포넌트 메모이제이션
- [ ] 콜백 함수 최적화
- [ ] 진행률 업데이트 최적화
- [ ] React DevTools Profiler 검증

### Task 5.4: 최종 검증 및 정리 [P2]

**시간**: 30분  
**커밋**: `[FE]feat(manual-dubbing): 매뉴얼 더빙 기능 완성`

**검증 항목**:
- Constitution 원칙 준수 확인
- TypeScript 컴파일 에러 해결
- ESLint 규칙 준수
- 사용자 플로우 검증

**체크리스트**:
- [ ] npm run type-check 통과
- [ ] npm run lint 통과  
- [ ] npm run test 통과
- [ ] 전체 플로우 수동 테스트
- [ ] Constitution 체크리스트 확인

---

## Mock API 설정 (Backend 대기 중)

### Task Mock.1: MSW 핸들러 추가 [P2]

**시간**: 30분  
**커밋**: `[FE]chore(manual-dubbing): Mock API 핸들러 추가`

**파일**: `src/test/mocks/handlers/manualDubbing.handler.ts`

```typescript
export const manualDubbingHandlers = [
  http.post('/api/dubbing/manual/upload', () => {
    return HttpResponse.json({ fileId: 'mock-file-id', ... });
  }),
  http.post('/api/dubbing/manual/process', () => {
    return HttpResponse.json({ jobId: 'mock-job-id', ... });
  }),
  // ... 기타 엔드포인트
];
```

**체크리스트**:
- [ ] 모든 API 엔드포인트 모킹
- [ ] 실제 응답 구조와 일치
- [ ] 에러 시나리오 포함
- [ ] 지연 시간 시뮬레이션

---

## Definition of Done

각 Task가 완료되었다고 간주하는 기준:

### 코드 품질
- [ ] TypeScript 컴파일 에러 없음
- [ ] ESLint 규칙 준수
- [ ] Constitution 원칙 준수 (테마 토큰 사용)
- [ ] React.memo, useCallback 최적화 적용

### 기능 요구사항
- [ ] 사용자 스토리 시나리오 충족
- [ ] 에러 처리 및 사용자 피드백
- [ ] 접근성 고려 (ARIA, 키보드 네비게이션)
- [ ] 반응형 디자인 적용

### 테스트
- [ ] 주요 로직 단위 테스트
- [ ] 컴포넌트 렌더링 테스트  
- [ ] 에러 시나리오 테스트
- [ ] 수동 플로우 테스트

### 문서화
- [ ] 컴포넌트 JSDoc 주석
- [ ] 복잡한 로직 인라인 주석
- [ ] README 업데이트 (필요시)

---

## 우선순위 가이드

- **P1 (Critical)**: 핵심 기능, 반드시 구현
- **P2 (Important)**: 중요 기능, 시간 여유시 구현  
- **P3 (Nice-to-have)**: 추가 기능, 추후 구현 가능

## 커밋 타이밍

- **기능 단위**: 각 컴포넌트/서비스 완성 시
- **단계 완료**: Phase 완료 시 종합 커밋
- **버그 수정**: 즉시 커밋
- **최종 완성**: 전체 기능 완성 시

---

**Ready to start implementation!** 🚀  
**Next**: Task 1.1 의존성 설치부터 시작