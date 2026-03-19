import { useEffect, useMemo } from 'react';
import { ArrowLeft, Sun, Moon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { FileUploadZone } from '../components/FileUploadZone';
import { LanguageSelector } from '../components/LanguageSelector';
import { ProcessingStatus } from '../components/ProcessingStatus';
import { ResultDisplay } from '../components/ResultDisplay';
import { useManualDubbingStore } from '../stores/manualDubbingStore';
import { useThemeStore } from '@/stores/themeStore';
import { SUPPORTED_LANGUAGES } from '../types/manualDubbing.types';
import { RouteBuilders } from '@/routes/routes';
import type { LanguageCode } from '../types/manualDubbing.types';
import { useProcessingPolling } from '../hooks/useProcessingPolling';

/**
 * 매뉴얼 더빙 메인 페이지
 * 
 * 3단계 워크플로우:
 * 1. 파일 업로드
 * 2. 언어 선택 → 자동 처리 시작
 * 3. 결과 표시 및 다운로드
 */
export function ManualDubbingPage() {
  const navigate = useNavigate();

  // 테마 관리
  const isDark = useThemeStore(state => state.mode === 'dark');
  const toggleTheme = useThemeStore(state => state.toggleTheme);

  // 상태 구독 (개별 속성으로 구독하여 리렌더링 최소화)
  const currentStep = useManualDubbingStore(state => state.currentStep);
  const error = useManualDubbingStore(state => state.error);
  const clearError = useManualDubbingStore(state => state.clearError);
  const reset = useManualDubbingStore(state => state.reset);
  
  // 업로드 상태
  const uploadedFile = useManualDubbingStore(state => state.uploadedFile);
  const uploadProgress = useManualDubbingStore(state => state.uploadProgress);
  const isUploading = useManualDubbingStore(state => state.isUploading);
  const uploadError = useManualDubbingStore(state => state.uploadError);
  const uploadFile = useManualDubbingStore(state => state.uploadFile);
  const resetUpload = useManualDubbingStore(state => state.resetUpload);
  
  // 처리 상태
  const sourceLanguage = useManualDubbingStore(state => state.sourceLanguage);
  const targetLanguage = useManualDubbingStore(state => state.targetLanguage);
  const processingJob = useManualDubbingStore(state => state.processingJob);
  const processingStage = useManualDubbingStore(state => state.processingStage);
  const processingProgress = useManualDubbingStore(state => state.processingProgress);
  const isProcessing = useManualDubbingStore(state => state.isProcessing);
  const processingError = useManualDubbingStore(state => state.processingError);
  const processingStartTime = useManualDubbingStore(state => state.processingStartTime);
  const estimatedTimeRemaining = useManualDubbingStore(state => state.estimatedTimeRemaining);
  const selectSourceLanguage = useManualDubbingStore(state => state.selectSourceLanguage);
  const selectTargetLanguage = useManualDubbingStore(state => state.selectTargetLanguage);
  const startProcessing = useManualDubbingStore(state => state.startProcessing);
  const updateFromPolling = useManualDubbingStore(state => state.updateFromPolling);
  const setProcessingError = useManualDubbingStore(state => state.setProcessingError);
  
  // 결과 상태
  const qualityMetrics = useManualDubbingStore(state => state.qualityMetrics);
  const downloadUrl = useManualDubbingStore(state => state.downloadUrl);
  const isCompleted = useManualDubbingStore(state => state.isCompleted);
  const downloadResult = useManualDubbingStore(state => state.downloadResult);
  const projectId = useManualDubbingStore(state => state.projectId);

  // 폴링 훅 사용 (파라미터 없음, userId는 JWT에서 자동 추출)
  const { 
    status: pollingStatus, 
    error: pollingError,
    isLoading: isPolling 
  } = useProcessingPolling(
    currentStep === "processing",  // 처리 중일 때만 폴링 활성화
    2000,  // 2초 간격
    1000  // 시작 지연 1초
  );

  // 폴링 결과를 스토어에 반영
  useEffect(() => {
    if (pollingStatus) {
      updateFromPolling(pollingStatus);
    }
  }, [pollingStatus]);


  // 폴링 에러 처리
  useEffect(() => {
    if (pollingError && isProcessing) {
      setProcessingError(pollingError);
    }
  }, [pollingError, isProcessing, setProcessingError]);

  const languageMetadataMap = useMemo(() => {
    const map = new Map<LanguageCode, (typeof SUPPORTED_LANGUAGES)[number]>();
    SUPPORTED_LANGUAGES.forEach((lang) => {
      map.set(lang.code, lang);
    });
    return map;
  }, []);

  const getLanguageDisplayName = (code: LanguageCode | '') => {
    if (!code) return '';
    const language = languageMetadataMap.get(code);
    if (!language) {
      return code.toUpperCase();
    }
    return `${language.flag} ${language.name}`;
  };

  // 언어 선택 시 자동으로 처리 시작
  useEffect(() => {
    if (
      uploadedFile &&
      sourceLanguage &&
      targetLanguage &&
      !isProcessing &&
      !isCompleted &&
      currentStep === 'language'
    ) {
      startProcessing();
    }
  }, [uploadedFile, sourceLanguage, targetLanguage, isProcessing, isCompleted, currentStep, startProcessing]);

  // 뒤로 가기 핸들러
  const handleBack = () => {
    if (isProcessing) {
      const confirmed = window.confirm('처리 중입니다. 정말 나가시겠습니까?');
      if (!confirmed) return;
    }
    reset();
    navigate('/dashboard');
  };

  // 다시 시작 핸들러
  const handleRestart = () => {
    reset();
  };

  const handleViewResults = () => {
    if (!projectId) return;
    navigate(RouteBuilders.results(projectId));
  };

  // 에러 핸들러
  const handleRetry = () => {
    clearError();
    switch (currentStep) {
      case 'upload':
        if (uploadError) {
          resetUpload();
        }
        break;
      case 'processing':
        if (processingError) {
          startProcessing();
        }
        break;
    }
  };

  return (
    <div className={`min-h-screen flex flex-col ${isDark ? 'bg-[#121212]' : 'bg-background'}`}>
      {/* 헤더 */}
      <div className={`sticky top-0 z-50 border-b ${isDark ? 'bg-[#1A1A1A] border-[#333333]' : 'bg-card border-border'}`}>
        <div className="max-w-[1200px] mx-auto px-8 py-5 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={handleBack}
              className={`flex items-center gap-2 px-3 py-2 bg-transparent border rounded-md text-sm cursor-pointer transition-all ${
                isDark
                  ? 'border-[#333333] text-[#A0A0A0] hover:bg-[#242424] hover:border-[#00AEEF] hover:text-[#E0E0E0]'
                  : 'border-border text-foreground hover:bg-accent hover:border-[#00AEEF]'
              }`}
            >
              <ArrowLeft size={20} />
              대시보드로
            </button>
            <div className={`w-px h-6 ${isDark ? 'bg-[#333333]' : 'bg-border'}`} />
            <h1 className={`text-2xl font-bold m-0 ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
              스탠다드 더빙 프로젝트
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className={`flex items-center justify-center w-9 h-9 p-0 bg-transparent border rounded-md cursor-pointer transition-all ${
                isDark
                  ? 'border-[#333333] text-[#A0A0A0] hover:bg-[#242424] hover:border-[#00AEEF] hover:text-[#E0E0E0]'
                  : 'border-gray-300 text-gray-600 hover:bg-gray-100 hover:border-[#00AEEF] hover:text-gray-900'
              }`}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* 메인 콘텐츠 */}
      <main className="flex-1 max-w-[800px] mx-auto py-12 px-6 w-full">
        {/* 전역 에러 표시 */}
        {error && (
          <div className={`flex justify-between items-center p-4 mb-6 border rounded-md ${
            isDark
              ? 'bg-red-900/15 border-red-900/30'
              : 'bg-red-50 border-red-200'
          }`}>
            <div className={`font-medium ${isDark ? 'text-[#F87171]' : 'text-red-600'}`}>
              {error.message}
            </div>
            {error.retryable && (
              <button
                onClick={handleRetry}
                className={`px-3 py-1.5 text-sm rounded cursor-pointer transition-colors ${
                  isDark
                    ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
                    : 'bg-red-600 text-white hover:bg-red-700'
                }`}
              >
                다시 시도
              </button>
            )}
          </div>
        )}

        {/* 초기 화면: 파일 업로드 + 언어 선택 */}
        {!isProcessing && !isCompleted && (
          <>
            <div className="text-center mb-12">
              <h2 className={`text-3xl font-bold mb-3 ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
                AI 더빙 시작하기
              </h2>
              <p className={`text-lg leading-relaxed m-0 ${isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground'}`}>
                원본 파일과 번역할 언어를 선택하면 자동으로 더빙이 생성됩니다
              </p>
            </div>

            {/* 1. 원본 파일 업로드 */}
            <div className={`border rounded-lg p-8 mb-8 ${
              isDark ? 'bg-[#1A1A1A] border-[#333333]' : 'bg-card border-border'
            }`}>
              <div className={`text-lg font-semibold mb-6 ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
                1. 원본 파일 업로드
              </div>
              <FileUploadZone
                uploadedFile={uploadedFile}
                uploadProgress={uploadProgress}
                isUploading={isUploading}
                error={uploadError}
                onFileSelect={uploadFile}
                onFileRemove={resetUpload}
                onRetry={() => {
                  resetUpload();
                  clearError();
                }}
                isDark={isDark}
              />
            </div>

            {/* 2. 번역할 언어 선택 */}
            <div className={`border rounded-lg p-8 ${
              isDark ? 'bg-[#1A1A1A] border-[#333333]' : 'bg-card border-border'
            }`}>
              <div className={`text-lg font-semibold mb-6 ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
                2. 번역할 언어 선택
              </div>
              <LanguageSelector
                sourceLanguage={sourceLanguage}
                targetLanguage={targetLanguage}
                onSourceLanguageSelect={selectSourceLanguage}
                onTargetLanguageSelect={selectTargetLanguage}
                error={processingError}
                disabled={isProcessing || isUploading}
                isDark={isDark}
              />
              {sourceLanguage && targetLanguage && uploadedFile && (
                <div className={`flex items-center gap-4 p-4 mt-6 border rounded-md ${
                  isDark
                    ? 'bg-[#00AEEF]/15 border-[#00AEEF]/30'
                    : 'bg-[#00AEEF]/15 border-[#00AEEF]/30'
                }`}>
                  <div className="text-xl">⚡</div>
                  <div className="text-[#00AEEF] font-medium">
                    {getLanguageDisplayName(sourceLanguage)} → {getLanguageDisplayName(targetLanguage)} 언어 페어가 선택되었습니다.
                    AI 처리가 자동으로 시작됩니다...
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* 처리 중 화면 */}
        {isProcessing && (
          <>
            <div className="text-center mb-12">
              <h2 className={`text-3xl font-bold mb-3 ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
                AI 더빙 처리 중
              </h2>
              <p className={`text-lg leading-relaxed m-0 ${isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground'}`}>
                AI가 음성을 분석하고 번역하여 고품질 더빙을 생성하고 있습니다. 잠시만 기다려 주세요.
              </p>
            </div>

            <ProcessingStatus
              currentStage={processingStage}
              overallProgress={processingProgress}
              isProcessing={isProcessing}
              connectionStatus={pollingError ? 'error' : isPolling ? 'connected' : 'connecting'}
              estimatedTime={estimatedTimeRemaining ?? processingJob?.estimatedTime}
              startTime={processingStartTime || undefined}
              error={processingError}
              isDark={isDark}
            />
          </>
        )}

        {/* 완료 화면 */}
        {isCompleted && (
          <>
            <div className="text-center mb-12">
              <h2 className={`text-3xl font-bold mb-3 ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
                더빙 완료
              </h2>
              <p className={`text-lg leading-relaxed m-0 ${isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground'}`}>
                AI 더빙이 성공적으로 완료되었습니다. 품질 지표를 확인하고 결과를 다운로드하세요.
              </p>
            </div>

            <ResultDisplay
              qualityMetrics={qualityMetrics}
              downloadUrl={downloadUrl}
              originalFile={uploadedFile}
          sourceLanguage={sourceLanguage}
          targetLanguage={targetLanguage}
              onDownload={downloadResult}
              onRestart={handleRestart}
              onBackToDashboard={handleBack}
              onViewResults={projectId ? handleViewResults : undefined}
              projectId={projectId}
              isDark={isDark}
            />
          </>
        )}
      </main>

      {/* 폴링 상태 (개발 환경에서만 표시) */}
      {import.meta.env.DEV && processingJob && (
        <div className="fixed bottom-5 right-5 bg-black/80 text-white text-xs p-3 rounded-lg font-mono">
          <div className="mb-1">Job ID: {processingJob.jobId}</div>
          <div className="mb-1">Progress: {processingProgress}%</div>
          <div className="mb-1">Stage: {processingStage?.stage ?? '대기 중'}</div>
        </div>
      )}
    </div>
  );
}
