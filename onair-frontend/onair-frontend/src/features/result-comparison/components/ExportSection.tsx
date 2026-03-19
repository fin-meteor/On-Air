// import { Card } from '@/shared/components/ui/Card';
// import { Button } from '@/shared/components/ui/button';
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from '@/shared/components/ui/select';
// import { Download, FileAudio, FileText } from 'lucide-react';
// import { Alert, AlertDescription } from '@/shared/components/ui/alert';
// import { useResultsStore } from '../stores/resultsStore';

// interface ExportSectionProps {
//   isDark: boolean;
//   selectedCandidateName: string;
// }

// export function ExportSection({ isDark, selectedCandidateName }: ExportSectionProps) {
//   const {
//     selectedAudioFormat,
//     selectedScriptFormat,
//     setAudioFormat,
//     setScriptFormat,
//   } = useResultsStore((state) => ({
//     selectedAudioFormat: state.selectedAudioFormat,
//     selectedScriptFormat: state.selectedScriptFormat,
//     setAudioFormat: state.setAudioFormat,
//     setScriptFormat: state.setScriptFormat,
//   }));

//   const bgColor = isDark ? 'bg-[#1E1E1E]' : 'bg-card';
//   const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
//   const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
//   const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
//   const inputBg = isDark ? 'bg-[#2A2A2A]' : 'bg-background';
//   const inputBorder = isDark ? 'border-[#404040]' : 'border-input';

//   return (
//     <Card className={`${bgColor} border ${borderColor} p-6`}>
//       <h2 className={`text-2xl ${textPrimary} mb-6`}>최종 결과물 내보내기</h2>

//       <Alert className={`mb-6 ${isDark ? 'bg-[#252525] border-[#333333]' : ''}`}>
//         <AlertDescription className={textPrimary}>
//           현재 <strong className="text-[#00AEEF]">'{selectedCandidateName}'</strong>이(가) 최종 결과물로 선택되었습니다.
//         </AlertDescription>
//       </Alert>

//       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//         {/* Audio Export */}
//         <div className="space-y-4">
//           <div className="flex items-center gap-2 mb-3">
//             <FileAudio className={`w-5 h-5 ${textSecondary}`} />
//             <h3 className={`${textPrimary}`}>오디오 파일</h3>
//           </div>

//           <div className="space-y-2">
//             <label className={`text-sm ${textSecondary}`}>파일 형식</label>
//             <Select value={selectedAudioFormat} onValueChange={setAudioFormat}>
//               <SelectTrigger className={`${inputBg} ${inputBorder} ${textPrimary}`}>
//                 <SelectValue />
//               </SelectTrigger>
//               <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
//                 <SelectItem value="mp3-128">MP3 (128kbps)</SelectItem>
//                 <SelectItem value="mp3-320">MP3 (320kbps)</SelectItem>
//                 <SelectItem value="wav">WAV (무손실)</SelectItem>
//                 <SelectItem value="flac">FLAC (무손실)</SelectItem>
//               </SelectContent>
//             </Select>
//           </div>

//           <Button className="w-full bg-[#00AEEF] hover:bg-[#0088CC]">
//             <Download className="w-4 h-4 mr-2" />
//             오디오 다운로드
//           </Button>
//         </div>

//         {/* Script Export */}
//         <div className="space-y-4">
//           <div className="flex items-center gap-2 mb-3">
//             <FileText className={`w-5 h-5 ${textSecondary}`} />
//             <h3 className={`${textPrimary}`}>스크립트 파일</h3>
//           </div>

//           <div className="space-y-2">
//             <label className={`text-sm ${textSecondary}`}>파일 형식</label>
//             <Select value={selectedScriptFormat} onValueChange={setScriptFormat}>
//               <SelectTrigger className={`${inputBg} ${inputBorder} ${textPrimary}`}>
//                 <SelectValue />
//               </SelectTrigger>
//               <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
//                 <SelectItem value="txt">TXT (텍스트)</SelectItem>
//                 <SelectItem value="srt">SRT (자막)</SelectItem>
//                 <SelectItem value="vtt">VTT (웹 자막)</SelectItem>
//                 <SelectItem value="json">JSON (타임스탬프 포함)</SelectItem>
//               </SelectContent>
//             </Select>
//           </div>

