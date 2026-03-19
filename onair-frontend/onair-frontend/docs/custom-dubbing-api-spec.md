# 커스텀 더빙 모드 API 명세서

## 개요

커스텀 더빙 모드는 사용자가 노드 기반 워크플로우를 직접 설계하고 실행할 수 있는 전문가용 기능입니다. 이 문서는 프론트엔드에서 사용하는 모든 API 엔드포인트와 데이터 구조를 정의합니다.

---

## 1. REST API (현재 사용 중)

> **참고:** 이전에는 WebSocket을 사용했으나, 현재는 REST API로 전환되었습니다. WebSocket 관련 내용은 하단 "레거시: WebSocket API" 섹션을 참조하세요.

### 1.1 워크플로우 실행

**엔드포인트:** `POST /api/workflows/{workflowId}/execute` 또는 `POST /api/workflows/execute`

**요청 헤더:**
```
Content-Type: application/json
Cookie: {JWT token}
```

**요청 본문:**
```json
{
  "nodes": [
    {
      "id": "node-1",
      "type": "ai-agent",
      "position": { "x": 120, "y": 240 },
      "data": {
        "label": "오디오 입력",
        "agentType": "audio-input",
        "category": "input",
        "status": "idle",
        "config": {
          "file": "audio.mp3",
          "sourceLanguage": "ko",
          "targetLanguage": "en"
        }
      }
    },
    {
      "id": "sticky-1",
      "type": "sticky-note",
      "position": { "x": 500, "y": 100 },
      "data": {
        "text": "메모 내용",
        "isDark": false
      }
    }
  ],
  "edges": [
    {
      "id": "e1-2",
      "source": "node-1",
      "target": "node-2",
      "sourceHandle": "audio_out",
      "targetHandle": "audio_in"
    }
  ],
  "config": {},
  "title": "커스텀 더빙 워크플로우",
  "description": "커스텀 더빙 워크플로우 실행",
  "projectType": "custom"
}
```

**응답:**
```json
{
  "success": true,
  "data": {
    "executionId": "exec-1234567890",
    "workflowId": "workflow-123",
    "status": "running",
    "message": "워크플로우 실행이 시작되었습니다"
  }
}
```

**필수 필드:**
- `title`: 프로젝트 제목 (필수)
- `description`: 프로젝트 설명 (필수)
- `projectType`: 프로젝트 타입 (필수, 커스텀 모드의 경우 `"custom"`)

**설명:**
- `workflowId`가 제공되면 해당 워크플로우를 업데이트하고 실행합니다.
- `workflowId`가 없으면 새 워크플로우로 실행합니다.
- 실행 시작 후 클라이언트는 `executionId`를 사용하여 실행 상태를 폴링합니다.
- 메모(스티키 노트) 노드가 포함된 경우, `position` 필드에 좌표 정보가 포함되어 저장됩니다.

### 1.2 실행 상태 조회

**엔드포인트:** `GET /api/workflows/executions/{executionId}`

**요청 헤더:**
```
Cookie: {JWT token}
```

**응답:**
```json
{
  "success": true,
  "data": {
    "id": "exec-1234567890",
    "workflowId": "workflow-123",
    "status": "running",
    "progress": 50,
    "startTime": "2024-01-01T00:00:00Z",
    "endTime": null,
    "nodeStates": {
      "node-1": {
        "status": "completed",
        "progress": 100,
        "result": { "output": "..." },
        "message": "처리 완료"
      },
      "node-2": {
        "status": "running",
        "progress": 50,
        "message": "음성 분리 중..."
      }
    },
    "results": {
      "node-1": { "output": "..." }
    },
    "errors": []
  }
}
```

**상태 값:**
- `idle`: 대기 중
- `running`: 실행 중
- `paused`: 일시정지됨 (현재 미사용)
- `completed`: 완료
- `error`: 오류 발생
- `stopped`: 중지됨 (현재 미사용)

**폴링:**
- 클라이언트는 실행이 완료될 때까지 주기적으로(예: 2초마다) 상태를 조회합니다.
- `status`가 `completed`, `error`, 또는 `stopped`가 되면 폴링을 중지합니다.

#### 1.2.1 템플릿별 실행 요청 예시

##### 1. 음원 분리 템플릿

```json
{
  "nodes": [
    {
      "id": "node-1",
      "type": "ai-agent",
      "position": { "x": 120, "y": 240 },
      "data": {
        "label": "오디오 입력",
        "agentType": "audio-input",
        "category": "input",
        "status": "idle",
        "config": {
          "file": "audio.wav",
          "sourceLanguage": "ko",
          "targetLanguage": "en"
        }
      }
    },
    {
      "id": "node-2",
      "type": "ai-agent",
      "position": { "x": 360, "y": 240 },
      "data": {
        "label": "음원 분리",
        "agentType": "audio-separation-agent",
        "category": "preprocessing",
        "status": "idle"
      }
    },
    {
      "id": "node-3",
      "type": "ai-agent",
      "position": { "x": 600, "y": 240 },
      "data": {
        "label": "오디오 내보내기",
        "agentType": "audio-output",
        "category": "output",
        "status": "idle"
      }
    }
  ],
  "edges": [
    {
      "id": "e1-2",
      "source": "node-1",
      "target": "node-2",
      "sourceHandle": "audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e2-3",
      "source": "node-2",
      "target": "node-3",
      "sourceHandle": "clean_audio_out",
      "targetHandle": "audio_in"
    }
  ],
  "title": "음원 분리 프로젝트",
  "description": "오디오에서 배경음악과 노이즈를 제거하여 깨끗한 음성만 추출",
  "projectType": "custom"
}
```

##### 2. 음성-텍스트 변환 (STT) 템플릿

