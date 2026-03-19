import { saveAs } from 'file-saver';
import axios from 'axios';
import { recordDownloadHistory } from '../api/resultService';

/**
 * 다운로드 진행률 콜백 타입
 */
export interface DownloadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

/**
 * 더빙 파일 다운로드 함수
 * 
 * @param downloadUrl 다운로드 URL
 * @param fileName 저장할 파일명
 * @param onProgress 진행률 콜백 (선택사항)
 * @param jobId 작업 ID (이력 기록용, 선택사항)
 * @returns Promise<void>
 */
export const downloadDubbingFile = async (
  downloadUrl: string,
  fileName: string,
  onProgress?: (progress: DownloadProgress) => void,
  jobId?: string
): Promise<void> => {
  try {
    // 파일명 정리 (안전한 파일명 생성)
    const safeFileName = sanitizeFileName(fileName);
    
    // axios를 사용한 파일 다운로드 (진행률 추적 가능)
    const response = await axios.get(downloadUrl, {
      responseType: 'blob',
      timeout: 300000, // 5분 타임아웃 (대용량 파일 고려)
      onDownloadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress: DownloadProgress = {
            loaded: progressEvent.loaded,
            total: progressEvent.total,
            percentage: Math.round((progressEvent.loaded * 100) / progressEvent.total),
          };
          onProgress(progress);
        }
      },
    });

    // Content-Type 확인
    const contentType = response.headers['content-type'];
    if (!isValidAudioContentType(contentType)) {
      throw new Error('유효하지 않은 파일 형식입니다.');
    }

    // 실제 파일 크기 확인
    const fileSize = response.data.size;
    if (fileSize === 0) {
      throw new Error('다운로드된 파일이 비어있습니다.');
    }

    // file-saver를 사용한 파일 저장
    saveAs(response.data, safeFileName);

    // 다운로드 이력 기록 (선택사항)
    if (jobId) {
      try {
        await recordDownloadHistory(jobId);
      } catch (error) {
        // 이력 기록 실패는 치명적이지 않음
        console.warn('Failed to record download history:', error);
      }
    }

  } catch (error) {
    console.error('Download error:', error);
    
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        throw new Error('다운로드 시간이 초과되었습니다. 다시 시도해주세요.');
      }
      
      if (error.response?.status === 404) {
        throw new Error('다운로드할 파일을 찾을 수 없습니다.');
      }
      
      if (error.response?.status === 403) {
        throw new Error('파일에 접근할 권한이 없습니다.');
      }
      
      if (error.response?.status === 410) {
        throw new Error('파일이 만료되었습니다.');
      }
      
      if (error.response?.status === 429) {
        throw new Error('다운로드 요청이 너무 많습니다. 잠시 후 다시 시도해주세요.');
      }
    }
    
    throw new Error('파일 다운로드 중 오류가 발생했습니다.');
  }
};

/**
 * 파일명 정리 함수 (안전한 파일명 생성)
 * 
 * @param fileName 원본 파일명
 * @returns 정리된 파일명
 */
export const sanitizeFileName = (fileName: string): string => {
  // 위험한 문자 제거
  let sanitized = fileName.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_');
  
  // 연속된 점이나 공백 정리
  sanitized = sanitized.replace(/\.+/g, '.').replace(/\s+/g, '_');
  
  // 앞뒤 공백 및 점 제거
  sanitized = sanitized.trim().replace(/^\.+|\.+$/g, '');
  
  // 파일명이 비어있으면 기본명 사용
  if (!sanitized) {
    sanitized = 'dubbed_audio';
  }
  
  // 확장자가 없으면 .mp3 추가
  if (!sanitized.includes('.')) {
    sanitized += '.mp3';
  }
  
  // 파일명 길이 제한 (255자)
  if (sanitized.length > 255) {
    const ext = getFileExtension(sanitized);
    const nameWithoutExt = sanitized.substring(0, sanitized.lastIndexOf('.'));
    sanitized = nameWithoutExt.substring(0, 255 - ext.length - 1) + '.' + ext;
  }
  
  return sanitized;
};

/**
 * 유효한 오디오 Content-Type인지 확인
 * 
 * @param contentType MIME 타입
 * @returns 유효성 여부
 */
export const isValidAudioContentType = (contentType: string): boolean => {
  const validTypes = [
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/x-wav',
    'audio/wave',
    'audio/mp4',
    'audio/aac',
    'audio/ogg',
    'application/octet-stream', // 일부 서버에서 사용
  ];
  
  return validTypes.some(type => contentType?.toLowerCase().includes(type));
};

