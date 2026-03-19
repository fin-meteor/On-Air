import React, { useState, useEffect } from 'react';
import { ArrowLeft, Upload, Check, Download, Loader2, Sun, Moon } from 'lucide-react';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Card } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';

interface ManualDubbingPageProps {
  isDark: boolean;
  onThemeToggle: () => void;
  onBack: () => void;
  onComplete: () => void;
}

type ProcessingStage = 'upload' | 'processing' | 'completed';

export function ManualDubbingPage({ isDark, onThemeToggle, onBack, onComplete }: ManualDubbingPageProps) {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [targetLanguage, setTargetLanguage] = useState('');
  const [stage, setStage] = useState<ProcessingStage>('upload');
  const [processingProgress, setProcessingProgress] = useState(0);
  const [currentProcessingStep, setCurrentProcessingStep] = useState('');

  const bgColor = isDark ? 'bg-[#121212]' : 'bg-background';
  const borderColor = isDark ? 'border-[#333333]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const cardBg = isDark ? 'bg-[#1A1A1A]' : 'bg-card';
  const inputBg = isDark ? 'bg-[#242424]' : 'bg-background';

  useEffect(() => {
    if (uploadedFile && targetLanguage && stage === 'upload') {
      startAutoProcessing();
    }
  }, [uploadedFile, targetLanguage]);

  const startAutoProcessing = () => {
    setStage('processing');
    setProcessingProgress(0);
    
    // Simulate processing stages
    const stages = [
      { step: '음성-텍스트 변환 중...', duration: 2000, progress: 25 },
      { step: '텍스트 번역 중...', duration: 2000, progress: 50 },
      { step: '음성 합성 중...', duration: 3000, progress: 75 },
      { step: '품질 검증 중...', duration: 1500, progress: 100 },
    ];

    let currentIndex = 0;
    
    const processStage = () => {
      if (currentIndex < stages.length) {
        const currentStage = stages[currentIndex];
        setCurrentProcessingStep(currentStage.step);
        
        setTimeout(() => {
          setProcessingProgress(currentStage.progress);
          currentIndex++;
          if (currentIndex < stages.length) {
            processStage();
          } else {
            setTimeout(() => {
              setStage('completed');
            }, 500);
          }
        }, currentStage.duration);
      }
    };
    
    processStage();
  };

  const handleFileUpload = (file: File) => {
    setUploadedFile(file);
  };

  const handleDownload = () => {
    // Simulate download
    const link = document.createElement('a');
    link.href = '#';
    link.download = `dubbed_${uploadedFile?.name || 'file'}.mp3`;
    link.click();
    
    // Return to dashboard
    setTimeout(() => {
      onComplete();
    }, 500);
  };

  return (
    <div className={`min-h-screen ${bgColor} ${textPrimary}`}>
      {/* Header */}
      <header className={`border-b ${borderColor} ${cardBg}`}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className={isDark ? 'text-[#A0A0A0] hover:text-[#E0E0E0] hover:bg-[#242424]' : ''}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className={`h-6 w-px ${borderColor} bg-border`} />
            <h1 className="text-xl">매뉴얼 더빙 프로젝트</h1>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onThemeToggle}
            className={`h-9 w-9 ${isDark ? 'text-[#A0A0A0] hover:text-[#E0E0E0] hover:bg-[#242424]' : 'text-muted-foreground hover:text-foreground hover:bg-accent'}`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-12">
        {stage === 'upload' && (
          <div className="space-y-8">
            <div className="text-center mb-12">
              <h2 className={`text-3xl mb-3 ${textPrimary}`}>AI 더빙 시작하기</h2>
              <p className={`text-lg ${textSecondary}`}>
                원본 파일과 번역할 언어를 선택하면 자동으로 더빙이 생성됩니다
              </p>
            </div>

            {/* File Upload */}
            <Card className={`${cardBg} border ${borderColor} p-8`}>
              <Label className={`text-lg mb-4 block ${textPrimary}`}>1. 원본 파일 업로드</Label>
              {!uploadedFile ? (
                <div
                  className={`border-2 border-dashed ${borderColor} rounded-lg p-16 text-center ${
                    isDark ? 'hover:bg-[#242424]' : 'hover:bg-muted/50'
                  } transition-colors cursor-pointer`}
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'audio/*,video/*';
                    input.onchange = (e) => {
                      const file = (e.target as HTMLInputElement).files?.[0];
                      if (file) handleFileUpload(file);
                    };
                    input.click();
                  }}
                >
                  <Upload className={`w-16 h-16 mx-auto mb-4 ${textSecondary}`} />
                  <p className={`text-lg ${textPrimary} mb-2`}>파일을 드래그하거나 클릭하여 업로드</p>
                  <p className={`${textSecondary}`}>MP3, WAV, MP4 파일 지원 (최대 100MB)</p>
                </div>
              ) : (
                <div className={`p-6 rounded-lg ${inputBg} border ${borderColor} flex items-center gap-4`}>
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <Check className="w-6 h-6 text-[#10B981]" />
                      <div>
                        <p className={`${textPrimary} mb-1`}>{uploadedFile.name}</p>
                        <p className={`text-sm ${textSecondary}`}>
                          {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setUploadedFile(null)}
                    className={isDark ? 'border-[#333333]' : ''}
                  >
                    변경
                  </Button>
                </div>
              )}
            </Card>

            {/* Language Selection */}
            <Card className={`${cardBg} border ${borderColor} p-8`}>
              <Label className={`text-lg mb-4 block ${textPrimary}`}>2. 번역할 언어 선택</Label>
              <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                <SelectTrigger className={`${inputBg} ${borderColor} h-14 text-base`}>
                  <SelectValue placeholder="언어를 선택하세요" />
                </SelectTrigger>
                <SelectContent className={isDark ? 'bg-[#242424] border-[#333333]' : ''}>
                  <SelectItem value="영어">영어 (English)</SelectItem>
                  <SelectItem value="일본어">일본어 (日本語)</SelectItem>
                  <SelectItem value="중국어">중국어 (中文)</SelectItem>
                  <SelectItem value="스페인어">스페인어 (Español)</SelectItem>
                  <SelectItem value="프랑스어">프랑스어 (Français)</SelectItem>
                  <SelectItem value="독일어">독일어 (Deutsch)</SelectItem>
                </SelectContent>
              </Select>
            </Card>

            {/* Info Box */}
            {uploadedFile && targetLanguage && (
              <div className={`${inputBg} border ${borderColor} rounded-lg p-6`}>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#00AEEF]/20 flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-lg">ℹ️</span>
                  </div>
                  <div>
                    <p className={`${textPrimary} mb-2`}>준비 완료!</p>
                    <p className={`text-sm ${textSecondary} leading-relaxed`}>
                      파일과 언어가 선택되었습니다. AI가 자동으로 음성을 텍스트로 변환하고, 
                      번역한 후, 자연스러운 음성으로 합성합니다. 잠시만 기다려 주세요...
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {stage === 'processing' && (
          <div className="space-y-8">
            <div className="text-center mb-12">
              <div className="inline-block mb-6">
                <Loader2 className="w-16 h-16 text-[#00AEEF] animate-spin" />
              </div>
              <h2 className={`text-3xl mb-3 ${textPrimary}`}>AI 더빙 생성 중</h2>
              <p className={`text-lg ${textSecondary}`}>{currentProcessingStep}</p>
            </div>

            <Card className={`${cardBg} border ${borderColor} p-8`}>
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`${textPrimary}`}>전체 진행률</span>
                    <span className={`${textSecondary}`}>{processingProgress}%</span>
                  </div>
                  <Progress value={processingProgress} className="h-3" />
                </div>

                <div className={`${inputBg} rounded-lg p-6 space-y-3`}>
                  <div className="flex items-center gap-3">
                    {processingProgress >= 25 ? (
                      <Check className="w-5 h-5 text-[#10B981]" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-[#333333]" />
                    )}
                    <span className={processingProgress >= 25 ? textPrimary : textSecondary}>
                      음성-텍스트 변환
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {processingProgress >= 50 ? (
                      <Check className="w-5 h-5 text-[#10B981]" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-[#333333]" />
                    )}
                    <span className={processingProgress >= 50 ? textPrimary : textSecondary}>
                      텍스트 번역
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {processingProgress >= 75 ? (
                      <Check className="w-5 h-5 text-[#10B981]" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-[#333333]" />
                    )}
                    <span className={processingProgress >= 75 ? textPrimary : textSecondary}>
                      음성 합성
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {processingProgress >= 100 ? (
                      <Check className="w-5 h-5 text-[#10B981]" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-[#333333]" />
                    )}
                    <span className={processingProgress >= 100 ? textPrimary : textSecondary}>
                      품질 검증
                    </span>
                  </div>
                </div>

                <div className={`text-center pt-4`}>
                  <p className={`text-sm ${textSecondary}`}>
                    평균 처리 시간: 약 2-3분 | 현재 대기열: 없음
                  </p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {stage === 'completed' && (
          <div className="space-y-8">
            <div className="text-center mb-12">
              <div className="inline-block mb-6 w-20 h-20 rounded-full bg-[#10B981]/20 flex items-center justify-center">
                <Check className="w-10 h-10 text-[#10B981]" />
              </div>
              <h2 className={`text-3xl mb-3 ${textPrimary}`}>더빙 완료!</h2>
              <p className={`text-lg ${textSecondary}`}>
                AI 더빙이 성공적으로 생성되었습니다
              </p>
            </div>

            <Card className={`${cardBg} border ${borderColor} p-8`}>
              <div className="space-y-6">
                <div>
                  <Label className={`mb-3 block ${textSecondary}`}>원본 파일</Label>
                  <div className={`${inputBg} rounded-lg p-4 ${textPrimary}`}>
                    {uploadedFile?.name}
                  </div>
                </div>

                <div>
                  <Label className={`mb-3 block ${textSecondary}`}>번역 언어</Label>
                  <div className={`${inputBg} rounded-lg p-4 ${textPrimary}`}>
                    {targetLanguage}
                  </div>
                </div>

                <div>
                  <Label className={`mb-3 block ${textSecondary}`}>생성 결과</Label>
                  <div className={`${inputBg} rounded-lg p-6 space-y-4`}>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className={`text-2xl ${textPrimary} mb-1`}>4.5</div>
                        <div className={`text-sm ${textSecondary}`}>음질 점수</div>
                      </div>
                      <div>
                        <div className={`text-2xl ${textPrimary} mb-1`}>94%</div>
                        <div className={`text-sm ${textSecondary}`}>정확도</div>
                      </div>
                      <div>
                        <div className={`text-2xl ${textPrimary} mb-1`}>87%</div>
                        <div className={`text-sm ${textSecondary}`}>유사도</div>
                      </div>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleDownload}
                  className="w-full h-14 text-base bg-[#00AEEF] hover:bg-[#0099D6] text-white"
                  size="lg"
                >
                  <Download className="w-5 h-5 mr-2" />
                  더빙 파일 다운로드
                </Button>

                <Button
                  onClick={onBack}
                  variant="outline"
                  className={`w-full h-14 text-base ${isDark ? 'border-[#333333]' : ''}`}
                  size="lg"
                >
                  대시보드로 돌아가기
                </Button>
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
