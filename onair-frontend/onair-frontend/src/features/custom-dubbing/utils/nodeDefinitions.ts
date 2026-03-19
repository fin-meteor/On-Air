import type { NodeLibraryItem, AIAgentType, PortDefinition } from '../types/workflow.types';

// AI Agent Node Definitions
export const aiAgentNodes: Record<string, NodeLibraryItem[]> = {
  입력: [
    {
      type: 'audio_input',
      label: '오디오 입력',
      icon: 'mic',
      category: 'input',
      description: '로컬 컴퓨터에서 오디오 또는 비디오 파일을 불러오는 시작 노드입니다. 지원 형식: mp3, wav, mp4, mov.',
      inputs: [],
      outputs: [
        {
          id: 'audio_out',
          type: 'audio',
          required: true,
          description: '원본 오디오 데이터',
          label: '오디오',
          position: 'right',
          maxConnections: undefined,
          compatibleTypes: ['audio']
        }
      ]
    }
  ],
  전처리: [
    {
      type: 'seperate',
      label: '음원 분리',
      icon: 'wand2',
      category: 'preprocessing',
      description: '오디오에서 배경음악(Demucs)과 잔존 노이즈(CRISP)를 제거하여 깨끗한 목소리만 추출합니다.',
      inputs: [
        {
          id: 'audio_in',
          type: 'audio',
          required: true,
          description: '원본 오디오',
          label: '원본 오디오',
          position: 'left',
          maxConnections: 1,
          compatibleTypes: ['audio']
        }
      ],
      outputs: [
        {
          id: 'clean_audio_out',
          type: 'audio',
          required: true,
          description: '배경음악과 노이즈가 제거된 깨끗한 음성',
          label: '깨끗한 음성',
          position: 'right',
          maxConnections: undefined,
          compatibleTypes: ['audio']
        }
      ]
    },
    {
      type: 'stt',
      label: '음성-텍스트 변환',
      icon: 'type',
      category: 'preprocessing',
      description: '깨끗한 음성을 텍스트 스크립트로 변환합니다.',
      inputs: [
        {
          id: 'audio_in',
          type: 'audio',
          required: true,
          description: '변환할 음성 데이터',
          label: '음성',
          position: 'left',
          maxConnections: 1,
          compatibleTypes: ['audio']
        }
      ],
      outputs: [
        {
          id: 'transcription_out',
          type: 'text',
          required: true,
          description: '변환된 텍스트와 타임스탬프',
          label: '텍스트',
          position: 'right',
          maxConnections: undefined,
          compatibleTypes: ['text']
        }
      ]
    },
    {
      type: 'prosody',
      label: '운율 추출',
      icon: 'volume2',
      category: 'preprocessing',
      description: '원본 음성의 운율(리듬, 억양, 속도)을 분석하여 데이터로 추출합니다.',
      hidden: false,
      inputs: [
        {
          id: 'audio_in',
          type: 'audio',
          required: true,
          description: '분석할 음성 데이터',
          label: '음성',
          position: 'left',
          maxConnections: 1,
          compatibleTypes: ['audio']
        }
      ],
      outputs: [
        {
          id: 'prosody_out',
          type: 'prosody',
          required: true,
          description: '추출된 운율 정보 (Pause, Speaking rate, Pitch, Energy)',
          label: '운율 데이터',
          position: 'right',
          maxConnections: undefined,
          compatibleTypes: ['prosody', 'metadata']
        }
      ]
    }
  ],
  생성: [
    {
      type: 'trans',
      label: '번역 에이전트',
      icon: 'languages',
      category: 'generation',
      description: '입력된 텍스트를 지정된 언어로 번역합니다. 다양한 모델과 스타일을 선택하여 번역의 뉘앙스를 조절할 수 있습니다.',
      inputs: [
        {
          id: 'text_in',
          type: 'text',
          required: true,
          description: '번역할 원본 텍스트',
          label: '원본 텍스트',
          position: 'left',
          maxConnections: 1,
          compatibleTypes: ['text']
        }
      ],
      outputs: [
        {
          id: 'translations_out',
          type: 'translation-candidates',
          required: true,
          description: '다중 번역 후보 (Literal, Natural, Concise)',
          label: '번역 후보들',
          position: 'right',
          maxConnections: undefined,
          compatibleTypes: ['translation-candidates', 'text']
        }
      ]
    },
    {
      type: 'tts',
      label: '음성 합성',
      icon: 'volume2',
      category: 'generation',
      description: '텍스트와 운율 정보를 바탕으로 실제 더빙 음성을 생성합니다.',
      inputs: [
        {
          id: 'text_in',
          type: 'text',
          required: true,
          description: '합성할 텍스트',
          label: '텍스트',
          position: 'left',
          maxConnections: 1,
          compatibleTypes: ['text', 'translation-candidates']
        },
        {
          id: 'prosody_in',
          type: 'prosody',
          required: false,
          description: '적용할 운율 정보',
          label: '운율 정보',
          position: 'left',
          maxConnections: 1,
          compatibleTypes: ['prosody', 'metadata']
        }
      ],
      outputs: [
        {
          id: 'audio_out',
          type: 'audio',
          required: true,
          description: '생성된 더빙 음성',
          label: '더빙 음성',
          position: 'right',
          maxConnections: undefined,
          compatibleTypes: ['audio']
        }
      ]
    }
  ],
  평가: [
    {
      type: 'similarity',
      label: '유사도 평가',
      icon: 'barchart3',
      category: 'evaluation',
      description: '생성된 더빙 음성이 기준 더빙과 얼마나 유사한지 오디오 기반으로 평가합니다.',
      inputs: [
        {
          id: 'generated_audio_in',
          type: 'audio',
          required: true,
          description: '비교할 더빙 음성',
          label: '더빙 음성',
          position: 'left',
          maxConnections: 1,
          compatibleTypes: ['audio']
        },
        {
          id: 'reference_audio_in',
          type: 'audio',
          required: false,
          description: '원본 음성 (선택사항)',
          label: '원본 음성',
          position: 'left',
          maxConnections: 1,
          compatibleTypes: ['audio']
        }
      ],
      outputs: [
        {
          id: 'similarity_score_out',
          type: 'similarity-score',
          required: true,
          description: '유사도 점수 (0-1)',
          label: '유사도 점수',
          position: 'right',
          maxConnections: undefined,
          compatibleTypes: ['similarity-score', 'score']
        }
      ]
    },
    {
      type: 'quality',
      label: '품질 평가',
      icon: 'barchart3',
      category: 'evaluation',
      description: '더빙 음성 자체의 품질(MOS, WER)을 평가합니다.',
      inputs: [
        {
          id: 'audio_in',
          type: 'audio',
          required: true,
          description: '평가할 더빙 음성',
          label: '더빙 음성',
          position: 'left',
          maxConnections: 1,
          compatibleTypes: ['audio']
        }
      ],
      outputs: [
        {
          id: 'quality_score_out',
          type: 'quality-metrics',
          required: true,
          description: '품질 점수 (MOS + WER)',
          label: '품질 점수',
          position: 'right',
          maxConnections: undefined,
          compatibleTypes: ['quality-metrics', 'score']
        }
      ]
    },
    {
      type: 'review',
      label: '리뷰 에이전트',
      icon: 'barchart3',
      category: 'evaluation',
      description: '유사도 및 품질 평가 결과를 통합 검토하여 최종 더빙 오디오 승인 여부를 판단합니다.',
      inputs: [
        {
          id: 'audio_in',
          type: 'audio',
          required: true,
          description: '검토할 더빙 오디오',
          label: '더빙 오디오',
          position: 'left',
          maxConnections: 1,
          compatibleTypes: ['audio']
        },
        {
          id: 'quality_metrics_in',
          type: 'quality-metrics',
          required: true,
          description: '품질 평가 결과',
          label: '품질 점수',
          position: 'left',
          maxConnections: 1,
          compatibleTypes: ['quality-metrics', 'score']
        },
        {
          id: 'similarity_score_in',
          type: 'similarity-score',
          required: true,
          description: '유사도 평가 결과',
          label: '유사도 점수',
          position: 'left',
          maxConnections: 1,
          compatibleTypes: ['similarity-score', 'score']
        }
      ],
      outputs: [
        {
          id: 'approved_audio_out',
          type: 'audio',
          required: true,
          description: '최종 승인된 더빙 오디오',
          label: '승인 오디오',
          position: 'right',
          maxConnections: 1,
          compatibleTypes: ['audio']
        }
      ]
    }
  ],
  출력: [
    {
      type: 'audio_output',
      label: '오디오 내보내기',
      icon: 'fileoutput',
      category: 'output',
      description: '생성된 더빙 오디오를 다양한 형식으로 내보냅니다.',
      inputs: [
        {
          id: 'audio_in',
          type: 'audio',
          required: true,
          description: '내보낼 오디오',
          label: '오디오',
          position: 'left',
          maxConnections: 1,
          compatibleTypes: ['audio']
        }
      ],
      outputs: []
    },
    {
      type: 'text_output',
      label: '텍스트 내보내기',
      icon: 'fileoutput',
      category: 'output',
      description: '텍스트 데이터를 파일로 저장합니다.',
      inputs: [
        {
          id: 'text_in',
          type: 'text',
          required: true,
          description: '내보낼 텍스트 데이터',
          label: '텍스트',
          position: 'left',
          maxConnections: 1,
          compatibleTypes: ['text']
        }
      ],
      outputs: []
    },
    {
      type: 'report-output',
      label: '리포트 생성',
      icon: 'fileoutput',
      category: 'output',
      description: '워크플로우 실행 결과와 평가 지표를 종합한 리포트를 생성합니다.',
      hidden: true,
      inputs: [
        {
          id: 'scores_in',
          type: 'score',
          required: true,
          description: '평가 점수들',
          label: '평가 점수',
          position: 'left',
          maxConnections: undefined,
          compatibleTypes: ['score', 'quality-metrics', 'similarity-score']
        },
        {
          id: 'metadata_in',
          type: 'metadata',
          required: false,
          description: '추가 메타데이터',
          label: '메타데이터',
          position: 'left',
          maxConnections: undefined,
          compatibleTypes: ['metadata']
        }
      ],
      outputs: []
    }
  ]
};