//           <Button className="w-full bg-[#00AEEF] hover:bg-[#0088CC]">
//             <Download className="w-4 h-4 mr-2" />
//             스크립트 다운로드
//           </Button>
//         </div>
//       </div>
//     </Card>
//   );
// }
import { Card } from '@/shared/components/ui/Card';
import { Button } from '@/shared/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { Download, FileAudio, FileText } from 'lucide-react';
import { Alert, AlertDescription } from '@/shared/components/ui/alert';
import { useResultsStore } from '../stores/resultsStore';

interface ExportSectionProps {
  isDark: boolean;
  selectedCandidateName: string;
}

export function ExportSection({ isDark, selectedCandidateName }: ExportSectionProps) {
  // ✅ 수정: 개별 selector로 분리하여 무한 루프 방지
  const selectedAudioFormat = useResultsStore((state) => state.selectedAudioFormat);
  const selectedScriptFormat = useResultsStore((state) => state.selectedScriptFormat);
  const setAudioFormat = useResultsStore((state) => state.setAudioFormat);
  const setScriptFormat = useResultsStore((state) => state.setScriptFormat);

  const bgColor = isDark ? 'bg-[#1E1E1E]' : 'bg-card';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const inputBg = isDark ? 'bg-[#2A2A2A]' : 'bg-background';
  const inputBorder = isDark ? 'border-[#404040]' : 'border-input';

  return (
    <Card className={`${bgColor} border ${borderColor} p-6`}>
      <h2 className={`text-2xl ${textPrimary} mb-6`}>최종 결과물 내보내기</h2>

      <Alert className={`mb-6 ${isDark ? 'bg-[#252525] border-[#333333]' : ''}`}>
        <AlertDescription className={textPrimary}>
          현재 <strong className="text-[#00AEEF]">'{selectedCandidateName}'</strong>이(가) 최종 결과물로 선택되었습니다.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Audio Export */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-3">
            <FileAudio className={`w-5 h-5 ${textSecondary}`} />
            <h3 className={`${textPrimary}`}>오디오 파일</h3>
          </div>

          <div className="space-y-2">
            <label className={`text-sm ${textSecondary}`}>파일 형식</label>
            <Select value={selectedAudioFormat} onValueChange={setAudioFormat}>
              <SelectTrigger className={`${inputBg} ${inputBorder} ${textPrimary}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
                <SelectItem value="mp3-128">MP3 (128kbps)</SelectItem>
                <SelectItem value="mp3-320">MP3 (320kbps)</SelectItem>
                <SelectItem value="wav">WAV (무손실)</SelectItem>
                <SelectItem value="flac">FLAC (무손실)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button className="w-full bg-[#00AEEF] hover:bg-[#0088CC]">
            <Download className="w-4 h-4 mr-2" />
            오디오 다운로드
          </Button>
        </div>

        {/* Script Export */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-3">
            <FileText className={`w-5 h-5 ${textSecondary}`} />
            <h3 className={`${textPrimary}`}>스크립트 파일</h3>
          </div>

          <div className="space-y-2">
            <label className={`text-sm ${textSecondary}`}>파일 형식</label>
            <Select value={selectedScriptFormat} onValueChange={setScriptFormat}>
              <SelectTrigger className={`${inputBg} ${inputBorder} ${textPrimary}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
                <SelectItem value="txt">TXT (텍스트)</SelectItem>
                <SelectItem value="srt">SRT (자막)</SelectItem>
                <SelectItem value="vtt">VTT (웹 자막)</SelectItem>
                <SelectItem value="json">JSON (타임스탬프 포함)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button className="w-full bg-[#00AEEF] hover:bg-[#0088CC]">
            <Download className="w-4 h-4 mr-2" />
            스크립트 다운로드
          </Button>
        </div>
      </div>
    </Card>
  );
}
