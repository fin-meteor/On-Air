# OnAir 백엔드 API 요구사항 문서

## 개요

OnAir 프로젝트의 Manual Dubbing, Custom Dubbing, Results Comparison 기능 구현을 위한 백엔드 API 명세입니다.

## API 구조

### 기본 정보

- **Base URL**: `http://localhost:8081/api`
- **인증**: JWT 기반 (Authorization 헤더)
- **응답 형식**: JSON
- **공통 응답 형태**:
```typescript
{
  success: boolean;
  data?: T;
  message?: string;
  errorCode?: string;
}
```

## 1. Manual Dubbing APIs

### 1.1 파일 업로드

#### 1.1.1 일반 파일 업로드

- **Endpoint**: `POST /dubbing/manual/upload`
- **Content-Type**: `multipart/form-data`
- **Request Body**:
  - `file`: File (최대 100MB)
  - `originalName`: string
  - `size`: string
  - `type`: string (MIME type)
- **Response**:
```typescript
{
  success: true,
  data: {
    fileId: string,
    originalName: string,
    size: number,
    format: string,
    duration?: number,
    uploadPath: string
  }
}
```
- **Error Codes**:
  - 400: 잘못된 요청
  - 413: 파일 크기 초과 (100MB)
  - 415: 지원하지 않는 파일 형식
  - 500: 서버 오류

#### 1.1.2 청크 기반 업로드 (대용량 파일)

**1) 업로드 세션 시작**

- **Endpoint**: `POST /dubbing/manual/upload/init`
- **Request Body**:
```json
{
  "fileName": string,
  "fileSize": number,
  "fileType": string,
  "totalChunks": number
}
```
- **Response**:
```json
{
  "success": true,
  "data": {
    "uploadId": string
  }
}
```

**2) 청크 업로드**

- **Endpoint**: `POST /dubbing/manual/upload/chunk`
- **Content-Type**: `multipart/form-data`
- **Request Body**:
  - `chunk`: File (청크 데이터)
  - `uploadId`: string
  - `chunkIndex`: string
  - `totalChunks`: string

**3) 업로드 완료**

- **Endpoint**: `POST /dubbing/manual/upload/complete`
- **Request Body**:
```json
{
  "uploadId": string
}
```
- **Response**: 1.1.1과 동일

#### 1.1.3 파일 정보 조회

- **Endpoint**: `GET /dubbing/manual/files/{fileId}`
- **Response**: 1.1.1의 data 형식과 동일

#### 1.1.4 파일 삭제

- **Endpoint**: `DELETE /dubbing/manual/files/{fileId}`
- **Response**: 204 No Content

### 1.2 더빙 처리

#### 1.2.1 처리 시작

- **Endpoint**: `POST /dubbing/manual/process`
- **Timeout**: 30초
- **Request Body**:
```json
{
  "fileId": string,
  "targetLanguage": string (ISO 639-1 코드: en, ja, zh, es, fr, de)
}
```
- **Response**:
```typescript
{
  success: true,
  data: {
    jobId: string,
    fileId: string,
    targetLanguage: string,
    status: 'pending' | 'processing' | 'completed' | 'failed',
    progress: number (0-100),
    createdAt: string (ISO 8601),
    estimatedTime?: number (초)
  }
}
```
- **Error Codes**:
  - 400: 잘못된 요청
  - 404: 파일을 찾을 수 없음
  - 409: 이미 처리 중인 작업 존재

#### 1.2.2 처리 상태 조회 (폴링용)

- **Endpoint**: `GET /dubbing/manual/status/{jobId}`
- **Timeout**: 5초
- **Response**:
```typescript
{
  status: 'processing' | 'completed' | 'failed',
  progress: number (0-100),
  currentStage: 'stt' | 'translation' | 'tts' | 'quality' | null,
  estimatedTimeRemaining?: number (초),
  result?: {
    downloadUrl: string,
    qualityMetrics: {
      mos: number (1-5),
      accuracy: number (0-100),
      similarity: number (0-100)
    }
  },
  error?: string
}
```
- **Error Codes**:
  - 404: 작업을 찾을 수 없음

