// import { useEffect, useState } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import { Button } from '@/shared/components/ui/button';
// import { ArrowLeft, Edit, Share2, Sun, Moon } from 'lucide-react';
// import { TopRecommendation } from '../components/TopRecommendation';
// import { ComparisonTable } from '../components/ComparisonTable';
// import { ExportSection } from '../components/ExportSection';
// import { useResultsData } from '../hooks/useResultsData';
// import { useResultsStore } from '../stores/resultsStore';
// import { RouteBuilders } from '@/routes/routes';

// export function ResultsPage() {
//   const { projectId } = useParams<{ projectId: string }>();
//   const navigate = useNavigate();
//   const { data, isLoading, error } = useResultsData(projectId);

//   const selectedCandidateId = useResultsStore((state) => state.selectedCandidateId);
//   const setSelectedCandidate = useResultsStore((state) => state.setSelectedCandidate);
//   const syncSelection = useResultsStore((state) => state.syncSelection);
//   const resetResultsStore = useResultsStore((state) => state.reset);
//   const [isDark, setIsDark] = useState(false); // 기본 테마: 화이트

//   const bgColor = isDark ? 'bg-[#141414]' : 'bg-background';
//   const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
//   const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
//   const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';

//   useEffect(() => {
//     const candidates = data?.candidates ?? [];
//     const preferredId = data?.topRecommendation ?? null;
//     syncSelection(candidates, preferredId);
//   }, [data, syncSelection]);

//   useEffect(() => {
//     return () => {
//       resetResultsStore();
//     };
//   }, [resetResultsStore]);

//   useEffect(() => {
//     if (data?.projectType === 'custom' && projectId) {
//       navigate(RouteBuilders.customResults(projectId), { replace: true });
//     }
//   }, [data?.projectType, navigate, projectId]);

//   // 데이터 로딩 중
//   if (isLoading) {
//     return (
//       <div className={`min-h-screen ${bgColor} flex items-center justify-center`}>
//         <div className={`text-center ${textPrimary}`}>
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00AEEF] mx-auto mb-4"></div>
//           <p>결과를 불러오는 중...</p>
//         </div>
//       </div>
//     );
//   }

//   // 에러 발생
//   if (error) {
//     return (
//       <div className={`min-h-screen ${bgColor} flex items-center justify-center`}>
//         <div className={`text-center ${textPrimary}`}>
//           <h2 className="text-2xl mb-4">결과를 불러올 수 없습니다</h2>
//           <p className={`${textSecondary} mb-6`}>
//             {error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다'}
//           </p>
//           <Button onClick={() => navigate('/dashboard')}>대시보드로 돌아가기</Button>
//         </div>
//       </div>
//     );
//   }

//   if (data?.projectType === 'custom') {
//     return null;
//   }

//   // 데이터 없음
//   if (!data) {
//     return (
//       <div className={`min-h-screen ${bgColor} flex items-center justify-center`}>
//         <div className={`text-center ${textPrimary}`}>
//           <h2 className="text-2xl mb-4">결과 데이터가 아직 준비되지 않았습니다</h2>
//           <p className={`${textSecondary} mb-6`}>프로젝트가 완료되면 이 화면에서 결과를 확인할 수 있습니다.</p>
//           <Button onClick={() => navigate('/dashboard')}>대시보드로 돌아가기</Button>
//         </div>
//       </div>
//     );
//   }

//   if (!data.candidates.length) {
//     return (
//       <div className={`min-h-screen ${bgColor} flex items-center justify-center`}>
//         <div className={`text-center ${textPrimary}`}>
//           <h2 className="text-2xl mb-4">아직 생성된 더빙 후보가 없습니다</h2>
//           <p className={`${textSecondary} mb-6`}>
//             프로젝트 처리 상태를 다시 확인하거나 잠시 후에 결과를 새로고침해주세요.
//           </p>
//           <Button onClick={() => navigate('/dashboard')}>대시보드로 돌아가기</Button>
//         </div>
//       </div>
//     );
//   }

//   // 최상위 추천 후보 찾기
//   const topResult = data.candidates.find((c) => c.id === data.topRecommendation);

//   // 선택된 후보 찾기
//   const selectedCandidate =
//     data.candidates.find((c) => c.id === (selectedCandidateId ?? '')) ?? data.candidates[0];

//   // ComparisonTable을 위한 데이터 변환
//   const candidatesForTable = data.candidates.map((c) => ({
//     id: c.id,
//     name: c.name,
//     overallScore: c.scores.overall,
//     similarity: c.scores.similarity,
//     mos: c.scores.mos,
//     wer: c.scores.wer,
//     audioUrl: c.audioUrl,
//   }));

//   // TopRecommendation을 위한 데이터 변환
//   const topResultData = topResult
//     ? {
//         audioUrl: topResult.audioUrl ?? '',
//         script: topResult.script ?? '스크립트가 제공되지 않았습니다.',
//         overallScore: topResult.scores.overall,
//         similarity: topResult.scores.similarity,
//         mos: topResult.scores.mos,
//         wer: topResult.scores.wer,
//         reviewSummary: topResult.aiReview || 'AI 리뷰가 아직 준비되지 않았습니다.',
//       }
//     : null;

