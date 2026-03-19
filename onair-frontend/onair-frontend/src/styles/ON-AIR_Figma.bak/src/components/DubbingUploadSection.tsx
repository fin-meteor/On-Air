import { Upload } from "lucide-react";
import { Card } from "./ui/card";

export function DubbingUploadSection() {
  return (
    <div className="space-y-4">
      <div>
        <h3>입력 파일 업로드</h3>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-6 border-2 border-dashed border-border bg-transparent">
          <div className="flex flex-col items-center justify-center space-y-3 py-8">
            <Upload className="w-12 h-12 text-muted-foreground" />
            <div className="text-center">
              <p className="text-muted-foreground">원본 음성 파일</p>
              <p className="text-muted-foreground opacity-60">.mp3, .wav, .m4a</p>
            </div>
            <div className="w-24 h-8 border border-border bg-muted/30 rounded"></div>
          </div>
        </Card>
        
        <Card className="p-6 border-2 border-dashed border-border bg-transparent">
          <div className="flex flex-col items-center justify-center space-y-3 py-8">
            <Upload className="w-12 h-12 text-muted-foreground" />
            <div className="text-center">
              <p className="text-muted-foreground">스크립트 파일</p>
              <p className="text-muted-foreground opacity-60">.txt, .srt, .vtt</p>
            </div>
            <div className="w-24 h-8 border border-border bg-muted/30 rounded"></div>
          </div>
        </Card>
      </div>
    </div>
  );
}