#### 1.2.3 처리 예상 시간 조회

- **Endpoint**: `POST /dubbing/manual/estimate`
- **Timeout**: 5초
- **Request Body**:
```json
{
  "fileId": string,
  "targetLanguage": string
}
```
- **Response**:
```json
{
  "success": true,
  "data": {
    "estimatedTime": number (초)
  }
}
```

#### 1.2.4 처리 취소

- **Endpoint**: `POST /dubbing/manual/cancel/{jobId}`
- **Timeout**: 10초
- **Error Codes**:
  - 404: 작업을 찾을 수 없음
  - 409: 이미 완료된 작업은 취소 불가

#### 1.2.5 작업 목록 조회

- **Endpoint**: `GET /dubbing/manual/jobs`
- **Query Parameters**:
  - `page`: number (기본값: 1)
  - `limit`: number (기본값: 10)
- **Response**:
```typescript
{
  success: true,
  data: {
    jobs: DubbingJob[],
    total: number,
    page: number,
    totalPages: number
  }
}
```

#### 1.2.6 작업 삭제

- **Endpoint**: `DELETE /dubbing/manual/jobs/{jobId}`
- **Note**: 완료된 작업만 삭제 가능
- **Error Codes**:
  - 404: 작업을 찾을 수 없음
  - 409: 처리 중인 작업은 삭제 불가

### 1.3 결과 조회 (간단한 결과만)

#### 1.3.1 처리 완료 결과 조회

- **Endpoint**: `GET /dubbing/manual/result/{jobId}`
- **Timeout**: 10초
- **Response**:
```typescript
{
  success: true,
  data: {
    qualityMetrics: {
      mos: number (1-5),
      accuracy: number (0-100),
      similarity: number (0-100)
    },
    downloadUrl: string
  }
}
```
- **Error Codes**:
  - 404: 결과를 찾을 수 없음
  - 202: 아직 처리 완료되지 않음
  - 410: 결과가 만료됨

#### 1.3.2 파일 메타데이터 조회

- **Endpoint**: `GET /dubbing/manual/metadata/{jobId}`
- **Timeout**: 5초
- **Response**:
```json
{
  "success": true,
  "data": {
    "fileName": string,
    "fileSize": number,
    "duration": number,
    "format": string,
    "bitrate": number (optional),
    "sampleRate": number (optional)
  }
}
```

#### 1.3.3 결과 만료 시간 확인

- **Endpoint**: `GET /dubbing/manual/expiration/{jobId}`
- **Response**:
```json
{
  "success": true,
  "data": {
    "remainingSeconds": number
  }
}
```

#### 1.3.4 다운로드 이력 기록

- **Endpoint**: `POST /dubbing/manual/download-history`
- **Timeout**: 5초
- **Request Body**:
```json
{
  "jobId": string,
  "downloadTime": string (ISO 8601),
  "userAgent": string
}
```
- **Note**: 실패해도 치명적이지 않음 (silent fail)

#### 1.3.5 결과 삭제

- **Endpoint**: `DELETE /dubbing/manual/result/{jobId}`
- **Timeout**: 10초
- **Error Codes**:
  - 404: 결과를 찾을 수 없음
  - 403: 삭제 권한 없음

## 2. Custom Dubbing APIs

### 2.1 WebSocket 통신

#### 2.1.1 연결 정보

- **URL**: `ws://localhost:8081/workflow`
- **프로토콜**: WebSocket
- **자동 재연결**: 3초 간격

#### 2.1.2 메시지 형식

```typescript
{
  type: 'start' | 'progress' | 'complete' | 'error' | 'pause' | 'resume' | 'stop',
  workflowId: string,
  nodeId?: string,
  data?: any,
  timestamp: number
}
```

#### 2.1.3 워크플로우 시작

**Client → Server**

```json
{
  "type": "start",
  "workflowId": string,
  "data": {
    "nodes": Node[],
    "edges": Edge[]
  },
  "timestamp": number
}
```

#### 2.1.4 진행 상황 업데이트

**Server → Client**

