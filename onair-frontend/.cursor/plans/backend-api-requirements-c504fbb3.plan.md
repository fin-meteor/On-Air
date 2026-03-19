<!-- c504fbb3-1624-47d9-91b7-e2ce700e8002 1c2f238f-c138-4368-a22f-c4814bd85b0b -->
# OnAir 백엔드 API 요구사항 문서

## 개요

OnAir 프로젝트의 Manual Dubbing과 Custom Dubbing 기능 구현을 위한 백엔드 API 명세입니다.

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

### 1.3 결과 조회 및 다운로드

#### 1.3.1 결과 조회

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


#### 1.3.3 상세 품질 지표 조회

- **Endpoint**: `GET /dubbing/manual/quality-details/{jobId}`
- **Timeout**: 10초
- **Response**:
```typescript
{
  success: true,
  data: {
    mos: {
      score: number,
      details: {
        clarity: number,
        naturalness: number,
        pronunciation: number,
        intonation: number
      }
    },
    accuracy: {
      score: number,
      details: {
        wordAccuracy: number,
        pronunciationAccuracy: number,
        timingAccuracy: number
      }
    },
    similarity: {
      score: number,
      details: {
        prosodyMatch: number,
        toneMatch: number,
        speedMatch: number,
        pauseMatch: number
      }
    }
  }
}
```


#### 1.3.4 결과 만료 시간 확인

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


#### 1.3.5 다운로드 이력 기록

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

#### 1.3.6 결과 삭제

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

## 3. 공통 사항

### 3.1 지원 파일 형식

- `audio/mp3` 또는 `audio/mpeg`
- `audio/wav`
- `video/mp4`

### 3.2 파일 크기 제한

- 최대 100MB

### 3.3 지원 언어

| 코드 | 언어명 (한글) | 언어명 (영문) |

|------|--------------|--------------|

| en   | 영어         | English      |

| ja   | 일본어       | Japanese     |

| zh   | 중국어       | Chinese      |

| es   | 스페인어     | Spanish      |

| fr   | 프랑스어     | French       |

| de   | 독일어       | German       |

### 3.4 처리 단계 (Manual Dubbing)

1. **stt**: 음성을 텍스트로 변환 (STT)
2. **translation**: 텍스트 번역
3. **tts**: 텍스트를 음성으로 합성 (TTS)
4. **quality**: 품질 검증

### 3.5 타임아웃 설정

- 파일 업로드: 300초 (5분)
- 처리 시작: 30초
- 상태 조회 (폴링): 5초
- 결과 조회: 10초
- 기타 API: 10초

### 3.6 에러 처리 원칙

- 모든 에러는 HTTP 상태 코드와 함께 `message` 필드 포함
- `errorCode` 필드로 클라이언트에서 특정 에러 처리 가능
- 타임아웃 시 적절한 에러 메시지 반환

## 4. 구현 우선순위

### Phase 1 (필수)

1. Manual Dubbing 파일 업로드 (1.1.1)
2. Manual Dubbing 처리 시작 (1.2.1)
3. Manual Dubbing 상태 조회 (1.2.2)
4. Manual Dubbing 결과 조회 (1.3.1)

### Phase 2 (중요)

5. Manual Dubbing 처리 취소 (1.2.4)
6. Manual Dubbing 작업 목록 (1.2.5)
7. Custom Dubbing WebSocket 기본 (2.1.1-2.1.4)

### Phase 3 (추가)

8. 청크 업로드 (1.1.2)
9. 상세 품질 지표 (1.3.3)
10. Custom Dubbing WebSocket 고급 기능 (일시정지/재개/중지)

## 5. 참고 파일

### Frontend 구현 파일

- **Manual Dubbing**:
  - `src/features/manual-dubbing/api/uploadService.ts`
  - `src/features/manual-dubbing/api/processingService.ts`
  - `src/features/manual-dubbing/api/resultService.ts`
  - `src/features/manual-dubbing/types/manualDubbing.types.ts`

- **Custom Dubbing**:
  - `src/features/custom-dubbing/services/WorkflowWebSocket.ts`
  - `src/features/custom-dubbing/stores/executionStore.ts`
  - `src/features/custom-dubbing/utils/workflowExecution.ts`