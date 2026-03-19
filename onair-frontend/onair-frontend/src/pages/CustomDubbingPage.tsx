import { CustomDubbing } from '../features/custom-dubbing';

export default function CustomDubbingPage() {
  return (
    <CustomDubbing 
      onBack={() => console.log('Back clicked')}
      onViewResults={() => console.log('View results clicked')}
    />
  );
}