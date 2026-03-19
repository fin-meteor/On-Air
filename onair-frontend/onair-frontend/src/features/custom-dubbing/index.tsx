import { WorkflowCanvas } from './components/WorkflowCanvas';

interface CustomDubbingProps {
  onBack?: () => void;
  onViewResults?: () => void;
}

export function CustomDubbing({ onBack, onViewResults }: CustomDubbingProps) {
  return (
    <div className="h-full w-full">
      <WorkflowCanvas
        onBack={onBack}
        onViewResults={onViewResults}
        initialIsDark={false}
      />
    </div>
  );
}

export default CustomDubbing;