import axios from 'axios';
import type {
  LoginRequest,
  SignupRequest,
  LoginResponse,
  SignupResponse,
  LogoutResponse,
  User,
} from '../types/auth.types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const authAxios = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

const AUTH_USER_KEY = 'onair_user';
const AUTH_FLAG_KEY = 'onair_is_authenticated';

const toMessageResponse = (message: string): { message: string } => ({
  message,
});

export const signup = async (data: SignupRequest): Promise<SignupResponse> => {
  try {
    const response = await authAxios.post<string>('/auth/signup', data, {
      responseType: 'text',
    });
    return toMessageResponse(response.data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        (typeof error.response?.data === 'string' && error.response.data) ||
        error.response?.data?.message ||
        '회원가입에 실패했습니다.';
      throw new Error(message);
    }
    throw error;
  }
};

export const login = async (data: LoginRequest): Promise<LoginResponse> => {
  try {
    const response = await authAxios.post<string>('/auth/login', data, {
      responseType: 'text',
    });
    return toMessageResponse(response.data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        (typeof error.response?.data === 'string' && error.response.data) ||
        error.response?.data?.message ||
        '로그인에 실패했습니다.';
      throw new Error(message);
    }
    throw error;
  }
};

export const logout = async (): Promise<LogoutResponse> => {
  try {
    const response = await authAxios.post<string>('/auth/logout', {}, { responseType: 'text' });
    return toMessageResponse(response.data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        (typeof error.response?.data === 'string' && error.response.data) ||
        error.response?.data?.message ||
        '로그아웃에 실패했습니다.';
      throw new Error(message);
    }
    throw error;
  }
};

export const refreshAccessToken = async (): Promise<LoginResponse> => {
  try {
    const response = await authAxios.post<string>('/auth/refresh', {}, { responseType: 'text' });
    return toMessageResponse(response.data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        (typeof error.response?.data === 'string' && error.response.data) ||
        error.response?.data?.message ||
        '세션 갱신에 실패했습니다.';
      throw new Error(message);
    }
    throw error;
  }
};

export const getCurrentUser = (): User | null => {
  const userStr = localStorage.getItem(AUTH_USER_KEY);
  if (!userStr) return null;

  try {
    return JSON.parse(userStr) as User;
  } catch {
    return null;
  }
};

export const setStoredUser = (user: User | null) => {
  if (user) {
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(AUTH_USER_KEY);
  }
};

export const setStoredAuthFlag = (value: boolean) => {
  if (value) {
    localStorage.setItem(AUTH_FLAG_KEY, 'true');
  } else {
    localStorage.removeItem(AUTH_FLAG_KEY);
  }
};

export const loadStoredAuthFlag = (): boolean => {
  return localStorage.getItem(AUTH_FLAG_KEY) === 'true';
};

