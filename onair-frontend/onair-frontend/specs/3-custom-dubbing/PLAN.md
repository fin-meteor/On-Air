# Implementation Plan: 커스텀 더빙 워크플로우 에디터

**Feature**: 3-custom-dubbing  
**Parent**: 1-onair-frontend-structure  
**Target**: 현재 브랜치 `feature/onair-frontend-structure`에서 계속 작업  
**Duration**: 7-9일 예상

## 기존 스펙과의 충돌 해결

### 1. 디렉토리 번호 정리
- **최종**: `3-custom-dubbing` (매뉴얼 더빙 이후 구현)
- **이유**: 매뉴얼 더빙(`2-manual-dubbing-feature`)과 구분하고 순서 반영

### 2. WebSocket 사용 정책 일치
- **매뉴얼 더빙**: WebSocket 제거 → 폴링 방식 전환 (기존 작업 완료)
- **커스텀 더빙**: WebSocket 유지 (실시간 노드 상태 동기화 필수)
- **충돌 없음**: 각 기능의 요구사항에 맞게 다른 방식 사용

### 3. 성능 목표 Constitution 원칙 준수
- **기존 스펙**: 100개 노드 렌더링 < 500ms, 60 FPS 드래그 유지
- **커스텀 더빙**: 동일한 성능 목표 적용
- **일치**: 성능 모니터링 시스템 공통 사용

### 4. 상태 관리 아키텍처 일치
- **기존**: Zustand(UI) + TanStack Query(서버)
- **커스텀 더빙**: 동일한 패턴 적용
- **일치**: 기존 상태 관리 인프라 재사용

### 5. 공통 컴포넌트 재사용
- **기존**: `shared/components/` 라이브러리
- **커스텀 더빙**: 기존 Button, Modal 등 재사용 + 전용 컴포넌트 추가
- **일치**: 공통 컴포넌트 확장 방식

## Implementation Strategy

### 🎯 **개발 방향**
- **Figma 코드 기반**: `/src/styles/ON-AIR_Figma/` 컴포넌트 활용
- **React Flow 기반**: 기존 WorkflowEditor.tsx 확장
- **Constitution 준수**: 성능 최적화 우선 (memo, callback, useMemo)
- **기존 인프라 재사용**: 상태 관리, WebSocket, 컴포넌트 라이브러리
- **점진적 구현**: Figma 컴포넌트 → React Flow 통합 → 실행 엔진 순차 구현

### 📋 **Phase 구성**

#### **Phase 1: Figma 컴포넌트 통합** (Day 1-2)
- 기존 WorkflowEditor.tsx 분석 및 복사
- CustomNode.tsx → 프로젝트 노드 컴포넌트로 적응
- LeftSidebar.tsx → 노드 라이브러리로 통합
- 성능 모니터링 시스템 통합 (기존 PerformanceProfiler)

#### **Phase 2: 노드 시스템 확장** (Day 3-5)
- AI 에이전트 기반 노드 타입 시스템 설계
- Figma의 nodeLibrary를 AI 에이전트에 맞게 확장
- CustomNode 컴포넌트를 AI 노드로 커스터마이징
- 드래그 앤 드롭 노드 추가 (기존 로직 활용)

#### **Phase 3: 연결 시스템** (Day 5-6)
- 포트 기반 노드 연결
- 타입 호환성 검증
- 데이터 흐름 시각화
- 연결 관리 기능

#### **Phase 4: 파라미터 시스템** (Day 6-7)
- 동적 폼 시스템 (React Hook Form + Zod)
- 실시간 검증
- 프리셋 관리
- 설정 복사/붙여넣기

#### **Phase 5: 실행 엔진** (Day 7-8)
- WebSocket 통신 시스템 (기존 인프라 확장)
- 실시간 실행 상태 관리
- 실행 제어 UI
- 결과 미리보기

#### **Phase 6: 템플릿 시스템** (Day 8)
- 기본 템플릿 라이브러리
- 사용자 템플릿 관리
- 템플릿 검색 및 필터링

#### **Phase 7: 최적화 및 테스트** (Day 9)
- 성능 최적화 (가상화, 메모이제이션)
- 단위/통합 테스트
- Constitution 목표 검증

## Dependencies

### React Flow 및 관련 라이브러리 추가
```json
{
  "reactflow": "^11.10.4",
  "@reactflow/node-toolbar": "^1.3.0",
  "@reactflow/minimap": "^11.7.8",
  "@reactflow/controls": "^11.2.8",
  "@reactflow/background": "^11.3.8"
}
```