```json
{
  "type": "progress",
  "workflowId": string,
  "nodeId": string,
  "data": {
    "status": "idle" | "running" | "completed" | "error" | "paused",
    "progress": number (0-100),
    "message": string (optional),
    "result": any (optional),
    "error": string (optional)
  },
  "timestamp": number
}
```

#### 2.1.5 워크플로우 일시정지

**Client → Server**

```json
{
  "type": "pause",
  "workflowId": string,
  "timestamp": number
}
```

#### 2.1.6 워크플로우 재개

**Client → Server**

```json
{
  "type": "resume",
  "workflowId": string,
  "timestamp": number
}
```

#### 2.1.7 워크플로우 중지

**Client → Server**

```json
{
  "type": "stop",
  "workflowId": string,
  "timestamp": number
}
```

#### 2.1.8 워크플로우 완료

**Server → Client**

```json
{
  "type": "complete",
  "workflowId": string,
  "data": {
    "results": any
  },
  "timestamp": number
}
```

#### 2.1.9 워크플로우 에러

**Server → Client**

```json
{
  "type": "error",
  "workflowId": string,
  "data": {
    "error": string,
    "nodeId": string (optional)
  },
  "timestamp": number
}
```

## 3. Results Comparison APIs (결과 조회 및 비교)

### 3.1 프로젝트 결과 조회

#### 3.1.1 전체 프로젝트 결과 조회

- **Endpoint**: `GET /projects/{projectId}/results`
- **Description**: 완료된 프로젝트의 모든 더빙 결과 조회
- **Timeout**: 10초
- **Path Parameters**:
  - `projectId`: string (프로젝트 식별자)
- **Response**:
```typescript
{
  success: true,
  data: {
    projectId: string,
    projectName: string,
    projectType: 'manual' | 'custom',
    completedAt: string (ISO 8601),
    topRecommendation: string,  // AI 추천 최고 후보 ID
    candidates: DubbingCandidate[]
  }
}
```

**DubbingCandidate 타입**:
```typescript
{
  id: string,
  name: string,
  audioUrl: string (CDN URL),
  script: string,
  timestamps?: TimestampSegment[],
  scores: {
    overall: number (0-100),
    similarity: number (0-100),
    mos: number (0-5),
    wer: number (0-100, 높을수록 좋음)
  },
  aiReview?: string  // 최고 후보에만 제공
}
```

**TimestampSegment 타입**:
```typescript
{
  start: number (초),
  end: number (초),
  text: string
}
```

- **Error Codes**:
  - 404: 프로젝트를 찾을 수 없음
  - 500: 서버 오류

**Response Example**:
```json
{
  "success": true,
  "data": {
    "projectId": "proj_custom_001",
    "projectName": "애니메이션 더빙 프로젝트",
    "projectType": "custom",
    "completedAt": "2025-01-30T14:30:00Z",
    "topRecommendation": "cand_001",
    "candidates": [
      {
        "id": "cand_001",
        "name": "번역 후보 1 - 높은 톤",
        "audioUrl": "https://cdn.example.com/audio/cand_001.mp3",
        "script": "안녕하세요, 여러분! 오늘은 정말 멋진 날씨네요...",
        "timestamps": [
          {"start": 0.0, "end": 2.5, "text": "안녕하세요, 여러분!"},
          {"start": 2.5, "end": 5.0, "text": "오늘은 정말 멋진 날씨네요."}
        ],
        "scores": {
          "overall": 92,
          "similarity": 95,
          "mos": 4.5,
          "wer": 98
        },
        "aiReview": "원본의 리듬을 거의 완벽하게 재현했으며..."
      }
    ]
  }
}
```

### 3.2 AI 리뷰 에이전트 (상세 품질 분석)

#### 3.2.1 더빙 후보 상세 평가

- **Endpoint**: `POST /projects/{projectId}/candidates/{candidateId}/review`
- **Description**: 유사도 및 품질 에이전트로부터 받은 데이터를 기반으로 AI가 상세 피드백 생성
- **Timeout**: 15초
- **Path Parameters**:
  - `projectId`: string (프로젝트 식별자)
  - `candidateId`: string (더빙 후보 식별자)
