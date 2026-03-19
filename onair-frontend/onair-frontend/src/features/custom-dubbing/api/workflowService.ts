import { apiClient } from '@/api';
import { AxiosError } from 'axios';
import axios from 'axios'; // 추가
import type { Node, Edge } from 'reactflow';

/**
 * 워크플로우 관련 API 서비스
 */

/**
 * 워크플로우 실행 요청
 */
export interface WorkflowExecuteRequest {
  nodes: Node[];
  edges: Edge[];
  config?: Record<string, unknown>;  // any → unknown
  title: string;
  description: string;
  projectType: string;
  projectId?: string | null; // 추가
  file?: File; // 파일 추가
}

/**
 * 워크플로우 실행 응답
 */
export interface WorkflowExecuteResponse {
  success: boolean;
  project_id: string;
  status: 'running' | 'completed' | 'error';
  message?: string;
  translationText?: string; // 번역 텍스트 추가
}

/**
 * 워크플로우 실행 상태
 */
export interface WorkflowExecutionStatus {
  id: string;
  workflowId?: string;
  status: 'idle' | 'running' | 'paused' | 'completed' | 'error' | 'stopped';
  progress: number; // 0-100
  startTime?: string;
  endTime?: string;
  nodeStates: Record<string, {
    status: 'idle' | 'running' | 'completed' | 'error' | 'paused';
    progress: number;
    result?: unknown;  // any → unknown
    error?: string;
    message?: string;
  }>;
  results?: Record<string, unknown>;  // any → unknown
  errors?: Array<{
    nodeId: string;
    message: string;
    timestamp: string;
  }>;
}

/**
 * 워크플로우 저장 요청
 */
export interface WorkflowSaveRequest {
  projectId: string | null; // 추가: projectId가 없으면 null, 있으면 기존 projectId
  nodes: Node[];
  edges: Edge[];
  title: string;
  description: string;
  projectType: string;
}

/**
 * 워크플로우 저장 응답
 */
export interface WorkflowSaveResponse {
  success: boolean;
  projectId: string; // 응답에서 받은 projectId
  message: string;
}

/**
 * 워크플로우 실행 시작
 */
export const executeWorkflow = async (
  request: WorkflowExecuteRequest,
  file?: File
): Promise<WorkflowExecuteResponse> => {
  try {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
    const url = `${API_BASE_URL}/workflows/execute`;
    
    // 노드의 type을 변환: 'ai-agent' → data.agentType, 'sticky-note'는 그대로 유지
    const transformedNodes = request.nodes.map((node) => {
      // sticky-note 노드는 그대로 유지
      if (node.type === 'sticky-note') {
        return node;
      }
      
      // ai-agent 노드는 type을 data.agentType으로 변경
      if (node.type === 'ai-agent' && (node.data as { agentType?: string })?.agentType) {
        return {
          ...node,
          type: (node.data as { agentType: string }).agentType,
        };
      }
      
      // 이미 실제 노드 타입인 경우 그대로 유지
      return node;
    });
    
    // FormData 생성
    const formData = new FormData();
    
    // workflow 데이터를 JSON 문자열로 변환 (변환된 nodes 사용)
    const workflowData = {
      projectId: request.projectId || null,
      nodes: transformedNodes,
      edges: request.edges,
      config: request.config || {},
      title: request.title,
      description: request.description,
      projectType: request.projectType,
    };
    formData.append('workflow', JSON.stringify(workflowData));
    
    // 파일이 있으면 추가
    if (file) {
      formData.append('file', file);
    }
    
    // 백엔드가 JSON 응답을 반환하므로 기본 responseType 사용
    const response = await axios.post<WorkflowExecuteResponse>(
      url,
      formData,
      {
        timeout: 60000,
        withCredentials: true,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    // JSON 응답 파싱
    const responseData = response.data;

    // translationText가 있으면 텍스트 파일로 다운로드
    if (responseData.translationText) {
      const blob = new Blob([responseData.translationText], { type: 'text/plain' });
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'translation.txt';
      document.body.appendChild(link);
      link.click();
      
      // 다운로드 후 정리
      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
      }, 100);
    }

    // 응답 반환 (기존 형식에 맞춰 변환)
    return {
      success: responseData.success,
      project_id: responseData.project_id,
      status: responseData.status,
      message: responseData.message,
      translationText: responseData.translationText,
    };
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      // 403 에러인 경우 더 자세한 메시지 제공
      if (error.response?.status === 403) {
        throw new Error('인증에 실패했습니다. 로그인 상태를 확인해주세요.');
      }
      
      // JSON 에러 응답 처리
      if (error.response?.data) {
        try {
          const errorData = typeof error.response.data === 'string' 
            ? JSON.parse(error.response.data)
            : error.response.data;
          throw new Error(errorData.message || '워크플로우 실행에 실패했습니다.');
        } catch {
          // JSON 파싱 실패 시 원본 메시지 사용
        }
      }
      
      throw new Error(
        (error.response?.data as { message?: string })?.message || 
        error.message || 
        '워크플로우 실행에 실패했습니다.'
      );
    }
    throw error;
  }
};

