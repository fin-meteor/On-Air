import { Card } from "./ui/card";

export function EvaluationResults() {
  const metrics = [
    { label: "음성 유사도", value: "85" },
    { label: "발음 정확도", value: "92" },
    { label: "자연스러움", value: "78" },
    { label: "감정 표현", value: "81" },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h3>자동 평가 결과</h3>
      </div>
      
      <div className="grid grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
          <Card key={index} className="p-5 bg-transparent text-center">
            <p className="text-muted-foreground mb-3">{metric.label}</p>
            <div className="mb-3">
              <div className="inline-flex items-center justify-center w-20 h-20 border-2 border-border rounded-full bg-muted/10">
                <span className="text-muted-foreground">{metric.value}</span>
              </div>
            </div>
            <div className="h-2 bg-muted/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-border" 
                style={{ width: `${metric.value}%` }}
              ></div>
            </div>
          </Card>
        ))}
      </div>
      
      <Card className="p-5 bg-transparent">
        <div className="space-y-3">
          <p className="text-muted-foreground">세부 분석</p>
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-3 h-3 border border-border bg-muted/30 rounded-full"></div>
                <div className="flex-1 h-4 border border-border bg-muted/10 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