- **Request Body**:
```typescript
{
  similarity: {
    pause_similarity: {
      pause_similarity: number (0-1),  // 쉼 유사도
      f1_score?: number (0-1)          // 쉼 구간 매칭 F1
    },
    speaking_rate_similarity: {
      rate_similarity: number (0-1),   // 말속도 유사도
      rate_ratio?: number              // 참조/더빙 속도 비율
    },
    pitch_similarity: number (0-1),    // 피치 유사도
    energy_similarity: number (0-1),   // 에너지 유사도
    overall_score: number (0-1),       // 통합 유사도 점수
    detailed_feedback?: {
      feedback_points: Array<{
        dub_word?: string,               // 단어/구간
        pitch_suggestion?: string,       // 피치 조정 제안
        pitch_ref_value?: number,        // 원본 피치
        pitch_dub_value?: number,        // 더빙 피치
        pitch_delta?: number,            // 피치 차이
        energy_suggestion?: string,      // 에너지 조정 제안
        energy_ref_value?: number,
        energy_dub_value?: number,
        energy_delta?: number,
        pause_suggestion?: string,       // 쉼 조정 제안
        pause_ref_value?: number,
        pause_dub_value?: number,
        pause_delta?: number
      }>
    }
  },
  quality: {
    mos_score: number (1-5),           // MOS 점수
    wer_score: number (0-1),           // WER (단어 오류율)
    avg_offset_ms?: number,            // 평균 싱크 어긋남
    max_offset_ms?: number,            // 최대 싱크 어긋남
    clip_rate?: number (0-1),          // 클리핑 비율
    noise_hiss?: number,               // 히스 노이즈 레벨
    noise_hum?: number,                // 험 노이즈 레벨
    speech_rate_wpm?: number           // 분당 단어 수
  }
}
```

- **Response**:
```typescript
{
  project_id: string,
  candidate_id: string,
  is_pass: boolean,                    // 통과 여부
  similarity_score: number (0-100),    // 유사도 점수 (0-1 → 0-100 변환)
  quality_score: number (0-100),       // 품질 점수
  overall_score: number (0-100),       // 종합 점수
  translation_feedback: string | 1,    // 번역/문장 길이 피드백 (1 = 조정 불필요)
  prosody_feedback: string | 1,        // TTS prosody 피드백 (1 = 조정 불필요)
  overall_feedback: string             // 전체 요약 피드백
}
```

**Request Example**:
```json
{
  "similarity": {
    "pause_similarity": {
      "pause_similarity": 0.68,
      "f1_score": 0.4
    },
    "speaking_rate_similarity": {
      "rate_similarity": 0.62,
      "rate_ratio": 1.23
    },
    "pitch_similarity": 0.42,
    "energy_similarity": 0.38,
    "overall_score": 0.59,
    "detailed_feedback": {
      "feedback_points": [
        {
          "dub_word": "Perfect",
          "pitch_suggestion": "Pitch를 원본(129.6)에 가깝게 낮춰보세요.",
          "pitch_ref_value": 129.6,
          "pitch_dub_value": 165.2,
          "pitch_delta": 35.6,
          "energy_suggestion": "목소리 크기를 원본(71.6)에 가깝게 줄여보세요.",
          "energy_ref_value": 71.6,
          "energy_dub_value": 73.5,
          "energy_delta": 1.9
        },
        {
          "dub_word": "[PAUSE]",
          "pause_suggestion": "쉼 구간을 원본(0.52초)처럼 약 0.30초 늘려보세요.",
          "pause_ref_value": 0.52,
          "pause_dub_value": 0.22,
          "pause_delta": -0.3
        }
      ]
    }
  },
  "quality": {
    "mos_score": 1.9,
    "wer_score": 0.0,
    "avg_offset_ms": 370,
    "max_offset_ms": 510,
    "clip_rate": 0.04,
    "noise_hiss": 0.33,
    "noise_hum": 0.27,
    "speech_rate_wpm": 190
  }
}
```