```json
{
  "nodes": [
    {
      "id": "node-1",
      "type": "ai-agent",
      "position": { "x": 120, "y": 240 },
      "data": {
        "label": "오디오 입력",
        "agentType": "audio-input",
        "category": "input",
        "status": "idle",
        "config": {
          "file": "audio.wav",
          "sourceLanguage": "ko",
          "targetLanguage": "en"
        }
      }
    },
    {
      "id": "node-2",
      "type": "ai-agent",
      "position": { "x": 360, "y": 240 },
      "data": {
        "label": "음원 분리",
        "agentType": "audio-separation-agent",
        "category": "preprocessing",
        "status": "idle"
      }
    },
    {
      "id": "node-3",
      "type": "ai-agent",
      "position": { "x": 600, "y": 240 },
      "data": {
        "label": "음성-텍스트 변환",
        "agentType": "stt-agent",
        "category": "preprocessing",
        "status": "idle"
      }
    },
    {
      "id": "node-4",
      "type": "ai-agent",
      "position": { "x": 840, "y": 240 },
      "data": {
        "label": "텍스트 내보내기",
        "agentType": "text-export",
        "category": "output",
        "status": "idle"
      }
    }
  ],
  "edges": [
    {
      "id": "e1-2",
      "source": "node-1",
      "target": "node-2",
      "sourceHandle": "audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e2-3",
      "source": "node-2",
      "target": "node-3",
      "sourceHandle": "clean_audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e3-4",
      "source": "node-3",
      "target": "node-4",
      "sourceHandle": "transcription_out",
      "targetHandle": "text_in"
    }
  ],
  "title": "STT 프로젝트",
  "description": "오디오를 텍스트로 변환하여 스크립트를 추출",
  "projectType": "custom"
}
```

##### 3. 번역 템플릿

```json
{
  "nodes": [
    {
      "id": "node-1",
      "type": "ai-agent",
      "position": { "x": 120, "y": 240 },
      "data": {
        "label": "오디오 입력",
        "agentType": "audio-input",
        "category": "input",
        "status": "idle",
        "config": {
          "file": "audio.wav",
          "sourceLanguage": "ko",
          "targetLanguage": "en"
        }
      }
    },
    {
      "id": "node-2",
      "type": "ai-agent",
      "position": { "x": 360, "y": 240 },
      "data": {
        "label": "음원 분리",
        "agentType": "audio-separation-agent",
        "category": "preprocessing",
        "status": "idle"
      }
    },
    {
      "id": "node-3",
      "type": "ai-agent",
      "position": { "x": 600, "y": 240 },
      "data": {
        "label": "음성-텍스트 변환",
        "agentType": "stt-agent",
        "category": "preprocessing",
        "status": "idle"
      }
    },
    {
      "id": "node-4",
      "type": "ai-agent",
      "position": { "x": 840, "y": 240 },
      "data": {
        "label": "번역 에이전트",
        "agentType": "translation-agent",
        "category": "generation",
        "status": "idle"
      }
    },
    {
      "id": "node-5",
      "type": "ai-agent",
      "position": { "x": 1080, "y": 240 },
      "data": {
        "label": "텍스트 내보내기",
        "agentType": "text-export",
        "category": "output",
        "status": "idle"
      }
    }
  ],
  "edges": [
    {
      "id": "e1-2",
      "source": "node-1",
      "target": "node-2",
      "sourceHandle": "audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e2-3",
      "source": "node-2",
      "target": "node-3",
      "sourceHandle": "clean_audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e3-4",
      "source": "node-3",
      "target": "node-4",
      "sourceHandle": "transcription_out",
      "targetHandle": "text_in"
    },
    {
      "id": "e4-5",
      "source": "node-4",
      "target": "node-5",
      "sourceHandle": "translations_out",
      "targetHandle": "text_in"
    }
  ],
  "title": "번역 프로젝트",
  "description": "음성을 텍스트로 변환하고 번역하여 스크립트를 추출",
  "projectType": "custom"
}
```

##### 4. 더빙 템플릿

```json
{
  "nodes": [
    {
      "id": "node-1",
      "type": "ai-agent",
      "position": { "x": 120, "y": 240 },
      "data": {
        "label": "오디오 입력",
        "agentType": "audio-input",
        "category": "input",
        "status": "idle",
        "config": {
          "file": "audio.wav",
          "sourceLanguage": "ko",
          "targetLanguage": "en"
        }
      }
    },
    {
      "id": "node-2",
      "type": "ai-agent",
      "position": { "x": 360, "y": 240 },
      "data": {
        "label": "음원 분리",
        "agentType": "audio-separation-agent",
        "category": "preprocessing",
        "status": "idle"
      }
    },
    {
      "id": "node-3",
      "type": "ai-agent",
      "position": { "x": 600, "y": 240 },
      "data": {
        "label": "음성-텍스트 변환",
        "agentType": "stt-agent",
        "category": "preprocessing",
        "status": "idle"
      }
    },
    {
      "id": "node-4",
      "type": "ai-agent",
      "position": { "x": 840, "y": 180 },
      "data": {
        "label": "번역 에이전트",
        "agentType": "translation-agent",
        "category": "generation",
        "status": "idle"
      }
    },
    {
      "id": "node-5",
      "type": "ai-agent",
      "position": { "x": 840, "y": 300 },
      "data": {
        "label": "운율 추출",
        "agentType": "prosody-extract-agent",
        "category": "preprocessing",
        "status": "idle"
      }
    },
    {
      "id": "node-6",
      "type": "ai-agent",
      "position": { "x": 1080, "y": 240 },
      "data": {
        "label": "음성 합성",
        "agentType": "tts-agent",
        "category": "generation",
        "status": "idle"
      }
    },
    {
      "id": "node-7",
      "type": "ai-agent",
      "position": { "x": 1320, "y": 240 },
      "data": {
        "label": "오디오 내보내기",
        "agentType": "audio-output",
        "category": "output",
        "status": "idle"
      }
    }
  ],
  "edges": [
    {
      "id": "e1-2",
      "source": "node-1",
      "target": "node-2",
      "sourceHandle": "audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e2-3",
      "source": "node-2",
      "target": "node-3",
      "sourceHandle": "clean_audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e3-4",
      "source": "node-3",
      "target": "node-4",
      "sourceHandle": "transcription_out",
      "targetHandle": "text_in"
    },
    {
      "id": "e2-5",
      "source": "node-2",
      "target": "node-5",
      "sourceHandle": "clean_audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e4-6",
      "source": "node-4",
      "target": "node-6",
      "sourceHandle": "translations_out",
      "targetHandle": "text_in"
    },
    {
      "id": "e5-6",
      "source": "node-5",
      "target": "node-6",
      "sourceHandle": "prosody_out",
      "targetHandle": "prosody_in"
    },
    {
      "id": "e6-7",
      "source": "node-6",
      "target": "node-7",
      "sourceHandle": "audio_out",
      "targetHandle": "audio_in"
    }
  ],
  "title": "더빙 프로젝트",
  "description": "음성을 텍스트로 변환하고 번역한 뒤 새로운 음성으로 합성하는 기본 더빙 파이프라인",
  "projectType": "custom"
}
```

