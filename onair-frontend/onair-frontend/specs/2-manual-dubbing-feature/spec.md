# Feature Specification: 매뉴얼 더빙 기능

**Feature Branch**: `2-manual-dubbing-feature`  
**Created**: 2025-01-29  
**Status**: Draft  
**Parent**: 1-onair-frontend-structure  
**Input**: "매뉴얼 더빙 페이지의 실제 기능 구현 - 파일 업로드, 자동 처리, 결과 다운로드"  
**Reference**: 기능명세서 기반 (파일 업로드 + 결과 선택)

## User Scenarios & Testing

### User Story 1 - 간편한 AI 더빙 생성 (Priority: P1)

콘텐츠 크리에이터가 복잡한 설정 없이 파일과 언어만 선택하면 AI가 자동으로 더빙을 생성해야 한다.

**Why this priority**: 매뉴얼 더빙은 초보자용 모드로, 5단계 대신 3단계로 단순화하여 사용자 경험을 최적화한다.

**Independent Test**: 파일 업로드 → 언어 선택 → 자동 처리 → 결과 다운로드까지 한 번의 플로우로 완료 가능한지 확인할 수 있다.

**Acceptance Scenarios**:

1. **Given** 사용자가 매뉴얼 더빙 페이지에 접속했을 때, **When** 드래그 앤 드롭 또는 클릭으로 미디어 파일을 업로드하면, **Then** 파일이 성공적으로 업로드되고 실시간 진행률이 표시된다.
2. **Given** 파일 업로드가 완료된 상태에서, **When** 지원 언어(영어, 일본어, 중국어, 스페인어, 프랑스어, 독일어) 중 하나를 선택하면, **Then** 자동으로 AI 처리 단계로 진행된다.
3. **Given** AI 처리가 시작되었을 때, **When** STT→번역→TTS→품질검증 과정이 진행되면, **Then** 각 단계별 진행 상태와 예상 소요 시간이 표시된다.
4. **Given** AI 처리가 완료되었을 때, **When** 결과 페이지가 표시되면, **Then** 품질 지표(MOS, 정확도, 유사도)와 함께 더빙 파일을 다운로드할 수 있다.

---

### User Story 2 - 실시간 처리 상태 모니터링 (Priority: P1)

사용자가 AI 더빙 생성 과정을 실시간으로 모니터링하고 현재 진행 단계를 파악할 수 있어야 한다.

**Why this priority**: 처리 시간이 2-3분 소요되므로 명확한 진행 상태와 예상 시간 제공이 필수이다.

**Independent Test**: WebSocket 연결을 통해 "음성 분석 중...", "톤 조절 중...", "최종 렌더링 중..." 등의 상세 메시지가 실시간으로 업데이트되는지 확인할 수 있다.

**Acceptance Scenarios**:

1. **Given** AI 처리가 시작될 때, **When** WebSocket 연결이 설정되면, **Then** 서버로부터 단계별 처리 상태 메시지를 실시간으로 받는다.
2. **Given** 각 처리 단계 진행 중일 때, **When** STT(25%), 번역(50%), TTS(75%), 품질검증(100%) 단계가 완료되면, **Then** 진행률 바와 체크 아이콘이 순차적으로 업데이트된다.
3. **Given** 처리 중에 에러가 발생했을 때, **When** 서버에서 에러 상태를 전송하면, **Then** 명확한 에러 메시지와 "이전 단계로" 또는 "다시 시도" 옵션이 제공된다.

---

### User Story 3 - 파일 업로드 및 검증 (Priority: P2)

사용자가 다양한 형식의 미디어 파일을 안전하게 업로드하고 즉시 검증 피드백을 받을 수 있어야 한다.

**Why this priority**: 파일 업로드는 워크플로우의 시작점으로 신뢰성 있는 검증이 중요하다.

**Independent Test**: 지원 형식(MP3, WAV, MP4)과 미지원 형식, 크기 제한(100MB) 테스트를 통해 적절한 검증이 이루어지는지 확인할 수 있다.

**Acceptance Scenarios**:

1. **Given** 사용자가 파일을 선택할 때, **When** 지원 형식(MP3, WAV, MP4)을 업로드하면, **Then** 500ms 이내에 업로드가 시작되고 진행률이 표시된다.
2. **Given** 파일 업로드 시, **When** 100MB를 초과하는 파일을 선택하면, **Then** 업로드 시작 전에 "파일 크기가 너무 큽니다. (최대 100MB)" 에러 메시지가 표시된다.
3. **Given** 파일 업로드 시, **When** 지원되지 않는 형식(.zip, .txt 등)을 선택하면, **Then** "지원하지 않는 파일 형식입니다." 에러 메시지가 즉시 표시된다.
4. **Given** 업로드 완료 후, **When** 서버에서 오디오 추출 처리에 실패하면, **Then** "파일 처리 중 오류가 발생했습니다. 다른 파일을 시도해주세요." 메시지와 함께 UI가 초기화된다.