//   const handleBack = () => {
//     navigate('/dashboard');
//   };

//   const handleEditWorkflow = () => {
//     if (data.projectType === 'manual') {
//       navigate(`/project/${projectId}/manual`);
//     } else {
//       navigate(`/project/${projectId}/custom`);
//     }
//   };

//   return (
//     <div className={`min-h-screen ${bgColor}`}>
//       {/* Page Header */}
//       <div className={`border-b ${borderColor} ${isDark ? 'bg-[#1A1A1A]' : 'bg-white'}`}>
//         <div className="max-w-7xl mx-auto px-8 py-6">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center gap-4">
//               <Button
//                 variant="ghost"
//                 size="sm"
//                 onClick={handleBack}
//                 className={isDark ? 'text-[#A0A0A0] hover:text-[#E0E0E0]' : ''}
//               >
//                 <ArrowLeft className="w-4 h-4" />
//               </Button>
//               <div>
//                 <h1 className={`text-3xl ${textPrimary}`}>
//                   프로젝트 결과: {data.projectName}
//                 </h1>
//                 <p className={`${textSecondary} mt-1`}>AI 더빙 완료 - 최종 결과물을 확인하세요</p>
//               </div>
//             </div>

//             <div className="flex items-center gap-3">
//               {/* Theme Toggle Button */}
//               <Button
//                 variant="ghost"
//                 size="sm"
//                 onClick={() => setIsDark(!isDark)}
//                 className={isDark ? 'text-[#A0A0A0] hover:text-[#E0E0E0] hover:bg-[#252525]' : ''}
//                 title={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
//               >
//                 {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
//               </Button>

//               <Button
//                 variant="outline"
//                 onClick={handleEditWorkflow}
//                 className={isDark ? 'border-[#2A2A2A] text-[#E0E0E0] hover:bg-[#252525]' : ''}
//               >
//                 <Edit className="w-4 h-4 mr-2" />
//                 워크플로우 편집
//               </Button>
//               <Button
//                 variant="outline"
//                 className={isDark ? 'border-[#2A2A2A] text-[#E0E0E0] hover:bg-[#252525]' : ''}
//               >
//                 <Share2 className="w-4 h-4 mr-2" />
//                 공유
//               </Button>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Main Content */}
//       <div className="max-w-7xl mx-auto px-8 py-8">
//         {/* Top Recommendation */}
//         {topResultData && <TopRecommendation isDark={isDark} result={topResultData} />}

//         {/* Comparison Table */}
//         <ComparisonTable
//           isDark={isDark}
//           candidates={candidatesForTable}
//           selectedId={selectedCandidateId ?? ''}
//           onSelect={(id) => setSelectedCandidate(id)}
//         />

//         {/* Export Section */}
//         <ExportSection
//           isDark={isDark}
//           selectedCandidateName={selectedCandidate?.name ?? '선택된 후보 없음'}
//         />
//       </div>
//     </div>
//   );
// }


import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui/button';
import { ArrowLeft, Edit, Share2, Sun, Moon } from 'lucide-react';
import { TopRecommendation } from '../components/TopRecommendation';
import { ComparisonTable } from '../components/ComparisonTable';
import { useResultsData } from '../hooks/useResultsData';
import { useResultsStore } from '../stores/resultsStore';
import { RouteBuilders } from '@/routes/routes';

