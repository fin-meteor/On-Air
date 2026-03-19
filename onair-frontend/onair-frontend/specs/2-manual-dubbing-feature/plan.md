# Implementation Plan: 매뉴얼 더빙 기능

**Feature**: 2-manual-dubbing-feature  
**Parent**: 1-onair-frontend-structure  
**Target**: 현재 브랜치 `feature/onair-frontend-structure`에서 계속 작업  
**Duration**: 3-4일 예상

## Implementation Strategy

### 🎯 **개발 방향**
- **UI-First Approach**: 이미 구현된 UI를 기반으로 실제 기능 연동
- **Mock-to-Real**: 임시 데이터 → 실제 API 연동 단계별 전환
- **Incremental Development**: 파일 업로드 → 처리 로직 → 다운로드 순차 구현

### 📋 **Phase 구성**

#### **Phase 1: 파일 업로드 기능 구현** (Day 1-2)
- react-dropzone 통합
- 파일 검증 로직 구현
- 업로드 진행률 연동
- 임시 API 연결

#### **Phase 2: 언어 선택 및 처리 시작** (Day 2-3)  
- 언어 선택 개선 (Select 컴포넌트)
- WebSocket 연결 및 상태 관리
- 처리 시작 API 연동

#### **Phase 3: 실시간 처리 상태 표시** (Day 3)
- WebSocket 메시지 처리
- 진행률 실시간 업데이트
- 단계별 상태 표시

#### **Phase 4: 결과 표시 및 다운로드** (Day 3-4)
- 품질 지표 표시
- 파일 다운로드 기능
- 에러 처리 강화

#### **Phase 5: 통합 테스트 및 최적화** (Day 4)
- 전체 플로우 테스트
- 성능 최적화
- 에러 시나리오 검증

## Dependencies

### Frontend Dependencies 추가
```json
{
  "react-dropzone": "^14.2.3",
  "file-saver": "^2.0.5", 
  "react-select": "^5.8.0",
  "mime-types": "^2.1.35"
}
```

### Backend Dependencies (구현 대기)
- File upload endpoint
- WebSocket server
- AI processing pipeline
- File storage system

## Architecture Decisions

### 1. **File Upload Strategy**
- **선택**: react-dropzone + axios upload
- **이유**: 드래그앤드롭 + 진행률 + 재시도 지원
- **대안**: 네이티브 input (기능 제한적)

### 2. **State Management**
- **선택**: Zustand + React Query
- **이유**: 
  - Zustand: 업로드 상태, 처리 단계 관리
  - React Query: API 호출 및 캐싱
- **대안**: 모든 상태를 Zustand로 (복잡성 증가)

### 3. **Real-time Communication**
- **선택**: Socket.io-client (이미 설치됨)
- **이유**: WebSocket 자동 재연결, 메시지 큐 지원
- **대안**: 네이티브 WebSocket (재연결 로직 직접 구현)

### 4. **File Validation**
- **선택**: 클라이언트 + 서버 이중 검증
- **이유**: 
  - 클라이언트: 즉시 피드백
  - 서버: 보안 및 정확성
- **구현**: mime-types 라이브러리 사용

### 5. **Error Handling**
- **선택**: 계층별 에러 처리
- **구현**:
  - Network Layer: axios interceptor
  - WebSocket: 연결 상태 모니터링
  - UI Layer: 사용자 친화적 메시지

## Technical Implementation

### Store Structure
```typescript
// stores/manualDubbingStore.ts
interface ManualDubbingState {
  // Upload state
  uploadedFile: UploadedFile | null;
  uploadProgress: number;
  uploadError: string | null;
  
  // Processing state  
  selectedLanguage: string;
  processingJob: DubbingJob | null;
  processingStage: ProcessingStage;
  processingProgress: number;
  
  // Result state
  qualityMetrics: QualityMetrics | null;
  downloadUrl: string | null;
  
  // Actions
  uploadFile: (file: File) => Promise<void>;
  selectLanguage: (language: string) => void;
  startProcessing: () => Promise<void>;
  downloadResult: () => void;
  reset: () => void;
}
```

### API Service Layer
```typescript
// api/manualDubbing.ts
export const manualDubbingAPI = {
  uploadFile: (file: File) => Promise<UploadResponse>;
  startProcessing: (fileId: string, language: string) => Promise<JobResponse>;
  getResult: (jobId: string) => Promise<ResultResponse>;
  downloadFile: (jobId: string) => Promise<Blob>;
}
```

