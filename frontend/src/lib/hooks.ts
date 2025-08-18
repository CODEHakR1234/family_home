/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect, useCallback } from 'react';

// 실시간 데이터 관리를 위한 커스텀 훅
export function useRealtimeData<T>(
  fetchFunction: () => Promise<T>,
  dependencies: React.DependencyList = [],
  interval: number = 5000 // 5초마다 자동 새로고침
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await fetchFunction();
      setData(result);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : '데이터 로딩 실패');
    } finally {
      setLoading(false);
    }
  }, [fetchFunction]);

  // 초기 로딩
  useEffect(() => {
    fetchData();
  }, dependencies);

  // 자동 새로고침
  useEffect(() => {
    const intervalId = setInterval(fetchData, interval);
    return () => clearInterval(intervalId);
  }, [fetchData, interval]);

  // 수동 새로고침 함수
  const refresh = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    lastUpdated,
    refresh,
    setData // 직접 데이터 수정을 위한 setter
  };
}

// 실시간 상태 관리 훅
export function useRealtimeState<T>(initialValue: T) {
  const [state, setState] = useState<T>(initialValue);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const updateState = useCallback((newValue: T | ((prev: T) => T)) => {
    setState(newValue);
    setLastUpdated(new Date());
  }, []);

  return {
    state,
    setState: updateState,
    lastUpdated
  };
}

// 실시간 알림 훅
export function useRealtimeNotifications() {
  const [notifications, setNotifications] = useState<Array<{
    id: string;
    type: 'success' | 'error' | 'info' | 'warning';
    message: string;
    timestamp: Date;
  }>>([]);

  const addNotification = useCallback((
    type: 'success' | 'error' | 'info' | 'warning',
    message: string
  ) => {
    const id = Date.now().toString();
    const notification = {
      id,
      type,
      message,
      timestamp: new Date()
    };
    
    setNotifications(prev => [...prev, notification]);
    
    // 5초 후 자동 제거
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAllNotifications
  };
}

// 실시간 연결 상태 훅
export function useConnectionStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const [lastPing, setLastPing] = useState<Date | null>(null);

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await fetch('/api/health', { 
          method: 'GET',
          cache: 'no-cache'
        });
        
        if (response.ok) {
          setIsOnline(true);
          setLastPing(new Date());
        } else {
          setIsOnline(false);
        }
      } catch {
        setIsOnline(false);
      }
    };

    // 초기 연결 확인
    checkConnection();

    // 주기적 연결 확인 (30초마다)
    const intervalId = setInterval(checkConnection, 30000);

    // 온라인/오프라인 이벤트 리스너
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return {
    isOnline,
    lastPing
  };
} 