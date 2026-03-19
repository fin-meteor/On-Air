import type { FileValidationResult } from '../types/manualDubbing.types';
import { SUPPORTED_FILE_FORMATS, MAX_FILE_SIZE } from '../types/manualDubbing.types';

/**
 * 파일 검증 유틸리티
 */

/**
 * 파일 확장자 추출
 */
const getFileExtension = (fileName: string): string => {
  const lastDotIndex = fileName.lastIndexOf('.');
  return lastDotIndex === -1 ? '' : fileName.slice(lastDotIndex + 1).toLowerCase();
};

/**
 * 파일 확장자로 MIME type 추론 (브라우저 호환)
 */
const getMimeTypeFromExtension = (fileName: string): string | null => {
  const extension = getFileExtension(fileName);
  const extensionMap: Record<string, string> = {
    'mp3': 'audio/mpeg',
    'wav': 'audio/wav',
  };
  return extensionMap[extension] || null;
};

/**
 * 지원되는 파일 형식인지 검증
 */
const validateFileFormat = (file: File): boolean => {
  // 브라우저에서 제공하는 MIME type 확인
  if (SUPPORTED_FILE_FORMATS.includes(file.type as any)) {
    return true;
  }

  // 파일 확장자로 MIME type 추론해서 재검증
  const inferredMimeType = getMimeTypeFromExtension(file.name);
  if (inferredMimeType && SUPPORTED_FILE_FORMATS.includes(inferredMimeType as any)) {
    return true;
  }

  return false;
};

/**
 * 파일 크기 검증
 */
const validateFileSize = (file: File): boolean => {
  return file.size <= MAX_FILE_SIZE;
};

/**
 * 파일명 검증 (특수 문자, 길이 등)
 */
const validateFileName = (file: File): boolean => {
  const name = file.name;
  
  // 파일명이 너무 긴 경우
  if (name.length > 255) {
    return false;
  }

  // 빈 파일명
  if (!name.trim()) {
    return false;
  }

  // 확장자가 없는 경우
  if (!name.includes('.')) {
    return false;
  }

  return true;
};

/**
 * 파일의 기본 속성 검증 (크기가 0인 파일 등)
 */
const validateFileProperties = (file: File): boolean => {
  // 빈 파일 체크
  if (file.size === 0) {
    return false;
  }

  // lastModified가 없거나 이상한 경우
  if (!file.lastModified || file.lastModified > Date.now()) {
    return false;
  }

  return true;
};

/**
 * 메인 파일 검증 함수
 * 
 * @param file 검증할 파일
 * @returns 검증 결과 객체
 */
export const validateFile = (file: File): FileValidationResult => {
  try {
    // 1. 파일 기본 속성 검증
    if (!validateFileProperties(file)) {
      return {
        isValid: false,
        error: '파일이 손상되었거나 비어있습니다.',
        errorType: 'corruption',
      };
    }

    // 2. 파일명 검증
    if (!validateFileName(file)) {
      return {
        isValid: false,
        error: '파일명이 올바르지 않습니다. 확장자를 포함한 유효한 파일명을 사용해주세요.',
        errorType: 'format',
      };
    }

    // 3. 파일 형식 검증
    if (!validateFileFormat(file)) {
      return {
        isValid: false,
        error: '지원하지 않는 파일 형식입니다. MP3 또는 WAV 파일만 업로드 가능합니다.',
        errorType: 'format',
      };
    }

    // 4. 파일 크기 검증
    if (!validateFileSize(file)) {
      const sizeMB = Math.round(file.size / (1024 * 1024));
      const maxSizeMB = Math.round(MAX_FILE_SIZE / (1024 * 1024));
      return {
        isValid: false,
        error: `파일 크기가 너무 큽니다. (${sizeMB}MB / 최대 ${maxSizeMB}MB)`,
        errorType: 'size',
      };
    }

    // 모든 검증 통과
    return {
      isValid: true,
    };
  } catch (error) {
    console.error('File validation error:', error);
    return {
      isValid: false,
      error: '파일 검증 중 오류가 발생했습니다.',
      errorType: 'corruption',
    };
  }
};

/**
 * 다중 파일 검증 (현재는 1개만 지원하지만 확장성을 위해 구현)
 */
export const validateFiles = (files: File[]): FileValidationResult[] => {
  return files.map(validateFile);
};

/**
 * 파일 크기를 사람이 읽기 쉬운 형태로 변환
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';

  const units = ['B', 'KB', 'MB', 'GB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${units[i]}`;
};

/**
 * 파일 형식을 사용자 친화적 이름으로 변환
 */
export const getFileTypeDisplayName = (mimeType: string): string => {
  const typeMap: Record<string, string> = {
    'audio/mp3': 'MP3 오디오',
    'audio/mpeg': 'MP3 오디오',
    'audio/wav': 'WAV 오디오',
  };

  return typeMap[mimeType] || mimeType;
};

/**
 * 지원 형식 목록을 문자열로 반환
 */
export const getSupportedFormatsString = (): string => {
  return 'MP3, WAV';
};

/**
 * 파일 확장자 추출 (외부 export용)
 */
export { getFileExtension };

/**
 * 업로드 예상 시간 계산 (대략적)
 * @param fileSize 파일 크기 (bytes)
 * @param connectionSpeed 연결 속도 (MB/s, 기본값: 10MB/s)
 */
export const estimateUploadTime = (fileSize: number, connectionSpeed: number = 10): number => {
  const fileSizeMB = fileSize / (1024 * 1024);
  return Math.ceil(fileSizeMB / connectionSpeed);
};