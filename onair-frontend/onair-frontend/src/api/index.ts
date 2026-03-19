import axios, { AxiosError, type AxiosInstance } from 'axios';

/**
 * API 관련 통합 Export
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

type ErrorResponse = {
  message?: string;
  statusCode?: number;
};

const createApiClient = (): AxiosInstance => {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    withCredentials: true,
    timeout: 30_000,
  });

  instance.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ErrorResponse>) => {
      if (!error.response) {
        return Promise.reject(new Error('네트워크 연결을 확인해주세요.'));
      }

      const fallbackMessage = '요청 처리 중 오류가 발생했습니다.';
      const apiMessage =
        typeof error.response.data === 'string'
          ? error.response.data
          : error.response.data?.message;

      return Promise.reject(
        Object.assign(
          new Error(apiMessage || fallbackMessage),
          error.response?.data ?? { statusCode: error.response.status },
        ),
      );
    },
  );

  return instance;
};

export const apiClient = createApiClient();

export { queryClient } from './queryClient';
export { queryKeys } from './queryKeys';
