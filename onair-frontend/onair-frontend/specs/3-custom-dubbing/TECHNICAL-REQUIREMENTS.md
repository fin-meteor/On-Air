# 커스텀 더빙 기술 요구사항

## 아키텍처 개요

### 시스템 구조
```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React)                        │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │  Workflow       │  │  Node Library   │  │  Parameter   │ │
│  │  Canvas         │  │  Sidebar        │  │  Panel       │ │
│  └─────────────────┘  └─────────────────┘  └──────────────┘ │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │  State          │  │  WebSocket      │  │  Template    │ │
│  │  Management     │  │  Client         │  │  System      │ │
│  └─────────────────┘  └─────────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ WebSocket + HTTP
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                Backend (Spring Boot)                       │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │  Workflow       │  │  WebSocket      │  │  AI Agent    │ │
│  │  Orchestrator   │  │  Handler        │  │  Proxy       │ │
│  └─────────────────┘  └─────────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP API
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   AI Agents (FastAPI)                      │
├─────────────────────────────────────────────────────────────┤
│  STT │ Translation │ TTS │ Quality │ Similarity │ ...       │
└─────────────────────────────────────────────────────────────┘
```

## 프론트엔드 기술 스택

### 핵심 라이브러리
- **React 19**: 최신 React 기능 (Concurrent Features, Suspense)
- **TypeScript 5.9**: 최신 타입 시스템 기능
- **Vite 7**: 빠른 개발 환경 및 빌드
- **React Flow 12**: 노드 기반 UI 라이브러리

### 상태 관리
- **Zustand 5**: 경량 상태 관리
- **React Query 5**: 서버 상태 관리 및 캐싱
- **Immer**: 불변성 관리

### 스타일링
- **Emotion 11**: CSS-in-JS 라이브러리
- **Styled Components**: 컴포넌트 기반 스타일링
- **Figma 디자인 토큰**: 일관된 디자인 시스템

### 실시간 통신
- **Socket.io Client 4**: WebSocket 통신
- **React Query WebSocket**: WebSocket + React Query 통합

### 개발 도구
- **ESLint**: 코드 품질 관리
- **Vitest**: 단위 테스트 프레임워크
- **MSW 2**: API 모킹
- **React Testing Library**: 컴포넌트 테스트

## 핵심 컴포넌트 설계

### 1. WorkflowCanvas 컴포넌트
```typescript
interface WorkflowCanvasProps {
  workflowId: string;
  initialNodes: Node[];
  initialEdges: Edge[];
  onNodesChange: (nodes: Node[]) => void;
  onEdgesChange: (edges: Edge[]) => void;
  readonly?: boolean;
}

// 성능 최적화: memo, useCallback, useMemo 활용
const WorkflowCanvas = memo<WorkflowCanvasProps>((props) => {
  // React Flow 래퍼 구현
  // 실시간 상태 동기화
  // 성능 모니터링
});
```

### 2. NodeLibrary 컴포넌트
```typescript
interface NodeLibraryProps {
  categories: NodeCategory[];
  onNodeAdd: (nodeType: string, position: Position) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

interface NodeCategory {
  id: string;
  name: string;
  icon: string;
  nodes: NodeDefinition[];
}
```

### 3. ParameterPanel 컴포넌트
```typescript
interface ParameterPanelProps {
  selectedNode: Node | null;
  onParameterChange: (nodeId: string, params: NodeParameters) => void;
  presets: ParameterPreset[];
  onPresetSave: (preset: ParameterPreset) => void;
}

// React Hook Form + Zod 검증
const ParameterPanel = ({ selectedNode, onParameterChange }) => {
  const form = useForm({
    resolver: zodResolver(getNodeSchema(selectedNode?.type)),
    values: selectedNode?.data.parameters
  });
};
```

### 4. ExecutionMonitor 컴포넌트
```typescript
interface ExecutionMonitorProps {
  workflowId: string;
  executionState: ExecutionState;
  onExecute: () => void;
  onStop: () => void;
  onPause: () => void;
}

// WebSocket을 통한 실시간 상태 업데이트
const ExecutionMonitor = ({ workflowId }) => {
  const { executionState } = useWebSocketConnection(workflowId);
  // 진행률, 로그, 에러 표시
};
```