##### 5. 기본 더빙 워크플로우 (스탠다드) 템플릿

```json
{
  "nodes": [
    {
      "id": "node-1",
      "type": "ai-agent",
      "position": { "x": 120, "y": 240 },
      "data": {
        "label": "오디오 입력",
        "agentType": "audio-input",
        "category": "input",
        "status": "idle",
        "config": {
          "file": "audio.wav",
          "sourceLanguage": "ko",
          "targetLanguage": "en"
        }
      }
    },
    {
      "id": "node-2",
      "type": "ai-agent",
      "position": { "x": 360, "y": 240 },
      "data": {
        "label": "음원 분리",
        "agentType": "audio-separation-agent",
        "category": "preprocessing",
        "status": "idle"
      }
    },
    {
      "id": "node-3",
      "type": "ai-agent",
      "position": { "x": 600, "y": 180 },
      "data": {
        "label": "음성-텍스트 변환",
        "agentType": "stt-agent",
        "category": "preprocessing",
        "status": "idle"
      }
    },
    {
      "id": "node-4",
      "type": "ai-agent",
      "position": { "x": 840, "y": 180 },
      "data": {
        "label": "번역 에이전트",
        "agentType": "translation-agent",
        "category": "generation",
        "status": "idle"
      }
    },
    {
      "id": "node-5",
      "type": "ai-agent",
      "position": { "x": 840, "y": 300 },
      "data": {
        "label": "운율 추출",
        "agentType": "prosody-extract-agent",
        "category": "preprocessing",
        "status": "idle"
      }
    },
    {
      "id": "node-6",
      "type": "ai-agent",
      "position": { "x": 1080, "y": 240 },
      "data": {
        "label": "음성 합성",
        "agentType": "tts-agent",
        "category": "generation",
        "status": "idle"
      }
    },
    {
      "id": "node-7",
      "type": "ai-agent",
      "position": { "x": 1320, "y": 180 },
      "data": {
        "label": "품질 평가",
        "agentType": "quality-agent",
        "category": "evaluation",
        "status": "idle"
      }
    },
    {
      "id": "node-8",
      "type": "ai-agent",
      "position": { "x": 1320, "y": 300 },
      "data": {
        "label": "유사도 평가",
        "agentType": "similarity-agent",
        "category": "evaluation",
        "status": "idle"
      }
    },
    {
      "id": "node-9",
      "type": "ai-agent",
      "position": { "x": 1560, "y": 240 },
      "data": {
        "label": "오디오 내보내기",
        "agentType": "audio-output",
        "category": "output",
        "status": "idle"
      }
    }
  ],
  "edges": [
    {
      "id": "e1-2",
      "source": "node-1",
      "target": "node-2",
      "sourceHandle": "audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e2-3",
      "source": "node-2",
      "target": "node-3",
      "sourceHandle": "clean_audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e3-4",
      "source": "node-3",
      "target": "node-4",
      "sourceHandle": "transcription_out",
      "targetHandle": "text_in"
    },
    {
      "id": "e2-5",
      "source": "node-2",
      "target": "node-5",
      "sourceHandle": "clean_audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e4-6",
      "source": "node-4",
      "target": "node-6",
      "sourceHandle": "translations_out",
      "targetHandle": "text_in"
    },
    {
      "id": "e5-6",
      "source": "node-5",
      "target": "node-6",
      "sourceHandle": "prosody_out",
      "targetHandle": "prosody_in"
    },
    {
      "id": "e6-7",
      "source": "node-6",
      "target": "node-7",
      "sourceHandle": "audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e6-8",
      "source": "node-6",
      "target": "node-8",
      "sourceHandle": "audio_out",
      "targetHandle": "generated_audio_in"
    },
    {
      "id": "e6-9",
      "source": "node-6",
      "target": "node-9",
      "sourceHandle": "audio_out",
      "targetHandle": "audio_in"
    }
  ],
  "title": "기본 더빙 워크플로우",
  "description": "음성을 텍스트로 변환하고 번역한 뒤 더빙 음성을 생성하는 기본적인 파이프라인",
  "projectType": "custom"
}
```

##### 6. 품질 평가 템플릿