**Response Example**:
```json
{
  "project_id": "aurion_2025_11_04",
  "candidate_id": "cand_bad",
  "is_pass": false,
  "similarity_score": 59.0,
  "quality_score": 39.38,
  "overall_score": 39.38,
  "translation_feedback": "현재 문장이 약간 깁니다. 내용의 20% 정도를 줄여서 합성하세요.",
  "prosody_feedback": "Pitch를 전체적으로 원본 값에 가깝게 조정하되, 'Perfect' 구간에서는 피치를 129.6에 가깝게 낮추고, 목소리 크기를 71.6에 가깝게 줄이세요. '[PAUSE]' 구간에서는 쉼 시간을 0.52초로 약 0.30초 늘려보세요.",
  "overall_feedback": "평가 결과를 보면 WER가 0.0으로 정확도는 우수하지만, MOS 1.9와 품질 점수 39.38로 전반적인 음성 자연스러움과 품질이 낮습니다..."
}
```

- **Error Codes**:
  - 400: 잘못된 요청 (필수 필드 누락)
  - 404: 프로젝트 또는 후보를 찾을 수 없음
  - 500: 서버 오류

### 3.3 결과 내보내기 (Export)

#### 3.3.1 오디오 파일 내보내기

- **Endpoint**: `GET /projects/{projectId}/results/{candidateId}/export/audio`
- **Description**: 특정 후보의 오디오 파일을 지정된 형식으로 다운로드
- **Path Parameters**:
  - `projectId`: string
  - `candidateId`: string
- **Query Parameters**:
  - `format`: string (필수)
    - 가능한 값: `mp3-128`, `mp3-320`, `wav`, `flac`
- **Response**: Binary audio file
- **Headers**:
  - `Content-Disposition`: `attachment; filename="project_candidate_timestamp.mp3"`
- **Error Codes**:
  - 404: 후보를 찾을 수 없음

**Example**:
```
GET /projects/proj_001/results/cand_001/export/audio?format=mp3-320
```

#### 3.3.2 스크립트 파일 내보내기

- **Endpoint**: `GET /projects/{projectId}/results/{candidateId}/export/script`
- **Description**: 특정 후보의 스크립트를 지정된 형식으로 다운로드
- **Path Parameters**:
  - `projectId`: string
  - `candidateId`: string
- **Query Parameters**:
  - `format`: string (필수)
    - 가능한 값: `txt`, `srt`, `vtt`, `json`
- **Response**: 
  - `txt`: Plain text
  - `srt`: SubRip subtitle format
  - `vtt`: WebVTT subtitle format
  - `json`: JSON with full script and segments
- **Headers**:
  - `Content-Disposition`: `attachment; filename="project_candidate_timestamp.srt"`
- **Error Codes**:
  - 404: 후보를 찾을 수 없음

**JSON Format Response**:
```json
{
  "fullScript": "안녕하세요, 여러분! 오늘은 정말 멋진 날씨네요...",
  "segments": [
    {"start": 0.0, "end": 2.5, "text": "안녕하세요, 여러분!"},
    {"start": 2.5, "end": 5.0, "text": "오늘은 정말 멋진 날씨네요."}
  ],
  "generatedAt": "2025-01-30T15:00:00Z"
}
```

**SRT Format Example**:
```
1
00:00:00,000 --> 00:00:02,500
안녕하세요, 여러분!

2
00:00:02,500 --> 00:00:05,000
오늘은 정말 멋진 날씨네요.
```

**Example**:
```
GET /projects/proj_001/results/cand_001/export/script?format=srt
```

## 4. 공통 사항

### 4.1 지원 파일 형식

- `audio/mp3` 또는 `audio/mpeg`
- `audio/wav`
- `video/mp4`

### 4.2 파일 크기 제한

- 최대 100MB

### 4.3 지원 언어

| 코드 | 언어명 (한글) | 언어명 (영문) |
|------|--------------|--------------|
| en   | 영어         | English      |
| ja   | 일본어       | Japanese     |
| zh   | 중국어       | Chinese      |
| es   | 스페인어     | Spanish      |
| fr   | 프랑스어     | French       |
| de   | 독일어       | German       |

