import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { startProcessing as startProcessingAPI } from "../api/processingService";
import { getResult } from "../api/resultService";
import { downloadDubbingFile } from "../utils/downloadHelper";
import type {
  UploadedFile,
  UploadProgress,
  DubbingJob,
  ManualProcessingStatus,
  ProcessingStage,
  QualityMetrics,
  ErrorState,
} from "../types/manualDubbing.types";
import { SUPPORTED_LANGUAGES } from "../types/manualDubbing.types";
import type { LanguageCode } from "../types/manualDubbing.types";

/**
 * 매뉴얼 더빙 상태 인터페이스
 */
interface ManualDubbingState {
  // ===== 업로드 상태 =====
  /** 업로드된 파일 정보 */
  uploadedFile: UploadedFile | null;
  /** 업로드 진행률 */
  uploadProgress: UploadProgress | null;
  /** 업로드 중 여부 */
  isUploading: boolean;
  /** 업로드 에러 */
  uploadError: string | null;

  // ===== 언어 선택 및 처리 상태 =====
  /** 원본 언어 */
  sourceLanguage: LanguageCode | "";
  /** 대상 언어 */
  targetLanguage: LanguageCode | "";
  /** 처리 작업 정보 */
  processingJob: DubbingJob | null;
  /** 현재 처리 단계 */
  processingStage: ProcessingStage | null;
  /** 전체 처리 진행률 */
  processingProgress: number;
  /** 처리 중 여부 */
  isProcessing: boolean;
  /** 처리 에러 */
  processingError: string | null;

  // ===== 결과 상태 =====
  /** 품질 지표 */
  qualityMetrics: QualityMetrics | null;
  /** 다운로드 URL */
  downloadUrl: string | null;
  /** 완료 여부 */
  isCompleted: boolean;
  /** 다운로드 중 여부 */
  isDownloading: boolean;
  /** 다운로드 에러 */
  downloadError: string | null;

  // ===== 폴링 상태 =====
  /** 마지막 폴링 업데이트 시간 */
  lastPollingUpdate: string | null;
  /** 처리 시작 시간 */
  processingStartTime: string | null;
  /** 생성된 프로젝트 ID */
  projectId: string | null;
  /** 프로젝트 제목 */
  projectTitle: string;
  /** 프로젝트 설명 */
  projectDescription: string;
  /** 프로젝트 유형 */
  projectType: "manual" | "custom";
  /** 추정 남은 시간(초) */
  estimatedTimeRemaining: number | null;

  // ===== 전역 상태 =====
  /** 전반적인 에러 상태 */
  error: ErrorState;
  /** 현재 단계 (upload, language, processing, result) */
  currentStep: "upload" | "language" | "processing" | "result";

  // ===== 액션 =====
  // 업로드 액션
  uploadFile: (file: File) => Promise<void>;
  setUploadError: (error: string | null) => void;
  resetUpload: () => void;
  cancelFileUpload: () => void;
  setProjectTitle: (title: string) => void;
  setProjectDescription: (description: string) => void;
  setProjectType: (type: "manual" | "custom") => void;

  // 언어 선택 및 처리 액션
  selectSourceLanguage: (language: string) => void;
  selectTargetLanguage: (language: string) => void;
  startProcessing: () => Promise<void>;
  updateProcessingStatus: (stage: ProcessingStage, progress: number) => void;
  setProcessingError: (error: string | null) => void;

  // // 폴링 관련 액션
  updateFromPolling: (pollingResult: ManualProcessingStatus) => void;

  // 결과 액션
  setResult: (metrics: QualityMetrics, downloadUrl: string) => void;
  downloadResult: () => Promise<void>;
  fetchResult: (jobId: string) => Promise<void>;
  setDownloadError: (error: string | null) => void;

  // 전역 액션
  setError: (error: ErrorState) => void;
  clearError: () => void;
  setCurrentStep: (step: ManualDubbingState["currentStep"]) => void;
  reset: () => void;
}

/**
 * 매뉴얼 더빙 스토어
 */
