import { DubbingUploadSection } from "./DubbingUploadSection";
import { AgentSystemMonitor } from "./AgentSystemMonitor";
import { DubbingComparison } from "./DubbingComparison";
import { EvaluationResults } from "./EvaluationResults";
import { HumanReviewFeedback } from "./HumanReviewFeedback";
import { ProjectHistory } from "./ProjectHistory";
import { Edit3 } from "lucide-react";

interface MainDashboardProps {
  onNavigateToEditor: () => void;
}

export function MainDashboard({ onNavigateToEditor }: MainDashboardProps) {
  return (
    <div className="container mx-auto px-6 py-8">
      <div className="grid grid-cols-12 gap-6">
        {/* Left Column */}
        <div className="col-span-8 space-y-6">
          {/* Upload Section */}
          <DubbingUploadSection />
          
          {/* Comparison Section */}
          <DubbingComparison />
          
          {/* Script Editor Link */}
          <div 
            onClick={onNavigateToEditor}
            className="p-5 border-2 border-dashed border-border bg-muted/5 rounded-lg hover:bg-muted/10 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-center gap-3 py-6">
              <Edit3 className="w-6 h-6 text-muted-foreground" />
              <span className="text-muted-foreground">스크립트 편집 화면으로 이동</span>
            </div>
          </div>
          
          {/* Evaluation Results */}
          <EvaluationResults />
          
          {/* Human Review */}
          <HumanReviewFeedback />
        </div>
        
        {/* Right Column */}
        <div className="col-span-4 space-y-6">
          {/* Agent Monitor */}
          <AgentSystemMonitor />
          
          {/* Project History */}
          <ProjectHistory />
        </div>
      </div>
    </div>
  );
}
