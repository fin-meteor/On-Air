import { Download, RotateCcw, ArrowLeft, Star, TrendingUp, CheckCircle, ArrowUpRight } from 'lucide-react';
import type { QualityMetrics, UploadedFile, LanguageCode } from '../types/manualDubbing.types';
import { SUPPORTED_LANGUAGES } from '../types/manualDubbing.types';

const LANGUAGE_MAP = new Map<LanguageCode, (typeof SUPPORTED_LANGUAGES)[number]>(
  SUPPORTED_LANGUAGES.map((lang) => [lang.code, lang])
);

/**
 * ResultDisplay Props
 */
interface ResultDisplayProps {
  /** 품질 지표 */
  qualityMetrics: QualityMetrics | null;
  /** 다운로드 URL */
  downloadUrl: string | null;
  /** 원본 파일 정보 */
  originalFile: UploadedFile | null;
  /** 원본 언어 */
  sourceLanguage: LanguageCode | '';
  /** 대상 언어 */
  targetLanguage: LanguageCode | '';
  /** 다운로드 핸들러 */
  onDownload: () => void;
  /** 다시 시작 핸들러 */
  onRestart: () => void;
  /** 대시보드 복귀 핸들러 */
  onBackToDashboard: () => void;
  /** 결과 페이지 이동 핸들러 */
  onViewResults?: () => void;
  /** 생성된 프로젝트 ID */
  projectId?: string | null;
  /** 다크 모드 여부 */
  isDark?: boolean;
}

/**
 * 더빙 결과 표시 컴포넌트
 */