/**
 * 파일 확장자 추출
 * 
 * @param fileName 파일명
 * @returns 확장자 (점 제외)
 */
export const getFileExtension = (fileName: string): string => {
  const lastDotIndex = fileName.lastIndexOf('.');
  return lastDotIndex === -1 ? '' : fileName.slice(lastDotIndex + 1).toLowerCase();
};

/**
 * 파일 크기를 사람이 읽기 쉬운 형태로 변환
 * 
 * @param bytes 바이트 크기
 * @returns 포맷된 크기 문자열
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';

  const units = ['B', 'KB', 'MB', 'GB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${units[i]}`;
};

/**
 * 예상 다운로드 시간 계산
 * 
 * @param fileSize 파일 크기 (바이트)
 * @param connectionSpeed 연결 속도 (MB/s, 기본값: 5MB/s)
 * @returns 예상 시간 (초)
 */
export const estimateDownloadTime = (
  fileSize: number, 
  connectionSpeed: number = 5
): number => {
  const fileSizeMB = fileSize / (1024 * 1024);
  return Math.ceil(fileSizeMB / connectionSpeed);
};

/**
 * 다운로드 시간을 사람이 읽기 쉬운 형태로 변환
 * 
 * @param seconds 초 단위 시간
 * @returns 포맷된 시간 문자열
 */
export const formatDownloadTime = (seconds: number): string => {
  if (seconds < 60) {
    return `${seconds}초`;
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return remainingSeconds > 0 ? `${minutes}분 ${remainingSeconds}초` : `${minutes}분`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return minutes > 0 ? `${hours}시간 ${minutes}분` : `${hours}시간`;
  }
};

/**
 * 여러 파일 일괄 다운로드
 * 
 * @param downloads 다운로드 정보 배열
 * @param onProgress 전체 진행률 콜백
 */
export const downloadMultipleFiles = async (
  downloads: Array<{
    url: string;
    fileName: string;
    jobId?: string;
  }>,
  onProgress?: (completed: number, total: number) => void
): Promise<void> => {
  let completed = 0;
  const total = downloads.length;

  for (const download of downloads) {
    try {
      await downloadDubbingFile(
        download.url,
        download.fileName,
        undefined, // 개별 파일 진행률은 추적하지 않음
        download.jobId
      );
      
      completed++;
      onProgress?.(completed, total);
      
      // 다운로드 간 짧은 지연 (브라우저 부하 감소)
      if (completed < total) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    } catch (error) {
      console.error(`Failed to download ${download.fileName}:`, error);
      // 개별 파일 다운로드 실패 시에도 계속 진행
      completed++;
      onProgress?.(completed, total);
    }
  }
};

/**
 * 다운로드 URL 미리보기 생성
 * 
 * @param downloadUrl 다운로드 URL
 * @returns 미리보기용 Blob URL (사용 후 해제 필요)
 */
export const createPreviewUrl = async (downloadUrl: string): Promise<string> => {
  try {
    const response = await axios.get(downloadUrl, {
      responseType: 'blob',
      timeout: 30000, // 30초 타임아웃
    });

    return URL.createObjectURL(response.data);
  } catch (error) {
    console.error('Preview URL creation error:', error);
    throw new Error('미리보기 생성에 실패했습니다.');
  }
};

/**
 * Blob URL 해제
 * 
 * @param blobUrl 해제할 Blob URL
 */
export const revokePreviewUrl = (blobUrl: string): void => {
  URL.revokeObjectURL(blobUrl);
};

/**
 * 파일 다운로드 가능 여부 확인
 * 
 * @param downloadUrl 다운로드 URL
 * @returns 다운로드 가능 여부
 */
export const checkDownloadAvailability = async (downloadUrl: string): Promise<{
  available: boolean;
  fileSize?: number;
  contentType?: string;
  error?: string;
}> => {
  try {
    const response = await axios.head(downloadUrl, {
      timeout: 10000,
    });

    return {
      available: response.status === 200,
      fileSize: parseInt(response.headers['content-length'] || '0'),
      contentType: response.headers['content-type'],
    };
  } catch (error) {
    console.error('Download availability check error:', error);
    
    let errorMessage = '다운로드 가능 여부를 확인할 수 없습니다.';
    
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        errorMessage = '파일을 찾을 수 없습니다.';
      } else if (error.response?.status === 403) {
        errorMessage = '파일에 접근할 권한이 없습니다.';
      } else if (error.response?.status === 410) {
        errorMessage = '파일이 만료되었습니다.';
      }
    }

    return {
      available: false,
      error: errorMessage,
    };
  }
};