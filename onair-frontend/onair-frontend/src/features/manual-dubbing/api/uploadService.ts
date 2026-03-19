import axios, { type AxiosProgressEvent } from 'axios';
import type { 
  UploadedFile, 
  UploadProgress, 
  UploadResponse 
} from '../types/manualDubbing.types';

/**
 * 업로드 서비스
 * 
 * Backend API가 구현될 때까지 임시 엔드포인트 사용
 */

/**
 * API 기본 URL
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * 파일 업로드 함수
 * 
 * @param file 업로드할 파일
 * @param onProgress 진행률 콜백 함수
 * @returns 업로드된 파일 정보
 */
export const uploadFile = async (
  file: File,
  onProgress: (progress: UploadProgress) => void
): Promise<UploadedFile> => {
  try {
    // FormData 생성
    const formData = new FormData();
    formData.append('file', file);
    
    // 추가 메타데이터
    formData.append('originalName', file.name);
    formData.append('size', file.size.toString());
    formData.append('type', file.type);

    // axios 요청 설정
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent: AxiosProgressEvent) => {
        if (progressEvent.total) {
          const progress: UploadProgress = {
            loaded: progressEvent.loaded,
            total: progressEvent.total,
            percentage: Math.round((progressEvent.loaded * 100) / progressEvent.total),
          };
          onProgress(progress);
        }
      },
      timeout: 300000, // 5분 타임아웃
    };

    // API 호출
    const response = await axios.post<UploadResponse>(
      `${API_BASE_URL}/dubbing/manual/upload`,
      formData,
      config
    );

    // 응답 검증
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || '파일 업로드에 실패했습니다.');
    }

    return response.data.data;
  } catch (error) {
    console.error('File upload error:', error);
    
    // 에러 타입별 처리
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        throw new Error('업로드 시간이 초과되었습니다. 파일 크기를 확인하고 다시 시도해주세요.');
      }
      
      if (error.response?.status === 413) {
        throw new Error('파일이 너무 큽니다. 100MB 이하의 파일을 업로드해주세요.');
      }
      
      if (error.response?.status === 415) {
        throw new Error('지원하지 않는 파일 형식입니다.');
      }
      
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
    }
    
    throw new Error('파일 업로드 중 오류가 발생했습니다.');
  }
};

/**
 * 업로드 취소 함수 (AbortController 사용)
 */
let uploadAbortController: AbortController | null = null;

export const uploadFileWithCancellation = async (
  file: File,
  onProgress: (progress: UploadProgress) => void
): Promise<UploadedFile> => {
  // 이전 요청 취소
  if (uploadAbortController) {
    uploadAbortController.abort();
  }

  // 새 AbortController 생성
  uploadAbortController = new AbortController();

  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('originalName', file.name);
    formData.append('size', file.size.toString());
    formData.append('type', file.type);

    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent: AxiosProgressEvent) => {
        if (progressEvent.total) {
          const progress: UploadProgress = {
            loaded: progressEvent.loaded,
            total: progressEvent.total,
            percentage: Math.round((progressEvent.loaded * 100) / progressEvent.total),
          };
          onProgress(progress);
        }
      },
      timeout: 300000,
      signal: uploadAbortController.signal,
    };

    const response = await axios.post<UploadResponse>(
      `${API_BASE_URL}/dubbing/manual/upload`,
      formData,
      config
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || '파일 업로드에 실패했습니다.');
    }

    return response.data.data;
  } catch (error) {
    if (axios.isCancel(error)) {
      throw new Error('업로드가 취소되었습니다.');
    }
    
    console.error('File upload error:', error);
    
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        throw new Error('업로드 시간이 초과되었습니다.');
      }
      
      if (error.response?.status === 413) {
        throw new Error('파일이 너무 큽니다. 100MB 이하의 파일을 업로드해주세요.');
      }
      
      if (error.response?.status === 415) {
        throw new Error('지원하지 않는 파일 형식입니다.');
      }
      
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
    }
    
    throw new Error('파일 업로드 중 오류가 발생했습니다.');
  } finally {
    uploadAbortController = null;
  }
};

/**
 * 업로드 취소 함수
 */
export const cancelUpload = (): void => {
  if (uploadAbortController) {
    uploadAbortController.abort();
    uploadAbortController = null;
  }
};

/**
 * 청크 기반 업로드 (대용량 파일용)
 * 
 * @param file 업로드할 파일
 * @param onProgress 진행률 콜백
 * @param chunkSize 청크 크기 (기본 1MB)
 */
export const uploadFileInChunks = async (
  file: File,
  onProgress: (progress: UploadProgress) => void,
  chunkSize: number = 1024 * 1024 // 1MB
): Promise<UploadedFile> => {
  const totalChunks = Math.ceil(file.size / chunkSize);
  let uploadedBytes = 0;
  
  try {
    // 1. 업로드 세션 시작
    const initResponse = await axios.post(`${API_BASE_URL}/dubbing/manual/upload/init`, {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      totalChunks,
    });
    
    const { uploadId } = initResponse.data.data;
    
    // 2. 청크 단위로 업로드
    for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
      const start = chunkIndex * chunkSize;
      const end = Math.min(start + chunkSize, file.size);
      const chunk = file.slice(start, end);
      
      const formData = new FormData();
      formData.append('chunk', chunk);
      formData.append('uploadId', uploadId);
      formData.append('chunkIndex', chunkIndex.toString());
      formData.append('totalChunks', totalChunks.toString());
      
      await axios.post(`${API_BASE_URL}/dubbing/manual/upload/chunk`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      uploadedBytes += chunk.size;
      
      // 진행률 업데이트
      onProgress({
        loaded: uploadedBytes,
        total: file.size,
        percentage: Math.round((uploadedBytes * 100) / file.size),
      });
    }
    
    // 3. 업로드 완료 처리
    const completeResponse = await axios.post<UploadResponse>(
      `${API_BASE_URL}/dubbing/manual/upload/complete`,
      { uploadId }
    );
    
    if (!completeResponse.data.success || !completeResponse.data.data) {
      throw new Error('파일 업로드 완료 처리에 실패했습니다.');
    }
    
    return completeResponse.data.data;
  } catch (error) {
    console.error('Chunk upload error:', error);
    throw new Error('파일 업로드 중 오류가 발생했습니다.');
  }
};

/**
 * 파일 정보 조회 (업로드 후 검증용)
 * 
 * @param fileId 파일 ID
 */
export const getFileInfo = async (fileId: string): Promise<UploadedFile> => {
  try {
    const response = await axios.get<UploadResponse>(
      `${API_BASE_URL}/dubbing/manual/files/${fileId}`
    );
    
    if (!response.data.success || !response.data.data) {
      throw new Error('파일 정보를 가져올 수 없습니다.');
    }
    
    return response.data.data;
  } catch (error) {
    console.error('Get file info error:', error);
    throw new Error('파일 정보 조회 중 오류가 발생했습니다.');
  }
};

/**
 * 업로드된 파일 삭제
 * 
 * @param fileId 파일 ID
 */
export const deleteUploadedFile = async (fileId: string): Promise<void> => {
  try {
    await axios.delete(`${API_BASE_URL}/dubbing/manual/files/${fileId}`);
  } catch (error) {
    console.error('Delete file error:', error);
    throw new Error('파일 삭제 중 오류가 발생했습니다.');
  }
};