import { create } from 'zustand';

/**
 * 테마 타입
 */
export type ThemeMode = 'light' | 'dark';

/**
 * Theme Store 상태 타입
 */
interface ThemeState {
  // 상태
  mode: ThemeMode;

  // 액션
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

/**
 * LocalStorage 키
 */
const THEME_STORAGE_KEY = 'onair_theme_mode';

/**
 * 초기 테마 모드 가져오기
 *
 * 1. LocalStorage에서 확인
 * 2. 없으면 'dark' (기본값)
 */
const getInitialTheme = (): ThemeMode => {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch {
    // LocalStorage 접근 실패 시 기본값
  }
  return 'dark'; // 다크 모드 기본
};

/**
 * Theme Store
 *
 * 다크/라이트 모드를 관리합니다.
 * - 다크 모드가 기본
 * - LocalStorage에 저장하여 지속성 확보
 */
export const useThemeStore = create<ThemeState>((set) => ({
  // 초기 상태
  mode: getInitialTheme(),

  // 테마 설정
  setTheme: (mode) => {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
    set({ mode });
  },

  // 테마 토글
  toggleTheme: () =>
    set((state) => {
      const newMode = state.mode === 'light' ? 'dark' : 'light';
      localStorage.setItem(THEME_STORAGE_KEY, newMode);
      return { mode: newMode };
    }),
}));
