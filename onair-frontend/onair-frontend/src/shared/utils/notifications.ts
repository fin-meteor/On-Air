import { useUIStore } from '@/stores/uiStore';

const resolveMessageFromError = (error: unknown, fallback: string): string => {
  if (!error) return fallback;

  if (typeof error === 'string') {
    return error;
  }

  if (error instanceof Error) {
    return error.message || fallback;
  }

  if (typeof error === 'object' && 'message' in (error as Record<string, unknown>)) {
    const message = (error as Record<string, unknown>).message;
    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }
  }

  return fallback;
};

export const notifySuccess = (message: string, duration?: number) => {
  useUIStore.getState().showToast('success', message, duration);
};

export const notifyInfo = (message: string, duration?: number) => {
  useUIStore.getState().showToast('info', message, duration);
};

export const notifyWarning = (message: string, duration?: number) => {
  useUIStore.getState().showToast('warning', message, duration);
};

export const notifyError = (error: unknown, fallback = '요청 처리 중 오류가 발생했습니다.') => {
  const message = resolveMessageFromError(error, fallback);
  useUIStore.getState().showToast('error', message);
  return message;
};

