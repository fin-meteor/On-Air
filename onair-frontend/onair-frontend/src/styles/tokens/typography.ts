/**
 * 타이포그래피 디자인 토큰 - Figma Make 기반
 * Pretendard (한글) + Inter (영문) 조합
 */

export const typography = {
  fontFamily: {
    primary: `'Pretendard', -apple-system, BlinkMacSystemFont, system-ui, Roboto, 'Helvetica Neue', 'Segoe UI', 'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', sans-serif`,
    secondary: `'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`,
    mono: `'Fira Code', 'Consolas', 'Monaco', 'Courier New', monospace`,
  },

  fontSize: {
    xs: '12px',
    sm: '14px',
    md: '16px',     // Figma 기본 font-size
    lg: '18px',
    xl: '20px',
    xxl: '24px',
    xxxl: '32px',
    xxxxl: '40px',
  },

  fontWeight: {
    normal: 400,
    medium: 500,    // Figma에서 자주 사용
    semibold: 600,
    bold: 700,
    extrabold: 800, // Figma에서 추가된 weight
  },

  lineHeight: {
    tight: 1.2,
    normal: 1.5,    // Figma 기본 line-height
    relaxed: 1.75,
  },

  letterSpacing: {
    tight: '-0.02em',
    normal: '0',
    wide: '0.02em',
  },
} as const;

/**
 * 텍스트 스타일 프리셋
 */
export const textStyles = {
  h1: {
    fontSize: typography.fontSize.xxxxl,
    fontWeight: typography.fontWeight.bold,
    lineHeight: typography.lineHeight.tight,
  },
  h2: {
    fontSize: typography.fontSize.xxxl,
    fontWeight: typography.fontWeight.bold,
    lineHeight: typography.lineHeight.tight,
  },
  h3: {
    fontSize: typography.fontSize.xxl,
    fontWeight: typography.fontWeight.semibold,
    lineHeight: typography.lineHeight.normal,
  },
  h4: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.semibold,
    lineHeight: typography.lineHeight.normal,
  },
  body: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.normal,
    lineHeight: typography.lineHeight.normal,
  },
  bodySmall: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.normal,
    lineHeight: typography.lineHeight.normal,
  },
  caption: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.normal,
    lineHeight: typography.lineHeight.normal,
  },
  code: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.mono,
    lineHeight: typography.lineHeight.normal,
  },
} as const;
