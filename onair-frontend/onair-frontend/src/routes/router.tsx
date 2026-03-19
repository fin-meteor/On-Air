import { createBrowserRouter } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { ROUTES } from './routes';

// Auth pages
import { HomePage, LoginPage, SignupPage } from '@/features/auth/pages';

// Dashboard
import { DashboardPage } from '@/features/project-dashboard/pages';

// Dubbing pages
import { ManualDubbingPage } from '@/features/manual-dubbing/pages/ManualDubbingPage';
import { CustomDubbingPage } from '@/features/custom-dubbing/pages';

// Results
import { ResultsPage, CustomResultsPage } from '@/features/result-comparison/pages';

/**
 * 애플리케이션 라우터 설정
 *
 * React Router v6의 createBrowserRouter를 사용하여
 * 모든 라우트를 구성합니다.
 */
export const router = createBrowserRouter([
  // 공개 라우트
  {
    path: ROUTES.HOME,
    element: <HomePage />,
  },
  {
    path: ROUTES.LOGIN,
    element: <LoginPage />,
  },
  {
    path: ROUTES.SIGNUP,
    element: <SignupPage />,
  },

  // 보호된 라우트 (인증 필요)
  {
    path: ROUTES.DASHBOARD,
    element: (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
  {
    path: ROUTES.MANUAL_DUBBING,
    element: (
      <ProtectedRoute>
        <ManualDubbingPage />
      </ProtectedRoute>
    ),
  },
  {
    path: ROUTES.CUSTOM_DUBBING,
    element: (
      <ProtectedRoute>
        <CustomDubbingPage />
      </ProtectedRoute>
    ),
  },
  {
    path: ROUTES.RESULTS,
    element: (
      <ProtectedRoute>
        <ResultsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: ROUTES.CUSTOM_RESULTS,
    element: (
      <ProtectedRoute>
        <CustomResultsPage />
      </ProtectedRoute>
    ),
  },

  // 단순 접근 라우트 (개발/테스트용)
  {
    path: ROUTES.MANUAL_DUBBING_SIMPLE,
    element: (
      <ProtectedRoute>
        <ManualDubbingPage />
      </ProtectedRoute>
    ),
  },
  {
    path: ROUTES.CUSTOM_DUBBING_SIMPLE,
    element: (
      <ProtectedRoute>
        <CustomDubbingPage />
      </ProtectedRoute>
    ),
  },

  // 404 Not Found
  {
    path: '*',
    element: (
      <div style={{ padding: '2rem' }}>
        <h1>404 Not Found</h1>
        <p>페이지를 찾을 수 없습니다.</p>
        <a href={ROUTES.HOME}>홈으로 돌아가기</a>
      </div>
    ),
  },
]);
