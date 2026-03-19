const STORAGE_KEY = 'onair:lastProjectId';

let memoryFallback: string | null = null;

const canUseLocalStorage = (): boolean => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const testKey = '__onair_storage_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
};

export const getStoredProjectId = (): string | null => {
  if (canUseLocalStorage()) {
    return window.localStorage.getItem(STORAGE_KEY);
  }
  return memoryFallback;
};

export const setStoredProjectId = (projectId: string): void => {
  if (canUseLocalStorage()) {
    window.localStorage.setItem(STORAGE_KEY, projectId);
  } else {
    memoryFallback = projectId;
  }
};

export const clearStoredProjectId = (): void => {
  if (canUseLocalStorage()) {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  memoryFallback = null;
};

