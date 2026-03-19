import { useNavigate, useParams } from 'react-router-dom';
import { CustomDubbing } from '../index';
import { RouteBuilders } from '@/routes/routes';

/**
 * 커스텀 더빙 페이지
 *
 * 전문가를 위한 노드 기반 워크플로우 편집 모드
 */
export function CustomDubbingPage() {
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId: string }>();

  const handleBack = () => {
    navigate('/dashboard');
  };

  const handleViewResults = () => {
    if (projectId) {
      navigate(RouteBuilders.results(projectId));
    } else {
      // 프로젝트 ID가 없을 경우 (간편 접근 경로)
      // 실제로는 프로젝트를 생성하거나 대시보드로 이동
      navigate('/dashboard');
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden">
      <CustomDubbing 
        onBack={handleBack}
        onViewResults={handleViewResults}
      />
    </div>
  );
}
