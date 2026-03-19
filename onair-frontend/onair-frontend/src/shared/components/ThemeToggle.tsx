import { useThemeStore } from '@/stores';

/**
 * 테마 토글 버튼 컴포넌트
 *
 * 다크/라이트 모드를 전환합니다.
 */
export function ThemeToggle() {
  const { mode, toggleTheme } = useThemeStore();

  return (
    <button
      onClick={toggleTheme}
      aria-label="테마 전환"
      className="flex items-center justify-center w-10 h-10 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-xl transition-all hover:bg-gray-200 dark:hover:bg-gray-700 hover:scale-105 active:scale-95"
    >
      {mode === 'dark' ? '🌙' : '☀️'}
    </button>
  );
}