/**
 * 워크플로우 실행 상태 조회
 */
export const getExecutionStatus = async (
  projectId: string
): Promise<WorkflowExecutionStatus> => {
  try {
    console.log('[getExecutionStatus] 요청 시작:', { projectId });
    
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
    const url = `${API_BASE_URL}/workflows/executions/${projectId}`;
    
    // executeWorkflow와 동일하게 axios 직접 사용
    // apiClient의 인터셉터가 에러를 변환하여 원본 정보를 잃을 수 있음
    const response = await axios.get(
      url,
      {
        timeout: 30000,
        withCredentials: true, // 쿠키 인증을 위해 필수
        responseType: 'text', // text/plain 응답을 받기 위해
        headers: {
          Accept: '*/*', // application/json 대신 모든 타입 허용
        },
      }
    );

    console.log('[getExecutionStatus] 응답 받음:', {
      status: response.status,
      contentType: response.headers['content-type'] || response.headers['Content-Type'],
      dataType: typeof response.data,
      dataLength: typeof response.data === 'string' ? response.data.length : 'N/A',
      dataPreview: typeof response.data === 'string' ? response.data.substring(0, 500) : response.data,
    });

    // text/plain 응답을 JSON으로 파싱
    let parsedData: {
      success: boolean;
      data: WorkflowExecutionStatus;
    };

    if (typeof response.data === 'string') {
      try {
        parsedData = JSON.parse(response.data);
        console.log('[getExecutionStatus] JSON 파싱 성공:', {
          hasSuccess: parsedData.success,
          hasData: !!parsedData.data,
          nodeStatesCount: parsedData.data?.nodeStates ? Object.keys(parsedData.data.nodeStates).length : 0,
        });
      } catch (parseError) {
        console.error('[getExecutionStatus] JSON 파싱 실패:', {
          error: parseError,
          data: response.data.substring(0, 500),
        });
        throw new Error('응답 데이터를 파싱할 수 없습니다.');
      }
    } else {
      parsedData = response.data as {
        success: boolean;
        data: WorkflowExecutionStatus;
      };
    }

    if (parsedData.success && parsedData.data) {
      console.log('[getExecutionStatus] 최종 반환 데이터:', {
        id: parsedData.data.id,
        status: parsedData.data.status,
        progress: parsedData.data.progress,
        nodeStatesCount: Object.keys(parsedData.data.nodeStates || {}).length,
      });
      return parsedData.data;
    }

    if (parsedData && 'data' in parsedData && parsedData.data) {
      console.log('[getExecutionStatus] success 없이 data 직접 사용');
      return parsedData.data as WorkflowExecutionStatus;
    }

    throw new Error('실행 상태를 조회할 수 없습니다.');
  } catch (error: unknown) {
    console.error('[getExecutionStatus] 에러 발생:', error);
    
    // apiClient 인터셉터가 변환한 에러도 처리
    if (error instanceof Error && 'statusCode' in error) {
      const statusCode = (error as { statusCode?: number }).statusCode;
      console.error('[getExecutionStatus] 변환된 에러 상세:', {
        message: error.message,
        statusCode,
      });
      
      if (statusCode === 403) {
        throw new Error('인증에 실패했습니다. 로그인 상태를 확인해주세요.');
      }
      
      throw error;
    }
    
    if (error instanceof AxiosError) {
      console.error('[getExecutionStatus] Axios 에러 상세:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        headers: error.response?.headers,
        data: error.response?.data,
        dataType: typeof error.response?.data,
      });
      
      // 403 에러인 경우 더 자세한 메시지 제공
      if (error.response?.status === 403) {
        throw new Error('인증에 실패했습니다. 로그인 상태를 확인해주세요.');
      }
      
      // 404 에러인 경우 (프로젝트가 아직 생성되지 않았을 수 있음)
      if (error.response?.status === 404) {
        throw new Error('실행 상태를 찾을 수 없습니다. 프로젝트가 아직 생성 중일 수 있습니다.');
      }
      
      if (typeof error.response?.data === 'string') {
        try {
          const errorData = JSON.parse(error.response.data);
          throw new Error(errorData.message || '실행 상태 조회에 실패했습니다.');
        } catch {
          throw new Error(error.response.data || '실행 상태 조회에 실패했습니다.');
        }
      }
      
      throw new Error(
        (error.response?.data as { message?: string })?.message || 
        error.message || 
        `실행 상태 조회에 실패했습니다. (상태 코드: ${error.response?.status})`
      );
    }
    
    // 일반 에러인 경우
    if (error instanceof Error) {
      throw error;
    }
    
    throw new Error('실행 상태 조회에 실패했습니다.');
  }
};

/**
 * 워크플로우 저장
 */
