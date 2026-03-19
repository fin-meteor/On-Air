import axios from 'axios';
import type { 
  QualityMetrics,
  ResultResponse 
} from '../types/manualDubbing.types';

/**
 * 결과 관련 API 서비스
 * 
 * Backend API가 구현될 때까지 임시 엔드포인트 사용
 */

/**
 * API 기본 URL
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * 더빙 결과 조회
 * 
 * @param jobId 작업 ID
 * @returns 품질 지표와 다운로드 URL
 */
export const getResult = async (jobId: string): Promise<{
  qualityMetrics: QualityMetrics;
  downloadUrl: string;
}> => {
  try {
    const response = await axios.get<ResultResponse>(
      `${API_BASE_URL}/dubbing/manual/result/${jobId}`,
      {
        timeout: 10000, // 10초 타임아웃
      }
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || '결과 조회에 실패했습니다.');
    }

    return response.data.data;
  } catch (error) {
    console.error('Get result error:', error);
    
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        throw new Error('결과를 찾을 수 없습니다.');
      }
      
      if (error.response?.status === 202) {
        throw new Error('아직 처리가 완료되지 않았습니다.');
      }
      
      if (error.response?.status === 410) {
        throw new Error('결과가 만료되었습니다. 다시 시도해주세요.');
      }
      
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
    }
    
    throw new Error('결과 조회 중 오류가 발생했습니다.');
  }
};

/**
 * 다운로드 URL 유효성 검사
 * 
 * @param downloadUrl 다운로드 URL
 * @returns URL 유효성 여부
 */
export const validateDownloadUrl = async (downloadUrl: string): Promise<boolean> => {
  try {
    const response = await axios.head(downloadUrl, {
      timeout: 5000,
    });
    
    return response.status === 200;
  } catch (error) {
    console.error('Download URL validation error:', error);
    return false;
  }
};

/**
 * 더빙 파일 메타데이터 조회
 * 
 * @param jobId 작업 ID
 * @returns 파일 메타데이터
 */
export const getFileMetadata = async (jobId: string): Promise<{
  fileName: string;
  fileSize: number;
  duration: number;
  format: string;
  bitrate?: number;
  sampleRate?: number;
}> => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/dubbing/manual/metadata/${jobId}`,
      {
        timeout: 5000,
      }
    );

    if (!response.data.success) {
      throw new Error('메타데이터 조회에 실패했습니다.');
    }

    return response.data.data;
  } catch (error) {
    console.error('Get file metadata error:', error);
    
    // 메타데이터 조회 실패 시 기본값 반환
    return {
      fileName: 'dubbed_audio.mp3',
      fileSize: 0,
      duration: 0,
      format: 'mp3',
    };
  }
};

/**
 * 다운로드 이력 기록
 * 
 * @param jobId 작업 ID
 * @param downloadTime 다운로드 시간
 */
export const recordDownloadHistory = async (
  jobId: string,
  downloadTime: string = new Date().toISOString()
): Promise<void> => {
  try {
    await axios.post(
      `${API_BASE_URL}/dubbing/manual/download-history`,
      {
        jobId,
        downloadTime,
        userAgent: navigator.userAgent,
      },
      {
        timeout: 5000,
      }
    );
  } catch (error) {
    // 다운로드 이력 기록 실패는 치명적이지 않으므로 조용히 처리
    console.warn('Failed to record download history:', error);
  }
};

/**
 * 결과 파일 삭제 (사용자 요청)
 * 
 * @param jobId 작업 ID
 */
export const deleteResult = async (jobId: string): Promise<void> => {
  try {
    await axios.delete(`${API_BASE_URL}/dubbing/manual/result/${jobId}`, {
      timeout: 10000,
    });
  } catch (error) {
    console.error('Delete result error:', error);
    
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        throw new Error('삭제할 결과를 찾을 수 없습니다.');
      }
      
      if (error.response?.status === 403) {
        throw new Error('결과를 삭제할 권한이 없습니다.');
      }
      
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
    }
    
    throw new Error('결과 삭제 중 오류가 발생했습니다.');
  }
};

/**
 * 품질 지표 상세 정보 조회
 * 
 * @param jobId 작업 ID
 * @returns 상세 품질 분석 결과
 */
export const getDetailedQualityMetrics = async (jobId: string): Promise<{
  mos: {
    score: number;
    details: {
      clarity: number;
      naturalness: number;
      pronunciation: number;
      intonation: number;
    };
  };
  accuracy: {
    score: number;
    details: {
      wordAccuracy: number;
      pronunciationAccuracy: number;
      timingAccuracy: number;
    };
  };
  similarity: {
    score: number;
    details: {
      prosodyMatch: number;
      toneMatch: number;
      speedMatch: number;
      pauseMatch: number;
    };
  };
}> => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/dubbing/manual/quality-details/${jobId}`,
      {
        timeout: 10000,
      }
    );

    if (!response.data.success) {
      throw new Error('상세 품질 지표 조회에 실패했습니다.');
    }

    return response.data.data;
  } catch (error) {
    console.error('Get detailed quality metrics error:', error);
    throw new Error('상세 품질 지표 조회 중 오류가 발생했습니다.');
  }
};

/**
 * Mock 결과 데이터 생성 (개발 환경용)
 */
export const createMockResult = (jobId: string): {
  qualityMetrics: QualityMetrics;
  downloadUrl: string;
} => {
  // 현실적인 품질 지표 생성
  const mosBase = 3.5 + Math.random() * 1.5; // 3.5-5.0
  const accuracyBase = 80 + Math.random() * 20; // 80-100%
  const similarityBase = 75 + Math.random() * 25; // 75-100%

  return {
    qualityMetrics: {
      mos: Math.round(mosBase * 10) / 10,
      accuracy: Math.round(accuracyBase),
      similarity: Math.round(similarityBase),
    },
    downloadUrl: `${API_BASE_URL}/dubbing/manual/download/${jobId}`,
  };
};

/**
 * 결과 만료 시간 확인
 * 
 * @param jobId 작업 ID
 * @returns 만료까지 남은 시간 (초)
 */
export const getResultExpirationTime = async (jobId: string): Promise<number> => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/dubbing/manual/expiration/${jobId}`,
      {
        timeout: 5000,
      }
    );

    if (!response.data.success) {
      return 0;
    }

    return response.data.data.remainingSeconds;
  } catch (error) {
    console.error('Get expiration time error:', error);
    
    // 기본값: 7일 (초 단위)
    return 7 * 24 * 60 * 60;
  }
};