export function ResultDisplay({
  qualityMetrics,
  downloadUrl,
  originalFile,
  sourceLanguage,
  targetLanguage,
  onDownload,
  onRestart,
  onBackToDashboard,
  onViewResults,
  projectId,
  isDark = false,
}: ResultDisplayProps) {
  const formatLanguage = (code: LanguageCode | '') => {
    if (!code) return '-';
    const language = LANGUAGE_MAP.get(code);
    if (!language) return code.toUpperCase();
    return `${language.flag} ${language.name} (${language.nameEn})`;
  };

  // 품질 점수에 따른 색상 결정
  const getScoreColor = (score: number, maxScore: number = 100): string => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 90) return '#22c55e';
    if (percentage >= 70) return '#f59e0b';
    return '#ef4444';
  };

  // MOS 점수 설명
  const getMosDescription = (mos: number): string => {
    if (mos >= 4.5) return '최고 품질';
    if (mos >= 4.0) return '우수한 품질';
    if (mos >= 3.5) return '양호한 품질';
    if (mos >= 3.0) return '보통 품질';
    return '개선 필요';
  };

  return (
    <div className="flex flex-col gap-8">
      {/* 성공 헤더 */}
      <div className={`flex items-center gap-6 p-8 rounded-lg border ${
        isDark ? 'bg-green-900/15 border-green-900/30' : 'bg-green-50 border-green-200'
      }`}>
        <div className="text-green-500 flex-shrink-0">
          <CheckCircle size={48} />
        </div>
        <div className="flex-1">
          <h3 className={`text-xl font-bold m-0 mb-2 text-green-500`}>
            더빙이 성공적으로 완료되었습니다!
          </h3>
          <p className={`text-base m-0 leading-relaxed ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
            {originalFile?.originalName || '원본 파일'}가 {formatLanguage(sourceLanguage)} → {formatLanguage(targetLanguage)} 경로로 더빙되었습니다.
          </p>
          {projectId && (
            <p className={`text-xs mt-2 m-0 uppercase tracking-widest ${isDark ? 'text-[#A0A0A0]' : 'text-gray-600'}`}>
              프로젝트 ID: {projectId}
            </p>
          )}
        </div>
      </div>

      {/* 품질 지표 */}
      {qualityMetrics && (
        <div className="flex flex-col gap-6">
          <h3 className={`text-lg font-semibold m-0 ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
            품질 평가 결과
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* MOS 점수 */}
            <div className={`p-6 rounded-lg border flex flex-col gap-4 ${
              isDark ? 'bg-[#1A1A1A] border-[#333333]' : 'bg-card border-border'
            }`}>
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0" style={{ color: getScoreColor(qualityMetrics.mos, 5) }}>
                  <Star size={20} />
                </div>
                <div className="flex-1">
                  <div className={`font-semibold mb-0.5 ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
                    MOS 점수
                  </div>
                  <div className={`text-xs ${isDark ? 'text-[#A0A0A0]' : 'text-gray-600'}`}>
                    평균 의견 점수
                  </div>
                </div>
              </div>
              <div className="text-2xl font-bold" style={{ color: getScoreColor(qualityMetrics.mos, 5) }}>
                {qualityMetrics.mos.toFixed(1)}/5.0
              </div>
              <div className="text-sm font-medium" style={{ color: getScoreColor(qualityMetrics.mos, 5) }}>
                {getMosDescription(qualityMetrics.mos)}
              </div>
              <div className={`w-full h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-[#333333]' : 'bg-gray-200'}`}>
                <div
                  className="h-full transition-all duration-500"
                  style={{
                    width: `${(qualityMetrics.mos / 5) * 100}%`,
                    backgroundColor: getScoreColor(qualityMetrics.mos, 5),
                  }}
                />
              </div>
            </div>

            {/* 정확도 */}
            <div className={`p-6 rounded-lg border flex flex-col gap-4 ${
              isDark ? 'bg-[#1A1A1A] border-[#333333]' : 'bg-card border-border'
            }`}>
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0" style={{ color: getScoreColor(qualityMetrics.accuracy) }}>
                  <TrendingUp size={20} />
                </div>
                <div className="flex-1">
                  <div className={`font-semibold mb-0.5 ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
                    정확도
                  </div>
                  <div className={`text-xs ${isDark ? 'text-[#A0A0A0]' : 'text-gray-600'}`}>
                    번역 및 발음 정확성
                  </div>
                </div>
              </div>
              <div className="text-2xl font-bold" style={{ color: getScoreColor(qualityMetrics.accuracy) }}>
                {qualityMetrics.accuracy}%
              </div>
              <div className="text-sm font-medium" style={{ color: getScoreColor(qualityMetrics.accuracy) }}>
                {qualityMetrics.accuracy >= 90 ? '매우 정확함' : 
                 qualityMetrics.accuracy >= 80 ? '정확함' : '개선 필요'}
              </div>
              <div className={`w-full h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-[#333333]' : 'bg-gray-200'}`}>
                <div
                  className="h-full transition-all duration-500"
                  style={{
                    width: `${qualityMetrics.accuracy}%`,
                    backgroundColor: getScoreColor(qualityMetrics.accuracy),
                  }}
                />
              </div>
            </div>

            {/* 유사도 */}
            <div className={`p-6 rounded-lg border flex flex-col gap-4 ${
              isDark ? 'bg-[#1A1A1A] border-[#333333]' : 'bg-card border-border'
            }`}>
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0" style={{ color: getScoreColor(qualityMetrics.similarity) }}>
                  <CheckCircle size={20} />
                </div>
                <div className="flex-1">
                  <div className={`font-semibold mb-0.5 ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
                    유사도
                  </div>
                  <div className={`text-xs ${isDark ? 'text-[#A0A0A0]' : 'text-gray-600'}`}>
                    원본 음성과의 유사성
                  </div>
                </div>
              </div>
              <div className="text-2xl font-bold" style={{ color: getScoreColor(qualityMetrics.similarity) }}>
                {qualityMetrics.similarity}%
              </div>
              <div className="text-sm font-medium" style={{ color: getScoreColor(qualityMetrics.similarity) }}>
                {qualityMetrics.similarity >= 90 ? '매우 유사함' : 
                 qualityMetrics.similarity >= 80 ? '유사함' : '차이 있음'}
              </div>
              <div className={`w-full h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-[#333333]' : 'bg-gray-200'}`}>
                <div
                  className="h-full transition-all duration-500"
                  style={{
                    width: `${qualityMetrics.similarity}%`,
                    backgroundColor: getScoreColor(qualityMetrics.similarity),
                  }}
                />
              </div>
            </div>
          </div>

          <div className={`p-6 rounded-md ${isDark ? 'bg-[#242424]' : 'bg-gray-100'}`}>
            <div className={`font-semibold mb-2 ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
              종합 평가
            </div>
            <div className={`leading-relaxed ${isDark ? 'text-[#A0A0A0]' : 'text-gray-600'}`}>
              {qualityMetrics.mos >= 4.0 && qualityMetrics.accuracy >= 85 && qualityMetrics.similarity >= 80
                ? '높은 품질의 더빙이 생성되었습니다. 바로 사용하기에 적합합니다.'
                : qualityMetrics.mos >= 3.5 && qualityMetrics.accuracy >= 75
                ? '양호한 품질의 더빙입니다. 일부 세부 조정이 필요할 수 있습니다.'
                : '품질 개선이 필요합니다. 다른 설정으로 다시 시도해보세요.'
              }
            </div>
          </div>
        </div>
      )}

      {/* 파일 정보 */}
      <div className="flex flex-col gap-6">
        <h3 className={`text-lg font-semibold m-0 ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
          파일 정보
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1">
            <div className={`text-xs font-medium uppercase tracking-wide ${isDark ? 'text-[#A0A0A0]' : 'text-gray-600'}`}>
              원본 파일
            </div>
            <div className={`font-semibold ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
              {originalFile?.originalName || 'Unknown'}
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <div className={`text-xs font-medium uppercase tracking-wide ${isDark ? 'text-[#A0A0A0]' : 'text-gray-600'}`}>
              파일 크기
            </div>
            <div className={`font-semibold ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
              {originalFile ? `${Math.round(originalFile.size / (1024 * 1024) * 10) / 10}MB` : 'Unknown'}
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <div className={`text-xs font-medium uppercase tracking-wide ${isDark ? 'text-[#A0A0A0]' : 'text-gray-600'}`}>
              원본 언어
            </div>
            <div className={`font-semibold ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
              {formatLanguage(sourceLanguage)}
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <div className={`text-xs font-medium uppercase tracking-wide ${isDark ? 'text-[#A0A0A0]' : 'text-gray-600'}`}>
              더빙 언어
            </div>
            <div className={`font-semibold ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
              {formatLanguage(targetLanguage)}
            </div>
          </div>
        </div>
      </div>

      {/* 액션 버튼 */}
      <div className="flex flex-col gap-6 items-center">
        <div className="flex gap-4">
          <button
            onClick={onDownload}
            disabled={!downloadUrl}
            className="flex items-center justify-center gap-2 h-14 px-8 bg-[#00AEEF] text-white rounded-md text-base font-semibold cursor-pointer transition-colors hover:bg-[#0099D6] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download size={20} />
            더빙 파일 다운로드
          </button>
        {onViewResults && projectId && (
          <button
            onClick={onViewResults}
            className={`flex items-center justify-center gap-2 h-14 px-8 rounded-md text-base font-semibold cursor-pointer transition-colors ${
              isDark
                ? 'bg-[#333333] text-[#E0E0E0] hover:bg-[#404040]'
                : 'bg-white text-[#00AEEF] border border-[#00AEEF] hover:bg-[#E6F7FC]'
            }`}
          >
            <ArrowUpRight size={20} />
            결과 페이지로 이동
          </button>
        )}
        </div>

        <div className="flex gap-4">
          <button
            onClick={onRestart}
            className={`flex items-center gap-2 px-4 py-2 bg-transparent border rounded-md text-sm cursor-pointer transition-all ${
              isDark
                ? 'border-[#333333] text-[#E0E0E0] hover:bg-[#242424] hover:border-[#00AEEF]'
                : 'border-border text-foreground hover:bg-accent hover:border-primary'
            }`}
          >
            <RotateCcw size={18} />
            다른 파일로 다시 시작
          </button>
          <button
            onClick={onBackToDashboard}
            className={`flex items-center gap-2 px-4 py-2 bg-transparent border rounded-md text-sm cursor-pointer transition-all ${
              isDark
                ? 'border-[#333333] text-[#E0E0E0] hover:bg-[#242424] hover:border-[#00AEEF]'
                : 'border-border text-foreground hover:bg-accent hover:border-primary'
            }`}
          >
            <ArrowLeft size={18} />
            대시보드로 돌아가기
          </button>
        </div>
      </div>
    </div>
  );
}
