import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Upload, Play, Download, FileText, Star } from 'lucide-react';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/select';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Slider } from '../ui/slider';
import { Switch } from '../ui/switch';
import { Textarea } from '../ui/textarea';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';

interface NodeParametersProps {
  nodeLabel: string;
  isDark: boolean;
  isExpanded: boolean;
  onToggle: () => void;
}

export function NodeParameters({ nodeLabel, isDark, isExpanded, onToggle }: NodeParametersProps) {
  const [fileName, setFileName] = useState('');
  const [pitch, setPitch] = useState([0]);
  const [speed, setSpeed] = useState([0]);
  const [energy, setEnergy] = useState([0]);
  const [rhythmWeight, setRhythmWeight] = useState([50]);
  const [speedWeight, setSpeedWeight] = useState([50]);

  const bgColor = isDark ? 'bg-[#1E1E1E]' : 'bg-white';
  const borderColor = isDark ? 'border-[#333333]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const inputBg = isDark ? 'bg-[#2A2A2A]' : 'bg-background';
  const inputBorder = isDark ? 'border-[#404040]' : 'border-input';
  const surfaceBg = isDark ? 'bg-[#252525]' : 'bg-background';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
    }
  };

  const renderParameters = () => {
    switch (nodeLabel) {
      case '오디오 입력':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className={textSecondary}>오디오/비디오 파일</Label>
              <div className={`border-2 border-dashed ${borderColor} rounded-lg p-4 ${surfaceBg}`}>
                <input
                  type="file"
                  accept=".mp3,.wav,.mp4,.mov"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="flex flex-col items-center gap-2">
                    <Upload className={`w-8 h-8 ${textSecondary}`} />
                    <p className={`text-sm ${textSecondary} text-center`}>
                      {fileName || '여기에 파일을 끌어다 놓으세요'}
                    </p>
                    <Button variant="outline" size="sm" className="mt-2">
                      파일 선택
                    </Button>
                  </div>
                </label>
              </div>
              {fileName && (
                <div className="space-y-2">
                  <Label className={textSecondary}>파형 미리보기</Label>
                  <div className={`h-16 ${surfaceBg} rounded border ${borderColor} flex items-center justify-center`}>
                    <div className="flex items-end gap-0.5 h-12">
                      {[...Array(40)].map((_, i) => (
                        <div
                          key={i}
                          className="w-1 bg-[#00AEEF] rounded-sm"
                          style={{ height: `${Math.random() * 100}%` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case '스크립트 입력':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className={textSecondary}>스크립트 텍스트</Label>
              <Textarea
                placeholder="스크립트를 입력하거나 붙여넣으세요..."
                className={`${inputBg} ${inputBorder} ${textPrimary} min-h-[120px]`}
              />
            </div>
            <div className="space-y-2">
              <Label className={textSecondary}>또는 파일 업로드</Label>
              <Button variant="outline" size="sm" className="w-full">
                <FileText className="w-4 h-4 mr-2" />
                텍스트 파일 선택
              </Button>
            </div>
          </div>
        );

      case '음원 분리':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className={textSecondary}>분리 모델</Label>
              <RadioGroup defaultValue="default">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="default" id="sep-default" />
                  <Label htmlFor="sep-default" className={textPrimary}>기본 (Default)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="aggressive" id="sep-aggressive" />
                  <Label htmlFor="sep-aggressive" className={textPrimary}>강력하게 (Aggressive)</Label>
                </div>
              </RadioGroup>
            </div>
            <div className="flex items-center justify-between">
              <Label className={textSecondary}>노이즈 및 반향 제거 (CRISP)</Label>
              <Switch defaultChecked />
            </div>
          </div>
        );

      case '음성-텍스트 변환':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className={textSecondary}>STT 엔진</Label>
              <Select defaultValue="whisper-large">
                <SelectTrigger className={`${inputBg} ${inputBorder} ${textPrimary}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
                  <SelectItem value="whisper-large">Whisper (Large-v3)</SelectItem>
                  <SelectItem value="whisper-medium">Whisper (Medium)</SelectItem>
                  <SelectItem value="clova">CLOVA Speech</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className={textSecondary}>음성 언어</Label>
              <Select defaultValue="auto">
                <SelectTrigger className={`${inputBg} ${inputBorder} ${textPrimary}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
                  <SelectItem value="auto">자동 감지 (Auto-detect)</SelectItem>
                  <SelectItem value="ko">한국어 (Korean)</SelectItem>
                  <SelectItem value="en">영어 (English)</SelectItem>
                  <SelectItem value="ja">일본어 (Japanese)</SelectItem>
                  <SelectItem value="zh">중국어 (Chinese)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className={textSecondary}>변환된 스크립트 미리보기</Label>
              <div className={`${surfaceBg} border ${borderColor} rounded p-3 max-h-32 overflow-y-auto text-xs ${textPrimary}`}>
                안녕하세요. 이것은 변환된 텍스트 스크립트의 예시입니다. 실제 STT 처리 후 결과가 여기에 표시됩니다.
              </div>
            </div>
          </div>
        );

      case '운율 분석':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className={textSecondary}>분석 레벨</Label>
              <RadioGroup defaultValue="precise">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="fast" id="prosody-fast" />
                  <Label htmlFor="prosody-fast" className={textPrimary}>빠르게 (Fast)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="precise" id="prosody-precise" />
                  <Label htmlFor="prosody-precise" className={textPrimary}>정밀하게 (Precise)</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        );

      case '번역 에이전트':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className={textSecondary}>번역할 언어</Label>
              <Select defaultValue="en">
                <SelectTrigger className={`${inputBg} ${inputBorder} ${textPrimary}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
                  <SelectItem value="en">영어 (English)</SelectItem>
                  <SelectItem value="ja">일본어 (Japanese)</SelectItem>
                  <SelectItem value="zh">중국어 (Chinese)</SelectItem>
                  <SelectItem value="es">스페인어 (Spanish)</SelectItem>
                  <SelectItem value="fr">프랑스어 (French)</SelectItem>
                  <SelectItem value="de">독일어 (German)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className={textSecondary}>번역 엔진</Label>
              <Select defaultValue="gpt4o">
                <SelectTrigger className={`${inputBg} ${inputBorder} ${textPrimary}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
                  <SelectItem value="gpt4o">GPT-4o-mini</SelectItem>
                  <SelectItem value="llama3">Llama 3 (8B)</SelectItem>
                  <SelectItem value="deepl">DeepL API</SelectItem>
                  <SelectItem value="claude">Claude 3</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className={textSecondary}>번역 스타일</Label>
              <RadioGroup defaultValue="auto">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="auto" id="trans-auto" />
                  <Label htmlFor="trans-auto" className={textPrimary}>자동 (Auto)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="literal" id="trans-literal" />
                  <Label htmlFor="trans-literal" className={textPrimary}>직역체 (Literal)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="natural" id="trans-natural" />
                  <Label htmlFor="trans-natural" className={textPrimary}>구어체 (Natural)</Label>
                </div>
              </RadioGroup>
            </div>
            <div className="space-y-2">
              <Label className={textSecondary}>생성할 후보 수</Label>
              <Input 
                type="number" 
                defaultValue={3} 
                min={1} 
                max={5}
                className={`${inputBg} ${inputBorder} ${textPrimary}`}
              />
            </div>
          </div>
        );

      case '음성 합성':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className={textSecondary}>목소리 선택</Label>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { id: 'voice1', name: '여성 화자 1', gender: '여성' },
                  { id: 'voice2', name: '남성 화자 1', gender: '남성' },
                  { id: 'voice3', name: '여성 화자 2', gender: '여성' },
                ].map((voice) => (
                  <div
                    key={voice.id}
                    className={`p-3 border ${borderColor} rounded ${surfaceBg} hover:border-[#00AEEF] cursor-pointer transition-colors flex items-center justify-between`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full ${isDark ? 'bg-[#333333]' : 'bg-muted'} flex items-center justify-center text-xs ${textSecondary}`}>
                        {voice.gender[0]}
                      </div>
                      <div>
                        <div className={`text-sm ${textPrimary}`}>{voice.name}</div>
                        <div className={`text-xs ${textSecondary}`}>{voice.gender}</div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Play className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className={textSecondary}>음높이 (Pitch)</Label>
                <span className={`text-xs ${textSecondary}`}>{pitch[0]}%</span>
              </div>
              <Slider
                value={pitch}
                onValueChange={setPitch}
                min={-20}
                max={20}
                step={1}
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className={textSecondary}>속도 (Tempo)</Label>
                <span className={`text-xs ${textSecondary}`}>{speed[0]}%</span>
              </div>
              <Slider
                value={speed}
                onValueChange={setSpeed}
                min={-20}
                max={20}
                step={1}
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className={textSecondary}>에너지 (볼륨)</Label>
                <span className={`text-xs ${textSecondary}`}>{energy[0]}%</span>
              </div>
              <Slider
                value={energy}
                onValueChange={setEnergy}
                min={-20}
                max={20}
                step={1}
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Label className={textSecondary}>오디오 미리보기</Label>
              <div className={`${surfaceBg} border ${borderColor} rounded p-3 flex items-center gap-2`}>
                <Button variant="outline" size="sm">
                  <Play className="w-3 h-3" />
                </Button>
                <div className="flex-1 h-2 bg-[#00AEEF]/20 rounded-full overflow-hidden">
                  <div className="h-full w-1/3 bg-[#00AEEF]" />
                </div>
              </div>
            </div>
          </div>
        );

      case '운율 생성':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className={textSecondary}>운율 생성 모드</Label>
              <RadioGroup defaultValue="auto">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="auto" id="prosody-gen-auto" />
                  <Label htmlFor="prosody-gen-auto" className={textPrimary}>자동 (원본 운율 참조)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="custom" id="prosody-gen-custom" />
                  <Label htmlFor="prosody-gen-custom" className={textPrimary}>커스텀 조정</Label>
                </div>
              </RadioGroup>
            </div>
            <div className="space-y-2">
              <Label className={textSecondary}>감정 강도</Label>
              <Slider defaultValue={[50]} min={0} max={100} step={1} />
            </div>
          </div>
        );

      case '유사도 평가':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className={textSecondary}>유사도 평가 가중치</Label>
              <div className="space-y-3 mt-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs ${textPrimary}`}>리듬 유사도</span>
                    <span className={`text-xs ${textSecondary}`}>{rhythmWeight[0]}</span>
                  </div>
                  <Slider 
                    value={rhythmWeight} 
                    onValueChange={setRhythmWeight}
                    min={0} 
                    max={100} 
                    step={1} 
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs ${textPrimary}`}>속도 유사도</span>
                    <span className={`text-xs ${textSecondary}`}>{speedWeight[0]}</span>
                  </div>
                  <Slider 
                    value={speedWeight} 
                    onValueChange={setSpeedWeight}
                    min={0} 
                    max={100} 
                    step={1} 
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case '품질 평가':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className={textSecondary}>평가 결과</Label>
              <div className={`${surfaceBg} border ${borderColor} rounded p-4 space-y-4`}>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${textPrimary}`}>음질 (MOS)</span>
                    <span className={`${textPrimary}`}>4.2 / 5.0</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < 4 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`}
                      />
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${textPrimary}`}>발음 정확도 (WER)</span>
                    <span className={`${textPrimary}`}>95.8%</span>
                  </div>
                  <Progress value={95.8} className="h-2" />
                </div>
              </div>
            </div>
          </div>
        );

      case '오디오 내보내기':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className={textSecondary}>출력 형식</Label>
              <Select defaultValue="mp3">
                <SelectTrigger className={`${inputBg} ${inputBorder} ${textPrimary}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
                  <SelectItem value="mp3">MP3</SelectItem>
                  <SelectItem value="wav">WAV</SelectItem>
                  <SelectItem value="m4a">M4A</SelectItem>
                  <SelectItem value="flac">FLAC</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className={textSecondary}>비트레이트</Label>
              <Select defaultValue="320">
                <SelectTrigger className={`${inputBg} ${inputBorder} ${textPrimary}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
                  <SelectItem value="128">128 kbps</SelectItem>
                  <SelectItem value="192">192 kbps</SelectItem>
                  <SelectItem value="320">320 kbps</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" className="w-full">
              <Download className="w-4 h-4 mr-2" />
              오디오 다운로드
            </Button>
          </div>
        );

      case '리포트 생성':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className={textSecondary}>리포트 형식</Label>
              <Select defaultValue="pdf">
                <SelectTrigger className={`${inputBg} ${inputBorder} ${textPrimary}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="json">JSON</SelectItem>
                  <SelectItem value="csv">CSV</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className={textSecondary}>포함 항목</Label>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className={textPrimary}>평가 점수</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label className={textPrimary}>타임라인 정보</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label className={textPrimary}>파형 이미지</Label>
                  <Switch />
                </div>
              </div>
            </div>
            <Button variant="outline" className="w-full">
              <FileText className="w-4 h-4 mr-2" />
              리포트 생성
            </Button>
          </div>
        );

      case '리뷰 에이전트':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className={textSecondary}>LLM 모델</Label>
              <Select defaultValue="gpt-4o-mini">
                <SelectTrigger className={`${inputBg} ${inputBorder} ${textPrimary}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
                  <SelectItem value="gpt-4o-mini">GPT-4o-mini</SelectItem>
                  <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                  <SelectItem value="llama-3">Llama 3</SelectItem>
                  <SelectItem value="claude-3">Claude 3</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className={textSecondary}>시스템 기준치</Label>
              <div className={`${surfaceBg} border ${borderColor} rounded p-3 space-y-3`}>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${textPrimary}`}>MOS 최소값</span>
                    <Input 
                      type="number" 
                      defaultValue="4.0" 
                      step="0.1"
                      min="1.0"
                      max="5.0"
                      className={`w-20 h-7 text-right ${inputBg} ${inputBorder}`}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${textPrimary}`}>WER 최대값 (%)</span>
                    <Input 
                      type="number" 
                      defaultValue="10.0" 
                      step="0.5"
                      min="0"
                      max="100"
                      className={`w-20 h-7 text-right ${inputBg} ${inputBorder}`}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${textPrimary}`}>유사도 최소값 (%)</span>
                    <Input 
                      type="number" 
                      defaultValue="80.0" 
                      step="1"
                      min="0"
                      max="100"
                      className={`w-20 h-7 text-right ${inputBg} ${inputBorder}`}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className={textSecondary}>분석 결과</Label>
              <div className={`${surfaceBg} border ${borderColor} rounded p-4 space-y-4`}>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${textPrimary}`}>유사도</span>
                    <span className={`${textPrimary}`}>75.5%</span>
                  </div>
                  <Progress value={75.5} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${textPrimary}`}>종합 품질</span>
                    <span className={`${textPrimary}`}>91.8%</span>
                  </div>
                  <Progress value={91.8} className="h-2" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className={textSecondary}>AI 요약</Label>
              <div className={`${surfaceBg} border ${borderColor} rounded p-3`}>
                <p className={`text-sm ${textPrimary} leading-relaxed`}>
                  음질(MOS)과 발음 정확도(WER)는 기준을 통과하여 매우 우수합니다. 하지만 원본 음성과 비교 시, 말하는 속도 차이가 커서 운율 유사도 점수가 기준에 미달했습니다.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label className={textSecondary}>추천 액션</Label>
              <div className={`${surfaceBg} border ${borderColor} rounded p-3 space-y-3`}>
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${textPrimary}`}>권장 작업</span>
                  <span className="px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 text-xs">
                    재합성
                  </span>
                </div>
                <div className="space-y-1">
                  <span className={`text-xs ${textSecondary}`}>조정 파라미터</span>
                  <div className={`${inputBg} border ${inputBorder} rounded p-2`}>
                    <code className={`text-xs ${textPrimary}`}>
                      tempo_adjustment: -0.10
                    </code>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Label className={textSecondary}>폴백 규칙 사용</Label>
              <Switch defaultChecked />
            </div>

            <Button variant="outline" className="w-full">
              <Play className="w-4 h-4 mr-2" />
              분석 실행
            </Button>
          </div>
        );

      default:
        return (
          <div className={`${textSecondary} text-sm text-center py-4`}>
            파라미터가 없습니다
          </div>
        );
    }
  };

  return (
    <div className={`mt-2 border ${borderColor} rounded ${bgColor}`}>
      <button
        onClick={onToggle}
        className={`w-full px-3 py-2 flex items-center justify-between ${isDark ? 'hover:bg-[#252525]' : 'hover:bg-muted'} transition-colors`}
      >
        <span className={`text-xs ${textSecondary}`}>파라미터</span>
        {isExpanded ? (
          <ChevronUp className={`w-3.5 h-3.5 ${textSecondary}`} />
        ) : (
          <ChevronDown className={`w-3.5 h-3.5 ${textSecondary}`} />
        )}
      </button>
      
      {isExpanded && (
        <div className="px-3 pb-3 pt-1">
          {renderParameters()}
        </div>
      )}
    </div>
  );
}
