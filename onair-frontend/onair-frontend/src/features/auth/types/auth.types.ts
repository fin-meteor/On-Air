/**
 * 인증 관련 타입 정의
 */

/**
 * 사용자 정보
 */
export interface User {
  id?: number | string;
  userId?: string;
  loginId?: string;
  name?: string;
  email?: string;
}

/**
 * 로그인 요청
 */
export interface LoginRequest {
  loginId: string;
  password: string;
}

/**
 * 회원가입 요청
 */
export interface SignupRequest {
  loginId: string;
  password: string;
  name: string;
}

/**
 * 인증 응답 (로그인/회원가입)
 */
export interface AuthMessageResponse {
  message: string;
}

/**
 * 로그아웃 응답
 */
export type LoginResponse = AuthMessageResponse;

export type SignupResponse = AuthMessageResponse;

export type LogoutResponse = AuthMessageResponse;

/**
 * API 에러 응답
 */
export interface ApiError {
  message: string;
  statusCode?: number;
}