### 4.4 처리 단계 (Manual Dubbing)

1. **stt**: 음성을 텍스트로 변환 (STT)
2. **translation**: 텍스트 번역
3. **tts**: 텍스트를 음성으로 합성 (TTS)
4. **quality**: 품질 검증

### 4.5 타임아웃 설정

- 파일 업로드: 300초 (5분)
- 처리 시작: 30초
- 상태 조회 (폴링): 5초
- 결과 조회: 10초
- AI 리뷰 에이전트: 15초
- 기타 API: 10초

### 4.6 에러 처리 원칙

- 모든 에러는 HTTP 상태 코드와 함께 `message` 필드 포함
- `errorCode` 필드로 클라이언트에서 특정 에러 처리 가능
- 타임아웃 시 적절한 에러 메시지 반환

## 5. 구현 우선순위

### Phase 1 (필수)

1. Manual Dubbing 파일 업로드 (1.1.1)
2. Manual Dubbing 처리 시작 (1.2.1)
3. Manual Dubbing 상태 조회 (1.2.2)
4. Manual Dubbing 결과 조회 (1.3.1)
5. Results Comparison 프로젝트 결과 조회 (3.1.1)

### Phase 2 (중요)

6. Manual Dubbing 처리 취소 (1.2.4)
7. Manual Dubbing 작업 목록 (1.2.5)
8. Custom Dubbing WebSocket 기본 (2.1.1-2.1.4)
9. Results Comparison AI 리뷰 에이전트 (3.2.1)
10. Results Comparison 오디오 내보내기 (3.3.1)

### Phase 3 (추가)

11. 청크 업로드 (1.1.2)
12. Custom Dubbing WebSocket 고급 기능 (일시정지/재개/중지)
13. Results Comparison 스크립트 내보내기 (3.3.2)

## 6. 참고 파일

### Frontend 구현 파일

- **Manual Dubbing**:
  - `onair-frontend/src/features/manual-dubbing/api/uploadService.ts`
  - `onair-frontend/src/features/manual-dubbing/api/processingService.ts`
  - `onair-frontend/src/features/manual-dubbing/api/resultService.ts`
  - `onair-frontend/src/features/manual-dubbing/types/manualDubbing.types.ts`

- **Custom Dubbing**:
  - `onair-frontend/src/features/custom-dubbing/services/WorkflowWebSocket.ts`
  - `onair-frontend/src/features/custom-dubbing/stores/executionStore.ts`
  - `onair-frontend/src/features/custom-dubbing/utils/workflowExecution.ts`

- **Results Comparison**:
  - `onair-frontend/specs/4-results-page/contracts/api-contract.yaml`
  - `onair-frontend/src/features/result-comparison/pages/ResultsPage.tsx`

## 7. 데이터 타입 정의

### Manual Dubbing 타입

#### UploadedFile
```typescript
interface UploadedFile {
  fileId: string;           // 서버에서 생성된 파일 ID
  originalName: string;     // 원본 파일명
  size: number;             // 파일 크기 (bytes)
  format: string;           // 파일 형식 (MIME type)
  duration?: number;        // 오디오 길이 (초, 선택사항)
  uploadPath: string;       // 서버 업로드 경로
}
```

#### DubbingJob
```typescript
interface DubbingJob {
  jobId: string;                                    // 작업 ID
  fileId: string;                                   // 업로드된 파일 ID
  targetLanguage: string;                           // 대상 언어
  status: 'pending' | 'processing' | 'completed' | 'failed';  // 작업 상태
  progress: number;                                 // 전체 진행률 (0-100)
  createdAt: string;                               // 작업 생성 시간 (ISO 8601)
  completedAt?: string;                            // 작업 완료 시간
  errorMessage?: string;                           // 에러 메시지
  estimatedTime?: number;                          // 예상 소요 시간 (초)
}
```

#### ProcessingStage
```typescript
interface ProcessingStage {
  stage: 'stt' | 'translation' | 'tts' | 'quality';  // 처리 단계
  progress: number;                                   // 해당 단계 진행률 (0-100)
  detailMessage: string;                             // 상세 메시지
  error?: string;                                    // 에러 메시지 (에러 발생 시)
}
```

