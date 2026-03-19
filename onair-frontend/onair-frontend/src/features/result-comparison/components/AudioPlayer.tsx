import { Button } from '@/shared/components/ui/button';
import { Play, Pause, Volume2 } from 'lucide-react';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { formatTime } from '../utils/audioHelpers';

interface AudioPlayerProps {
  audioUrl: string;
  isDark?: boolean;
  className?: string;
}

export function AudioPlayer({ audioUrl, isDark = true, className = '' }: AudioPlayerProps) {
  const {
    canvasRef,
    isPlaying,
    currentTime,
    duration,
    error,
    togglePlayPause,
  } = useAudioPlayer({ audioUrl });

  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const bgColor = isDark ? 'bg-[#252525]' : 'bg-muted/50';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';

  if (error) {
    return (
      <div className={`${bgColor} rounded-lg p-4 border ${borderColor} ${className}`}>
        <p className={`text-sm ${textSecondary} text-center`}>{error}</p>
      </div>
    );
  }

  return (
    <div className={`${bgColor} rounded-lg p-4 border ${borderColor} ${className}`}>
      <div className="flex items-center gap-3">
        <Button
          size="lg"
          className="h-12 w-12 rounded-full bg-[#00AEEF] hover:bg-[#0088CC] flex-shrink-0"
          onClick={togglePlayPause}
        >
          {isPlaying ? (
            <Pause className="w-5 h-5 text-white" />
          ) : (
            <Play className="w-5 h-5 text-white ml-0.5" />
          )}
        </Button>

        <div className="flex-1 min-w-0 relative">
          <canvas 
            ref={canvasRef} 
            width={600} 
            height={48}
            className="w-full h-auto"
          />
        </div>

        <Volume2 className={`w-5 h-5 ${textSecondary} flex-shrink-0`} />
      </div>

      <div className={`flex items-center justify-between mt-2 text-xs ${textSecondary}`}>
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}