// Get all nodes as flat array
export const getAllNodeTypes = (): NodeLibraryItem[] => {
  return Object.values(aiAgentNodes).flat();
};

// Get node definition by type
export const getNodeDefinition = (type: AIAgentType): NodeLibraryItem | undefined => {
  return getAllNodeTypes().find(node => node.type === type);
};

// Get icon name mapping
export const getIconForNodeType = (type: AIAgentType): string => {
  const node = getNodeDefinition(type);
  return node?.icon || 'settings2';
};

// Validate port compatibility
export const arePortsCompatible = (outputPort: PortDefinition, inputPort: PortDefinition): boolean => {
  // Same type is always compatible
  if (outputPort.type === inputPort.type) {
    return true;
  }
  
  // Check if input port explicitly allows this output type
  if (inputPort.compatibleTypes?.includes(outputPort.type)) {
    return true;
  }
  
  // Check if output port explicitly allows this input type
  if (outputPort.compatibleTypes?.includes(inputPort.type)) {
    return true;
  }
  
  // Enhanced compatibility rules for new data types
  const compatibilityMap: Record<string, string[]> = {
    'audio': ['audio'],
    'text': ['text', 'translation-candidates'],
    'metadata': ['metadata', 'config', 'prosody'],
    'score': ['score', 'quality-metrics', 'similarity-score'],
    'file': ['file', 'audio', 'text'],
    'config': ['config', 'metadata'],
    'prosody': ['prosody', 'metadata'],
    'translation-candidates': ['translation-candidates', 'text'],
    'quality-metrics': ['quality-metrics', 'score'],
    'similarity-score': ['similarity-score', 'score'],
    'execution-state': ['execution-state', 'metadata']
  };
  
  return compatibilityMap[outputPort.type]?.includes(inputPort.type) || false;
};