const SUPPORTED_LANGUAGE_CODE_SET = new Set<LanguageCode>(
  SUPPORTED_LANGUAGES.map((lang) => lang.code)
);

const normalizeLanguageCode = (code: string) => code.trim().toLowerCase();

const isSupportedLanguageCode = (code: string): code is LanguageCode =>
  SUPPORTED_LANGUAGE_CODE_SET.has(code as LanguageCode);

export const useManualDubbingStore = create<ManualDubbingState>()(
  subscribeWithSelector((set, get) => ({
    // ===== 초기 상태 =====
    uploadedFile: null,
    uploadProgress: null,
    isUploading: false,
    uploadError: null,

    sourceLanguage: "" as LanguageCode | "",
    targetLanguage: "" as LanguageCode | "",
    processingJob: null,
    processingStage: null,
    processingProgress: 0,
    isProcessing: false,
    processingError: null,

    qualityMetrics: null,
    downloadUrl: null,
    isCompleted: false,
    isDownloading: false,
    downloadError: null,

    lastPollingUpdate: null,
    processingStartTime: null,
    projectId: null,
    projectTitle: "",
    projectDescription: "",
    projectType: "manual",
    estimatedTimeRemaining: null,

    error: null,
    currentStep: "upload",

    // ===== 업로드 액션 =====
    uploadFile: async (file: File) => {
      set({
        isUploading: true,
        uploadError: null,
        error: null,
        uploadProgress: null,
      });

      try {
        const uploadedFile: UploadedFile = {
          fileId: "",
          originalName: file.name,
          size: file.size,
          format: file.type,
          duration: undefined,
          uploadPath: "",
          rawFile: file,
        };

        const baseName = file.name.replace(/\.[^/.]+$/, "");

        set({
          uploadedFile,
          isUploading: false,
          uploadProgress: null,
          currentStep: "language",
          projectTitle: baseName,
          projectDescription: "",
        });
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "파일 업로드에 실패했습니다.";
        set({
          isUploading: false,
          uploadError: errorMessage,
          uploadProgress: null,
          error: {
            message: errorMessage,
            type: "upload",
            retryable: true,
          },
        });
      }
    },

    setUploadError: (error: string | null) => {
      set({
        uploadError: error,
        error: error
          ? {
              message: error,
              type: "upload",
              retryable: true,
            }
          : null,
      });
    },

    resetUpload: () => {
      set({
        uploadedFile: null,
        uploadProgress: null,
        isUploading: false,
        uploadError: null,
        currentStep: "upload",
      });
    },

    cancelFileUpload: () => {
      set({
        isUploading: false,
        uploadProgress: null,
        uploadError: null,
      });
    },

    setProjectTitle: (title: string) => {
      set({ projectTitle: title });
    },

    setProjectDescription: (description: string) => {
      set({ projectDescription: description });
    },

    setProjectType: (type: "manual" | "custom") => {
      set({ projectType: type });
    },

    // ===== 언어 선택 및 처리 액션 =====
    selectSourceLanguage: (language: string) => {
      const normalizedCode = normalizeLanguageCode(language);

      if (!isSupportedLanguageCode(normalizedCode)) {
        set({
          processingError:
            "지원하지 않는 언어 코드입니다. ISO 639-1 코드를 사용해주세요.",
          error: {
            message:
              "지원하지 않는 언어 코드입니다. ISO 639-1 코드를 사용해주세요.",
            type: "validation",
            retryable: false,
          },
        });
        return;
      }

      set({
        sourceLanguage: normalizedCode,
        processingError: null,
        error: null,
      });
    },

    selectTargetLanguage: (language: string) => {
      const normalizedCode = normalizeLanguageCode(language);

      if (!isSupportedLanguageCode(normalizedCode)) {
        set({
          processingError:
            "지원하지 않는 언어 코드입니다. ISO 639-1 코드를 사용해주세요.",
          error: {
            message:
              "지원하지 않는 언어 코드입니다. ISO 639-1 코드를 사용해주세요.",
            type: "validation",
            retryable: false,
          },
        });
        return;
      }

      set({
        targetLanguage: normalizedCode,
        processingError: null,
        error: null,
      });
    },

    startProcessing: async () => {
      const {
        uploadedFile,
        sourceLanguage,
        targetLanguage,
        projectTitle,
        projectDescription,
        projectType,
      } = get();

      if (!uploadedFile || !sourceLanguage || !targetLanguage) {
        set({
          processingError: "파일 업로드와 언어 선택을 완료해주세요.",
          error: {
            message: "파일 업로드와 언어 선택을 완료해주세요.",
            type: "validation",
            retryable: false,
          },
        });
        return;
      }

      if (sourceLanguage === targetLanguage) {
        set({
          processingError: "원본 언어와 대상 언어를 다르게 선택해주세요.",
          error: {
            message: "원본 언어와 대상 언어를 다르게 선택해주세요.",
            type: "validation",
            retryable: false,
          },
        });
        return;
      }

      if (!uploadedFile.rawFile) {
        set({
          processingError:
            "업로드된 파일 정보를 찾을 수 없습니다. 다시 업로드해주세요.",
          error: {
            message:
              "업로드된 파일 정보를 찾을 수 없습니다. 다시 업로드해주세요.",
            type: "validation",
            retryable: false,
          },
        });
        return;
      }

      const defaultTitle = uploadedFile.originalName
        ? uploadedFile.originalName.replace(/\.[^/.]+$/, "")
        : "Manual Dubbing Project";
      const title = (projectTitle || defaultTitle).trim() || defaultTitle;
      const description =
        (projectDescription || `${title} description`).trim() ||
        `${title} description`;
      const type = projectType || "manual";

      set({
        isProcessing: true,
        processingError: null,
        error: null,
        currentStep: "processing",
        processingProgress: 0,
        processingStartTime: new Date().toISOString(),
      });

      try {
        const response = await startProcessingAPI({
          file: uploadedFile.rawFile,
          sourceLanguage,
          targetLanguage,
          title,
          description,
          projectType: type,
        });

        const projectId = response.projectId ?? null;
        const jobId = projectId ?? `manual_${Date.now()}`;

        const job: DubbingJob = {
          jobId,
          fileId: uploadedFile.fileId,
          sourceLanguage,
          targetLanguage,
          status: "processing",
          progress: 0,
          createdAt: new Date().toISOString(),
          estimatedTime: 180,
        };

        set({
          processingJob: job,
          projectId,
          estimatedTimeRemaining: job.estimatedTime ?? null,
        });

        if (import.meta.env.DEV) {
          simulateProcessing(get);
        }
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "처리 시작에 실패했습니다.";
        set({
          isProcessing: false,
          processingError: errorMessage,
          processingStartTime: null,
          projectId: null,
          estimatedTimeRemaining: null,
          error: {
            message: errorMessage,
            type: "processing",
            retryable: true,
          },
        });
      }
    },

    updateProcessingStatus: (stage: ProcessingStage, progress: number) => {
      set({
        processingStage: stage,
        processingProgress: progress,
      });

      // 처리 완료 시
      if (progress >= 100 && stage.stage === "quality") {
        set({
          isProcessing: false,
          isCompleted: true,
          currentStep: "result",
          processingProgress: 100,
        });
      }
    },

    setProcessingError: (error: string | null) => {
      set({
        processingError: error,
        isProcessing: false,
        processingStartTime: null,
        error: error
          ? {
              message: error,
              type: "processing",
              retryable: true,
            }
          : null,
      });
    },

    // ===== 폴링 관련 액션 =====
    updateFromPolling: (pollingResult) => {
      const { status, error } = pollingResult;

      // 폴링 결과가 완료라면 즉시 UI 업데이트 후 더 이상 처리 안함
      if (status === "completed") {
        set({
          isProcessing: false,
          isCompleted: true,
          currentStep: "result",
          processingError: null,
        });
        return;
      }

      // 처리 중이면 진행 상태로 업데이트
      if (status === "processing") {
        set({
          isProcessing: true,
          isCompleted: false,
          currentStep: "processing",
        });
        return;
      }

      // 실패 처리
      if (status === "failed") {
        const message = error || "처리 중 오류가 발생했습니다.";
        set({
          isProcessing: false,
          isCompleted: false,
          processingError: message,
          error: {
            message,
            type: "processing",
            retryable: true,
          },
          currentStep: "processing",
        });
        return;
      }
    },

    // ===== 결과 액션 =====
    setResult: (metrics: QualityMetrics, downloadUrl: string) => {
      set({
        qualityMetrics: metrics,
        downloadUrl,
        isCompleted: true,
        isProcessing: false,
        currentStep: "result",
        downloadError: null,
        estimatedTimeRemaining: null,
      });
    },

    fetchResult: async (jobId: string) => {
      try {
        const result = await getResult(jobId);

        set({
          qualityMetrics: result.qualityMetrics,
          downloadUrl: result.downloadUrl,
          isCompleted: true,
          isProcessing: false,
          currentStep: "result",
          downloadError: null,
          estimatedTimeRemaining: null,
        });
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "결과 조회에 실패했습니다.";
        set({
          error: {
            message: errorMessage,
            type: "network",
            retryable: true,
          },
        });
      }
    },

    downloadResult: async () => {
      const { downloadUrl, uploadedFile, targetLanguage, processingJob } =
        get();

      if (!downloadUrl) {
        set({
          downloadError: "다운로드 링크가 없습니다.",
          error: {
            message: "다운로드 링크가 없습니다.",
            type: "network",
            retryable: false,
          },
        });
        return;
      }

      set({
        isDownloading: true,
        downloadError: null,
        error: null,
      });

      try {
        // 파일명 생성
        const originalName = uploadedFile?.originalName || "audio";
        const baseName = originalName.replace(/\.[^/.]+$/, ""); // 확장자 제거
        const fileName = `${baseName}_dubbed_${targetLanguage}.mp3`;

        // 다운로드 실행
        await downloadDubbingFile(
          downloadUrl,
          fileName,
          undefined, // 진행률 콜백은 여기서는 사용하지 않음
          processingJob?.jobId
        );

        set({
          isDownloading: false,
        });
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "다운로드에 실패했습니다.";
        set({
          isDownloading: false,
          downloadError: errorMessage,
          error: {
            message: errorMessage,
            type: "network",
            retryable: true,
          },
        });
      }
    },

    setDownloadError: (error: string | null) => {
      set({
        downloadError: error,
        error: error
          ? {
              message: error,
              type: "network",
              retryable: true,
            }
          : null,
      });
    },

    // ===== 전역 액션 =====
    setError: (error: ErrorState) => {
      set({ error });
    },

    clearError: () => {
      set({
        error: null,
        uploadError: null,
        processingError: null,
      });
    },

    setCurrentStep: (step: ManualDubbingState["currentStep"]) => {
      set({ currentStep: step });
    },

    reset: () => {
      set({
        // 업로드 상태 초기화
        uploadedFile: null,
        uploadProgress: null,
        isUploading: false,
        uploadError: null,

        // 처리 상태 초기화
        sourceLanguage: "" as LanguageCode | "",
        targetLanguage: "" as LanguageCode | "",
        processingJob: null,
        processingStage: null,
        processingProgress: 0,
        isProcessing: false,
        processingError: null,

        // 결과 상태 초기화
        qualityMetrics: null,
        downloadUrl: null,
        isCompleted: false,
        isDownloading: false,
        downloadError: null,

        // 폴링 상태 초기화
        lastPollingUpdate: null,
        processingStartTime: null,
        projectId: null,
        projectTitle: "",
        projectDescription: "",
        projectType: "manual",
        estimatedTimeRemaining: null,

        // 전역 상태 초기화
        error: null,
        currentStep: "upload",
      });
    },
  }))
);

