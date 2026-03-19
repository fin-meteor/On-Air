import { useCallback, useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { validateFile, formatFileSize, getSupportedFormatsString } from '../utils/fileValidation';
import type { UploadedFile, FileValidationResult, UploadProgress } from '../types/manualDubbing.types';

/**
 * FileUploadZone Props
 */
interface FileUploadZoneProps {
  /** 업로드된 파일 정보 */
  uploadedFile: UploadedFile | null;
  /** 업로드 진행률 */
  uploadProgress: UploadProgress | null;
  /** 업로드 중 여부 */
  isUploading: boolean;
  /** 에러 메시지 */
  error: string | null;
  /** 파일 선택 콜백 */
  onFileSelect: (file: File) => void;
  /** 파일 제거/변경 콜백 */
  onFileRemove: () => void;
  /** 업로드 재시도 콜백 */
  onRetry?: () => void;
  /** 다크 모드 여부 */
  isDark?: boolean;
}

/**
 * 드래그앤드롭 파일 업로드 컴포넌트
 */
export function FileUploadZone({
  uploadedFile,
  uploadProgress,
  isUploading,
  error,
  onFileSelect,
  onFileRemove,
  onRetry,
  isDark = false,
}: FileUploadZoneProps) {
  const [validationError, setValidationError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    setValidationError(null);

    // 파일이 없는 경우
    if (acceptedFiles.length === 0 && rejectedFiles.length === 0) {
      return;
    }

    // 거부된 파일이 있는 경우 (react-dropzone 자체 검증)
    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0];
      if (rejection.errors?.[0]?.code === 'too-many-files') {
        setValidationError('한 번에 하나의 파일만 업로드할 수 있습니다.');
      } else {
        setValidationError('파일을 업로드할 수 없습니다.');
      }
      return;
    }

    const file = acceptedFiles[0];
    
    // 우리 자체 검증 수행
    const validation: FileValidationResult = validateFile(file);
    if (!validation.isValid) {
      setValidationError(validation.error || '파일 검증에 실패했습니다.');
      return;
    }

    // 검증 통과 시 파일 선택 콜백 호출
    onFileSelect(file);
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'audio/mp3': ['.mp3'],
      'audio/mpeg': ['.mp3'],
      'audio/wav': ['.wav'],
    },
    maxFiles: 1,
    multiple: false,
  });

  // 에러가 변경되면 검증 에러 초기화
  useEffect(() => {
    if (error) {
      setValidationError(null);
    }
  }, [error]);

  // 현재 상태 결정
  const hasFile = !!uploadedFile;
  const hasError = !!(error || validationError);
  const showProgress = isUploading && uploadProgress;

  // 동적 스타일
  const getBorderColor = () => {
    if (hasError || isDragReject) return isDark ? '#DC2626' : '#ef4444';
    if (isDragActive) return '#00AEEF';
    return isDark ? '#333333' : '#e5e7eb';
  };

  const getBgColor = () => {
    if (hasError) return isDark ? 'rgba(220, 38, 38, 0.1)' : 'rgba(239, 68, 68, 0.1)';
    if (isDragActive) return 'rgba(0, 174, 239, 0.1)';
    return isDark ? '#1A1A1A' : '#ffffff';
  };

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`w-full min-h-[200px] border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center transition-all relative ${
          hasFile || isUploading ? 'cursor-default' : 'cursor-pointer hover:border-[#00AEEF] hover:bg-[rgba(0,174,239,0.05)]'
        }`}
        style={{
          borderColor: getBorderColor(),
          backgroundColor: getBgColor(),
        }}
      >
        <input {...getInputProps()} />
        
        {/* 업로드된 파일이 있는 경우 */}
        {hasFile && !hasError && (
          <div className="flex items-center gap-4 w-full max-w-md">
            <div className={`flex-shrink-0 ${isDark ? 'text-[#00AEEF]' : 'text-primary'}`}>
              <File size={32} />
            </div>
            <div className="flex-1 min-w-0">
              <div className={`font-semibold overflow-hidden text-ellipsis whitespace-nowrap ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
                {uploadedFile!.originalName}
              </div>
              <div className={`text-sm ${isDark ? 'text-[#A0A0A0]' : 'text-gray-600'}`}>
                {formatFileSize(uploadedFile!.size)}
              </div>
              {uploadedFile!.duration && (
                <div className={`text-xs ${isDark ? 'text-[#A0A0A0]' : 'text-gray-500'}`}>
                  {Math.round(uploadedFile!.duration)}초
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              {!isUploading && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onFileRemove();
                  }}
                  type="button"
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-sm cursor-pointer transition-colors ${
                    isDark ? 'bg-[#333333] text-[#E0E0E0] hover:bg-[#404040]' : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                  }`}
                >
                  <X size={16} />
                  변경
                </button>
              )}
              <div className="text-green-500">
                <CheckCircle size={20} />
              </div>
            </div>
          </div>
        )}

        {/* 업로드 진행률 */}
        {showProgress && (
          <div className="w-full max-w-md flex flex-col gap-2">
            <div className={`flex justify-between text-sm font-medium ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
              <span>업로드 중...</span>
              <span>{uploadProgress!.percentage}%</span>
            </div>
            <div className={`w-full h-2 rounded-full overflow-hidden ${isDark ? 'bg-[#333333]' : 'bg-gray-200'}`}>
              <div
                className="h-full bg-[#00AEEF] transition-all duration-300"
                style={{ width: `${uploadProgress!.percentage}%` }}
              />
            </div>
            <div className={`text-xs text-center ${isDark ? 'text-[#A0A0A0]' : 'text-gray-600'}`}>
              {formatFileSize(uploadProgress!.loaded)} / {formatFileSize(uploadProgress!.total)}
            </div>
          </div>
        )}

        {/* 에러 상태 */}
        {hasError && (
          <div className="flex flex-col items-center gap-3 text-center">
            <div className={isDark ? 'text-[#F87171]' : 'text-red-600'}>
              <AlertCircle size={24} />
            </div>
            <div className={`text-sm font-medium ${isDark ? 'text-[#F87171]' : 'text-red-600'}`}>
              {error || validationError}
            </div>
            {onRetry && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setValidationError(null);
                  onRetry();
                }}
                type="button"
                className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm cursor-pointer transition-colors ${
                  isDark ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]' : 'bg-red-600 text-white hover:bg-red-700'
                }`}
              >
                <RefreshCw size={16} />
                다시 시도
              </button>
            )}
          </div>
        )}

        {/* 기본 업로드 상태 */}
        {!hasFile && !hasError && !isUploading && (
          <div className="flex flex-col items-center gap-4 text-center">
            <div className={`transition-colors ${isDragActive ? (isDark ? 'text-[#00AEEF]' : 'text-primary') : (isDark ? 'text-[#666666]' : 'text-gray-400')}`}>
              <Upload size={48} />
            </div>
            <div className={isDark ? 'text-[#E0E0E0]' : 'text-foreground'}>
              {isDragActive ? (
                <strong>파일을 여기에 놓으세요</strong>
              ) : (
                <>
                  <strong className="text-base">파일을 드래그하여 업로드하거나 클릭하세요</strong>
                  <br />
                  <small className={`text-sm ${isDark ? 'text-[#A0A0A0]' : 'text-gray-600'}`}>
                    지원 형식: {getSupportedFormatsString()}
                  </small>
                  <br />
                  <small className={`text-sm ${isDark ? 'text-[#A0A0A0]' : 'text-gray-600'}`}>
                    최대 크기: 100MB
                  </small>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
