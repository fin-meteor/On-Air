import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { FileAudio, Clock } from "lucide-react";

export function ProjectHistory() {
  const projects = [
    { name: "프로젝트_001", date: "2025-10-10", status: "완료" },
    { name: "프로젝트_002", date: "2025-10-09", status: "진행중" },
    { name: "프로젝트_003", date: "2025-10-08", status: "대기" },
  ];

  return (
    <Card className="p-5 bg-transparent h-full">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4>작업 히스토리</h4>
          <Clock className="w-4 h-4 text-muted-foreground" />
        </div>
        
        <div className="space-y-2">
          {projects.map((project, index) => (
            <div 
              key={index} 
              className="p-3 border border-border bg-muted/10 rounded hover:bg-muted/20 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <FileAudio className="w-4 h-4 text-muted-foreground" />
                  <span>{project.name}</span>
                </div>
                <Badge variant="outline" className="bg-transparent">
                  {project.status}
                </Badge>
              </div>
              <p className="text-muted-foreground opacity-60">{project.date}</p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
