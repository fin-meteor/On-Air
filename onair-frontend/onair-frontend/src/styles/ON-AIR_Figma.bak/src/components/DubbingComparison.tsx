import { Play, Volume2 } from "lucide-react";
import { Card } from "./ui/card";

export function DubbingComparison() {
  return (
    <div className="space-y-4">
      <div>
        <h3>더빙 결과 비교</h3>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-5 bg-transparent">
          <div className="space-y-4">
            <p className="text-muted-foreground">원본 음성</p>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 border border-border bg-muted/30 rounded-full flex items-center justify-center">
                  <Play className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <div className="h-12 border border-border bg-muted/10 rounded flex items-center px-3">
                    <div className="flex-1 flex items-center gap-1">
                      {[...Array(40)].map((_, i) => (
                        <div 
                          key={i} 
                          className="w-0.5 bg-border rounded"
                          style={{ height: `${Math.random() * 24 + 8}px` }}
                        ></div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between text-muted-foreground opacity-60">
                <span>0:00</span>
                <Volume2 className="w-4 h-4" />
                <span>2:34</span>
              </div>
            </div>
          </div>
        </Card>
        
        <Card className="p-5 bg-transparent">
          <div className="space-y-4">
            <p className="text-muted-foreground">생성된 더빙</p>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 border border-border bg-muted/30 rounded-full flex items-center justify-center">
                  <Play className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <div className="h-12 border border-border bg-muted/10 rounded flex items-center px-3">
                    <div className="flex-1 flex items-center gap-1">
                      {[...Array(40)].map((_, i) => (
                        <div 
                          key={i} 
                          className="w-0.5 bg-border rounded"
                          style={{ height: `${Math.random() * 24 + 8}px` }}
                        ></div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between text-muted-foreground opacity-60">
                <span>0:00</span>
                <Volume2 className="w-4 h-4" />
                <span>2:34</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