---

### Edge Cases

- **네트워크 중단**: 대용량 파일 업로드 중 연결이 끊어진 경우
  - **해결**: Resumable Upload 지원으로 이어서 업로드 가능
- **WebSocket 연결 실패**: 처리 상태 업데이트가 중단된 경우  
  - **해결**: 백오프 재연결 로직 및 polling fallback
- **처리 타임아웃**: 10분 초과 시 자동 중단
  - **해결**: 타임아웃 전 경고 및 사용자 선택 옵션 제공

## Requirements

### Functional Requirements

- **FR-001**: 매뉴얼 더빙은 파일 업로드 → 언어 선택 → 자동 처리 → 결과 표시의 3단계로 구성되어야 한다.
- **FR-002**: 파일 업로드는 드래그 앤 드롭과 클릭 선택 두 방식을 지원하며, MP3, WAV, MP4 형식에 최대 100MB 제한을 적용한다.
- **FR-003**: 번역 언어는 영어, 일본어, 중국어, 스페인어, 프랑스어, 독일어를 지원한다.
- **FR-004**: AI 처리는 STT(음성→텍스트) → 번역 → TTS(텍스트→음성) → 품질검증 4단계 파이프라인으로 구성된다.
- **FR-005**: 각 처리 단계는 WebSocket을 통해 실시간 진행 상태("음성 분석 중...", "톤 조절 중..." 등)를 전송한다.
- **FR-006**: 처리 완료 시 MOS 점수, 정확도, 유사도 3가지 품질 지표를 제공한다.
- **FR-007**: 최종 더빙 파일은 즉시 다운로드 가능하며, 7일간 서버에 보관된다.
- **FR-008**: 업로드된 파일은 "파일 변경" 버튼으로 다른 파일로 교체 가능하다.
- **FR-009**: 처리 중 에러 발생 시 "이전 단계로" 또는 "다시 시도" 옵션을 제공한다.
- **FR-010**: 파일 선택 시 실시간 형식/크기 검증을 수행하고 즉시 피드백을 제공한다.

### API Requirements (임시 엔드포인트)

#### File Upload API
- **POST** `/api/dubbing/manual/upload`
  - Request: `multipart/form-data` (file)
  - Response: `{ fileId: string, fileName: string, fileSize: number, duration?: number }`
  - Status: 🚧 Backend 구현 대기

#### Processing API  
- **POST** `/api/dubbing/manual/process`
  - Request: `{ fileId: string, targetLanguage: string }`
  - Response: `{ jobId: string, estimatedTime: number }`
  - Status: 🚧 Backend 구현 대기

#### WebSocket Status API
- **WS** `/ws/dubbing/status/:jobId`
  - Messages: `{ stage: string, progress: number, message: string, error?: string }`
  - Status: 🚧 Backend 구현 대기

#### Download API
- **GET** `/api/dubbing/manual/download/:jobId`
  - Response: Audio file (binary stream)
  - Status: 🚧 Backend 구현 대기

#### Result API
- **GET** `/api/dubbing/manual/result/:jobId`  
  - Response: `{ mos: number, accuracy: number, similarity: number, downloadUrl: string }`
  - Status: 🚧 Backend 구현 대기

### Key Entities

- **DubbingJob**: 매뉴얼 더빙 작업
  - Attributes: jobId, fileId, targetLanguage, status, progress, createdAt, completedAt, errorMessage
- **ProcessingStage**: AI 처리 단계
  - Attributes: stage (stt, translation, tts, quality), progress, detailMessage, error
- **QualityMetrics**: 품질 평가 결과  
  - Attributes: mos (Mean Opinion Score), accuracy, similarity
- **UploadedFile**: 업로드된 파일 정보
  - Attributes: fileId, originalName, size, format, duration, uploadPath, processedPath

## Success Criteria

### Measurable Outcomes