#### QualityMetrics
```typescript
interface QualityMetrics {
  mos: number;        // MOS (Mean Opinion Score) 점수 (1-5)
  accuracy: number;   // 정확도 퍼센트 (0-100)
  similarity: number; // 유사도 퍼센트 (0-100)
}
```

### Custom Dubbing 타입

#### WorkflowExecutionMessage
```typescript
interface WorkflowExecutionMessage {
  type: 'start' | 'progress' | 'complete' | 'error' | 'pause' | 'resume' | 'stop';
  workflowId: string;
  nodeId?: string;
  data?: any;
  timestamp: number;
}
```

#### NodeProgressUpdate
```typescript
interface NodeProgressUpdate {
  nodeId: string;
  status: 'idle' | 'running' | 'completed' | 'error' | 'paused';
  progress: number;  // 0-100
  message?: string;
  result?: any;
  error?: string;
}
```

## 8. 보안 고려사항

1. **인증/인가**
   - 모든 API 호출 시 JWT 토큰 검증
   - 파일 업로드 시 사용자별 저장 공간 격리
   - 다운로드 URL에 임시 토큰 또는 서명 포함

2. **파일 검증**
   - 파일 크기 제한 (100MB) 서버 측 검증
   - 파일 형식 MIME type 검증
   - 악성 코드 스캔 (선택사항)

3. **Rate Limiting**
   - API 호출 빈도 제한
   - 파일 업로드 횟수 제한

4. **데이터 보관**
   - 결과 파일 자동 만료 (예: 7일)
   - 개인정보 암호화 저장

## 9. 에러 코드 참조표

| HTTP 코드 | 에러 상황 | 클라이언트 대응 |
|----------|----------|---------------|
| 400 | 잘못된 요청 | 요청 파라미터 확인 |
| 401 | 인증 실패 | 로그인 필요 |
| 403 | 권한 없음 | 접근 권한 확인 |
| 404 | 리소스 없음 | 해당 자원이 존재하지 않음 |
| 409 | 충돌 | 이미 처리 중이거나 불가능한 상태 |
| 410 | 만료됨 | 결과가 만료되어 재처리 필요 |
| 413 | 파일 크기 초과 | 파일 크기를 줄여야 함 |
| 415 | 지원하지 않는 파일 형식 | 지원 형식으로 변환 필요 |
| 500 | 서버 오류 | 잠시 후 재시도 |

## 10. 테스트 시나리오

### Manual Dubbing 기본 플로우
1. 파일 업로드 → `POST /dubbing/manual/upload`
2. 처리 시작 → `POST /dubbing/manual/process`
3. 상태 조회 (폴링) → `GET /dubbing/manual/status/{jobId}`
4. 결과 조회 → `GET /dubbing/manual/result/{jobId}`
5. 파일 다운로드 → `downloadUrl` 사용

### Custom Dubbing 기본 플로우
1. WebSocket 연결 → `ws://localhost:8081/workflow`
2. 워크플로우 시작 → `type: 'start'` 메시지 전송
3. 진행 상황 수신 → `type: 'progress'` 메시지 수신
4. 완료 → `type: 'complete'` 메시지 수신

### Results Comparison 기본 플로우
1. 프로젝트 결과 조회 → `GET /projects/{projectId}/results`
2. 특정 후보 상세 평가 → `POST /projects/{projectId}/candidates/{candidateId}/review`
3. 오디오 내보내기 → `GET /projects/{projectId}/results/{candidateId}/export/audio?format=mp3-320`
4. 스크립트 내보내기 → `GET /projects/{projectId}/results/{candidateId}/export/script?format=srt`

## 11. 추가 참고사항

- 프론트엔드는 현재 Mock 모드로 동작 중입니다
- 실제 API 구현 시 프론트엔드의 `import.meta.env.DEV` 조건문을 제거하면 실제 API를 호출합니다
- WebSocket은 Mock 모드가 기본값이며, `mockMode: false` 설정 시 실제 연결을 시도합니다

