import { useEffect, useRef, useState } from "react";

interface UseAudioPlayerOptions {
  audioUrl: string;
}

export function useAudioPlayer({ audioUrl }: UseAudioPlayerOptions) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 에러 상태 초기화
    setError(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);

    // 오디오 URL이 유효한지 확인
    if (!audioUrl || audioUrl.trim() === '') {
      setError("오디오 URL이 제공되지 않았습니다.");
      audioRef.current = null;
      return;
    }

    const audio = new Audio(audioUrl);
    
    // crossOrigin 설정 제거
    // drawWaveform에서 실제 오디오 분석을 하지 않으므로 불필요
    // 단순 오디오 재생 목적이므로 crossOrigin 설정하지 않음
    // ComparisonTable과 동일하게 동작하도록 수정

    audioRef.current = audio;

    void audio.duration;

    audio.onloadedmetadata = () => {
      setError(null); // 에러 상태 초기화
      setDuration(audio.duration);
      drawWaveform();
    };

    audio.onerror = (e) => {
      console.error('Audio loading error:', e);
      setError("오디오를 불러올 수 없습니다.");
    };

    const timer = setInterval(() => {
      if (audio && !audio.paused) setCurrentTime(audio.currentTime);
    }, 200);

    return () => {
      clearInterval(timer);
      if (audio) {
        audio.pause();
        audio.src = ''; // 메모리 누수 방지
      }
    };
  }, [audioUrl]);

  const drawWaveform = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
  
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
  
    ctx.fillStyle = "#888";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };


  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      audio.play();
      setIsPlaying(true);
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  return {
    canvasRef,
    isPlaying,
    currentTime,
    duration,
    error,
    togglePlayPause,
  };
}
