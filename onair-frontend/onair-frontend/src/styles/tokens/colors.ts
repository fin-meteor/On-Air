/**
 * 색상 디자인 토큰 - Figma Make 기반
 *
 * Figma Make에서 생성된 색상 시스템을 Emotion에 맞게 변환
 * - Constitution 원칙: 모든 색상은 토큰에서 가져와야 함
 * - shadcn/ui 호환성 유지
 * - oklch 색공간 지원
 */

/**
 * 색상 타입 (Figma shadcn/ui 시스템 기반)
 */
export interface Colors {
  // Primary colors
  primary: string;
  primaryForeground: string;
  
  // Secondary colors  
  secondary: string;
  secondaryForeground: string;
  
  // Destructive (error)
  destructive: string;
  destructiveForeground: string;
  
  // Background & surfaces
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  
  // Muted & accent
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  
  // Interactive states
  border: string;
  input: string;
  inputBackground?: string;
  ring: string;
  
  // Charts
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;
  
  // Legacy compatibility
  text: string;
  textSecondary: string;
  success: string;
  warning: string;
  error: string;
  info: string;
  surface: string;
  hover: string;
  active: string;
  focus: string;
  disabled: string;
}

/**
 * 다크 테마 색상 (Figma 기반)
 */
export const darkColors: Colors = {
  // Primary colors
  primary: 'oklch(0.985 0 0)',
  primaryForeground: 'oklch(0.205 0 0)',
  
  // Secondary colors
  secondary: 'oklch(0.269 0 0)',
  secondaryForeground: 'oklch(0.985 0 0)',
  
  // Destructive (error)
  destructive: 'oklch(0.396 0.141 25.723)',
  destructiveForeground: 'oklch(0.637 0.237 25.331)',
  
  // Background & surfaces
  background: 'oklch(0.145 0 0)', // #121212 equivalent
  foreground: 'oklch(0.985 0 0)',
  card: 'oklch(0.145 0 0)',
  cardForeground: 'oklch(0.985 0 0)',
  popover: 'oklch(0.145 0 0)',
  popoverForeground: 'oklch(0.985 0 0)',
  
  // Muted & accent
  muted: 'oklch(0.269 0 0)',
  mutedForeground: 'oklch(0.708 0 0)',
  accent: 'oklch(0.269 0 0)',
  accentForeground: 'oklch(0.985 0 0)',
  
  // Interactive states
  border: 'oklch(0.269 0 0)',
  input: 'oklch(0.269 0 0)',
  ring: 'oklch(0.439 0 0)',
  
  // Charts
  chart1: 'oklch(0.488 0.243 264.376)',
  chart2: 'oklch(0.696 0.17 162.48)',
  chart3: 'oklch(0.769 0.188 70.08)',
  chart4: 'oklch(0.627 0.265 303.9)',
  chart5: 'oklch(0.645 0.246 16.439)',
  
  // Legacy compatibility (기존 코드 호환성)
  text: 'oklch(0.985 0 0)',
  textSecondary: 'oklch(0.708 0 0)',
  success: '#10B981',
  warning: '#F59E0B', 
  error: 'oklch(0.396 0.141 25.723)',
  info: '#00AEEF',
  surface: 'oklch(0.205 0 0)', // #1A1A1A equivalent
  hover: 'oklch(0.269 0 0)',
  active: 'oklch(0.315 0 0)',
  focus: 'oklch(0.488 0.243 264.376)',
  disabled: 'oklch(0.439 0 0)',
} as const;

/**
 * 라이트 테마 색상 (Figma 기반)
 */
export const lightColors: Colors = {
  // Primary colors
  primary: '#030213',
  primaryForeground: 'oklch(1 0 0)',
  
  // Secondary colors
  secondary: 'oklch(0.95 0.0058 264.53)',
  secondaryForeground: '#030213',
  
  // Destructive (error)
  destructive: '#d4183d',
  destructiveForeground: '#ffffff',
  
  // Background & surfaces
  background: '#ffffff',
  foreground: 'oklch(0.145 0 0)',
  card: '#ffffff',
  cardForeground: 'oklch(0.145 0 0)',
  popover: 'oklch(1 0 0)',
  popoverForeground: 'oklch(0.145 0 0)',
  
  // Muted & accent
  muted: '#ececf0',
  mutedForeground: '#717182',
  accent: '#e9ebef',
  accentForeground: '#030213',
  
  // Interactive states
  border: 'rgba(0, 0, 0, 0.1)',
  input: 'transparent',
  inputBackground: '#f3f3f5',
  ring: 'oklch(0.708 0 0)',
  
  // Charts  
  chart1: 'oklch(0.646 0.222 41.116)',
  chart2: 'oklch(0.6 0.118 184.704)',
  chart3: 'oklch(0.398 0.07 227.392)',
  chart4: 'oklch(0.828 0.189 84.429)',
  chart5: 'oklch(0.769 0.188 70.08)',
  
  // Legacy compatibility
  text: 'oklch(0.145 0 0)',
  textSecondary: '#717182',
  success: '#059669',
  warning: '#D97706',
  error: '#d4183d',
  info: '#00AEEF',
  surface: '#f9fafb',
  hover: '#f3f4f6',
  active: '#e5e7eb',
  focus: '#030213',
  disabled: '#d1d5db',
} as const;
