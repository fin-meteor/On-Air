# ON-AIR 프로젝트 컨텍스트

## 프로젝트 개요

**서비스명**: ON-AIR
**목적**: 사용자가 시각적인 노드(Node)를 조합하여 AI 더빙 워크플로우를 직접 설계, 실행, 평가할 수 있는 전문가용 웹 플랫폼

### 핵심 컨셉
- **ComfyUI의 유연성 + n8n의 사용자 경험** 결합
- **듀얼 UX**: 초보자용 '매뉴얼 더빙' 모드 + 전문가용 '커스텀 더빙' 모드
- **에이전트 기반**: 각 노드는 독립적인 AI 에이전트 (STT, 번역, 음성 합성 등)
- **다크 모드 우선**: 전문적인 느낌과 장시간 작업 최적화

---

## 아키텍처 구조

### 백엔드 (Spring Boot)
- **위치**: `onair_backend/backend` 브랜치
- **기술 스택**:
  - Java 17
  - Spring Boot 3.5.7
  - PostgreSQL
  - Spring Security, JPA, Validation
  - OpenAPI (Swagger)
- **포트**: 8081
- **현재 상태**: 초기 세팅 완료 (API 구현 진행 중)

### AI 에이전트 (Python/FastAPI)
각 에이전트는 독립적인 FastAPI 서비스로 구현

#### 1. quality-agent (품질 평가)
- **위치**: `ai` 브랜치 → `ai/quality-agent/`
- **포트**: 8008
- **기능**:
  - MOS (Mean Opinion Score) - 음질 평가
  - WER/CER (Word/Character Error Rate) - 텍스트 정확도
- **주요 API**:
  - `POST /evaluate/quality` - 경로 기반 품질 평가
  - `POST /evaluate/quality/upload` - 업로드 기반 품질 평가
  - `POST /evaluate/mos` - MOS만 평가
  - `POST /evaluate/wer` - WER만 평가
  - `GET /health` - 헬스체크

#### 2. whisper_agent (STT)
- **위치**: `feature/whisper_agent` → `ai/whisper_agent/`
- **기능**: Speech-to-Text (음성 → 텍스트)
- **모델**: OpenAI Whisper (small/large-v3)
- **주요 API**:
  - `POST /transcription` - 음성 파일을 텍스트로 변환

#### 3. translation_agent (번역)
- **위치**: `feature/translation_agent` → `ai/translation_agent/`
- **기능**: 다중 번역 후보 생성 및 피드백 기반 재번역
- **번역 스타일**:
  - Literal: 직역 (원문 구조 유지)
  - Natural: 의역 (자연스러운 구어체)
  - Concise: 간결 (핵심 의미만 전달)
- **특징**: 병렬 처리, LLM API 호출, Fallback 모델 지원

#### 4. prosody-extract-agent (운율 추출)
- **위치**: `feature/prosody` → `ai/prosody-extract-agent/`
- **기능**: 원본 음성의 Prosody 메타데이터 추출
- **추출 정보**: Pause, Speaking rate, Pitch, Energy
- **현재 상태**: 구현 미완성

#### 5. audio_separation_agent (음성 분리)
- **위치**: `feature/audio_separation_agent` → `ai/audio_separation_agent/`
- **기능**: 배경음악/노이즈 제거, 음성 정제
- **출력**: Cleaned Audio (깨끗한 음성)

#### 6. similarity agent (유사도 평가)
- **위치**: `feature/similarity` → `ai/similarity/`
- **기능**: 원본과 더빙 음성의 운율 유사도 평가
- **평가 요소**:
  - Pause 유사도 (가중치: 0.3)
  - Speaking rate 유사도 (가중치: 0.3)
  - Pitch 유사도 (가중치: 0.2)
  - Energy 유사도 (가중치: 0.2)
- **알고리즘**: DTW (Dynamic Time Warping) 기반

---

## 표준 워크플로우

1. **입력**: 미디어 파일 업로드
2. **전처리**: 음성 분리 및 정제 → Cleaned Audio
3. **병렬 처리**:
   - STT 에이전트 (Cleaned Audio → Transcription Data)
   - Prosody 추출 에이전트 (Cleaned Audio → Source Prosody Metadata)
4. **생성**: 번역 에이전트 (Transcription Data → N개의 번역 후보)
5. **루프 생성**: 각 번역 후보에 대해
   - 음성 합성 에이전트 (번역문 + Source Prosody → 기본 더빙 음성)
   - 다중 음성 후보 생성 (M개의 변주 음성)
6. **평가**: 생성된 모든 더빙 음성(N x M개)에 대해
   - 유사도 평가 (원본 Prosody와 비교 → Similarity Score)
   - 품질 평가 (음성 자체 평가 → Quality Score)
7. **결론**: 리뷰 에이전트 (모든 점수 종합 → 최종 리포트 및 추천)

---

## 데이터 흐름

