/**
 * Audio Helpers
 *
 * 오디오 재생 및 처리를 위한 유틸리티 함수들
 */

/**
 * 시간(초)을 MM:SS 또는 HH:MM:SS 형식으로 변환
 *
 * @param seconds - 초 단위 시간
 * @returns 포맷된 시간 문자열
 *
 * @example
 * formatTime(65) => "1:05"
 * formatTime(3665) => "1:01:05"
 */
export function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) {
    return '0:00';
  }

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

/**
 * 오디오 URL이 유효한지 검증
 *
 * @param url - 검증할 URL
 * @returns URL이 유효하면 true
 */
export function isValidAudioUrl(url: string): boolean {
  if (!url) return false;

  try {
    const urlObj = new URL(url, window.location.origin);
    const pathname = urlObj.pathname.toLowerCase();

    // 오디오 파일 확장자 검증
    const audioExtensions = ['.mp3', '.wav', '.flac', '.ogg', '.m4a', '.aac'];
    return audioExtensions.some((ext) => pathname.endsWith(ext));
  } catch {
    return false;
  }
}

/**
 * 퍼센트 값을 진행률 바의 너비로 변환
 *
 * @param current - 현재 재생 시간 (초)
 * @param duration - 전체 재생 시간 (초)
 * @returns 0-100 사이의 퍼센트 값
 */
export function calculateProgress(current: number, duration: number): number {
  if (!duration || duration <= 0) return 0;
  if (current >= duration) return 100;

  return Math.min(100, Math.max(0, (current / duration) * 100));
}

/**
 * 오디오 볼륨 값을 데시벨(dB)로 변환
 *
 * @param volume - 0-1 사이의 볼륨 값
 * @returns 데시벨 값
 */
export function volumeToDecibels(volume: number): number {
  if (volume <= 0) return -Infinity;
  return 20 * Math.log10(volume);
}

/**
 * 데시벨(dB)을 오디오 볼륨 값으로 변환
 *
 * @param decibels - 데시벨 값
 * @returns 0-1 사이의 볼륨 값
 */
export function decibelsToVolume(decibels: number): number {
  if (decibels === -Infinity) return 0;
  return Math.pow(10, decibels / 20);
}

/**
 * 오디오 파일 크기를 읽기 쉬운 형식으로 변환
 *
 * @param bytes - 바이트 단위 파일 크기
 * @returns 포맷된 크기 문자열
 *
 * @example
 * formatFileSize(1024) => "1 KB"
 * formatFileSize(1048576) => "1 MB"
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

/**
 * 오디오 형식에 따른 MIME 타입 반환
 *
 * @param format - 오디오 형식 ('mp3-128', 'mp3-320', 'wav', 'flac')
 * @returns MIME 타입
 */
export function getAudioMimeType(format: string): string {
  const mimeTypes: Record<string, string> = {
    'mp3-128': 'audio/mpeg',
    'mp3-320': 'audio/mpeg',
    wav: 'audio/wav',
    flac: 'audio/flac',
  };

  return mimeTypes[format] || 'audio/mpeg';
}

/**
 * 오디오 재생 속도를 검증하고 제한
 *
 * @param rate - 재생 속도 (0.25 ~ 2.0)
 * @returns 제한된 재생 속도
 */
export function clampPlaybackRate(rate: number): number {
  return Math.min(2.0, Math.max(0.25, rate));
}

/**
 * 오디오 엘리먼트 로딩 상태 확인
 *
 * @param audio - HTML Audio Element
 * @returns 로딩 중이면 true
 */
export function isAudioLoading(audio: HTMLAudioElement | null): boolean {
  if (!audio) return false;

  return (
    audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA &&
    !audio.paused &&
    !audio.ended
  );
}

/**
 * 오디오가 재생 가능한 상태인지 확인
 *
 * @param audio - HTML Audio Element
 * @returns 재생 가능하면 true
 */
export function canPlayAudio(audio: HTMLAudioElement | null): boolean {
  if (!audio) return false;

  return audio.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA;
}