## 상태 관리 설계

### Zustand Store 구조
```typescript
interface WorkflowStore {
  // 워크플로우 상태
  workflows: Record<string, Workflow>;
  currentWorkflowId: string | null;
  
  // 노드 상태
  nodes: Node[];
  edges: Edge[];
  selectedNodeIds: string[];
  
  // UI 상태
  isExecuting: boolean;
  executionState: ExecutionState;
  sidebarCollapsed: boolean;
  panelCollapsed: boolean;
  
  // 액션
  setWorkflow: (workflow: Workflow) => void;
  addNode: (node: Node) => void;
  updateNode: (nodeId: string, updates: Partial<Node>) => void;
  deleteNode: (nodeId: string) => void;
  addEdge: (edge: Edge) => void;
  deleteEdge: (edgeId: string) => void;
  selectNodes: (nodeIds: string[]) => void;
  
  // 실행 관련
  executeWorkflow: () => Promise<void>;
  stopExecution: () => void;
  updateExecutionState: (state: ExecutionState) => void;
}
```

### React Query 설정
```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5분
      cacheTime: 10 * 60 * 1000, // 10분
      refetchOnWindowFocus: false,
      retry: 3,
    },
    mutations: {
      retry: 1,
    },
  },
});

// 주요 쿼리
const useNodeDefinitions = () => useQuery({
  queryKey: ['nodeDefinitions'],
  queryFn: () => api.getNodeDefinitions(),
});

const useWorkflowExecution = (workflowId: string) => useMutation({
  mutationFn: (workflow: Workflow) => api.executeWorkflow(workflow),
  onSuccess: (data) => {
    // WebSocket 연결 시작
    connectToExecutionUpdates(workflowId);
  },
});
```

## WebSocket 통신 설계

### WebSocket 클라이언트
```typescript
class WorkflowWebSocketClient {
  private socket: Socket;
  private store: WorkflowStore;

  constructor(workflowId: string) {
    this.socket = io(`/workflow/${workflowId}`, {
      transports: ['websocket'],
      upgrade: false,
    });
    
    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.socket.on('executionUpdate', (state: ExecutionState) => {
      this.store.updateExecutionState(state);
    });

    this.socket.on('nodeCompleted', (nodeId: string, result: any) => {
      this.store.updateNodeResult(nodeId, result);
    });

    this.socket.on('executionError', (error: ExecutionError) => {
      this.store.setExecutionError(error);
    });
  }

  sendCommand(command: string, data: any) {
    this.socket.emit(command, data);
  }

  disconnect() {
    this.socket.disconnect();
  }
}
```

### WebSocket Hook
```typescript
const useWebSocketConnection = (workflowId: string) => {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const socketRef = useRef<WorkflowWebSocketClient>();
  const store = useWorkflowStore();

  useEffect(() => {
    if (!workflowId) return;

    const client = new WorkflowWebSocketClient(workflowId);
    socketRef.current = client;
    
    client.on('connect', () => setConnectionStatus('connected'));
    client.on('disconnect', () => setConnectionStatus('disconnected'));
    client.on('error', () => setConnectionStatus('error'));

    return () => {
      client.disconnect();
    };
  }, [workflowId]);

  return {
    connectionStatus,
    sendCommand: (command: string, data: any) => {
      socketRef.current?.sendCommand(command, data);
    },
  };
};
```

## 성능 최적화 요구사항

### Constitution 원칙 V 준수
1. **100개 노드 렌더링 < 500ms**
   ```typescript
   const MemoizedNode = memo(WorkflowNode, (prev, next) => {
     return prev.id === next.id && 
            prev.position === next.position && 
            prev.selected === next.selected &&
            isEqual(prev.data, next.data);
   });
   ```