### 기존 의존성 활용
- **상태 관리**: Zustand + TanStack Query (기존)
- **WebSocket**: Socket.io-client (기존)
- **스타일링**: Emotion (기존)
- **폼 관리**: React Hook Form + Zod (추가)
- **성능 모니터링**: 기존 PerformanceProfiler 활용

## Architecture Decisions

### 1. **캔버스 라이브러리 선택**
- **선택**: React Flow 11
- **이유**: 
  - 성숙한 노드 기반 UI 라이브러리
  - TypeScript 완전 지원
  - 성능 최적화 내장
  - 확장성 및 커스터마이징 용이
- **대안**: D3.js + React (개발 복잡도 높음)

### 2. **상태 관리 전략**
- **선택**: 기존 아키텍처 확장
  - Zustand: 워크플로우 상태, 노드 상태, UI 상태
  - TanStack Query: 노드 정의, 템플릿, 실행 결과
- **이유**: 기존 인프라와 일관성 유지
- **새로운 스토어**:
  - `workflowStore`: 워크플로우 및 노드 관리
  - `executionStore`: 실행 상태 관리

### 3. **WebSocket 통신 전략**
- **선택**: 기존 WebSocket 인프라 확장
- **차이점**: 매뉴얼 더빙과 다른 메시지 타입 사용
  - 매뉴얼: 순차 처리 상태
  - 커스텀: 노드별 병렬 실행 상태
- **구현**: `WebSocketManager` 확장

### 4. **성능 최적화 전략**
- **선택**: Constitution 원칙 V 완전 준수
- **구현**:
  - React Flow 노드 컴포넌트 React.memo 적용
  - useCallback으로 모든 이벤트 핸들러 메모이제이션
  - useMemo로 복잡한 계산 캐싱
  - 가상화로 대량 노드 지원
- **검증**: 기존 PerformanceProfiler 활용

### 5. **노드 타입 시스템**
- **선택**: AI 에이전트 기반 타입 정의
- **구현**:
  - STT, Translation, TTS, Quality, Similarity 등
  - 포트 타입 시스템 (audio, text, metadata)
  - 동적 파라미터 스키마 (Zod 기반)

## Technical Implementation

### 기존 구조와 통합
```typescript
// 기존 WebSocket 스토어 확장
interface WebSocketStore {
  // 기존: 매뉴얼 더빙용
  manualDubbingConnection: WebSocketConnection | null;
  
  // 추가: 커스텀 더빙용  
  customDubbingConnection: WebSocketConnection | null;
  
  // 공통 메서드
  connect: (type: 'manual' | 'custom', workflowId?: string) => void;
  disconnect: (type: 'manual' | 'custom') => void;
}
```

### 새로운 Zustand 스토어
```typescript
// stores/workflowStore.ts
interface WorkflowStore {
  // 워크플로우 상태
  currentWorkflow: Workflow | null;
  nodes: Node[];
  edges: Edge[];
  selectedNodeIds: string[];
  
  // 노드 관리
  addNode: (nodeType: string, position: Position) => void;
  updateNode: (nodeId: string, updates: Partial<Node>) => void;
  deleteNode: (nodeId: string) => void;
  
  // 연결 관리
  addEdge: (edge: Edge) => void;
  deleteEdge: (edgeId: string) => void;
  
  // 선택 관리
  selectNodes: (nodeIds: string[]) => void;
  
  // 성능 최적화 - 선택자 활용
  getVisibleNodes: () => Node[];
  getNodeById: (id: string) => Node | undefined;
}

// stores/executionStore.ts  
interface ExecutionStore {
  // 실행 상태
  currentExecution: WorkflowExecution | null;
  nodeStates: Record<string, NodeExecutionState>;
  
  // 실행 제어
  startExecution: () => Promise<void>;
  stopExecution: () => void;
  pauseExecution: () => void;
  
  // 상태 업데이트 (WebSocket에서 호출)
  updateNodeState: (nodeId: string, state: NodeExecutionState) => void;
  updateOverallProgress: (progress: number) => void;
}
```