```json
{
  "nodes": [
    {
      "id": "node-1",
      "type": "ai-agent",
      "position": { "x": 120, "y": 240 },
      "data": {
        "label": "오디오 입력",
        "agentType": "audio-input",
        "category": "input",
        "status": "idle",
        "config": {
          "file": "audio.wav",
          "sourceLanguage": "ko",
          "targetLanguage": "en"
        }
      }
    },
    {
      "id": "node-2",
      "type": "ai-agent",
      "position": { "x": 360, "y": 240 },
      "data": {
        "label": "음원 분리",
        "agentType": "audio-separation-agent",
        "category": "preprocessing",
        "status": "idle"
      }
    },
    {
      "id": "node-3",
      "type": "ai-agent",
      "position": { "x": 600, "y": 240 },
      "data": {
        "label": "음성-텍스트 변환",
        "agentType": "stt-agent",
        "category": "preprocessing",
        "status": "idle"
      }
    },
    {
      "id": "node-4",
      "type": "ai-agent",
      "position": { "x": 840, "y": 180 },
      "data": {
        "label": "번역 에이전트",
        "agentType": "translation-agent",
        "category": "generation",
        "status": "idle"
      }
    },
    {
      "id": "node-5",
      "type": "ai-agent",
      "position": { "x": 840, "y": 300 },
      "data": {
        "label": "운율 추출",
        "agentType": "prosody-extract-agent",
        "category": "preprocessing",
        "status": "idle"
      }
    },
    {
      "id": "node-6",
      "type": "ai-agent",
      "position": { "x": 1080, "y": 240 },
      "data": {
        "label": "음성 합성",
        "agentType": "tts-agent",
        "category": "generation",
        "status": "idle"
      }
    },
    {
      "id": "node-7",
      "type": "ai-agent",
      "position": { "x": 1320, "y": 240 },
      "data": {
        "label": "품질 평가",
        "agentType": "quality-agent",
        "category": "evaluation",
        "status": "idle"
      }
    },
    {
      "id": "node-8",
      "type": "ai-agent",
      "position": { "x": 1560, "y": 240 },
      "data": {
        "label": "오디오 내보내기",
        "agentType": "audio-output",
        "category": "output",
        "status": "idle"
      }
    }
  ],
  "edges": [
    {
      "id": "e1-2",
      "source": "node-1",
      "target": "node-2",
      "sourceHandle": "audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e2-3",
      "source": "node-2",
      "target": "node-3",
      "sourceHandle": "clean_audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e3-4",
      "source": "node-3",
      "target": "node-4",
      "sourceHandle": "transcription_out",
      "targetHandle": "text_in"
    },
    {
      "id": "e2-5",
      "source": "node-2",
      "target": "node-5",
      "sourceHandle": "clean_audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e4-6",
      "source": "node-4",
      "target": "node-6",
      "sourceHandle": "translations_out",
      "targetHandle": "text_in"
    },
    {
      "id": "e5-6",
      "source": "node-5",
      "target": "node-6",
      "sourceHandle": "prosody_out",
      "targetHandle": "prosody_in"
    },
    {
      "id": "e6-7",
      "source": "node-6",
      "target": "node-7",
      "sourceHandle": "audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e6-8",
      "source": "node-6",
      "target": "node-8",
      "sourceHandle": "audio_out",
      "targetHandle": "audio_in"
    }
  ],
  "title": "품질 평가 프로젝트",
  "description": "더빙 음성의 품질을 평가하여 MOS와 WER 점수를 확인",
  "projectType": "custom"
}
```

##### 7. 유사도 평가 템플릿

```json
{
  "nodes": [
    {
      "id": "node-1",
      "type": "ai-agent",
      "position": { "x": 120, "y": 240 },
      "data": {
        "label": "오디오 입력",
        "agentType": "audio-input",
        "category": "input",
        "status": "idle",
        "config": {
          "file": "audio.wav",
          "sourceLanguage": "ko",
          "targetLanguage": "en"
        }
      }
    },
    {
      "id": "node-2",
      "type": "ai-agent",
      "position": { "x": 360, "y": 240 },
      "data": {
        "label": "음원 분리",
        "agentType": "audio-separation-agent",
        "category": "preprocessing",
        "status": "idle"
      }
    },
    {
      "id": "node-3",
      "type": "ai-agent",
      "position": { "x": 600, "y": 240 },
      "data": {
        "label": "음성-텍스트 변환",
        "agentType": "stt-agent",
        "category": "preprocessing",
        "status": "idle"
      }
    },
    {
      "id": "node-4",
      "type": "ai-agent",
      "position": { "x": 840, "y": 180 },
      "data": {
        "label": "번역 에이전트",
        "agentType": "translation-agent",
        "category": "generation",
        "status": "idle"
      }
    },
    {
      "id": "node-5",
      "type": "ai-agent",
      "position": { "x": 840, "y": 300 },
      "data": {
        "label": "운율 추출",
        "agentType": "prosody-extract-agent",
        "category": "preprocessing",
        "status": "idle"
      }
    },
    {
      "id": "node-6",
      "type": "ai-agent",
      "position": { "x": 1080, "y": 240 },
      "data": {
        "label": "음성 합성",
        "agentType": "tts-agent",
        "category": "generation",
        "status": "idle"
      }
    },
    {
      "id": "node-7",
      "type": "ai-agent",
      "position": { "x": 1320, "y": 240 },
      "data": {
        "label": "유사도 평가",
        "agentType": "similarity-agent",
        "category": "evaluation",
        "status": "idle"
      }
    },
    {
      "id": "node-8",
      "type": "ai-agent",
      "position": { "x": 1560, "y": 240 },
      "data": {
        "label": "오디오 내보내기",
        "agentType": "audio-output",
        "category": "output",
        "status": "idle"
      }
    }
  ],
  "edges": [
    {
      "id": "e1-2",
      "source": "node-1",
      "target": "node-2",
      "sourceHandle": "audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e2-3",
      "source": "node-2",
      "target": "node-3",
      "sourceHandle": "clean_audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e3-4",
      "source": "node-3",
      "target": "node-4",
      "sourceHandle": "transcription_out",
      "targetHandle": "text_in"
    },
    {
      "id": "e2-5",
      "source": "node-2",
      "target": "node-5",
      "sourceHandle": "clean_audio_out",
      "targetHandle": "audio_in"
    },
    {
      "id": "e4-6",
      "source": "node-4",
      "target": "node-6",
      "sourceHandle": "translations_out",
      "targetHandle": "text_in"
    },
    {
      "id": "e5-6",
      "source": "node-5",
      "target": "node-6",
      "sourceHandle": "prosody_out",
      "targetHandle": "prosody_in"
    },
    {
      "id": "e6-7",
      "source": "node-6",
      "target": "node-7",
      "sourceHandle": "audio_out",
      "targetHandle": "generated_audio_in"
    },
    {
      "id": "e6-8",
      "source": "node-6",
      "target": "node-8",
      "sourceHandle": "audio_out",
      "targetHandle": "audio_in"
    }
  ],
  "title": "유사도 평가 프로젝트",
  "description": "생성된 더빙 음성이 원본 음성과 얼마나 유사한지 평가",
  "projectType": "custom"
}
```

