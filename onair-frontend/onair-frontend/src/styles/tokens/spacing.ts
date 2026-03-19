/**
 * 간격 디자인 토큰
 *
 * 8px 기반 스케일 시스템
 */

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  xxl: '48px',
  xxxl: '64px',
} as const;

/**
 * 컴포넌트별 간격
 */
export const componentSpacing = {
  button: {
    padding: {
      sm: '8px 12px',
      md: '12px 16px',
      lg: '16px 24px',
    },
  },
  input: {
    padding: {
      sm: '8px 12px',
      md: '12px 16px',
      lg: '16px 20px',
    },
  },
  card: {
    padding: {
      sm: '12px',
      md: '16px',
      lg: '24px',
    },
  },
} as const;