### React Flow 통합
```typescript
// components/WorkflowCanvas.tsx - 기존 컴포넌트 대폭 확장
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap,
  useNodesState,
  useEdgesState 
} from 'reactflow';

const WorkflowCanvas = memo(() => {
  const nodes = useWorkflowStore(useShallow(state => state.nodes));
  const edges = useWorkflowStore(useShallow(state => state.edges));
  
  // React Flow 상태와 Zustand 동기화
  const [reactFlowNodes, setReactFlowNodes, onNodesChange] = useNodesState(nodes);
  const [reactFlowEdges, setReactFlowEdges, onEdgesChange] = useEdgesState(edges);
  
  // 성능 최적화: 노드 타입별 컴포넌트 매핑
  const nodeTypes = useMemo(() => ({
    'stt-agent': memo(STTNodeComponent),
    'translation-agent': memo(TranslationNodeComponent),
    'tts-agent': memo(TTSNodeComponent),
    // ... 다른 노드 타입들
  }), []);
  
  return (
    <PerformanceProfiler id="workflow-canvas">
      <ReactFlow
        nodes={reactFlowNodes}
        edges={reactFlowEdges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </PerformanceProfiler>
  );
});
```

## File Structure Integration

### Figma 코드 기반 구조
```
src/features/custom-dubbing/           # 새로 생성
├── components/
│   ├── WorkflowEditor.tsx             # Figma 코드 복사 및 확장
│   ├── CustomNode.tsx                 # Figma → AI 노드로 커스터마이징  
│   ├── LeftSidebar.tsx                # Figma → AI 노드 라이브러리로 확장
│   ├── TopToolbar.tsx                 # Figma 코드 복사
│   ├── BottomPanel.tsx                # Figma 코드 복사 
│   ├── NodeParameters.tsx             # Figma → AI 파라미터로 확장
│   ├── TemplateLibraryModal.tsx       # Figma 코드 복사
│   └── nodes/                         # AI 에이전트별 특화 노드
│       ├── STTNode.tsx
│       ├── TranslationNode.tsx
│       └── ...
├── hooks/
│   ├── useWorkflowExecution.ts        # 새로 생성
│   ├── useNodeLibrary.ts              # 새로 생성
│   └── useTemplateManager.ts          # 새로 생성
├── stores/
│   ├── workflowStore.ts               # 새로 생성
│   └── executionStore.ts              # 새로 생성
├── types/
│   ├── workflow.types.ts              # 새로 생성
│   ├── nodes.types.ts                 # 새로 생성
│   └── execution.types.ts             # 새로 생성
└── utils/
    ├── nodeDefinitions.ts             # AI 에이전트 정의
    ├── workflowValidation.ts          # 새로 생성
    └── templateManager.ts             # 새로 생성

src/shared/                            # 기존 확장
├── components/
│   └── PerformanceProfiler.tsx        # 기존 재사용
├── hooks/
│   └── useNodeState.ts                # 기존 확장
├── utils/
│   └── performanceMonitor.ts          # 기존 재사용
└── websocket/
    └── WebSocketManager.ts            # 기존 확장

src/stores/                            # 기존 확장
├── websocketStore.ts                  # 기존 확장 - 커스텀 더빙 연결 추가
└── ...기존 스토어들
```

## Performance Considerations

### Constitution 원칙 V 준수
1. **100개 노드 렌더링 < 500ms**
   - React Flow 가상화 활용
   - 노드 컴포넌트 React.memo 적용
   - 복잡한 노드는 지연 렌더링

2. **드래그 60 FPS 유지**
   - useCallback으로 드래그 핸들러 최적화
   - Transform 기반 위치 업데이트
   - React Flow 내장 최적화 활용

3. **리렌더링 최소화**
   - Zustand 선택자 패턴 사용
   - 노드별 독립적 상태 관리
   - 메모이제이션 전략 적용

### 기존 성능 모니터링 활용
```typescript
// 기존 PerformanceProfiler 컴포넌트 재사용
<PerformanceProfiler id="workflow-canvas">
  <WorkflowCanvas />
</PerformanceProfiler>

// 기존 성능 검증 유틸리티 재사용
validateConstitutionTargets.checkNodeRenderingPerformance(nodeCount, renderTime);
validateConstitutionTargets.checkDragPerformance(frameTime);
```

## Testing Strategy

### 기존 테스트 인프라 활용
- **도구**: Vitest + RTL (기존)
- **모킹**: MSW (기존)
- **성능**: React DevTools Profiler (기존)

### 새로운 테스트 영역
```typescript
// 노드 시스템 테스트
describe('NodeLibrary', () => {
  it('should render all available node types', () => {
    // 노드 라이브러리 렌더링 테스트
  });
  
  it('should filter nodes by search query', () => {
    // 검색 기능 테스트
  });
});

// 워크플로우 실행 테스트
describe('WorkflowExecution', () => {
  it('should execute workflow and update node states', async () => {
    // WebSocket 모킹 + 실행 테스트
  });
});

// 성능 테스트
describe('Canvas Performance', () => {
  it('should render 100 nodes within 500ms', () => {
    // Constitution 목표 검증
  });
});
```

