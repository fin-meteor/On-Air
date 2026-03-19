import { useCallback, useEffect, useRef, useState } from "react";
import { getProcessingStatus } from "../api/processingService";
import type { ManualProcessingStatus } from "../types/manualDubbing.types";

/**
 * 처리 상태 폴링 훅 : MVP단계에서 메뉴얼더빙 구현에는 웹소켓을 사용하지않고 폴링으로 더빙 진행상태를 확인시킴
 *
 * 백엔드 API는 userId 기반으로 조회하므로 파라미터 없이 호출
 * @param enabled 폴링 활성화 여부
 * @param interval 폴링 간격 (ms, 기본값: 2000)
 */
export const useProcessingPolling = (
  enabled: boolean = true,
  interval: number = 2000,
  startDelay: number = 0
) => {
  const [status, setStatus] = useState<ManualProcessingStatus | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<number | null>(null);
  const retryCountRef = useRef(0);
  const maxRetries = 3;

  // 폴링 함수
  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const poll = useCallback(async () => {
    if (!enabled) return;

    try {
      setIsLoading(true);
      setError(null);

      const result = await getProcessingStatus();
      setStatus(result);
      retryCountRef.current = 0;

      if (result.status === "completed" || result.status === "failed") {
        stopPolling();
      }
    } catch (err) {
      console.error("Polling error:", err);

      retryCountRef.current++;

      if (retryCountRef.current >= maxRetries) {
        setError(
          err instanceof Error
            ? err.message
            : "상태 확인 중 오류가 발생했습니다."
        );
        stopPolling();
      }
    } finally {
      setIsLoading(false);
    }
  }, [enabled, maxRetries, stopPolling]);

  // 폴링 시작
  const startPolling = useCallback(() => {
    if (intervalRef.current) return;

    // 즉시 poll 실행 X → startDelay 후 실행
    const timeout = setTimeout(() => {
      poll();
      intervalRef.current = window.setInterval(poll, interval);
    }, startDelay);

    // cleanup 시 timeout 제거
    return () => clearTimeout(timeout);
  }, [interval, poll, startDelay]);

  // 수동 새로고침
  const refresh = () => {
    retryCountRef.current = 0;
    poll();
  };

  // enabled 변경 시 처리
  useEffect(() => {
    if (enabled) {
      startPolling();
    } else {
      stopPolling();
      setStatus(null);
      setError(null);
    }

    return () => {
      stopPolling();
    };
  }, [enabled, startPolling, stopPolling]);

  // 언마운트 시 cleanup
  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, [stopPolling]);

  return {
    status,
    isLoading,
    error,
    refresh,
    startPolling,
    stopPolling,
  };
};