2. **드래그 60 FPS 유지**
   ```typescript
   const DragHandler = useMemo(() => 
     throttle((event: DragEvent) => {
       // 드래그 로직
     }, 16) // 60fps = 16ms
   , []);
   ```

3. **리렌더링 최소화**
   ```typescript
   const NodesContainer = () => {
     const nodes = useWorkflowStore(useShallow(state => state.nodes));
     const updateNode = useWorkflowStore(state => state.updateNode);
     
     // 개별 노드 업데이트 시 전체 리렌더링 방지
     return nodes.map(node => (
       <MemoizedNode 
         key={node.id} 
         node={node} 
         onUpdate={useCallback((updates) => 
           updateNode(node.id, updates), [node.id, updateNode])} 
       />
     ));
   };
   ```

### 가상화 구현
```typescript
const VirtualizedCanvas = () => {
  const { width, height } = useContainerDimensions();
  const visibleNodes = useVisibleNodes(nodes, viewport);
  
  return (
    <FixedSizeList
      height={height}
      width={width}
      itemCount={visibleNodes.length}
      itemSize={NODE_HEIGHT}
      itemData={visibleNodes}
    >
      {({ index, style, data }) => (
        <div style={style}>
          <WorkflowNode node={data[index]} />
        </div>
      )}
    </FixedSizeList>
  );
};
```

## 타입 시스템 설계

### 핵심 타입 정의
```typescript
// 노드 타입
interface Node {
  id: string;
  type: string;
  position: Position;
  data: NodeData;
  dragHandle?: string;
  selectable?: boolean;
  deletable?: boolean;
}

interface NodeData {
  label: string;
  type: NodeType;
  parameters: Record<string, any>;
  config?: NodeConfig;
  status?: NodeStatus;
  result?: any;
  error?: string;
}

// 연결 타입
interface Edge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  type?: string;
  data?: EdgeData;
}

// 워크플로우 타입
interface Workflow {
  id: string;
  name: string;
  description?: string;
  nodes: Node[];
  edges: Edge[];
  metadata: WorkflowMetadata;
  createdAt: Date;
  updatedAt: Date;
}

// 실행 상태 타입
interface ExecutionState {
  id: string;
  workflowId: string;
  status: 'idle' | 'running' | 'paused' | 'completed' | 'error';
  currentNodeId?: string;
  progress: number;
  startTime?: Date;
  endTime?: Date;
  results: Record<string, any>;
  errors: ExecutionError[];
  logs: ExecutionLog[];
}

// 노드 정의 타입
interface NodeDefinition {
  id: string;
  name: string;
  category: NodeCategory;
  description: string;
  icon: string;
  version: string;
  inputs: PortDefinition[];
  outputs: PortDefinition[];
  parameters: ParameterDefinition[];
  config: NodeConfig;
}

interface PortDefinition {
  id: string;
  name: string;
  type: DataType;
  required: boolean;
  description: string;
}

interface ParameterDefinition {
  id: string;
  name: string;
  type: ParameterType;
  label: string;
  description?: string;
  required: boolean;
  default?: any;
  validation: ZodSchema;
  group?: string;
}
```

## 에러 처리 설계

### Error Boundary
```typescript
class WorkflowErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // 에러 로깅
    console.error('Workflow Error:', error, errorInfo);
    
    // 에러 리포팅 (선택적)
    if (import.meta.env.PROD) {
      reportError(error, errorInfo);
    }
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback error={this.state.error} />;
    }

    return this.props.children;
  }
}
```

### 글로벌 에러 핸들링
```typescript
const useGlobalErrorHandler = () => {
  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('Unhandled promise rejection:', event.reason);
      // 토스트 알림 표시
      toast.error('예상치 못한 오류가 발생했습니다.');
    };

    const handleError = (event: ErrorEvent) => {
      console.error('Global error:', event.error);
      // 에러 상태 업데이트
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleError);

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('error', handleError);
    };
  }, []);
};
```

## 테스트 요구사항

