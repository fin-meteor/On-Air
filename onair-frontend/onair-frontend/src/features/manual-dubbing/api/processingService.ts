import axios from 'axios';
import type { 
  DubbingJob, 
  QualityMetrics,
  ResultResponse,
  LanguageCode, 
  ManualProcessResponse,
  ManualProcessingStatus,
} from '../types/manualDubbing.types';

/**
 * 처리 관련 API 서비스
 * 
 * Backend API가 구현될 때까지 임시 엔드포인트 사용
 */

/**
 * API 기본 URL
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export interface ManualProcessPayload {
  file: File;
  sourceLanguage: LanguageCode;
  targetLanguage: LanguageCode;
  title: string;
  description?: string;
  projectType?: string;
}

/**
 * 메뉴얼 더빙 처리 시작
 *
 * @returns 프로젝트 생성 결과
 */
export const startProcessing = async (
  payload: ManualProcessPayload
): Promise<ManualProcessResponse> => {
  try {
    const formData = new FormData();
    formData.append('file', payload.file);
    formData.append('originalLanguage', payload.sourceLanguage);
    formData.append('targetLanguage', payload.targetLanguage);
    formData.append('title', payload.title);
    formData.append('description', payload.description ?? '');
    formData.append('projectType', payload.projectType ?? 'manual');

    const response = await axios.post<ManualProcessResponse>(
      `${API_BASE_URL}/dubbing/manual/process`,
      formData,
      {
        timeout: 300000,
        withCredentials: true,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    // 응답 검증
    if (!response.data.success) {
      throw new Error(response.data.message || '처리 시작에 실패했습니다.');
    }

    return response.data;
  } catch (error) {
    console.error('Start processing error:', error);
    
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        throw new Error('요청 시간이 초과되었습니다. 다시 시도해주세요.');
      }
      
      const message = error.response?.data?.message || error.message;
      throw new Error(message || '처리 시작 중 오류가 발생했습니다.');
    }
    
    throw new Error('처리 시작 중 오류가 발생했습니다.');
  }
};

/**
 * 처리 상태 조회 (폴링용)
 * 
 * 백엔드 API: GET /dubbing/manual/status (파라미터 없음, userId는 JWT에서 자동 추출)
 * @returns 간단한 상태 정보
 */
export const getProcessingStatus = async (): Promise<ManualProcessingStatus> => {
  try {
    // 🚧 Backend 구현 대기 - Mock 응답
    if (import.meta.env.DEV) {
      return mockProcessingStatus();
    }

    const response = await axios.get<{ status: string; error?: string } | { error: string }>(
      `${API_BASE_URL}/dubbing/manual/status`,
      {
        timeout: 5000, // 폴링이므로 짧은 타임아웃
        withCredentials: true,
      }
    );

    // 404 응답 처리 (작업 없음)
    if ('error' in response.data && !('status' in response.data)) {
      return {
        status: 'failed',
        error: response.data.error || '현재 진행 중인 작업이 없습니다.',
      };
    }

    // 정상 응답 처리
    const data = response.data as { status: string; error?: string };
    
    // 백엔드 status를 프론트엔드 형식으로 변환
    const status = data.status === 'completed' ? 'completed' :
                   data.status === 'failed' ? 'failed' :
                   'processing';

    // 백엔드가 progress, currentStage 등을 제공하지 않으므로 기본값 사용
    // 실제로는 백엔드에서 더 많은 정보를 제공하도록 확장 필요
    return {
      status,
      error: data.error,
    };
  } catch (error) {
    console.error('Get processing status error:', error);
    
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        return {
          status: 'failed',
          error: '현재 진행 중인 작업이 없습니다.',
        };
      }
      
      if (error.response?.status === 401) {
        throw new Error('인증이 필요합니다.');
      }
    }
    
    throw new Error('상태 조회 중 오류가 발생했습니다.');
  }
};

/**
 * Mock 처리 상태 (개발용)
 */
const mockJobStatus: {
  status: 'processing' | 'completed' | 'failed';
  progress: number;
  currentStage: 'stt' | 'translation' | 'tts' | 'quality' | null;
  startTime: number;
} = {
  status: 'processing',
  progress: 0,
  currentStage: 'stt',
  startTime: Date.now(),
};

const mockProcessingStatus = (): ManualProcessingStatus => {
  // 첫 호출시 초기화
  if (!mockJobStatus.startTime) {
    mockJobStatus.startTime = Date.now();
    mockJobStatus.status = 'processing';
    mockJobStatus.progress = 0;
    mockJobStatus.currentStage = 'stt';
  }

  const elapsed = Date.now() - mockJobStatus.startTime;
  const totalDuration = 30000; // 30초로 시뮬레이션
  
  // 진행률 계산
  mockJobStatus.progress = Math.min(Math.floor((elapsed / totalDuration) * 100), 100);
  
  // 단계 변경
  if (mockJobStatus.progress < 25) {
    mockJobStatus.currentStage = 'stt';
  } else if (mockJobStatus.progress < 50) {
    mockJobStatus.currentStage = 'translation';
  } else if (mockJobStatus.progress < 75) {
    mockJobStatus.currentStage = 'tts';
  } else if (mockJobStatus.progress < 100) {
    mockJobStatus.currentStage = 'quality';
  }
  
  // 완료 처리
  if (mockJobStatus.progress >= 100) {
    mockJobStatus.status = 'completed';
    mockJobStatus.currentStage = null;
    
    return {
      status: 'completed',
    };
  }
  
  return {
    status: mockJobStatus.status,
  };
};

