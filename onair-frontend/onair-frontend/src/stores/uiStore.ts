import { create } from 'zustand';
import {
  clearStoredProjectId,
  getStoredProjectId,
  setStoredProjectId,
} from '@/shared/utils/projectStorage';

/**
 * Toast 타입
 */
export type ToastType = 'success' | 'error' | 'warning' | 'info';

/**
 * Toast 메시지 인터페이스
 */
export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

/**
 * UI Store 상태 타입
 */
interface UIState {
  // 상태
  isSidebarOpen: boolean;
  isModalOpen: boolean;
  modalContent: React.ReactNode | null;
  toasts: Toast[];
  lastProjectId: string | null;

  // 사이드바 액션
  openSidebar: () => void;
  closeSidebar: () => void;
  toggleSidebar: () => void;

  // 모달 액션
  openModal: (content: React.ReactNode) => void;
  closeModal: () => void;

  // 프로젝트 ID
  setLastProjectId: (projectId: string | null) => void;

  // 토스트 액션
  showToast: (type: ToastType, message: string, duration?: number) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

/**
 * UI Store
 *
 * 전역 UI 상태를 관리합니다.
 * - 사이드바 열림/닫힘
 * - 모달 열림/닫힘 및 내용
 * - 토스트 알림
 * - 최근 projectId 보관
 */
export const useUIStore = create<UIState>((set) => ({
  // 초기 상태
  isSidebarOpen: true,
  isModalOpen: false,
  modalContent: null,
  toasts: [],
  lastProjectId: getStoredProjectId(),

  // 사이드바 열기
  openSidebar: () => set({ isSidebarOpen: true }),

  // 사이드바 닫기
  closeSidebar: () => set({ isSidebarOpen: false }),

  // 사이드바 토글
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

  // 모달 열기
  openModal: (content) =>
    set({
      isModalOpen: true,
      modalContent: content,
    }),

  // 모달 닫기
  closeModal: () =>
    set({
      isModalOpen: false,
      modalContent: null,
    }),

  // 최근 projectId 기록
  setLastProjectId: (projectId) => {
    if (projectId) {
      setStoredProjectId(projectId);
    } else {
      clearStoredProjectId();
    }
    set({ lastProjectId: projectId });
  },

  // 토스트 표시
  showToast: (type, message, duration = 3000) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    const newToast: Toast = { id, type, message, duration };

    set((state) => ({
      toasts: [...state.toasts, newToast],
    }));

    // 자동 제거
    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      }, duration);
    }
  },

  // 토스트 제거
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  // 모든 토스트 제거
  clearToasts: () => set({ toasts: [] }),
}));