export const saveWorkflow = async (
  request: WorkflowSaveRequest
): Promise<WorkflowSaveResponse> => {
  try {
    // 노드의 type을 변환: 'ai-agent' → data.agentType, 'sticky-note'는 그대로 유지
    const transformedNodes = request.nodes.map((node) => {
      // sticky-note 노드는 그대로 유지
      if (node.type === 'sticky-note') {
        return node;
      }
      
      // ai-agent 노드는 type을 data.agentType으로 변경
      if (node.type === 'ai-agent' && (node.data as { agentType?: string })?.agentType) {
        return {
          ...node,
          type: (node.data as { agentType: string }).agentType, // type을 agentType 값으로 변경
        };
      }
      
      // 이미 실제 노드 타입인 경우 그대로 유지
      return node;
    });
    
    const transformedRequest = {
      ...request,
      nodes: transformedNodes, // 변환된 nodes 사용
    };
    
    const response = await apiClient.post<WorkflowSaveResponse>(
      `/workflows/save`,
      transformedRequest,
      {
        timeout: 30000,
      }
    );

    return response.data;
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        '워크플로우 저장에 실패했습니다.'
      );
    }
    throw error;
  }
};

/**
 * 노드 결과 다운로드 (translation-agent 등 텍스트 파일 반환)
 */
export const downloadNodeResult = async (
  projectId: string,
  nodeId: string
): Promise<void> => {
  try {
    console.log('[downloadNodeResult] 요청 시작:', { projectId, nodeId });
    
    const response = await apiClient.get(
      `/workflows/executions/${projectId}/nodes/${nodeId}/download`,
      {
        responseType: 'blob', // 중요: blob으로 받아야 함
        timeout: 30000,
        headers: {
          Accept: '*/*', // JSON 대신 모든 타입 허용
        },
      }
    );

    console.log('[downloadNodeResult] 응답 받음:', {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      dataType: response.data instanceof Blob ? 'Blob' : typeof response.data,
      dataSize: response.data instanceof Blob ? response.data.size : 'N/A',
    });

    // Content-Disposition 헤더에서 파일명 추출 (대소문자 구분 없이)
    const contentDisposition = 
      response.headers['content-disposition'] || 
      response.headers['Content-Disposition'] ||
      (response.headers as Record<string, string>)['content-disposition'];
    
    console.log('[downloadNodeResult] Content-Disposition:', contentDisposition);
    
    let filename = 'translation.txt';
    
    if (contentDisposition) {
      const contentDispositionStr = typeof contentDisposition === 'string' 
        ? contentDisposition 
        : String(contentDisposition);
      
      // filename= 또는 filename*= 형식 모두 처리
      const filenameMatch = contentDispositionStr.match(
        /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/i
      );
      
      if (filenameMatch && filenameMatch[1]) {
        filename = filenameMatch[1].replace(/['"]/g, '');
        // UTF-8 인코딩 처리 (filename*=UTF-8''... 형태)
        if (filename.startsWith("UTF-8''")) {
          filename = decodeURIComponent(filename.replace("UTF-8''", ''));
        }
      }
    }

    console.log('[downloadNodeResult] 파일명:', filename);
    console.log('[downloadNodeResult] Blob 생성 시작');

    // Blob 생성 및 다운로드
    const blob = new Blob([response.data], { type: 'text/plain' });
    console.log('[downloadNodeResult] Blob 생성 완료:', {
      size: blob.size,
      type: blob.type,
    });
    
    // Blob 내용 미리보기 (텍스트인 경우)
    if (blob.type === 'text/plain') {
      blob.text().then(text => {
        console.log('[downloadNodeResult] 파일 내용 미리보기 (처음 200자):', text.substring(0, 200));
      }).catch(err => {
        console.warn('[downloadNodeResult] 파일 내용 읽기 실패:', err);
      });
    }
    
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    console.log('[downloadNodeResult] 다운로드 시작:', filename);
    a.click();
    
    // 다운로드 후 정리
    setTimeout(() => {
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      console.log('[downloadNodeResult] 다운로드 완료 및 정리');
    }, 100);
  } catch (error: unknown) {
    console.error('[downloadNodeResult] 에러 발생:', error);
    
    if (error instanceof AxiosError) {
      console.error('[downloadNodeResult] Axios 에러 상세:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        headers: error.response?.headers,
        data: error.response?.data,
      });
      
      // blob 응답의 경우 에러도 blob일 수 있음
      if (error.response?.data instanceof Blob) {
        const errorText = await error.response.data.text();
        console.error('[downloadNodeResult] 에러 응답 (Blob):', errorText);
        try {
          const errorJson = JSON.parse(errorText);
          throw new Error(errorJson.message || '파일 다운로드에 실패했습니다.');
        } catch {
          throw new Error('파일 다운로드에 실패했습니다.');
        }
      }
      throw new Error(
        (error.response?.data as { message?: string })?.message || 
        error.message || 
        '파일 다운로드에 실패했습니다.'
      );
    }
    throw error;
  }
};