## Risk Mitigation

### 1. **React Flow 학습 곡선**
- **Risk**: 새로운 라이브러리 사용
- **Mitigation**: 
  - 기본 예제부터 단계적 구현
  - 공식 문서와 예제 적극 활용
  - 초기 프로토타입으로 검증

### 2. **성능 목표 달성**
- **Risk**: Constitution 성능 기준 미달
- **Mitigation**:
  - 각 Phase마다 성능 검증
  - 기존 PerformanceProfiler 적극 활용
  - 가상화 등 최적화 기법 적용

### 3. **기존 코드와의 충돌**
- **Risk**: 매뉴얼 더빙 코드와 충돌
- **Mitigation**:
  - 명확한 feature 분리
  - 공통 컴포넌트는 확장 방식 사용
  - WebSocket은 타입별 분리

### 4. **복잡성 증가**
- **Risk**: 노드 시스템의 복잡성
- **Mitigation**:
  - 단계적 구현으로 복잡성 관리
  - 타입 시스템으로 안정성 확보
  - 컴포넌트 분리로 유지보수성 향상

## Success Metrics

### Development Metrics
- [ ] React Flow 통합 완료
- [ ] 기본 노드 라이브러리 구현 (5개 이상)
- [ ] 노드 연결 시스템 작동
- [ ] WebSocket 실시간 상태 동기화
- [ ] Constitution 성능 목표 달성

### User Experience Metrics
- [ ] 노드 추가/삭제/연결 원활성
- [ ] 실시간 실행 상태 표시
- [ ] 파라미터 편집 직관성
- [ ] 템플릿 시스템 사용성
- [ ] 전체 워크플로우 완성도

### Integration Metrics
- [ ] 기존 코드와 충돌 없음
- [ ] 공통 컴포넌트 재사용률 > 80%
- [ ] WebSocket 스토어 확장 성공
- [ ] 성능 모니터링 시스템 연동

## Timeline

| Day | Phase | Tasks | Deliverables |
|-----|-------|-------|--------------|
| 1 | Phase 1 | React Flow 통합, 기본 캔버스 | 캔버스 네비게이션 |
| 2 | Phase 1 | 성능 모니터링, 기본 구조 | 최적화된 캔버스 |
| 3 | Phase 2 | 노드 타입 시스템, 라이브러리 | 노드 라이브러리 |
| 4 | Phase 2 | 노드 컴포넌트, 드래그 앤 드롭 | 노드 추가 기능 |
| 5 | Phase 3 | 노드 연결, 타입 검증 | 연결 시스템 |
| 6 | Phase 4 | 파라미터 폼, 검증 | 파라미터 시스템 |
| 7 | Phase 5 | WebSocket 확장, 실행 엔진 | 실행 시스템 |
| 8 | Phase 6 | 템플릿 시스템 | 템플릿 라이브러리 |
| 9 | Phase 7 | 최적화, 테스트 | 완성된 시스템 |

## Figma 컴포넌트 활용 전략

### 1. **베이스 컴포넌트 복사**
- `WorkflowEditor.tsx` → 메인 에디터 컴포넌트
- `CustomNode.tsx` → AI 에이전트 노드 컴포넌트
- `LeftSidebar.tsx` → 노드 라이브러리 및 파라미터 패널
- `TopToolbar.tsx` → 실행 제어 도구
- `BottomPanel.tsx` → 로그 및 실행 상태

### 2. **AI 에이전트 맞춤 확장**
- 기존 노드 라이브러리를 AI 에이전트로 교체
- 아이콘 및 스타일 AI 에이전트에 맞게 수정
- 파라미터 시스템을 동적 폼으로 확장
- WebSocket 연결을 실시간 노드 상태에 연동

### 3. **UI/UX 일관성 유지**
- Figma의 다크 모드 테마 그대로 사용
- 기존 상호작용 패턴 유지
- 색상 및 스타일링 토큰 재사용
- 애니메이션 및 트랜지션 효과 활용

## Next Steps

1. **Figma 컴포넌트 복사** 및 기본 설정
2. **AI 에이전트 노드 정의** 및 아이콘 매핑
3. **기존 WorkflowEditor 확장** 시작  
4. **성능 모니터링 통합** 확인
5. **단계별 구현** 진행

---

**Ready to implement Custom Dubbing Workflow Editor based on Figma!** 🚀

Figma 디자인을 기반으로 AI 에이전트 워크플로우 에디터를 구현할 완전한 계획이 수립되었습니다.