import type { ProjectResults } from '../types/results.types';

/**
 * Mock data for AI 더빙 결과 페이지
 */
export const mockProjectResults: ProjectResults = {
  projectId: 'proj_001',
  projectName: '애니메이션 더빙 프로젝트',
  projectType: 'custom',
  completedAt: '2025-01-30T10:30:00Z',
  topRecommendation: 'cand_001',
  candidates: [
    {
      id: 'cand_001',
      name: '번역 후보 1 - 높은 톤',
      audioUrl: '/mock/audio1.mp3',
      script:
        '안녕하세요, 여러분! 오늘은 정말 멋진 날씨네요. 이 영상에서는 AI 더빙 기술에 대해 자세히 알아보겠습니다. 최신 기술을 활용하면 원본 화자의 감정과 억양을 거의 완벽하게 재현할 수 있습니다. 이제 언어의 장벽 없이 전 세계 시청자들과 소통할 수 있게 되었습니다.',
      scores: {
        overall: 92,
        similarity: 95,
        mos: 4.5,
        wer: 98,
      },
      aiReview:
        '원본의 리듬을 거의 완벽하게 재현했으며, 음질과 발음 모두 매우 우수하여 즉시 사용 가능한 수준입니다.',
      timestamps: [
        { start: 0, end: 2.5, text: '안녕하세요, 여러분!' },
        { start: 2.5, end: 5.0, text: '오늘은 정말 멋진 날씨네요.' },
        {
          start: 5.0,
          end: 9.5,
          text: '이 영상에서는 AI 더빙 기술에 대해 자세히 알아보겠습니다.',
        },
        {
          start: 9.5,
          end: 14.0,
          text: '최신 기술을 활용하면 원본 화자의 감정과 억양을 거의 완벽하게 재현할 수 있습니다.',
        },
        {
          start: 14.0,
          end: 18.5,
          text: '이제 언어의 장벽 없이 전 세계 시청자들과 소통할 수 있게 되었습니다.',
        },
      ],
    },
    {
      id: 'cand_002',
      name: '번역 후보 2 - 자연스러운 톤',
      audioUrl: '/mock/audio2.mp3',
      script:
        '여러분 안녕하세요! 오늘 날씨가 참 좋네요. 이번 영상에서 AI 더빙에 대해 알아볼게요. 새로운 기술로 원본 목소리의 느낌을 살릴 수 있어요. 이제 어떤 언어로도 자유롭게 소통할 수 있습니다.',
      scores: {
        overall: 88,
        similarity: 90,
        mos: 4.3,
        wer: 96,
      },
      timestamps: [
        { start: 0, end: 2.0, text: '여러분 안녕하세요!' },
        { start: 2.0, end: 4.5, text: '오늘 날씨가 참 좋네요.' },
        {
          start: 4.5,
          end: 8.0,
          text: '이번 영상에서 AI 더빙에 대해 알아볼게요.',
        },
        {
          start: 8.0,
          end: 12.0,
          text: '새로운 기술로 원본 목소리의 느낌을 살릴 수 있어요.',
        },
        {
          start: 12.0,
          end: 15.5,
          text: '이제 어떤 언어로도 자유롭게 소통할 수 있습니다.',
        },
      ],
    },
    {
      id: 'cand_003',
      name: '번역 후보 3 - 낮은 톤',
      audioUrl: '/mock/audio3.mp3',
      script:
        '안녕하십니까. 오늘은 날씨가 좋습니다. 본 영상에서는 인공지능 더빙 기술을 소개합니다. 첨단 기술을 통해 원본 화자의 특성을 재현합니다. 언어 장벽을 넘어 소통이 가능합니다.',
      scores: {
        overall: 85,
        similarity: 87,
        mos: 4.2,
        wer: 94,
      },
      timestamps: [
        { start: 0, end: 1.5, text: '안녕하십니까.' },
        { start: 1.5, end: 3.5, text: '오늘은 날씨가 좋습니다.' },
        {
          start: 3.5,
          end: 7.0,
          text: '본 영상에서는 인공지능 더빙 기술을 소개합니다.',
        },
        {
          start: 7.0,
          end: 10.5,
          text: '첨단 기술을 통해 원본 화자의 특성을 재현합니다.',
        },
        { start: 10.5, end: 13.5, text: '언어 장벽을 넘어 소통이 가능합니다.' },
      ],
    },
  ],
};

/**
 * Manual dubbing project with single candidate
 */
export const mockManualProject: ProjectResults = {
  projectId: 'proj_manual_001',
  projectName: '프레젠테이션 영상 더빙',
  projectType: 'manual',
  completedAt: '2025-01-30T10:15:00Z',
  topRecommendation: 'cand_auto',
  candidates: [
    {
      id: 'cand_auto',
      name: '자동 생성 결과',
      audioUrl: '/mock/manual_audio.mp3',
      script:
        'Good morning everyone. Today we will discuss the latest trends in artificial intelligence.',
      scores: {
        overall: 85,
        similarity: 88,
        mos: 4.0,
        wer: 94,
      },
      aiReview: '전반적으로 우수한 품질입니다. 약간의 억양 차이가 있지만 실용적인 수준입니다.',
    },
  ],
};