/**
 * 처리 단계별 상세 메시지 생성 헬퍼
 */
// const getStageDetailMessage = (stage: 'stt' | 'translation' | 'tts' | 'quality', progress: number): string => {
//   const details = {
//     stt: `음성 파일을 분석하고 있습니다... ${progress}%`,
//     translation: `텍스트를 목표 언어로 번역하고 있습니다... ${progress}%`,
//     tts: `번역된 텍스트를 자연스러운 음성으로 합성하고 있습니다... ${progress}%`,
//     quality: `생성된 음성의 품질을 검증하고 있습니다... ${progress}%`,
//   };
//   return details[stage];
// };

/**
 * Mock 처리 시뮬레이션 (개발 환경용)
 */
const simulateProcessing = (get: () => ManualDubbingState) => {
  const stages: Array<{
    stage: ProcessingStage["stage"];
    duration: number;
    message: string;
  }> = [
    { stage: "stt", duration: 30000, message: "음성을 텍스트로 변환 중..." },
    { stage: "translation", duration: 20000, message: "텍스트를 번역 중..." },
    { stage: "tts", duration: 40000, message: "음성을 합성 중..." },
    { stage: "quality", duration: 10000, message: "품질을 검증 중..." },
  ];

  let currentStageIndex = 0;
  let progress = 0;

  const interval = setInterval(() => {
    const currentStage = stages[currentStageIndex];

    if (!currentStage) {
      clearInterval(interval);
      return;
    }

    progress += 2;

    const stageInfo: ProcessingStage = {
      stage: currentStage.stage,
      progress: Math.min(progress, 100),
      detailMessage: currentStage.message,
    };

    const totalProgress = currentStageIndex * 25 + progress * 0.25;

    get().updateProcessingStatus(stageInfo, Math.min(totalProgress, 100));

    if (progress >= 100) {
      currentStageIndex++;
      progress = 0;
    }
  }, 500);
};

