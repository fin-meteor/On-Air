/**
 * AI 더빙 결과 확인 페이지 타입 정의
 */

export interface ProjectResults {
  /** 프로젝트 고유 식별자 */
  projectId: string;

  /** 프로젝트명 */
  projectName: string;

  /** 프로젝트 타입 */
  projectType: 'manual' | 'custom';

  /** 처리 완료 시각 (ISO 8601 형식) */
  completedAt: string;

  /** AI 추천 최상위 후보 ID */
  topRecommendation: string;

  /** 모든 더빙 후보 목록 */
  candidates: DubbingCandidate[];

  /** 커스텀 워크플로우 전용 단계 데이터 */
  customWorkflow?: CustomWorkflowSummary;
}

export interface DubbingCandidate {
  /** 후보 고유 식별자 */
  id: string;

  /** 후보 표시 이름 */
  name: string;

  /** 오디오 파일 URL (CDN/서버) */
  audioUrl: string;

  /** 최종 생성된 스크립트 전문 */
  script: string;

  /** 타임스탬프 세그먼트 (자막용, 선택적) */
  timestamps?: TimestampSegment[];

  /** 평가 점수 */
  scores: EvaluationScores;

  /** AI 리뷰 요약 (최상위 후보만, 선택적) */
  aiReview?: string;
}

export interface EvaluationScores {
  /** 종합 점수 (0-100) */
  overall: number;

  /** 유사도 점수 (0-100, %) */
  similarity: number;

  /** 음질 점수 - Mean Opinion Score (0-5) */
  mos: number;

  /** 발음 정확도 - Word Error Rate (0-100, %) */
  wer: number;
}

export interface TimestampSegment {
  /** 세그먼트 시작 시간 (초 단위) */
  start: number;

  /** 세그먼트 종료 시간 (초 단위) */
  end: number;

  /** 세그먼트 텍스트 */
  text: string;
}

/** 정렬 가능한 컬럼 타입 */
export type SortableColumn = 'overall' | 'similarity' | 'mos' | 'wer';

/** 오디오 파일 형식 */
export type AudioFormat = 'mp3-128' | 'mp3-320' | 'wav' | 'flac';

/** 스크립트 파일 형식 */
export type ScriptFormat = 'txt' | 'srt' | 'vtt' | 'json';

/** 프로젝트 타입 */
export type ProjectType = 'manual' | 'custom';

/** 정렬 방향 */
export type SortDirection = 'asc' | 'desc';

/**
 * 백엔드 프로젝트 결과 응답 DTO
 */
export interface ProjectResultsResponse {
  success: boolean;
  message?: string;
  data: ProjectResultsDto | null;
}

export interface ProjectResultsDto {
  projectId: string;
  projectName: string;
  projectType: string | null;
  completedAt: string | null;
  topRecommendation?: string | null;
  candidates: ProjectResultCandidateDto[] | null;
  customWorkflow?: CustomWorkflowSummary | null;
}

export interface ProjectResultCandidateDto {
  id: string;
  name: string;
  audioUrl?: string | null;
  script?: string | null;
  timestamps?: TimestampSegment[] | null;
  scores?: {
    overall?: number | null;
    similarity?: number | null;
    mos?: number | null;
    wer?: number | null;
  } | null;
  aiReview?: string | null;
}

/** 커스텀 워크플로우 단계 요약 */
export interface CustomWorkflowSummary {
  steps: CustomWorkflowStep[];
}

export type WorkflowStepStatus = 'pending' | 'running' | 'completed' | 'error';

export interface CustomWorkflowStep {
  id: string;
  order: number;
  title: string;
  subtitle?: string;
  description?: string;
  status: WorkflowStepStatus;
  startedAt?: string;
  completedAt?: string;
  outputs: CustomWorkflowOutput[];
}

export type CustomWorkflowOutput =
  | {
      type: 'text';
      label: string;
      content: string;
      description?: string;
    }
  | {
      type: 'list';
      label: string;
      items: string[];
      description?: string;
    }
  | {
      type: 'audio';
      label: string;
      url: string;
      description?: string;
    }
  | {
      type: 'candidates';
      label: string;
      candidates: DubbingCandidate[];
      description?: string;
    }
  | {
      type: 'metrics';
      label: string;
      scores: EvaluationScores;
      description?: string;
    }
  | {
      type: 'timestamps';
      label: string;
      segments: TimestampSegment[];
      description?: string;
    };