### 저장소
1. **Project Asset Storage** (S3 등)
   - 원본 미디어 파일
   - 생성된 더빙 오디오 파일

2. **Workflow Database** (PostgreSQL)
   - Transcription 데이터
   - Prosody 메타데이터
   - 번역 후보
   - 평가 점수
   - 프로젝트 메타데이터

### API 통신
- 프론트엔드 ↔ 백엔드 (Spring Boot): REST API
- 백엔드 ↔ AI 에이전트들: HTTP 요청/응답
- 실시간 업데이트: WebSocket (서버 상태 전달)

---

## 프론트엔드 (계획)

### 기술 스택
- **프레임워크**: React (Vite)
- **언어**: TypeScript
- **상태 관리**:
  - Zustand (전역 상태)
  - React Query/TanStack Query (서버 상태)
- **워크플로우 캔버스**: React Flow
- **스타일링**: Styled-Components 또는 Emotion
- **API 통신**: Axios 인스턴스
- **실시간 통신**: WebSocket

### UI/UX
- **다크 모드 기본**
- **노드 기반 워크플로우 편집기** (ComfyUI 스타일)
- **매뉴얼 더빙 모드** (단계별 가이드)
- **커스텀 더빙 모드** (노드 자유 배치 및 연결)
- **Figma Make**에서 생성한 CSS 활용

### 주요 화면
1. 프로젝트 대시보드
2. 워크플로우 편집기 (Canvas)
3. 결과 비교 및 평가 화면
4. 설정 및 프로필

---

## 개발 전략

### Gitflow
- `master`: 프로덕션 릴리스
- `dev`: 개발 통합 브랜치
- `feature/*`: 기능별 브랜치
- `docs/spec`: 스펙 문서 브랜치 (현재)
- `frontend`: 프론트엔드 작업 브랜치
- `backend`: 백엔드 작업 브랜치
- `ai`: AI 에이전트 통합 브랜치

### 스펙 주도 개발 (Speckit)
1. 백엔드/AI 분석 → 컨텍스트 이해
2. 스펙 문서 작성 (기능 요구사항, API 계약)
3. 스펙 기반 프론트엔드 구현
4. 테스트 및 통합

---

## 현재 진행 상태

### 완료
- ✅ 백엔드 초기 세팅 (Spring Boot)
- ✅ quality-agent 구현 (MOS + WER)
- ✅ whisper_agent 구현 (STT)
- ✅ translation_agent 구현 (다중 번역)
- ✅ similarity agent 구현 (유사도 평가)
- ✅ audio_separation_agent 기본 구조

### 진행 중
- 🔄 prosody-extract-agent (미완성)
- 🔄 백엔드 API 엔드포인트 개발
- 🔄 프론트엔드 스펙 작성 (진행 예정)

### 예정
- ⏳ 음성 합성 에이전트 (TTS)
- ⏳ 리뷰 에이전트 (최종 평가 종합)
- ⏳ 오케스트레이터 (워크플로우 제어)
- ⏳ 프론트엔드 구현

---

## API 엔드포인트 요약

### 백엔드 (Spring Boot) - 포트 8081
_아직 구현 진행 중_

예상 엔드포인트:
- `POST /api/projects` - 프로젝트 생성
- `GET /api/projects/{id}` - 프로젝트 조회
- `POST /api/workflows/execute` - 워크플로우 실행
- `GET /api/workflows/{id}/status` - 실행 상태 조회

### AI 에이전트 (FastAPI)

#### Quality Agent - 포트 8008
- `POST /evaluate/quality` - 전체 품질 평가 (MOS + WER)
- `POST /evaluate/quality/upload` - 업로드 기반 품질 평가
- `POST /evaluate/mos` - MOS만 평가
- `POST /evaluate/wer` - WER만 평가

#### Whisper Agent
- `POST /transcription` - 음성 → 텍스트 변환

#### Translation Agent
- `POST /translate` - 다중 번역 후보 생성
- `POST /translate/feedback` - 피드백 기반 재번역

#### Similarity Agent
- `POST /evaluate/similarity` - 운율 유사도 평가

---

## 노션 기능명세서 연동

노션에 상세한 기능명세서가 작성되어 있으며, 필요 시 MCP를 통해 연결하여 참조할 수 있습니다.

---

## 참고 사항

- CSS는 Figma Make에서 생성한 코드를 사용
- 프론트엔드는 정적 호스팅 예정 (별도 Node.js 서버 없음)
- AI 에이전트들은 독립적으로 스케일 가능
- 각 에이전트는 S3 연동 가능 (S3 핸들러 구현됨)

---

## 다음 단계

1. 프론트엔드 스펙 문서 작성
2. React + TypeScript + Vite 프로젝트 초기화
3. React Flow 기반 워크플로우 캔버스 구현
4. Zustand 상태 관리 설계
5. 백엔드 API와 통합