export function ResultsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { data, isLoading, error } = useResultsData(projectId);

  const selectedCandidateId = useResultsStore((state) => state.selectedCandidateId);
  const setSelectedCandidate = useResultsStore((state) => state.setSelectedCandidate);
  const syncSelection = useResultsStore((state) => state.syncSelection);
  const resetResultsStore = useResultsStore((state) => state.reset);
  const [isDark, setIsDark] = useState(false); // 기본 테마: 화이트

  // ✅ 이전 candidates ID 목록을 추적하여 중복 실행 방지
  const prevCandidatesKeyRef = useRef<string>('');

  const bgColor = isDark ? 'bg-[#141414]' : 'bg-background';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';

  // ✅ 수정: candidates 배열의 길이와 ID 목록을 문자열로 변환하여 비교
  useEffect(() => {
    if (!data?.candidates || data.candidates.length === 0) return;

    const candidates = data.candidates;
    const preferredId = data.topRecommendation ?? null;
    
    // candidates ID 목록을 문자열로 변환하여 비교
    const candidatesKey = candidates.map(c => c.id).join(',');
    
    // 이전과 동일하면 실행하지 않음 (무한 루프 방지)
    if (prevCandidatesKeyRef.current === candidatesKey) {
      return;
    }
    
    prevCandidatesKeyRef.current = candidatesKey;
    
    syncSelection(candidates, preferredId);
  }, [data?.candidates?.length, data?.topRecommendation]); // 배열 길이와 topRecommendation만 추적

  // ✅ 수정: resetResultsStore도 의존성에서 제거
  useEffect(() => {
    return () => {
      resetResultsStore();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // 컴포넌트 언마운트 시에만 실행

  useEffect(() => {
    if (data?.projectType === 'custom' && projectId) {
      navigate(RouteBuilders.customResults(projectId), { replace: true });
    }
  }, [data?.projectType, navigate, projectId]);

  // 데이터 로딩 중
  if (isLoading) {
    return (
      <div className={`min-h-screen ${bgColor} flex items-center justify-center`}>
        <div className={`text-center ${textPrimary}`}>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00AEEF] mx-auto mb-4"></div>
          <p>결과를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  // 에러 발생
  if (error) {
    return (
      <div className={`min-h-screen ${bgColor} flex items-center justify-center`}>
        <div className={`text-center ${textPrimary}`}>
          <h2 className="text-2xl mb-4">결과를 불러올 수 없습니다</h2>
          <p className={`${textSecondary} mb-6`}>
            {error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다'}
          </p>
          <Button onClick={() => navigate('/dashboard')}>대시보드로 돌아가기</Button>
        </div>
      </div>
    );
  }

  if (data?.projectType === 'custom') {
    return null;
  }

  // 데이터 없음
  if (!data) {
    return (
      <div className={`min-h-screen ${bgColor} flex items-center justify-center`}>
        <div className={`text-center ${textPrimary}`}>
          <h2 className="text-2xl mb-4">결과 데이터가 아직 준비되지 않았습니다</h2>
          <p className={`${textSecondary} mb-6`}>프로젝트가 완료되면 이 화면에서 결과를 확인할 수 있습니다.</p>
          <Button onClick={() => navigate('/dashboard')}>대시보드로 돌아가기</Button>
        </div>
      </div>
    );
  }

  if (!data.candidates.length) {
    return (
      <div className={`min-h-screen ${bgColor} flex items-center justify-center`}>
        <div className={`text-center ${textPrimary}`}>
          <h2 className="text-2xl mb-4">아직 생성된 더빙 후보가 없습니다</h2>
          <p className={`${textSecondary} mb-6`}>
            프로젝트 처리 상태를 다시 확인하거나 잠시 후에 결과를 새로고침해주세요.
          </p>
          <Button onClick={() => navigate('/dashboard')}>대시보드로 돌아가기</Button>
        </div>
      </div>
    );
  }

  // 최상위 추천 후보 찾기
  const topResult = data.candidates.find((c) => c.id === data.topRecommendation);


  // ComparisonTable을 위한 데이터 변환
  const candidatesForTable = data.candidates.map((c) => ({
    id: c.id,
    name: c.name,
    overallScore: c.scores.overall,
    similarity: c.scores.similarity,
    mos: c.scores.mos,
    wer: c.scores.wer,
    audioUrl: c.audioUrl,
  }));

  // TopRecommendation을 위한 데이터 변환
  const topResultData = topResult
    ? {
        audioUrl: topResult.audioUrl ?? '',
        script: topResult.script ?? '스크립트가 제공되지 않았습니다.',
        overallScore: topResult.scores.overall,
        similarity: topResult.scores.similarity,
        mos: topResult.scores.mos,
        wer: topResult.scores.wer,
        reviewSummary: topResult.aiReview || 'AI 리뷰가 아직 준비되지 않았습니다.',
      }
    : null;

  const handleBack = () => {
    navigate('/dashboard');
  };

  const handleEditWorkflow = () => {
    if (data.projectType === 'manual') {
      navigate(`/project/${projectId}/manual`);
    } else {
      navigate(`/project/${projectId}/custom`);
    }
  };

  return (
    <div className={`min-h-screen ${bgColor}`}>
      {/* Page Header */}
      <div className={`border-b ${borderColor} ${isDark ? 'bg-[#1A1A1A]' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBack}
                className={isDark ? 'text-[#A0A0A0] hover:text-[#E0E0E0]' : ''}
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className={`text-3xl ${textPrimary}`}>
                  프로젝트 결과: {data.projectName}
                </h1>
                <p className={`${textSecondary} mt-1`}>AI 더빙 완료 - 최종 결과물을 확인하세요</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Theme Toggle Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsDark(!isDark)}
                className={isDark ? 'text-[#A0A0A0] hover:text-[#E0E0E0] hover:bg-[#252525]' : ''}
                title={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </Button>

              <Button
                variant="outline"
                onClick={handleEditWorkflow}
                className={isDark ? 'border-[#2A2A2A] text-[#E0E0E0] hover:bg-[#252525]' : ''}
              >
                <Edit className="w-4 h-4 mr-2" />
                워크플로우 편집
              </Button>
              <Button
                variant="outline"
                className={isDark ? 'border-[#2A2A2A] text-[#E0E0E0] hover:bg-[#252525]' : ''}
              >
                <Share2 className="w-4 h-4 mr-2" />
                공유
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-8 py-8">
        {/* Top Recommendation */}
        {topResultData && <TopRecommendation isDark={isDark} result={topResultData} />}

        {/* Comparison Table */}
        <ComparisonTable
          isDark={isDark}
          candidates={candidatesForTable}
          selectedId={selectedCandidateId ?? ''}
          onSelect={(id) => setSelectedCandidate(id)}
        />
      </div>
    </div>
  );
}
