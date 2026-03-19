import type { TimestampSegment } from '../types/results.types';

/**
 * Export Formatters
 *
 * 스크립트를 다양한 파일 형식으로 변환하는 유틸리티 함수들
 */

/**
 * 시간(초)을 SRT 형식의 타임스탬프로 변환
 * @example formatSRTTimestamp(65.5) => "00:01:05,500"
 */
function formatSRTTimestamp(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const milliseconds = Math.floor((seconds % 1) * 1000);

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')},${milliseconds.toString().padStart(3, '0')}`;
}

/**
 * 시간(초)을 VTT 형식의 타임스탬프로 변환
 * @example formatVTTTimestamp(65.5) => "00:01:05.500"
 */
function formatVTTTimestamp(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const milliseconds = Math.floor((seconds % 1) * 1000);

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${milliseconds.toString().padStart(3, '0')}`;
}

/**
 * 스크립트를 일반 텍스트(TXT) 형식으로 변환
 */
export function formatToTXT(script: string): string {
  return script;
}

/**
 * 타임스탬프 세그먼트를 SRT(SubRip) 자막 형식으로 변환
 *
 * @param segments - 타임스탬프가 있는 세그먼트 배열
 * @returns SRT 형식의 문자열
 *
 * @example
 * ```
 * 1
 * 00:00:00,000 --> 00:00:02,500
 * 안녕하세요, 여러분!
 *
 * 2
 * 00:00:02,500 --> 00:00:05,000
 * 오늘은 정말 멋진 날씨네요.
 * ```
 */
export function formatToSRT(segments: TimestampSegment[]): string {
  if (!segments || segments.length === 0) {
    return '';
  }

  return segments
    .map((segment, index) => {
      const startTime = formatSRTTimestamp(segment.start);
      const endTime = formatSRTTimestamp(segment.end);

      return `${index + 1}\n${startTime} --> ${endTime}\n${segment.text}\n`;
    })
    .join('\n');
}

/**
 * 타임스탬프 세그먼트를 WebVTT 자막 형식으로 변환
 *
 * @param segments - 타임스탬프가 있는 세그먼트 배열
 * @returns VTT 형식의 문자열
 *
 * @example
 * ```
 * WEBVTT
 *
 * 1
 * 00:00:00.000 --> 00:00:02.500
 * 안녕하세요, 여러분!
 *
 * 2
 * 00:00:02.500 --> 00:00:05.000
 * 오늘은 정말 멋진 날씨네요.
 * ```
 */
export function formatToVTT(segments: TimestampSegment[]): string {
  if (!segments || segments.length === 0) {
    return 'WEBVTT\n';
  }

  const header = 'WEBVTT\n\n';
  const content = segments
    .map((segment, index) => {
      const startTime = formatVTTTimestamp(segment.start);
      const endTime = formatVTTTimestamp(segment.end);

      return `${index + 1}\n${startTime} --> ${endTime}\n${segment.text}\n`;
    })
    .join('\n');

  return header + content;
}

/**
 * 스크립트와 타임스탬프를 JSON 형식으로 변환
 *
 * @param script - 전체 스크립트 텍스트
 * @param segments - 타임스탬프가 있는 세그먼트 배열
 * @returns JSON 형식의 문자열 (pretty-printed)
 *
 * @example
 * ```json
 * {
 *   "fullScript": "안녕하세요, 여러분! 오늘은...",
 *   "segments": [
 *     { "start": 0, "end": 2.5, "text": "안녕하세요, 여러분!" }
 *   ],
 *   "generatedAt": "2025-01-30T10:30:00.000Z"
 * }
 * ```
 */
export function formatToJSON(script: string, segments?: TimestampSegment[]): string {
  const data = {
    fullScript: script,
    segments: segments || [],
    generatedAt: new Date().toISOString(),
  };

  return JSON.stringify(data, null, 2);
}

/**
 * 파일명 생성 헬퍼
 *
 * @param projectName - 프로젝트명
 * @param candidateName - 후보명
 * @param extension - 파일 확장자 (점 포함)
 * @returns 안전한 파일명
 *
 * @example
 * generateFileName("애니메이션 더빙", "번역 후보 1", ".txt")
 * => "애니메이션_더빙_번역_후보_1_1738234800000.txt"
 */
export function generateFileName(
  projectName: string,
  candidateName: string,
  extension: string
): string {
  // 파일명에 사용할 수 없는 문자 제거 및 공백을 언더스코어로 변환
  const sanitize = (str: string) =>
    str
      .replace(/[<>:"/\\|?*]/g, '')
      .replace(/\s+/g, '_')
      .trim();

  const timestamp = Date.now();
  const safeName = sanitize(`${projectName}_${candidateName}_${timestamp}`);

  return `${safeName}${extension}`;
}
