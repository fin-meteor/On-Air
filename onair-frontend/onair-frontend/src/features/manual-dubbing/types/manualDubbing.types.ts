/**
 * 매뉴얼 더빙 기능 타입 정의
 */

/**
 * 업로드된 파일 정보
 */
export interface UploadedFile {
  /** 서버에서 생성된 파일 ID */
  fileId: string;
  /** 원본 파일명 */
  originalName: string;
  /** 파일 크기 (bytes) */
  size: number;
  /** 파일 형식 (MIME type) */
  format: string;
  /** 오디오 길이 (초, 선택사항) */
  duration?: number;
  /** 서버 업로드 경로 */
  uploadPath: string;
  /** 원본 파일 객체 (서버 업로드 전) */
  rawFile?: File;
}

/**
 * 더빙 작업 정보
 */
export interface DubbingJob {
  /** 작업 ID */
  jobId: string;
  /** 업로드된 파일 ID */
  fileId: string;
  /** 원본 언어 */
  sourceLanguage: string;
  /** 대상 언어 */
  targetLanguage: string;
  /** 작업 상태 */
  status: 'pending' | 'processing' | 'completed' | 'failed';
  /** 전체 진행률 (0-100) */
  progress: number;
  /** 작업 생성 시간 */
  createdAt: string;
  /** 작업 완료 시간 */
  completedAt?: string;
  /** 에러 메시지 */
  errorMessage?: string;
  /** 예상 소요 시간 (초) */
  estimatedTime?: number;
}

/**
 * AI 처리 단계 정보 -> 메뉴얼 더빙 핵심 타입임, 커스텀에선 사용하지 않고 현재 전체 에이전트 진행 프로세스를 알려주는 목적
 */
export type ManualProcessingStage = 'stt' | 'translation' | 'tts' | 'quality';

export interface ProcessingStage {
  /** 처리 단계 */
  stage: ManualProcessingStage;
  /** 해당 단계 진행률 (0-100) */
  progress: number;
  /** 상세 메시지 ("음성 분석 중...", "톤 조절 중..." 등) */
  detailMessage: string;
  /** 에러 메시지 (에러 발생 시) */
  error?: string;
}

/**
 * 품질 평가 지표
 */
export interface QualityMetrics {
  /** MOS (Mean Opinion Score) 점수 (1-5) */
  mos: number;
  /** 정확도 퍼센트 (0-100) */
  accuracy: number;
  /** 유사도 퍼센트 (0-100) */
  similarity: number;
}

/**
 * 지원 언어 정보
 */
export interface SupportedLanguage {
  /** 언어 코드 (ISO 639-1) */
  code: string;
  /** 언어 이름 (한국어) */
  name: string;
  /** 언어 이름 (영어) */
  nameEn: string;
  /** 플래그 이모지 */
  flag: string;
}

/**
 * 파일 업로드 진행 상태
 */
export interface UploadProgress {
  /** 업로드된 바이트 수 */
  loaded: number;
  /** 전체 파일 크기 */
  total: number;
  /** 진행률 (0-100) */
  percentage: number;
}

/**
 * API 응답 기본 형태
 */
export interface ApiResponse<T = unknown> {
  /** 성공 여부 */
  success: boolean;
  /** 응답 데이터 */
  data?: T;
  /** 에러 메시지 */
  message?: string;
  /** 에러 코드 */
  errorCode?: string;
}

/**
 * 파일 업로드 API 응답
 */
export type UploadResponse = ApiResponse<UploadedFile>;

/**
 * 처리 시작 API 응답
 */
export type ProcessingResponse = ApiResponse<DubbingJob>;

/**
 * 결과 조회 API 응답
 */
export type ResultResponse = ApiResponse<{
  qualityMetrics: QualityMetrics;
  downloadUrl: string;
}>;

/**
 * WebSocket 메시지 타입 -> 일단 필요없으나 추후 쓸 수 있으면 사용할 수 있도록 남겨둠
 */
export interface SocketMessage {
  /** 메시지 타입 */
  type: 'progress' | 'completed' | 'error';
  /** 작업 ID */
  jobId: string;
  /** 처리 단계 정보 (type이 'progress'일 때) */
  stage?: ProcessingStage;
  /** 전체 진행률 (type이 'progress'일 때) */
  progress?: number;
  /** 완료 데이터 (type이 'completed'일 때) */
  result?: {
    qualityMetrics: QualityMetrics;
    downloadUrl: string;
  };
  /** 에러 정보 (type이 'error'일 때) */
  error?: {
    message: string;
    code?: string;
    stage?: string;
  };
}

/**
 * 파일 검증 결과
 */
export interface FileValidationResult {
  /** 검증 통과 여부 */
  isValid: boolean;
  /** 에러 메시지 (검증 실패 시) */
  error?: string;
  /** 에러 타입 */
  errorType?: 'format' | 'size' | 'duration' | 'corruption';
}

/**
 * 에러 상태 타입
 */
export type ErrorState = {
  /** 에러 메시지 */
  message: string;
  /** 에러 타입 */
  type: 'upload' | 'processing' | 'network' | 'validation' | 'timeout';
  /** 재시도 가능 여부 */
  retryable: boolean;
  /** 상세 정보 */
  details?: Record<string, unknown>;
} | null;

/**
 * 지원 파일 형식 상수
 */
export const SUPPORTED_FILE_FORMATS = [
  'audio/mp3',
  'audio/mpeg', // MP3 alternative MIME type
  'audio/wav',
] as const;

/**
 * 지원 언어 목록
 */
export const SUPPORTED_LANGUAGES = [
  { code: 'ko', name: '한국어', nameEn: 'Korean', flag: '🇰🇷' },
  { code: 'en', name: '영어', nameEn: 'English', flag: '🇺🇸' },
  { code: 'ja', name: '일본어', nameEn: 'Japanese', flag: '🇯🇵' },
  { code: 'zh', name: '중국어', nameEn: 'Chinese', flag: '🇨🇳' },
  { code: 'es', name: '스페인어', nameEn: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: '프랑스어', nameEn: 'French', flag: '🇫🇷' },
  { code: 'de', name: '독일어', nameEn: 'German', flag: '🇩🇪' },
] as const satisfies ReadonlyArray<SupportedLanguage>;

/**
 * ISO 639-1 언어 코드 타입
 */
export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number]['code'];

/**
 * 메뉴얼 더빙 처리 API 응답
 */
export interface ManualProcessResponse {
  success: boolean;
  message?: string;
  projectId?: string;
}

/**
 * 메뉴얼 더빙 처리 상태 응답
 */
export interface ManualProcessingStatus {
  status: 'processing' | 'completed' | 'failed';
  error?: string;
}

/**
 * 파일 크기 제한 (100MB)
 */
export const MAX_FILE_SIZE = 100 * 1024 * 1024;

/**
 * 처리 타임아웃 (10분)
 */
export const PROCESSING_TIMEOUT = 10 * 60 * 1000;