### 단위 테스트
```typescript
// 컴포넌트 테스트
describe('WorkflowCanvas', () => {
  it('should render nodes correctly', () => {
    const nodes = [createMockNode()];
    render(<WorkflowCanvas nodes={nodes} edges={[]} />);
    
    expect(screen.getByTestId('workflow-canvas')).toBeInTheDocument();
    expect(screen.getByText(nodes[0].data.label)).toBeInTheDocument();
  });

  it('should handle node drag with 60fps performance', async () => {
    const onNodesChange = jest.fn();
    render(<WorkflowCanvas onNodesChange={onNodesChange} />);
    
    const node = screen.getByTestId('node-1');
    
    // 성능 측정
    const startTime = performance.now();
    fireEvent.dragStart(node);
    fireEvent.dragEnd(node);
    const endTime = performance.now();
    
    expect(endTime - startTime).toBeLessThan(16); // 60fps
  });
});

// 훅 테스트
describe('useWebSocketConnection', () => {
  it('should connect to websocket and update state', async () => {
    const { result } = renderHook(() => useWebSocketConnection('workflow-1'));
    
    await waitFor(() => {
      expect(result.current.connectionStatus).toBe('connected');
    });
  });
});
```

### 통합 테스트
```typescript
describe('Workflow Execution', () => {
  it('should execute workflow and receive real-time updates', async () => {
    const server = setupServer(...handlers);
    server.listen();

    render(<WorkflowEditor workflowId="test-workflow" />);
    
    // 워크플로우 실행
    fireEvent.click(screen.getByText('실행'));
    
    // WebSocket 이벤트 시뮬레이션
    act(() => {
      mockWebSocket.emit('executionUpdate', {
        status: 'running',
        currentNodeId: 'node-1',
        progress: 50,
      });
    });
    
    expect(screen.getByText('실행 중...')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
  });
});
```

### E2E 테스트
```typescript
describe('Custom Dubbing Workflow', () => {
  it('should create and execute a complete workflow', () => {
    cy.visit('/custom-dubbing');
    
    // 노드 추가
    cy.get('[data-testid="node-library"]')
      .contains('STT Agent')
      .drag('[data-testid="canvas"]');
    
    // 노드 연결
    cy.get('[data-testid="output-port"]').first()
      .drag('[data-testid="input-port"]').first();
    
    // 파라미터 설정
    cy.get('[data-testid="node"]').first().click();
    cy.get('[data-testid="parameter-panel"]')
      .contains('Language')
      .select('Korean');
    
    // 워크플로우 실행
    cy.get('[data-testid="execute-button"]').click();
    
    // 결과 확인
    cy.get('[data-testid="execution-status"]')
      .should('contain', '완료');
  });
});
```

## 브라우저 호환성

### 지원 브라우저
- Chrome 100+
- Firefox 100+
- Safari 15+
- Edge 100+

### Polyfill 요구사항
```typescript
// vite.config.ts
export default defineConfig({
  build: {
    target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
    polyfillDynamicImport: false,
  },
  optimizeDeps: {
    include: [
      'react-flow-renderer',
      'socket.io-client',
      '@emotion/react',
      '@emotion/styled',
    ],
  },
});
```

## 배포 및 빌드 요구사항

### 번들 최적화
```typescript
// 코드 분할
const WorkflowEditor = lazy(() => import('./WorkflowEditor'));
const TemplateLibrary = lazy(() => import('./TemplateLibrary'));

// 번들 크기 목표
// - 초기 번들: < 2MB
// - 지연 로딩 청크: < 1MB
// - 총 번들 크기: < 10MB
```

### 환경 변수
```typescript
interface EnvironmentConfig {
  VITE_API_BASE_URL: string;
  VITE_WEBSOCKET_URL: string;
  VITE_NODE_ENV: 'development' | 'production' | 'test';
  VITE_ENABLE_DEVTOOLS: boolean;
  VITE_SENTRY_DSN?: string;
  VITE_ANALYTICS_ID?: string;
}
```

이러한 기술 요구사항들은 커스텀 더빙 워크플로우 에디터의 견고하고 확장 가능한 구현을 보장하며, 모든 개발 단계에서 준수되어야 합니다.