### 1.3 워크플로우 저장

**엔드포인트:** `POST /api/workflows` (신규) 또는 `PUT /api/workflows/{workflowId}` (업데이트)

**요청 헤더:**
```
Content-Type: application/json
Cookie: {JWT token}
```

**요청 본문:**
```json
{
  "name": "나의 워크플로우",
  "description": "설명",
  "nodes": [
    {
      "id": "node-1",
      "type": "ai-agent",
      "position": { "x": 120, "y": 240 },
      "data": { ... }
    },
    {
      "id": "sticky-1",
      "type": "sticky-note",
      "position": { "x": 500, "y": 100 },
      "data": {
        "text": "메모 내용",
        "isDark": false
      }
    }
  ],
  "edges": [...],
  "projectId": "project-123"
}
```

**응답:**
```json
{
  "success": true,
  "data": {
    "id": "workflow-123",
    "name": "나의 워크플로우",
    "description": "설명",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

---

## 2. 레거시: WebSocket API (비활성화)

> **주의:** 이 섹션은 참고용입니다. 현재는 REST API를 사용합니다.

### 2.1 연결 정보

**연결 URL:**
```
ws://localhost:8081/workflow
```

**프로덕션 환경:**
```
wss://{domain}/workflow
```

**연결 설정:**
- 프로토콜: WebSocket (WS/WSS)
- 자동 재연결: 지원 (기본 3초 간격)
- 인증: Cookie 기반 JWT (withCredentials: true)

### 1.2 메시지 형식

모든 메시지는 JSON 형식으로 전송됩니다.

#### 기본 메시지 구조

```typescript
interface WorkflowExecutionMessage {
  type: 'start' | 'progress' | 'complete' | 'error' | 'pause' | 'resume' | 'stop';
  workflowId: string;
  nodeId?: string;
  data?: any;
  timestamp: number;
}
```

#### 노드 진행 상태 업데이트

```typescript
interface NodeProgressUpdate {
  nodeId: string;
  status: 'idle' | 'running' | 'completed' | 'error' | 'paused';
  progress: number; // 0-100
  message?: string;
  result?: any;
  error?: string;
}
```

### 1.3 클라이언트 → 서버 메시지

#### 1.3.1 워크플로우 실행 시작

**메시지 타입:** `start`

**요청 형식:**
```json
{
  "type": "start",
  "workflowId": "exec-1234567890",
  "data": {
    "nodes": [
      {
        "id": "node-1",
        "type": "ai-agent",
        "position": { "x": 120, "y": 240 },
        "data": {
          "label": "오디오 입력",
          "agentType": "audio-input",
          "category": "input",
          "status": "idle",
          "config": {
            "file": "audio.mp3",
            "sourceLanguage": "ko",
            "targetLanguage": "en"
          }
        }
      }
    ],
    "edges": [
      {
        "id": "e1-2",
        "source": "node-1",
        "target": "node-2",
        "sourceHandle": "audio_out",
        "targetHandle": "audio_in"
      }
    ]
  },
  "timestamp": 1234567890
}
```

**설명:**
- 워크플로우 실행을 시작합니다.
- `workflowId`: 고유한 실행 ID (프론트엔드에서 생성)
- `data.nodes`: 실행할 노드 배열
- `data.edges`: 노드 간 연결 정보

#### 1.3.2 워크플로우 일시정지

**메시지 타입:** `pause`

**요청 형식:**
```json
{
  "type": "pause",
  "workflowId": "exec-1234567890",
  "timestamp": 1234567890
}
```

#### 1.3.3 워크플로우 재개

**메시지 타입:** `resume`

**요청 형식:**
```json
{
  "type": "resume",
  "workflowId": "exec-1234567890",
  "timestamp": 1234567890
}
```

#### 1.3.4 워크플로우 중지

**메시지 타입:** `stop`

**요청 형식:**
```json
{
  "type": "stop",
  "workflowId": "exec-1234567890",
  "timestamp": 1234567890
}
```

### 1.4 서버 → 클라이언트 메시지

#### 1.4.1 노드 진행 상태 업데이트

**메시지 타입:** `progress`

**응답 형식:**
```json
{
  "type": "progress",
  "workflowId": "exec-1234567890",
  "nodeId": "node-2",
  "data": {
    "status": "running",
    "progress": 50,
    "message": "음성 분리 중...",
    "result": null,
    "error": null
  },
  "timestamp": 1234567890
}
```

**상태 값:**
- `idle`: 대기 중
- `running`: 실행 중
- `completed`: 완료
- `error`: 오류 발생
- `paused`: 일시정지됨

**로그 변환:**
- 프론트엔드는 서버에서 받은 `message` 필드를 자동으로 실행 로그에 추가합니다.
- 로그 타입은 `status` 값에 따라 자동 결정됩니다:
  - `error` → 로그 타입: `error`
  - `completed` → 로그 타입: `success`
  - 기타 → 로그 타입: `info`
- `message`가 없는 경우에도 `result`나 `error`가 있으면 기본 메시지가 로그에 추가됩니다.

#### 1.4.2 워크플로우 완료

**메시지 타입:** `complete`

**응답 형식:**
```json
{
  "type": "complete",
  "workflowId": "exec-1234567890",
  "data": {
    "overallProgress": 100,
    "results": {
      "node-1": { "output": "..." },
      "node-2": { "output": "..." }
    }
  },
  "timestamp": 1234567890
}
```

#### 1.4.3 오류 발생

**메시지 타입:** `error`

**응답 형식:**
```json
{
  "type": "error",
  "workflowId": "exec-1234567890",
  "nodeId": "node-2",
  "data": {
    "message": "음성 분리 실패",
    "error": "파일 형식이 지원되지 않습니다",
    "details": {}
  },
  "timestamp": 1234567890
}
```

---

## 3. 워크플로우 관리 API

### 3.1 워크플로우 저장 (중복 - 위 1.3 참조)

**엔드포인트:** `POST /api/workflows`

**요청 헤더:**
```
Content-Type: application/json
Cookie: {JWT token}
```

**요청 본문:**
```json
{
  "name": "나의 워크플로우",
  "description": "설명",
  "nodes": [
    {
      "id": "node-1",
      "type": "ai-agent",
      "position": { "x": 120, "y": 240 },
      "data": { ... }
    },
    {
      "id": "sticky-1",
      "type": "sticky-note",
      "position": { "x": 500, "y": 100 },
      "data": {
        "text": "메모 내용",
        "isDark": false
      }
    }
  ],
  "edges": [...],
  "projectId": "project-123" // 선택사항
}
```

**메모(스티키 노트) 노드:**
- `type`: `"sticky-note"`
- `position`: 메모의 캔버스 상 좌표 `{ x: number, y: number }` (필수, 저장 시 포함)
- `data.text`: 메모 텍스트 내용
- `data.isDark`: 다크 모드 여부
- 메모 노드는 워크플로우 실행에 영향을 주지 않으며, UI 표시용입니다.
- 워크플로우 저장 시 메모 노드도 함께 저장되며, `position` 좌표 정보도 함께 저장됩니다.
- 워크플로우 불러오기 시 메모 노드와 좌표가 복원됩니다.

**응답:**
```json
{
  "success": true,
  "data": {
    "id": "workflow-123",
    "name": "나의 워크플로우",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

### 3.2 워크플로우 불러오기

**엔드포인트:** `GET /api/workflows/{workflowId}`

**요청 헤더:**
```
Cookie: {JWT token}
```

**응답:**
```json
{
  "success": true,
  "data": {
    "id": "workflow-123",
    "name": "나의 워크플로우",
    "description": "설명",
    "nodes": [...],
    "edges": [...],
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

### 3.3 워크플로우 목록 조회

**엔드포인트:** `GET /api/workflows`

**쿼리 파라미터:**
- `projectId` (선택): 특정 프로젝트의 워크플로우만 조회
- `page` (선택): 페이지 번호 (기본값: 0)
- `size` (선택): 페이지 크기 (기본값: 20)

**응답:**
```json
{
  "success": true,
  "data": {
    "content": [
      {
        "id": "workflow-123",
        "name": "나의 워크플로우",
        "description": "설명",
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ],
    "totalElements": 10,
    "totalPages": 1,
    "page": 0,
    "size": 20
  }
}
```

### 3.4 워크플로우 삭제

**엔드포인트:** `DELETE /api/workflows/{workflowId}`

**요청 헤더:**
```
Cookie: {JWT token}
```

**응답:**
```json
{
  "success": true,
  "message": "워크플로우가 삭제되었습니다"
}
```

### 3.5 실행 이력 조회

**엔드포인트:** `GET /api/workflows/{workflowId}/executions`

**쿼리 파라미터:**
- `page` (선택): 페이지 번호
- `size` (선택): 페이지 크기

**응답:**
```json
{
  "success": true,
  "data": {
    "content": [
      {
        "id": "exec-123",
        "workflowId": "workflow-123",
        "status": "completed",
        "startTime": "2024-01-01T00:00:00Z",
        "endTime": "2024-01-01T00:05:00Z",
        "progress": 100
      }
    ],
    "totalElements": 5,
    "totalPages": 1
  }
}
```

### 3.6 실행 상세 조회

**엔드포인트:** `GET /api/workflows/executions/{executionId}`

**응답:**
```json
{
  "success": true,
  "data": {
    "id": "exec-123",
    "workflowId": "workflow-123",
    "status": "completed",
    "startTime": "2024-01-01T00:00:00Z",
    "endTime": "2024-01-01T00:05:00Z",
    "progress": 100,
    "nodeStates": {
      "node-1": {
        "status": "completed",
        "progress": 100,
        "result": { "output": "..." }
      }
    },
    "errors": []
  }
}
```

---

## 4. 데이터 구조

### 4.1 Node 구조

```typescript
interface Node {
  id: string;
  type: 'ai-agent' | 'sticky-note';
  position: { x: number; y: number };
  data: NodeData | StickyNoteData;
}

// AI Agent 노드 데이터
interface NodeData {
  label: string;
  agentType: AIAgentType;
  category: 'input' | 'preprocessing' | 'generation' | 'evaluation' | 'output' | 'utility';
  status: 'idle' | 'running' | 'completed' | 'error' | 'disabled';
  icon: string;
  isDark: boolean;
  config?: Record<string, any>;
  inputs?: PortDefinition[];
  outputs?: PortDefinition[];
  resultPreview?: string;
  disabled?: boolean;
  highlightedPorts?: string[];
  executionTime?: number;
  lastExecuted?: Date;
  errorMessage?: string;
}

// 스티키 노트(메모) 노드 데이터
interface StickyNoteData {
  text: string;
  isDark?: boolean;
  // 주의: onTextChange, onDelete는 프론트엔드 전용 콜백이므로 서버 전송 시 제외됩니다.
}
```

### 4.2 Edge 구조

```typescript
interface Edge {
  id: string;
  source: string; // Source node ID
  target: string; // Target node ID
  sourceHandle?: string; // Source port ID
  targetHandle?: string; // Target port ID
  type?: string;
  style?: Record<string, any>;
  animated?: boolean;
}
```

### 4.3 Port 정의

```typescript
interface PortDefinition {
  id: string;
  type: DataPortType;
  required: boolean;
  description: string;
  label: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  maxConnections?: number; // 1 for single, undefined for unlimited
  compatibleTypes?: DataPortType[];
}

type DataPortType = 
  | 'audio'
  | 'text'
  | 'metadata'
  | 'config'
  | 'score'
  | 'file'
  | 'prosody'
  | 'translation-candidates'
  | 'quality-metrics'
  | 'similarity-score'
  | 'execution-state';
```

### 4.4 AI Agent 타입

```typescript
type AIAgentType = 
  | 'audio-input'              // 오디오 입력
  | 'stt-agent'                // 음성-텍스트 변환
  | 'translation-agent'        // 번역 에이전트
  | 'audio-separation-agent'   // 음원 분리
  | 'prosody-extract-agent'    // 운율 추출
  | 'tts-agent'                // 음성 합성
  | 'quality-agent'            // 품질 평가
  | 'similarity-agent'         // 유사도 평가
  | 'review-agent'             // 리뷰 에이전트
  | 'audio-output'             // 오디오 내보내기
  | 'text-export'              // 텍스트 내보내기
  | 'report-output'            // 리포트 출력
  | 'sticky-note';             // 스티키 노트
```

### 4.5 실행 상태 구조

```typescript
interface WorkflowExecution {
  id: string;
  workflowId: string;
  status: 'idle' | 'running' | 'paused' | 'completed' | 'error' | 'stopped';
  startTime: Date;
  endTime?: Date;
  progress: number; // 0-100
  currentNode?: string;
  results: Record<string, any>;
  errors: ExecutionError[];
}

interface NodeExecutionState {
  status: 'idle' | 'running' | 'completed' | 'error' | 'paused';
  progress: number; // 0-100
  startTime?: Date;
  endTime?: Date;
  result?: any;
  error?: string;
}

interface ExecutionError {
  nodeId: string;
  message: string;
  timestamp: Date;
  details?: any;
}
```

### 4.6 워크플로우 템플릿 구조

```typescript
interface WorkflowTemplate {
  metadata: TemplateMetadata;
  nodes: Node[];
  edges: Edge[];
  viewport?: { x: number; y: number; zoom: number };
}

interface TemplateMetadata {
  id: string;
  title: string;
  description: string;
  author?: string;
  version: string;
  createdAt: number;
  updatedAt: number;
  category: 'basic' | 'intermediate' | 'advanced';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  tags: string[];
  estimatedTime?: number; // in minutes
  nodeCount: number;
  thumbnail?: string;
}
```

---

## 4. 에러 처리

### 4.1 WebSocket 에러

**연결 실패:**
- 클라이언트는 자동으로 재연결을 시도합니다 (3초 간격)
- 재연결 실패 시 사용자에게 알림을 표시합니다

**메시지 파싱 오류:**
- 잘못된 형식의 메시지는 무시되고 로그에 기록됩니다

### 4.2 REST API 에러

**공통 에러 응답 형식:**
```json
{
  "success": false,
  "errorCode": "WORKFLOW_NOT_FOUND",
  "message": "워크플로우를 찾을 수 없습니다",
  "timestamp": "2024-01-01T00:00:00Z"
}
```

**주요 에러 코드:**
- `WORKFLOW_NOT_FOUND`: 워크플로우를 찾을 수 없음
- `WORKFLOW_VALIDATION_ERROR`: 워크플로우 검증 실패
- `EXECUTION_NOT_FOUND`: 실행 이력을 찾을 수 없음
- `UNAUTHORIZED`: 인증 실패
- `FORBIDDEN`: 권한 없음
- `INTERNAL_SERVER_ERROR`: 서버 내부 오류

---

## 5. 실행 순서 및 검증

### 5.1 실행 순서 계산

워크플로우는 위상 정렬(Topological Sort)을 사용하여 실행 순서를 계산합니다.

**레벨별 병렬 실행:**
- 같은 레벨의 노드는 병렬로 실행됩니다
- 각 레벨은 이전 레벨의 모든 노드가 완료된 후 실행됩니다

**예시:**
```
Level 0: [node-1] (입력 노드)
Level 1: [node-2, node-3] (병렬 실행)
Level 2: [node-4] (node-2, node-3 완료 후 실행)
```

### 5.2 워크플로우 검증

**필수 검증 항목:**
1. 순환 참조 감지
2. 연결되지 않은 노드 확인
3. 필수 입력 포트 연결 확인
4. 노드 타입 호환성 확인

**메모(스티키 노트) 노드 처리:**
- 메모 노드는 워크플로우 실행에 포함되지 않습니다.
- 검증 시 메모 노드는 제외됩니다 (연결되지 않은 노드 경고에서 제외).
- 워크플로우 저장/불러오기 시 메모 노드는 `position` 좌표 정보와 함께 저장/복원됩니다.

**검증 결과:**
```typescript
interface WorkflowValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}
```

---

## 6. 실행 로그

### 6.1 로그 생성 방식

실행 로그는 두 가지 방식으로 생성됩니다:

1. **프론트엔드에서 직접 생성**
   - 워크플로우 검증 결과
   - 실행 시작/완료 메시지
   - 레벨별 실행 정보
   - 노드 실행 중/완료 메시지
   - 일시정지/재개/중지 메시지

2. **WebSocket 메시지에서 자동 변환**
   - 서버에서 보낸 `progress` 메시지의 `message` 필드가 자동으로 로그에 추가됩니다.
   - 로그 타입은 `status` 값에 따라 자동 결정됩니다:
     - `error` → 로그 타입: `error`
     - `completed` → 로그 타입: `success`
     - 기타 → 로그 타입: `info`
   - `message`가 없는 경우에도 `result`나 `error`가 있으면 기본 메시지가 로그에 추가됩니다.

### 6.2 로그 구조

```typescript
interface WorkflowLogEntry {
  type: 'info' | 'warning' | 'error' | 'success';
  message: string;
  timestamp: string;
  nodeId?: string;
  details?: any;
}
```

### 6.3 로그 표시

- 모든 로그는 하단 패널(Bottom Panel)에 실시간으로 표시됩니다.
- 로그는 타임스탬프, 노드 ID(있는 경우), 메시지로 구성됩니다.
- 로그 타입에 따라 아이콘과 색상이 자동으로 변경됩니다.

## 7. 노드별 설정 (Config)

### 7.1 오디오 입력 노드

```typescript
{
  "file": File,              // 업로드된 오디오 파일
  "sourceLanguage": "ko",    // ISO 639-1 언어 코드
  "targetLanguage": "en"     // ISO 639-1 언어 코드
}
```

### 7.2 텍스트 내보내기 노드

```typescript
{
  "fileName": "export.txt",  // 출력 파일명
  "textContent": "..."       // 텍스트 내용
}
```

### 7.3 메모(스티키 노트) 노드

```typescript
{
  "id": "sticky-1",
  "type": "sticky-note",
  "position": { "x": 500, "y": 100 },  // 캔버스 상 좌표 (필수)
  "data": {
    "text": "메모 내용",       // 메모 텍스트
    "isDark": false           // 다크 모드 여부
  }
}
```

**주의사항:**
- 메모 노드는 워크플로우 실행에 영향을 주지 않습니다.
- 메모 노드는 워크플로우 저장 시 `position` 좌표 정보와 함께 저장되며, 불러올 때 복원됩니다.
- 메모 노드는 백엔드와 별도 통신 없이 프론트엔드에서만 관리됩니다.
- 저장/불러오기 시 메모의 위치(`position`)가 정확히 복원됩니다.

### 7.4 기타 노드

대부분의 노드는 추가 설정이 필요하지 않으며, 상위 노드에서 전달된 데이터를 자동으로 처리합니다.

---

## 8. 예시 시나리오

### 8.1 워크플로우 실행 시나리오

1. **사용자가 실행 버튼 클릭**
   - 프론트엔드에서 워크플로우 검증 수행
   - 실행 순서 계산 (위상 정렬)
   - WebSocket 연결 확인

2. **WebSocket으로 실행 시작 메시지 전송**
   ```json
   {
     "type": "start",
     "workflowId": "exec-123",
     "data": { "nodes": [...], "edges": [...] }
   }
   ```

3. **서버에서 노드별 진행 상태 업데이트 전송**
   ```json
   {
     "type": "progress",
     "nodeId": "node-2",
     "data": { "status": "running", "progress": 50 }
   }
   ```

4. **실행 완료 메시지 수신**
   ```json
   {
     "type": "complete",
     "workflowId": "exec-123",
     "data": { "results": {...} }
   }
   ```

### 8.2 워크플로우 저장 시나리오

1. **사용자가 저장 버튼 클릭**
2. **REST API로 워크플로우 저장**
   ```
   POST /api/workflows
   ```
3. **저장된 워크플로우 ID 수신**
4. **로컬 스토리지에 워크플로우 ID 저장 (선택사항)**

---

## 9. 참고사항

### 9.1 인증

- 모든 API 요청은 Cookie 기반 JWT 인증을 사용합니다
- WebSocket 연결 시에도 인증이 필요합니다 (쿠키 자동 전송)

### 9.2 환경 변수

프론트엔드에서 사용하는 환경 변수:
- `VITE_API_BASE_URL`: API 기본 URL (기본값: `/api`)
- WebSocket URL은 환경에 따라 자동으로 결정됩니다

### 9.3 타임아웃

- WebSocket 연결 타임아웃: 없음 (자동 재연결)
- REST API 타임아웃: 60초

### 9.4 제한사항

- 최대 노드 수: 제한 없음 (권장: 100개 이하)
- 최대 엣지 수: 제한 없음
- 워크플로우 크기: 권장 10MB 이하

---

## 10. 변경 이력

- 2024-01-01: 초기 버전 작성
- 2024-01-XX: WebSocket 로그 변환 기능 추가, 메모(스티키 노트) 노드 명세 추가

---

## 11. 문의

API 관련 문의사항은 백엔드 개발팀에 연락해주세요.

