import { Card } from "./ui/card";
import { ThumbsUp, ThumbsDown, MessageSquare } from "lucide-react";

export function HumanReviewFeedback() {
  return (
    <div className="space-y-4">
      <div>
        <h3>Human Review</h3>
      </div>
      
      <Card className="p-5 bg-transparent">
        <div className="space-y-4">
          <div>
            <p className="text-muted-foreground mb-3">전체 평가</p>
            <div className="flex gap-3">
              <div className="flex-1 h-12 border border-border bg-muted/10 rounded flex items-center justify-center gap-2">
                <ThumbsUp className="w-5 h-5 text-muted-foreground" />
                <span className="text-muted-foreground">승인</span>
              </div>
              <div className="flex-1 h-12 border border-border bg-muted/10 rounded flex items-center justify-center gap-2">
                <ThumbsDown className="w-5 h-5 text-muted-foreground" />
                <span className="text-muted-foreground">재작업</span>
              </div>
            </div>
          </div>
          
          <div className="pt-2">
            <p className="text-muted-foreground mb-3">피드백 입력</p>
            <div className="border border-border bg-muted/10 rounded p-4 min-h-32">
              <div className="flex items-start gap-2 text-muted-foreground opacity-40">
                <MessageSquare className="w-4 h-4 mt-1" />
                <span>평가 의견 및 개선사항 입력...</span>
              </div>
            </div>
          </div>
          
          <div className="pt-2">
            <p className="text-muted-foreground mb-3">개선 요청 항목</p>
            <div className="grid grid-cols-2 gap-2">
              {["발음", "억양", "속도", "감정"].map((item, index) => (
                <div key={index} className="flex items-center gap-2 p-3 border border-border bg-muted/10 rounded">
                  <div className="w-4 h-4 border border-border bg-transparent rounded"></div>
                  <span className="text-muted-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="pt-2 flex justify-end">
            <div className="w-32 h-10 border border-border bg-muted/30 rounded"></div>
          </div>
        </div>
      </Card>
    </div>
  );
}