/**
 * 스토어 구독 헬퍼 훅들
 */

/**
 * 업로드 상태만 구독
 */
export const useUploadState = () => {
  return useManualDubbingStore((state) => ({
    uploadedFile: state.uploadedFile,
    uploadProgress: state.uploadProgress,
    isUploading: state.isUploading,
    uploadError: state.uploadError,
    uploadFile: state.uploadFile,
    resetUpload: state.resetUpload,
    cancelFileUpload: state.cancelFileUpload,
  }));
};

/**
 * 처리 상태만 구독
 */
export const useProcessingState = () => {
  return useManualDubbingStore((state) => ({
    sourceLanguage: state.sourceLanguage,
    targetLanguage: state.targetLanguage,
    processingJob: state.processingJob,
    processingStage: state.processingStage,
    processingProgress: state.processingProgress,
    isProcessing: state.isProcessing,
    processingError: state.processingError,
    processingStartTime: state.processingStartTime,
    lastPollingUpdate: state.lastPollingUpdate,
    estimatedTimeRemaining: state.estimatedTimeRemaining,
    selectSourceLanguage: state.selectSourceLanguage,
    selectTargetLanguage: state.selectTargetLanguage,
    startProcessing: state.startProcessing,
    updateFromPolling: state.updateFromPolling,
  }));
};

/**
 * 결과 상태만 구독
 */
export const useResultState = () => {
  return useManualDubbingStore((state) => ({
    qualityMetrics: state.qualityMetrics,
    downloadUrl: state.downloadUrl,
    isCompleted: state.isCompleted,
    isDownloading: state.isDownloading,
    downloadError: state.downloadError,
    downloadResult: state.downloadResult,
    fetchResult: state.fetchResult,
    setDownloadError: state.setDownloadError,
  }));
};

/**
 * 폴링 관련 상태만 구독
 */
export const usePollingState = () => {
  return useManualDubbingStore((state) => ({
    lastPollingUpdate: state.lastPollingUpdate,
    processingJob: state.processingJob,
    isProcessing: state.isProcessing,
    updateFromPolling: state.updateFromPolling,
  }));
};