- **SC-001**: 파일 선택 후 업로드 시작까지 지연 시간이 500ms 미만이어야 한다.
- **SC-002**: 파일 업로드부터 결과 다운로드까지 전체 플로우가 10분 이내에 완료된다.
- **SC-003**: WebSocket 연결 안정성이 99% 이상 유지되고, 연결 실패 시 3초 이내 재연결을 시도한다.
- **SC-004**: 지원 파일 형식의 업로드 성공률이 95% 이상이다.
- **SC-005**: 처리 진행률 업데이트가 1초 이내 지연으로 실시간 표시된다.
- **SC-006**: 에러 발생 시 3초 이내에 명확한 피드백과 대응 방안이 제공된다.
- **SC-007**: 품질 지표(MOS, 정확도, 유사도)가 백엔드에서 정확하게 계산되고 표시된다.
- **SC-008**: 다운로드 파일이 손상 없는 완전한 오디오 파일로 제공된다.

## Assumptions

- 백엔드 Spring Boot API 서버가 http://localhost:8081에서 실행 중이다
- WebSocket 서버가 ws://localhost:8081/ws에서 실행 중이다  
- AI 에이전트들(STT, 번역, TTS, 품질평가)이 정상 작동하고 있다
- 파일 저장소(S3 등)가 설정되어 업로드/다운로드를 지원한다
- 사용자는 이미 인증된 상태이며 매뉴얼 더빙 페이지에 접근 가능하다
- 네트워크 연결이 HTTPS를 통해 암호화되어 있다

## Dependencies

### 외부 서비스
- Spring Boot API 서버 (포트 8081)
- AI 에이전트 파이프라인 (STT, 번역, TTS, 품질평가)
- 파일 저장소 (AWS S3 또는 로컬 스토리지)
- WebSocket 서버 (실시간 상태 업데이트)

### 프론트엔드 라이브러리
- **react-dropzone**: 드래그 앤 드롭 파일 업로드
- **axios**: API 호출 및 파일 업로드 진행률
- **socket.io-client**: WebSocket 실시간 통신
- **file-saver**: 결과 파일 다운로드
- **react-hook-form**: 언어 선택 폼 관리

## Out of Scope

- **5단계 워크플로우**: 기존 계획된 스크립트 확인, 스타일 선택 단계 제외
- **여러 음성 변주 선택**: 자동으로 최적 결과 1개만 제공
- **음성 미리보기**: 업로드된 파일의 재생 기능
- **배치 처리**: 여러 파일 동시 처리 (사용자당 1개 제한)
- **히스토리 관리**: 이전 작업 목록 및 재다운로드 (별도 기능)
- **고급 설정**: 품질 옵션, 음성 스타일 세부 조정
- **커스텀 더빙 기능**: 노드 기반 워크플로우는 별도 스펙

## Technical Constraints

- 파일 업로드 크기 제한: 100MB (기능명세서 2GB → 100MB로 조정)
- 지원 파일 형식: MP3, WAV, MP4만 허용
- WebSocket 메시지 크기 제한: 1KB
- 동시 처리 작업 수: 사용자당 1개
- 처리 타임아웃: 10분 (초과 시 자동 중단)
- 결과 파일 보관 기간: 7일
- 지원 브라우저: Chrome 90+, Firefox 85+, Safari 14+
- Resumable Upload 청크 크기: 1MB

## Implementation Notes

### 처리 플로우 (단순화된 3단계)
1. **Step 1: 파일 업로드**
   - 드래그 앤 드롭 / 클릭 업로드
   - 실시간 형식/크기 검증
   - 진행률 표시 및 서버 처리 대기
   
2. **Step 2: 언어 선택 → 자동 처리 시작**
   - 언어 선택 즉시 AI 파이프라인 시작
   - WebSocket 연결 및 실시간 상태 업데이트
   - STT → 번역 → TTS → 품질검증 자동 진행
   
3. **Step 3: 결과 확인 및 다운로드**
   - 품질 지표 표시 (MOS, 정확도, 유사도)
   - 즉시 다운로드 버튼 활성화
   - 대시보드 복귀 옵션

### 에러 처리 전략
- **업로드 에러**: 즉시 피드백 + 재시도 옵션
- **처리 에러**: 단계별 에러 메시지 + 이전 단계 복귀
- **네트워크 에러**: 자동 재시도 (최대 3회) + 수동 재시도
- **타임아웃**: 10분 전 경고 + 연장/중단 선택

### 성능 최적화
- **파일 업로드**: 1MB 청크 단위 Resumable Upload
- **WebSocket**: 연결 풀링 및 자동 재연결 (백오프 알고리즘)
- **UI 반응성**: 500ms 이내 초기 반응, 진행률 실시간 업데이트
- **메모리 효율**: 대용량 파일 스트리밍 처리

## Related Documents

- Constitution: `/.specify/memory/constitution.md`
- Parent Spec: `1-onair-frontend-structure`
- Backend API 문서: 🚧 작성 예정
- AI 에이전트 문서: `CLAUDE.md` 참조
- 기능명세서: Notion 원본 문서 참조