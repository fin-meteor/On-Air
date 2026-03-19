import { Card } from "./ui/card";
import { Badge } from "./ui/badge";

export function AgentSystemMonitor() {
  const agents = [
    { name: "번역 에이전트", status: "완료", progress: 100 },
    { name: "더빙 생성 에이전트", status: "진행중", progress: 65 },
    { name: "음성 유사도 평가 에이전트", status: "대기", progress: 0 },
    { name: "품질 평가 에이전트", status: "대기", progress: 0 },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3>다중 에이전트 시스템 상태</h3>
        <div className="w-20 h-6 border border-border bg-muted/30 rounded"></div>
      </div>
      
      <div className="space-y-3">
        {agents.map((agent, index) => (
          <Card key={index} className="p-4 bg-transparent">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 border border-border bg-muted/30 rounded"></div>
                <span>{agent.name}</span>
              </div>
              <Badge variant="outline" className="bg-transparent">
                {agent.status}
              </Badge>
            </div>
            <div className="w-full h-2 bg-muted/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-border transition-all" 
                style={{ width: `${agent.progress}%` }}
              ></div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
