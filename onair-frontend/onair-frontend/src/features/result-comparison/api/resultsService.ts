// import axios from 'axios';
// import type {
//   ProjectResults,
//   ProjectResultsResponse,
//   ProjectResultsDto,
//   TimestampSegment,
// } from '../types/results.types';

// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// const resultsAxios = axios.create({
//   baseURL: API_BASE_URL,
//   withCredentials: true,
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// const toProjectResults = (dto: ProjectResultsDto): ProjectResults => {
//   const normalisedCandidates = (dto.candidates ?? []).map((candidate): ProjectResults['candidates'][number] => {
//     const scores = candidate.scores ?? {};
//     return {
//       id: candidate.id,
//       name: candidate.name ?? '미정',
//       audioUrl: candidate.audioUrl ?? '',
//       script: candidate.script ?? '',
//       timestamps: (candidate.timestamps ?? []) as TimestampSegment[],
//       scores: {
//         overall: scores.overall ?? 0,
//         similarity: scores.similarity ?? 0,
//         mos: scores.mos ?? 0,
//         wer: scores.wer ?? 0,
//       },
//       aiReview: candidate.aiReview ?? undefined,
//     };
//   });

//   const fallbackCandidateId = normalisedCandidates[0]?.id ?? '';

//   return {
//     projectId: dto.projectId,
//     projectName: dto.projectName ?? '이름 없는 프로젝트',
//     projectType: dto.projectType?.toLowerCase() === 'custom' ? 'custom' : 'manual',
//     completedAt: dto.completedAt ?? new Date().toISOString(),
//     topRecommendation: dto.topRecommendation ?? fallbackCandidateId,
//     candidates: normalisedCandidates,
//     customWorkflow: dto.customWorkflow ?? undefined,
//   };
// };

// export const getProjectResults = async (projectId: string): Promise<ProjectResults | null> => {
//   try {
//     const response = await resultsAxios.get<ProjectResultsResponse>(`/projects/${projectId}/results`);
//     const payload = response.data;

//     if (!payload.success || !payload.data) {
//       // 백엔드가 아직 결과를 생성하지 못한 경우 success=false로 내려보냄
//       return null;
//     }

//     return toProjectResults(payload.data);
//   } catch (error) {
//     if (axios.isAxiosError(error)) {
//       const message =
//         error.response?.data?.message ||
//         error.response?.data?.error ||
//         error.message ||
//         '프로젝트 결과를 가져오는 중 오류가 발생했습니다.';
//       throw new Error(message);
//     }

//     throw error;
//   }
// };


import axios from 'axios';
import type {
  ProjectResults,
  ProjectResultsResponse,
  ProjectResultsDto,
  TimestampSegment,
} from '../types/results.types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const resultsAxios = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ Mock 데이터 추가
const createMockResults = (projectId: string): ProjectResults => {
  return {
    projectId,
    projectName: `테스트 프로젝트 ${projectId.slice(-4)}`,
    projectType: 'manual',
    completedAt: new Date().toISOString(),
    topRecommendation: 'candidate-1',
    candidates: [
      {
        id: 'candidate-1',
        name: '후보 1 - 최고 품질',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        script: '안녕하세요. 이것은 AI 더빙 테스트 후보 1입니다. 음질이 우수하고 발음이 정확합니다.',
        timestamps: [
          { start: 0, end: 3, text: '안녕하세요. 이것은 AI 더빙 테스트 후보 1입니다.' },
          { start: 3, end: 6, text: '음질이 우수하고 발음이 정확합니다.' },
        ],
        scores: {
          overall: 92,
          similarity: 95,
          mos: 4.5,
          wer: 3,
        },
        aiReview: '이 후보는 전체적으로 우수한 품질을 보여줍니다. 음성의 자연스러움이 뛰어나고, 원본과의 유사도가 높습니다.',
      },
      {
        id: 'candidate-2',
        name: '후보 2 - 균형잡힌 품질',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
        script: '안녕하세요. 이것은 AI 더빙 테스트 후보 2입니다. 균형잡힌 품질을 제공합니다.',
        timestamps: [
          { start: 0, end: 3, text: '안녕하세요. 이것은 AI 더빙 테스트 후보 2입니다.' },
          { start: 3, end: 6, text: '균형잡힌 품질을 제공합니다.' },
        ],
        scores: {
          overall: 85,
          similarity: 88,
          mos: 4.2,
          wer: 5,
        },
        aiReview: '균형잡힌 품질의 후보입니다. 전반적으로 만족스러운 결과를 보여줍니다.',
      },
      {
        id: 'candidate-3',
        name: '후보 3 - 표준 품질',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
        script: '안녕하세요. 이것은 AI 더빙 테스트 후보 3입니다. 표준 품질의 결과입니다.',
        timestamps: [
          { start: 0, end: 3, text: '안녕하세요. 이것은 AI 더빙 테스트 후보 3입니다.' },
          { start: 3, end: 6, text: '표준 품질의 결과입니다.' },
        ],
        scores: {
          overall: 78,
          similarity: 82,
          mos: 3.8,
          wer: 8,
        },
      },
    ],
  };
};

// 개발 모드에서 Mock 사용 여부 (dashboardService와 동일한 조건)
const USE_MOCK_DATA = import.meta.env.DEV && 
  (import.meta.env.VITE_USE_MOCK === 'true' || localStorage.getItem('useMockData') === 'true');

const toProjectResults = (dto: ProjectResultsDto): ProjectResults => {
  const normalisedCandidates = (dto.candidates ?? []).map((candidate): ProjectResults['candidates'][number] => {
    const scores = candidate.scores ?? {};
    return {
      id: candidate.id,
      name: candidate.name ?? '미정',
      audioUrl: candidate.audioUrl ?? '',
      script: candidate.script ?? '',
      timestamps: (candidate.timestamps ?? []) as TimestampSegment[],
      scores: {
        overall: scores.overall ?? 0,
        similarity: scores.similarity ?? 0,
        mos: scores.mos ?? 0,
        wer: scores.wer ?? 0,
      },
      aiReview: candidate.aiReview ?? undefined,
    };
  });

  const fallbackCandidateId = normalisedCandidates[0]?.id ?? '';

  return {
    projectId: dto.projectId,
    projectName: dto.projectName ?? '이름 없는 프로젝트',
    projectType: dto.projectType?.toLowerCase() === 'custom' ? 'custom' : 'manual',
    completedAt: dto.completedAt ?? new Date().toISOString(),
    topRecommendation: dto.topRecommendation ?? fallbackCandidateId,
    candidates: normalisedCandidates,
    customWorkflow: dto.customWorkflow ?? undefined,
  };
};

export const getProjectResults = async (projectId: string): Promise<ProjectResults | null> => {
  // ✅ Mock 데이터 사용
  if (USE_MOCK_DATA) {
    console.log('🔧 [MOCK] Using mock project results for:', projectId);
    // 약간의 지연을 추가하여 실제 API 호출처럼 보이게 함
    await new Promise(resolve => setTimeout(resolve, 500));
    return createMockResults(projectId);
  }

  try {
    const response = await resultsAxios.get<ProjectResultsResponse>(`/projects/${projectId}/results`);
    const payload = response.data;

    if (!payload.success || !payload.data) {
      // 백엔드가 아직 결과를 생성하지 못한 경우 success=false로 내려보냄
      return null;
    }

    return toProjectResults(payload.data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        '프로젝트 결과를 가져오는 중 오류가 발생했습니다.';
      throw new Error(message);
    }

    throw error;
  }
};

