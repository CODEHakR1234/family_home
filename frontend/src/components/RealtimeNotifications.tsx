"use client";

import { useRealtimeNotifications } from '@/lib/hooks';

export default function RealtimeNotifications() {
  const { notifications, removeNotification } = useRealtimeNotifications();

  // 알림 타입별 스타일링 맵
  const notificationStyles = {
    success: 'bg-green-50 border-green-400 text-green-800',
    error: 'bg-red-50 border-red-400 text-red-800',
    warning: 'bg-yellow-50 border-yellow-400 text-yellow-800',
    info: 'bg-blue-50 border-blue-400 text-blue-800'
  };

  // 알림 타입별 아이콘 맵
  const notificationIcons = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️'
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`
            p-4 rounded-lg shadow-lg border-l-4 max-w-sm
            transform transition-all duration-300 ease-in-out
            ${notificationStyles[notification.type]}
          `}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center">
                <span className="mr-2">
                  {notificationIcons[notification.type]}
                </span>
                <p className="text-sm font-medium">{notification.message}</p>
              </div>
              <p className="text-xs opacity-75 mt-1">
                {notification.timestamp.toLocaleTimeString()}
              </p>
            </div>
            <button
              onClick={() => removeNotification(notification.id)}
              className="ml-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
} 