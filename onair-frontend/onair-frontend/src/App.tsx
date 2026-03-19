import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { router } from './routes/router';
import { queryClient } from './api/queryClient';
import { useAuthStore } from './stores';

/**
 * 애플리케이션 루트 컴포넌트
 *
 * - React Router를 통한 라우팅
 * - TanStack Query를 통한 서버 상태 관리
 * - Tailwind CSS를 통한 스타일링 및 테마 관리
 * - Auth Store 초기화
 * - 개발 모드에서 React Query Devtools 활성화
 */
function App() {
  const { initialize } = useAuthStore();

  // 앱 초기화 시 authStore 초기화 (localStorage에서 토큰 로드)
  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}

export default App;
