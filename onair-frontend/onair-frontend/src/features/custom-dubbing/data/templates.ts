import type { WorkflowTemplate } from '../types/template.types';
import { createTemplateMetadata } from '../utils/templateUtils';

/**
 * Built-in workflow templates
 */

// Template 1: Audio Separation (음원분리)
export const audioSeparationTemplate: WorkflowTemplate = {
  metadata: createTemplateMetadata(
    '음원 분리',
    '오디오에서 배경음악과 노이즈를 제거하여 깨끗한 음성만 추출합니다.',
    [],
    {
      id: 'tmpl_audio_separation',
      category: 'basic',
      difficulty: 'beginner',
      tags: ['음원분리', '전처리'],
      estimatedTime: 10,
      nodeCount: 3,
    }
  ),
  nodes: [
    {
      id: 'node-1',
      type: 'ai-agent',
      position: { x: 120, y: 240 },
      data: {
        label: '오디오 입력',
        agentType: 'audio_input',
        category: 'input',
        status: 'idle',
      },
    },
    {
      id: 'node-2',
      type: 'ai-agent',
      position: { x: 360, y: 240 },
      data: {
        label: '음원 분리',
        agentType: 'seperate',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-3',
      type: 'ai-agent',
      position: { x: 600, y: 240 },
      data: {
        label: '오디오 내보내기',
        agentType: 'audio_output',
        category: 'output',
        status: 'idle',
      },
    },
  ],
  edges: [
    { id: 'e1-2', source: 'node-1', target: 'node-2', sourceHandle: 'audio_out', targetHandle: 'audio_in' },
    { id: 'e2-3', source: 'node-2', target: 'node-3', sourceHandle: 'clean_audio_out', targetHandle: 'audio_in' },
  ],
};

// Template 2: STT (음성-텍스트 변환)
export const sttTemplate: WorkflowTemplate = {
  metadata: createTemplateMetadata(
    '음성-텍스트 변환',
    '오디오를 텍스트로 변환하여 스크립트를 추출합니다.',
    [],
    {
      id: 'tmpl_stt',
      category: 'basic',
      difficulty: 'beginner',
      tags: ['STT', '전처리', '텍스트'],
      estimatedTime: 15,
      nodeCount: 4,
    }
  ),
  nodes: [
    {
      id: 'node-1',
      type: 'ai-agent',
      position: { x: 120, y: 240 },
      data: {
        label: '오디오 입력',
        agentType: 'audio_input',
        category: 'input',
        status: 'idle',
      },
    },
    {
      id: 'node-2',
      type: 'ai-agent',
      position: { x: 360, y: 240 },
      data: {
        label: '음원 분리',
        agentType: 'seperate',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-3',
      type: 'ai-agent',
      position: { x: 600, y: 240 },
      data: {
        label: '음성-텍스트 변환',
        agentType: 'stt',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-4',
      type: 'ai-agent',
      position: { x: 840, y: 240 },
      data: {
        label: '텍스트 내보내기',
        agentType: 'text_output',
        category: 'output',
        status: 'idle',
      },
    },
  ],
  edges: [
    { id: 'e1-2', source: 'node-1', target: 'node-2', sourceHandle: 'audio_out', targetHandle: 'audio_in' },
    { id: 'e2-3', source: 'node-2', target: 'node-3', sourceHandle: 'clean_audio_out', targetHandle: 'audio_in' },
    { id: 'e3-4', source: 'node-3', target: 'node-4', sourceHandle: 'transcription_out', targetHandle: 'text_in' },
  ],
};

// Template 3: Translation (번역)
export const translationTemplate: WorkflowTemplate = {
  metadata: createTemplateMetadata(
    '번역',
    '음성을 텍스트로 변환하고 번역하여 다른 언어의 텍스트를 생성합니다.',
    [],
    {
      id: 'tmpl_translation',
      category: 'basic',
      difficulty: 'beginner',
      tags: ['번역', 'STT', '텍스트'],
      estimatedTime: 20,
      nodeCount: 5,
    }
  ),
  nodes: [
    {
      id: 'node-1',
      type: 'ai-agent',
      position: { x: 120, y: 240 },
      data: {
        label: '오디오 입력',
        agentType: 'audio_input',
        category: 'input',
        status: 'idle',
      },
    },
    {
      id: 'node-2',
      type: 'ai-agent',
      position: { x: 360, y: 240 },
      data: {
        label: '음원 분리',
        agentType: 'seperate',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-3',
      type: 'ai-agent',
      position: { x: 600, y: 240 },
      data: {
        label: '음성-텍스트 변환',
        agentType: 'stt',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-4',
      type: 'ai-agent',
      position: { x: 840, y: 240 },
      data: {
        label: '번역 에이전트',
        agentType: 'trans',
        category: 'generation',
        status: 'idle',
      },
    },
    {
      id: 'node-5',
      type: 'ai-agent',
      position: { x: 1080, y: 240 },
      data: {
        label: '텍스트 내보내기',
        agentType: 'text_output',
        category: 'output',
        status: 'idle',
      },
    },
  ],
  edges: [
    { id: 'e1-2', source: 'node-1', target: 'node-2', sourceHandle: 'audio_out', targetHandle: 'audio_in' },
    { id: 'e2-3', source: 'node-2', target: 'node-3', sourceHandle: 'clean_audio_out', targetHandle: 'audio_in' },
    { id: 'e3-4', source: 'node-3', target: 'node-4', sourceHandle: 'transcription_out', targetHandle: 'text_in' },
    { id: 'e4-5', source: 'node-4', target: 'node-5', sourceHandle: 'translations_out', targetHandle: 'text_in' },
  ],
};

// Template 4: Dubbing (더빙)
export const dubbingTemplate: WorkflowTemplate = {
  metadata: createTemplateMetadata(
    '더빙',
    '음성을 텍스트로 변환하고 번역한 뒤 새로운 음성으로 합성하는 기본 더빙 파이프라인입니다.',
    [],
    {
      id: 'tmpl_dubbing',
      category: 'basic',
      difficulty: 'beginner',
      tags: ['더빙', 'TTS', '번역'],
      estimatedTime: 25,
      nodeCount: 7,
    }
  ),
  nodes: [
    {
      id: 'node-1',
      type: 'ai-agent',
      position: { x: 120, y: 240 },
      data: {
        label: '오디오 입력',
        agentType: 'audio_input',
        category: 'input',
        status: 'idle',
      },
    },
    {
      id: 'node-2',
      type: 'ai-agent',
      position: { x: 360, y: 240 },
      data: {
        label: '음원 분리',
        agentType: 'seperate',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-3',
      type: 'ai-agent',
      position: { x: 600, y: 240 },
      data: {
        label: '음성-텍스트 변환',
        agentType: 'stt',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-4',
      type: 'ai-agent',
      position: { x: 840, y: 180 },
      data: {
        label: '번역 에이전트',
        agentType: 'trans',
        category: 'generation',
        status: 'idle',
      },
    },
    {
      id: 'node-5',
      type: 'ai-agent',
      position: { x: 840, y: 300 },
      data: {
        label: '운율 추출',
        agentType: 'prosody',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-6',
      type: 'ai-agent',
      position: { x: 1080, y: 240 },
      data: {
        label: '음성 합성',
        agentType: 'tts',
        category: 'generation',
        status: 'idle',
      },
    },
    {
      id: 'node-7',
      type: 'ai-agent',
      position: { x: 1320, y: 240 },
      data: {
        label: '오디오 내보내기',
        agentType: 'audio_output',
        category: 'output',
        status: 'idle',
      },
    },
  ],
  edges: [
    { id: 'e1-2', source: 'node-1', target: 'node-2', sourceHandle: 'audio_out', targetHandle: 'audio_in' },
    { id: 'e2-3', source: 'node-2', target: 'node-3', sourceHandle: 'clean_audio_out', targetHandle: 'audio_in' },
    { id: 'e3-4', source: 'node-3', target: 'node-4', sourceHandle: 'transcription_out', targetHandle: 'text_in' },
    { id: 'e2-5', source: 'node-2', target: 'node-5', sourceHandle: 'clean_audio_out', targetHandle: 'audio_in' },
    { id: 'e4-6', source: 'node-4', target: 'node-6', sourceHandle: 'translations_out', targetHandle: 'text_in' },
    { id: 'e5-6', source: 'node-5', target: 'node-6', sourceHandle: 'prosody_out', targetHandle: 'prosody_in' },
    { id: 'e6-7', source: 'node-6', target: 'node-7', sourceHandle: 'audio_out', targetHandle: 'audio_in' },
  ],
};

// Template 5: Standard (스탠다드 - 전체 기본 플로우)
export const standardTemplate: WorkflowTemplate = {
  metadata: createTemplateMetadata(
    '기본 더빙 워크플로우',
    '음성을 텍스트로 변환하고 번역한 뒤 더빙 음성을 생성하는 기본적인 파이프라인입니다.',
    [],
    {
      id: 'tmpl_basic_dubbing',
      category: 'basic',
      difficulty: 'beginner',
      tags: ['기본', '더빙', '번역', 'STT', 'TTS'],
      estimatedTime: 30,
      nodeCount: 10,
    }
  ),
  nodes: [
    {
      id: 'node-1',
      type: 'ai-agent',
      position: { x: 120, y: 240 },
      data: {
        label: '오디오 입력',
        agentType: 'audio_input',
        category: 'input',
        status: 'idle',
      },
    },
    {
      id: 'node-2',
      type: 'ai-agent',
      position: { x: 360, y: 240 },
      data: {
        label: '음원 분리',
        agentType: 'seperate',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-3',
      type: 'ai-agent',
      position: { x: 600, y: 180 },
      data: {
        label: '음성-텍스트 변환',
        agentType: 'stt',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-4',
      type: 'ai-agent',
      position: { x: 840, y: 180 },
      data: {
        label: '번역 에이전트',
        agentType: 'trans',
        category: 'generation',
        status: 'idle',
      },
    },
    {
      id: 'node-5',
      type: 'ai-agent',
      position: { x: 840, y: 300 },
      data: {
        label: '운율 추출',
        agentType: 'prosody',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-6',
      type: 'ai-agent',
      position: { x: 1080, y: 240 },
      data: {
        label: '음성 합성',
        agentType: 'tts',
        category: 'generation',
        status: 'idle',
      },
    },
    {
      id: 'node-7',
      type: 'ai-agent',
      position: { x: 1340, y: 160 },
      data: {
        label: '품질 평가',
        agentType: 'quality',
        category: 'evaluation',
        status: 'idle',
      },
    },
    {
      id: 'node-8',
      type: 'ai-agent',
      position: { x: 1340, y: 320 },
      data: {
        label: '유사도 평가',
        agentType: 'similarity',
        category: 'evaluation',
        status: 'idle',
      },
    },
    {
      id: 'node-9',
      type: 'ai-agent',
      position: { x: 1080, y: 420 },
      data: {
        label: '텍스트 내보내기',
        agentType: 'text_output',
        category: 'output',
        status: 'idle',
      },
    },
    {
      id: 'node-10',
      type: 'ai-agent',
      position: { x: 1580, y: 240 },
      data: {
        label: '오디오 내보내기',
        agentType: 'audio_output',
        category: 'output',
        status: 'idle',
      },
    },
  ],
  edges: [
    { id: 'e1-2', source: 'node-1', target: 'node-2', sourceHandle: 'audio_out', targetHandle: 'audio_in' },
    { id: 'e2-3', source: 'node-2', target: 'node-3', sourceHandle: 'clean_audio_out', targetHandle: 'audio_in' },
    { id: 'e3-4', source: 'node-3', target: 'node-4', sourceHandle: 'transcription_out', targetHandle: 'text_in' },
    { id: 'e2-5', source: 'node-2', target: 'node-5', sourceHandle: 'clean_audio_out', targetHandle: 'audio_in' },
    { id: 'e4-6', source: 'node-4', target: 'node-6', sourceHandle: 'translations_out', targetHandle: 'text_in' },
    { id: 'e5-6', source: 'node-5', target: 'node-6', sourceHandle: 'prosody_out', targetHandle: 'prosody_in' },
    { id: 'e6-7', source: 'node-6', target: 'node-7', sourceHandle: 'audio_out', targetHandle: 'audio_in' },
    { id: 'e6-8', source: 'node-6', target: 'node-8', sourceHandle: 'audio_out', targetHandle: 'generated_audio_in' },
    { id: 'e3-9', source: 'node-3', target: 'node-9', sourceHandle: 'transcription_out', targetHandle: 'text_in' },
    { id: 'e4-9', source: 'node-4', target: 'node-9', sourceHandle: 'translations_out', targetHandle: 'text_in' },
    { id: 'e2-10', source: 'node-2', target: 'node-10', sourceHandle: 'clean_audio_out', targetHandle: 'audio_in' },
  ],
};

// Template 6: Quality (퀄리티)
export const qualityTemplate: WorkflowTemplate = {
  metadata: createTemplateMetadata(
    '품질 평가',
    '더빙 음성의 품질을 평가하여 MOS와 WER 점수를 확인합니다.',
    [],
    {
      id: 'tmpl_quality',
      category: 'quality',
      difficulty: 'intermediate',
      tags: ['품질', '평가', 'MOS', 'WER'],
      estimatedTime: 35,
      nodeCount: 8,
    }
  ),
  nodes: [
    {
      id: 'node-1',
      type: 'ai-agent',
      position: { x: 120, y: 240 },
      data: {
        label: '오디오 입력',
        agentType: 'audio_input',
        category: 'input',
        status: 'idle',
      },
    },
    {
      id: 'node-2',
      type: 'ai-agent',
      position: { x: 360, y: 240 },
      data: {
        label: '음원 분리',
        agentType: 'seperate',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-3',
      type: 'ai-agent',
      position: { x: 600, y: 240 },
      data: {
        label: '음성-텍스트 변환',
        agentType: 'stt',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-4',
      type: 'ai-agent',
      position: { x: 840, y: 180 },
      data: {
        label: '번역 에이전트',
        agentType: 'trans',
        category: 'generation',
        status: 'idle',
      },
    },
    {
      id: 'node-5',
      type: 'ai-agent',
      position: { x: 840, y: 300 },
      data: {
        label: '운율 추출',
        agentType: 'prosody',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-6',
      type: 'ai-agent',
      position: { x: 1080, y: 240 },
      data: {
        label: '음성 합성',
        agentType: 'tts',
        category: 'generation',
        status: 'idle',
      },
    },
    {
      id: 'node-7',
      type: 'ai-agent',
      position: { x: 1320, y: 240 },
      data: {
        label: '품질 평가',
        agentType: 'quality',
        category: 'evaluation',
        status: 'idle',
      },
    },
    {
      id: 'node-8',
      type: 'ai-agent',
      position: { x: 1560, y: 240 },
      data: {
        label: '오디오 내보내기',
        agentType: 'audio_output',
        category: 'output',
        status: 'idle',
      },
    },
  ],
  edges: [
    { id: 'e1-2', source: 'node-1', target: 'node-2', sourceHandle: 'audio_out', targetHandle: 'audio_in' },
    { id: 'e2-3', source: 'node-2', target: 'node-3', sourceHandle: 'clean_audio_out', targetHandle: 'audio_in' },
    { id: 'e3-4', source: 'node-3', target: 'node-4', sourceHandle: 'transcription_out', targetHandle: 'text_in' },
    { id: 'e2-5', source: 'node-2', target: 'node-5', sourceHandle: 'clean_audio_out', targetHandle: 'audio_in' },
    { id: 'e4-6', source: 'node-4', target: 'node-6', sourceHandle: 'translations_out', targetHandle: 'text_in' },
    { id: 'e5-6', source: 'node-5', target: 'node-6', sourceHandle: 'prosody_out', targetHandle: 'prosody_in' },
    { id: 'e6-7', source: 'node-6', target: 'node-7', sourceHandle: 'audio_out', targetHandle: 'audio_in' },
    { id: 'e6-8', source: 'node-6', target: 'node-8', sourceHandle: 'audio_out', targetHandle: 'audio_in' },
  ],
};

// Template 7: Similarity (유사도)
export const similarityTemplate: WorkflowTemplate = {
  metadata: createTemplateMetadata(
    '유사도 평가',
    '생성된 더빙 음성이 원본 음성과 얼마나 유사한지 평가합니다.',
    [],
    {
      id: 'tmpl_similarity',
      category: 'quality',
      difficulty: 'intermediate',
      tags: ['유사도', '평가', '더빙'],
      estimatedTime: 35,
      nodeCount: 8,
    }
  ),
  nodes: [
    {
      id: 'node-1',
      type: 'ai-agent',
      position: { x: 120, y: 240 },
      data: {
        label: '오디오 입력',
        agentType: 'audio_input',
        category: 'input',
        status: 'idle',
      },
    },
    {
      id: 'node-2',
      type: 'ai-agent',
      position: { x: 360, y: 240 },
      data: {
        label: '음원 분리',
        agentType: 'seperate',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-3',
      type: 'ai-agent',
      position: { x: 600, y: 240 },
      data: {
        label: '음성-텍스트 변환',
        agentType: 'stt',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-4',
      type: 'ai-agent',
      position: { x: 840, y: 180 },
      data: {
        label: '번역 에이전트',
        agentType: 'trans',
        category: 'generation',
        status: 'idle',
      },
    },
    {
      id: 'node-5',
      type: 'ai-agent',
      position: { x: 840, y: 300 },
      data: {
        label: '운율 추출',
        agentType: 'prosody',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-6',
      type: 'ai-agent',
      position: { x: 1080, y: 240 },
      data: {
        label: '음성 합성',
        agentType: 'tts',
        category: 'generation',
        status: 'idle',
      },
    },
    {
      id: 'node-7',
      type: 'ai-agent',
      position: { x: 1320, y: 240 },
      data: {
        label: '유사도 평가',
        agentType: 'similarity',
        category: 'evaluation',
        status: 'idle',
      },
    },
    {
      id: 'node-8',
      type: 'ai-agent',
      position: { x: 1560, y: 240 },
      data: {
        label: '오디오 내보내기',
        agentType: 'audio_output',
        category: 'output',
        status: 'idle',
      },
    },
  ],
  edges: [
    { id: 'e1-2', source: 'node-1', target: 'node-2', sourceHandle: 'audio_out', targetHandle: 'audio_in' },
    { id: 'e2-3', source: 'node-2', target: 'node-3', sourceHandle: 'clean_audio_out', targetHandle: 'audio_in' },
    { id: 'e3-4', source: 'node-3', target: 'node-4', sourceHandle: 'transcription_out', targetHandle: 'text_in' },
    { id: 'e2-5', source: 'node-2', target: 'node-5', sourceHandle: 'clean_audio_out', targetHandle: 'audio_in' },
    { id: 'e4-6', source: 'node-4', target: 'node-6', sourceHandle: 'translations_out', targetHandle: 'text_in' },
    { id: 'e5-6', source: 'node-5', target: 'node-6', sourceHandle: 'prosody_out', targetHandle: 'prosody_in' },
    { id: 'e6-7', source: 'node-6', target: 'node-7', sourceHandle: 'audio_out', targetHandle: 'generated_audio_in' },
    { id: 'e6-8', source: 'node-6', target: 'node-8', sourceHandle: 'audio_out', targetHandle: 'audio_in' },
  ],
};

// Template 2: Quality Analysis Dubbing (기존 템플릿 - 제거 예정)
export const qualityAnalysisDubbingTemplate: WorkflowTemplate = {
  metadata: createTemplateMetadata(
    '품질 분석 더빙 워크플로우',
    '기본 더빙에 품질 및 유사도 평가 단계를 추가하여 생성된 음성의 품질을 점검합니다.',
    [],
    {
      id: 'tmpl_quality_analysis',
      category: 'quality',
      difficulty: 'intermediate',
      tags: ['품질', '평가', 'MOS', 'WER', '더빙'],
      estimatedTime: 45,
      nodeCount: 9,
    }
  ),
  nodes: [
    {
      id: 'node-1',
      type: 'ai-agent',
      position: { x: 120, y: 260 },
      data: {
        label: '오디오 입력',
        agentType: 'audio_input',
        category: 'input',
        status: 'idle',
      },
    },
    {
      id: 'node-2',
      type: 'ai-agent',
      position: { x: 360, y: 260 },
      data: {
        label: '음원 분리',
        agentType: 'seperate',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-3',
      type: 'ai-agent',
      position: { x: 600, y: 220 },
      data: {
        label: '음성-텍스트 변환',
        agentType: 'stt',
        category: 'preprocessing',
        status: 'idle',
      },
    },
    {
      id: 'node-4',
      type: 'ai-agent',
      position: { x: 840, y: 220 },
      data: {
        label: '번역 에이전트',
        agentType: 'trans',
        category: 'generation',
        status: 'idle',
      },
    },
    {
      id: 'node-5',
      type: 'ai-agent',
      position: { x: 1080, y: 280 },
      data: {
        label: '음성 합성',
        agentType: 'tts',
        category: 'generation',
        status: 'idle',
      },
    },
    {
      id: 'node-6',
      type: 'ai-agent',
      position: { x: 1340, y: 180 },
      data: {
        label: '품질 평가',
        agentType: 'quality',
        category: 'evaluation',
        status: 'idle',
      },
    },
    {
      id: 'node-7',
      type: 'ai-agent',
      position: { x: 1340, y: 360 },
      data: {
        label: '유사도 평가',
        agentType: 'similarity',
        category: 'evaluation',
        status: 'idle',
      },
    },
    {
      id: 'node-8',
      type: 'ai-agent',
      position: { x: 1080, y: 460 },
      data: {
        label: '텍스트 내보내기',
        agentType: 'text_output',
        category: 'output',
        status: 'idle',
      },
    },
    {
      id: 'node-9',
      type: 'ai-agent',
      position: { x: 1580, y: 280 },
      data: {
        label: '오디오 내보내기',
        agentType: 'audio_output',
        category: 'output',
        status: 'idle',
      },
    },
  ],
  edges: [
    { id: 'qe1-2', source: 'node-1', target: 'node-2', sourceHandle: 'audio_out', targetHandle: 'audio_in' },
    { id: 'qe2-3', source: 'node-2', target: 'node-3', sourceHandle: 'clean_audio_out', targetHandle: 'audio_in' },
    { id: 'qe3-4', source: 'node-3', target: 'node-4', sourceHandle: 'transcription_out', targetHandle: 'text_in' },
    { id: 'qe4-5', source: 'node-4', target: 'node-5', sourceHandle: 'translations_out', targetHandle: 'text_in' },
    { id: 'qe5-6', source: 'node-5', target: 'node-6', sourceHandle: 'audio_out', targetHandle: 'audio_in' },
    { id: 'qe5-7', source: 'node-5', target: 'node-7', sourceHandle: 'audio_out', targetHandle: 'audio_in' },
    { id: 'qe3-8', source: 'node-3', target: 'node-8', sourceHandle: 'transcription_out', targetHandle: 'text_in' },
    { id: 'qe4-8', source: 'node-4', target: 'node-8', sourceHandle: 'translations_out', targetHandle: 'text_in' },
    { id: 'qe2-9', source: 'node-2', target: 'node-9', sourceHandle: 'clean_audio_out', targetHandle: 'audio_in' },
  ],
};

// Template 3: Multi-Translation Comparison
export const multiTranslationComparisonTemplate: WorkflowTemplate = {
  metadata: createTemplateMetadata(
    '다중 번역 비교 워크플로우',
    '여러 번역 후보를 각각 음성으로 합성하고, 품질과 유사도를 비교하여 최적의 더빙을 선택합니다.',
    [],
    {
      id: 'tmpl_multi_translation',
      category: 'comparison',
      difficulty: 'advanced',
      tags: ['번역', '비교', '다중', '품질', '유사도'],
      estimatedTime: 90,
      nodeCount: 13
    }
  ),
  nodes: [
    {
      id: 'node-1',
      type: 'ai-agent',
      position: { x: 100, y: 300 },
      data: {
        label: '오디오 입력',
        agentType: 'audio_input',
        category: 'input',
        status: 'idle'
      }
    },
    {
      id: 'node-2',
      type: 'ai-agent',
      position: { x: 300, y: 300 },
      data: {
        label: '음원 분리',
        agentType: 'seperate',
        category: 'preprocessing',
        status: 'idle'
      }
    },
    {
      id: 'node-3',
      type: 'ai-agent',
      position: { x: 500, y: 250 },
      data: {
        label: 'STT',
        agentType: 'stt',
        category: 'preprocessing',
        status: 'idle'
      }
    },
    {
      id: 'node-4',
      type: 'ai-agent',
      position: { x: 500, y: 350 },
      data: {
        label: '운율 분석',
        agentType: 'prosody',
        category: 'preprocessing',
        status: 'idle'
      }
    },
    {
      id: 'node-5',
      type: 'ai-agent',
      position: { x: 700, y: 250 },
      data: {
        label: '번역 에이전트',
        agentType: 'trans',
        category: 'generation',
        status: 'idle',
        config: {
          candidateCount: 3,
          style: 'natural'
        }
      }
    },
    // TTS for candidate 1
    {
      id: 'node-6',
      type: 'ai-agent',
      position: { x: 950, y: 150 },
      data: {
        label: 'TTS 후보 1',
        agentType: 'tts',
        category: 'generation',
        status: 'idle'
      }
    },
    // TTS for candidate 2
    {
      id: 'node-7',
      type: 'ai-agent',
      position: { x: 950, y: 250 },
      data: {
        label: 'TTS 후보 2',
        agentType: 'tts',
        category: 'generation',
        status: 'idle'
      }
    },
    // TTS for candidate 3
    {
      id: 'node-8',
      type: 'ai-agent',
      position: { x: 950, y: 350 },
      data: {
        label: 'TTS 후보 3',
        agentType: 'tts',
        category: 'generation',
        status: 'idle'
      }
    },
    // Quality evaluation for each
    {
      id: 'node-9',
      type: 'ai-agent',
      position: { x: 1200, y: 200 },
      data: {
        label: '품질 평가 1',
        agentType: 'quality',
        category: 'evaluation',
        status: 'idle'
      }
    },
    {
      id: 'node-10',
      type: 'ai-agent',
      position: { x: 1200, y: 300 },
      data: {
        label: '품질 평가 2',
        agentType: 'quality',
        category: 'evaluation',
        status: 'idle'
      }
    },
    {
      id: 'node-11',
      type: 'ai-agent',
      position: { x: 1200, y: 400 },
      data: {
        label: '품질 평가 3',
        agentType: 'quality',
        category: 'evaluation',
        status: 'idle'
      }
    },
    // Final report
    {
      id: 'node-12',
      type: 'ai-agent',
      position: { x: 1450, y: 300 },
      data: {
        label: '비교 리포트',
        agentType: 'report-output',
        category: 'output',
        status: 'idle'
      }
    },
    // Note
    {
      id: 'note-1',
      type: 'sticky-note',
      position: { x: 900, y: 50 },
      data: {
        text: '각 번역 후보를 개별적으로 TTS 처리하여 품질을 비교합니다.'
      }
    }
  ],
  edges: [
    { id: 'e1-2', source: 'node-1', target: 'node-2' },
    { id: 'e2-3', source: 'node-2', target: 'node-3' },
    { id: 'e2-4', source: 'node-2', target: 'node-4' },
    { id: 'e3-5', source: 'node-3', target: 'node-5' },
    // Translation to TTS nodes
    { id: 'e5-6', source: 'node-5', target: 'node-6' },
    { id: 'e5-7', source: 'node-5', target: 'node-7' },
    { id: 'e5-8', source: 'node-5', target: 'node-8' },
    // Prosody to TTS nodes
    { id: 'e4-6', source: 'node-4', target: 'node-6' },
    { id: 'e4-7', source: 'node-4', target: 'node-7' },
    { id: 'e4-8', source: 'node-4', target: 'node-8' },
    // TTS to quality evaluation
    { id: 'e6-9', source: 'node-6', target: 'node-9' },
    { id: 'e7-10', source: 'node-7', target: 'node-10' },
    { id: 'e8-11', source: 'node-8', target: 'node-11' },
    // Quality scores to report
    { id: 'e9-12', source: 'node-9', target: 'node-12' },
    { id: 'e10-12', source: 'node-10', target: 'node-12' },
    { id: 'e11-12', source: 'node-11', target: 'node-12' }
  ]
};

// Template 4: Advanced Prosody Analysis
export const advancedProsodyAnalysisTemplate: WorkflowTemplate = {
  metadata: createTemplateMetadata(
    '고급 운율 분석 워크플로우',
    '원본 음성의 운율을 정밀하게 분석하고, 생성된 더빙의 운율 유사도까지 평가하는 고급 워크플로우입니다.',
    [],
    {
      id: 'tmpl_advanced_prosody',
      category: 'advanced',
      difficulty: 'advanced',
      tags: ['운율', '유사도', '고급', '품질', '분석'],
      estimatedTime: 60,
      nodeCount: 10
    }
  ),
  nodes: [
    {
      id: 'node-1',
      type: 'ai-agent',
      position: { x: 100, y: 300 },
      data: {
        label: '오디오 입력',
        agentType: 'audio_input',
        category: 'input',
        status: 'idle'
      }
    },
    {
      id: 'node-2',
      type: 'ai-agent',
      position: { x: 300, y: 300 },
      data: {
        label: '음원 분리',
        agentType: 'seperate',
        category: 'preprocessing',
        status: 'idle'
      }
    },
    {
      id: 'node-3',
      type: 'ai-agent',
      position: { x: 500, y: 250 },
      data: {
        label: 'STT',
        agentType: 'stt',
        category: 'preprocessing',
        status: 'idle'
      }
    },
    {
      id: 'node-4',
      type: 'ai-agent',
      position: { x: 500, y: 350 },
      data: {
        label: '운율 추출',
        agentType: 'prosody',
        category: 'preprocessing',
        status: 'idle'
      }
    },
    {
      id: 'node-5',
      type: 'ai-agent',
      position: { x: 750, y: 250 },
      data: {
        label: '번역',
        agentType: 'trans',
        category: 'generation',
        status: 'idle'
      }
    },
    {
      id: 'node-6',
      type: 'ai-agent',
      position: { x: 1000, y: 300 },
      data: {
        label: '음성 합성',
        agentType: 'tts',
        category: 'generation',
        status: 'idle'
      }
    },
    {
      id: 'node-7',
      type: 'ai-agent',
      position: { x: 1250, y: 200 },
      data: {
        label: '유사도 평가',
        agentType: 'similarity',
        category: 'evaluation',
        status: 'idle'
      }
    },
    {
      id: 'node-8',
      type: 'ai-agent',
      position: { x: 1250, y: 300 },
      data: {
        label: '품질 평가',
        agentType: 'quality',
        category: 'evaluation',
        status: 'idle'
      }
    },
    {
      id: 'node-9',
      type: 'ai-agent',
      position: { x: 1500, y: 250 },
      data: {
        label: '종합 리포트',
        agentType: 'report-output',
        category: 'output',
        status: 'idle'
      }
    },
    {
      id: 'node-10',
      type: 'ai-agent',
      position: { x: 1500, y: 350 },
      data: {
        label: '오디오 내보내기',
        agentType: 'audio_output',
        category: 'output',
        status: 'idle'
      }
    }
  ],
  edges: [
    { id: 'e1-2', source: 'node-1', target: 'node-2' },
    { id: 'e2-3', source: 'node-2', target: 'node-3' },
    { id: 'e2-4', source: 'node-2', target: 'node-4' },
    { id: 'e3-5', source: 'node-3', target: 'node-5' },
    { id: 'e5-6', source: 'node-5', target: 'node-6' },
    { id: 'e4-6', source: 'node-4', target: 'node-6' },
    // Similarity evaluation
    { id: 'e4-7', source: 'node-4', target: 'node-7' }, // Original prosody
    { id: 'e6-7', source: 'node-6', target: 'node-7' }, // Generated audio
    // Quality evaluation
    { id: 'e6-8', source: 'node-6', target: 'node-8' },
    { id: 'e3-8', source: 'node-3', target: 'node-8' }, // Reference text
    // Outputs
    { id: 'e7-9', source: 'node-7', target: 'node-9' },
    { id: 'e8-9', source: 'node-8', target: 'node-9' },
    { id: 'e6-10', source: 'node-6', target: 'node-10' }
  ]
};

/**
 * All built-in templates
 */
export const builtInTemplates: WorkflowTemplate[] = [
  audioSeparationTemplate,  // 1. 음원분리
  sttTemplate,              // 2. STT
  translationTemplate,      // 3. 번역
  dubbingTemplate,          // 4. 더빙
  standardTemplate,         // 5. 스탠다드
  qualityTemplate,         // 6. 퀄리티
  similarityTemplate,       // 7. 유사도
];

/**
 * Get template by ID
 */
export function getTemplateById(id: string): WorkflowTemplate | undefined {
  return builtInTemplates.find(t => t.metadata.id === id);
}

/**
 * Get templates by category
 */
export function getTemplatesByCategory(category: string): WorkflowTemplate[] {
  return builtInTemplates.filter(t => t.metadata.category === category);
}

/**
 * Get templates by difficulty
 */
export function getTemplatesByDifficulty(difficulty: string): WorkflowTemplate[] {
  return builtInTemplates.filter(t => t.metadata.difficulty === difficulty);
}