// Basic workflow templates
export const basicWorkflowTemplates: Record<string, { 
  nodes: Array<{ 
    id: string; 
    type: AIAgentType; 
    position: { x: number; y: number } 
  }>, 
  edges: Array<{ 
    id: string; 
    source: string; 
    target: string; 
    sourceHandle?: string; 
    targetHandle?: string 
  }> 
}> = {
  'basic-dubbing': {
    nodes: [
      {
        id: '1',
        type: 'audio_input',
        position: { x: 100, y: 200 }
      },
      {
        id: '2',
        type: 'seperate',
        position: { x: 350, y: 200 }
      },
      {
        id: '3',
        type: 'stt',
        position: { x: 600, y: 160 }
      },
      {
        id: '4',
        type: 'trans',
        position: { x: 850, y: 160 }
      },
      {
        id: '5',
        type: 'tts',
        position: { x: 1100, y: 200 }
      },
      {
        id: '6',
        type: 'similarity',
        position: { x: 1100, y: 340 }
      },
      {
        id: '7',
        type: 'quality',
        position: { x: 1100, y: 60 }
      },
      {
        id: '8',
        type: 'review',
        position: { x: 1350, y: 200 }
      },
      {
        id: '9',
        type: 'audio_output',
        position: { x: 1600, y: 200 }
      }
    ],
    edges: [
      { id: 'e1-2', source: '1', target: '2' },
      { id: 'e2-3', source: '2', target: '3' },
      { id: 'e3-4', source: '3', target: '4' },
      { id: 'e4-5', source: '4', target: '5' },
      { id: 'e5-6', source: '5', target: '6', targetHandle: 'generated_audio_in' },
      { id: 'e2-6', source: '2', target: '6', targetHandle: 'reference_audio_in' },
      { id: 'e5-7', source: '5', target: '7', targetHandle: 'audio_in' },
      { id: 'e3-7', source: '3', target: '7', targetHandle: 'reference_text_in' },
      { id: 'e5-8', source: '5', target: '8', targetHandle: 'audio_in' },
      { id: 'e7-8', source: '7', target: '8', targetHandle: 'quality_metrics_in' },
      { id: 'e6-8', source: '6', target: '8', targetHandle: 'similarity_score_in' },
      { id: 'e8-9', source: '8', target: '9' }
    ]
  }
};