/**
 * 처리 결과 조회
 * 
 * @param jobId 작업 ID
 * @returns 품질 지표와 다운로드 URL
 */
export const getProcessingResult = async (jobId: string): Promise<{
  qualityMetrics: QualityMetrics;
  downloadUrl: string;
}> => {
  try {
    const response = await axios.get<ResultResponse>(
      `${API_BASE_URL}/dubbing/manual/result/${jobId}`,
      {
        timeout: 10000,
      }
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || '결과 조회에 실패했습니다.');
    }

    return response.data.data;
  } catch (error) {
    console.error('Get processing result error:', error);
    
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        throw new Error('결과를 찾을 수 없습니다.');
      }
      
      if (error.response?.status === 202) {
        throw new Error('아직 처리가 완료되지 않았습니다.');
      }
      
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
    }
    
    throw new Error('결과 조회 중 오류가 발생했습니다.');
  }
};

/**
 * 처리 작업 취소
 * 
 * @param jobId 작업 ID
 */
export const cancelProcessing = async (jobId: string): Promise<void> => {
  try {
    await axios.post(
      `${API_BASE_URL}/dubbing/manual/cancel/${jobId}`,
      {},
      {
        timeout: 10000,
      }
    );
  } catch (error) {
    console.error('Cancel processing error:', error);
    
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        throw new Error('작업을 찾을 수 없습니다.');
      }
      
      if (error.response?.status === 409) {
        throw new Error('이미 완료된 작업은 취소할 수 없습니다.');
      }
      
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
    }
    
    throw new Error('작업 취소 중 오류가 발생했습니다.');
  }
};

/**
 * 처리 작업 목록 조회 (사용자별)
 * 
 * @param page 페이지 번호 (기본값: 1)
 * @param limit 페이지당 항목 수 (기본값: 10)
 * @returns 작업 목록과 페이지네이션 정보
 */
export const getProcessingJobs = async (
  page: number = 1,
  limit: number = 10
): Promise<{
  jobs: DubbingJob[];
  total: number;
  page: number;
  totalPages: number;
}> => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/dubbing/manual/jobs`,
      {
        params: { page, limit },
        timeout: 10000,
      }
    );

    if (!response.data.success) {
      throw new Error(response.data.message || '작업 목록 조회에 실패했습니다.');
    }

    return response.data.data;
  } catch (error) {
    console.error('Get processing jobs error:', error);
    
    if (axios.isAxiosError(error) && error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    
    throw new Error('작업 목록 조회 중 오류가 발생했습니다.');
  }
};

/**
 * 처리 작업 삭제 (완료된 작업만)
 * 
 * @param jobId 작업 ID
 */
export const deleteProcessingJob = async (jobId: string): Promise<void> => {
  try {
    await axios.delete(`${API_BASE_URL}/dubbing/manual/jobs/${jobId}`, {
      timeout: 10000,
    });
  } catch (error) {
    console.error('Delete processing job error:', error);
    
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        throw new Error('작업을 찾을 수 없습니다.');
      }
      
      if (error.response?.status === 409) {
        throw new Error('처리 중인 작업은 삭제할 수 없습니다.');
      }
      
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
    }
    
    throw new Error('작업 삭제 중 오류가 발생했습니다.');
  }
};

/**
 * 처리 예상 시간 조회
 * 
 * @param fileId 파일 ID
 * @param targetLanguage 대상 언어
 * @returns 예상 소요 시간 (초)
 */
export const getEstimatedProcessingTime = async (
  fileId: string,
  sourceLanguage: LanguageCode,
  targetLanguage: LanguageCode
): Promise<number> => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/dubbing/manual/estimate`,
      { fileId, sourceLanguage, targetLanguage },
      { timeout: 5000 }
    );

    if (!response.data.success) {
      throw new Error('예상 시간 조회에 실패했습니다.');
    }

    return response.data.data.estimatedTime;
  } catch (error) {
    console.error('Get estimated time error:', error);
    
    // 예상 시간 조회 실패 시 기본값 반환 (3분)
    return 180;
  }
};

/**
 * Mock API 응답 생성 (개발 환경용)
 */
export const createMockProcessingJob = (
  fileId: string,
  sourceLanguage: LanguageCode,
  targetLanguage: LanguageCode
): DubbingJob => {
  return {
    jobId: `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    fileId,
    sourceLanguage,
    targetLanguage,
    status: 'pending',
    progress: 0,
    createdAt: new Date().toISOString(),
    estimatedTime: 180, // 3분
  };
};

/**
 * Mock 품질 지표 생성 (개발 환경용)
 */
export const createMockQualityMetrics = (): QualityMetrics => {
  return {
    mos: Math.round((3.5 + Math.random() * 1.5) * 10) / 10, // 3.5-5.0
    accuracy: Math.round(85 + Math.random() * 15), // 85-100%
    similarity: Math.round(80 + Math.random() * 20), // 80-100%
  };
};