### WebSocket Integration
```typescript
// hooks/useManualDubbingSocket.ts
export const useManualDubbingSocket = (jobId: string) => {
  // WebSocket 연결 관리
  // 실시간 상태 업데이트
  // 자동 재연결 로직
}
```

## File Structure
```
src/features/manual-dubbing/
├── components/
│   ├── ManualDubbingPage.tsx          # 기존 (업데이트)
│   ├── FileUploadZone.tsx             # 새로 생성
│   ├── LanguageSelector.tsx           # 새로 생성  
│   ├── ProcessingStatus.tsx           # 새로 생성
│   ├── ResultDisplay.tsx              # 새로 생성
│   └── ErrorDisplay.tsx               # 새로 생성
├── hooks/
│   ├── useFileUpload.ts               # 새로 생성
│   ├── useManualDubbingSocket.ts      # 새로 생성
│   └── useManualDubbingFlow.ts        # 새로 생성
├── stores/
│   └── manualDubbingStore.ts          # 새로 생성
├── types/
│   └── manualDubbing.types.ts         # 새로 생성
└── utils/
    ├── fileValidation.ts              # 새로 생성
    └── downloadHelper.ts              # 새로 생성
```

## Performance Considerations

### 1. **File Upload Optimization**
- 1MB 청크 단위 업로드
- 진행률 throttling (100ms)
- 메모리 효율적 처리

### 2. **WebSocket Optimization**
- 메시지 batching (100ms 간격)
- 연결 풀링
- 자동 재연결 (exponential backoff)

### 3. **UI Performance**
- React.memo 활용 (기존 설정 유지)
- 불필요한 리렌더링 방지
- 진행률 애니메이션 최적화

### 4. **Bundle Size**
- react-dropzone: ~50KB (gzipped)
- file-saver: ~5KB (gzipped)
- react-select: ~30KB (gzipped)
- **총 증가**: ~85KB (허용 범위 내)

## Testing Strategy

### Unit Tests
- 파일 검증 로직
- 업로드 헬퍼 함수
- WebSocket 메시지 처리

### Integration Tests  
- 파일 업로드 플로우
- 언어 선택 → 처리 시작
- WebSocket 연결 및 상태 업데이트

### E2E Tests (추후)
- 전체 매뉴얼 더빙 워크플로우
- 에러 시나리오
- 파일 다운로드

## Risk Mitigation

### 1. **Backend API 미완성**
- **Risk**: API 엔드포인트 구현 지연
- **Mitigation**: Mock API 서버 구축, MSW 활용

### 2. **WebSocket 불안정**
- **Risk**: 실시간 연결 끊김
- **Mitigation**: Polling fallback, 재연결 로직

### 3. **대용량 파일 처리**
- **Risk**: 메모리 오버플로우, 업로드 실패
- **Mitigation**: 청크 업로드, 진행률 모니터링

### 4. **브라우저 호환성**
- **Risk**: 구형 브라우저 지원
- **Mitigation**: Feature detection, Polyfill 적용

## Success Metrics

### Development Metrics
- [ ] 파일 업로드 성공률 > 95%
- [ ] WebSocket 연결 안정성 > 99%
- [ ] UI 반응성 < 500ms
- [ ] 에러 복구율 > 90%

### User Experience Metrics  
- [ ] 전체 플로우 완료 시간 < 10분
- [ ] 에러 메시지 명확성
- [ ] 진행률 정확성
- [ ] 다운로드 성공률 100%

## Timeline

| Day | Phase | Tasks | Deliverables |
|-----|-------|-------|--------------|
| 1 | Phase 1 | 파일 업로드 구현 | FileUploadZone, 검증 로직 |
| 2 | Phase 1-2 | 언어 선택, API 연동 | LanguageSelector, API service |
| 3 | Phase 2-3 | WebSocket, 실시간 상태 | ProcessingStatus, Socket hooks |
| 4 | Phase 4-5 | 결과 표시, 테스트 | ResultDisplay, 통합 테스트 |

## Next Steps

1. **의존성 설치** 및 기본 구조 생성
2. **파일 업로드 기능** 구현 시작
3. **Mock API** 설정으로 개발 환경 구축
4. **단계별 기능** 순차 구현

---

**Ready to implement!** 🚀