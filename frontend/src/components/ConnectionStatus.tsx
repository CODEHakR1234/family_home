"use client";

import { useConnectionStatus } from '@/lib/hooks';

export default function ConnectionStatus() {
  const { isOnline, lastPing } = useConnectionStatus();

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <div className={`
        flex items-center space-x-2 px-3 py-2 rounded-full shadow-lg
        ${isOnline 
          ? 'bg-green-100 text-green-800 border border-green-200' 
          : 'bg-red-100 text-red-800 border border-red-200'
        }
      `}>
        <div className={`
          w-2 h-2 rounded-full animate-pulse
          ${isOnline ? 'bg-green-500' : 'bg-red-500'}
        `} />
        <span className="text-xs font-medium">
          {isOnline ? '온라인' : '오프라인'}
        </span>
        {lastPing && (
          <span className="text-xs opacity-75">
            {lastPing.toLocaleTimeString()}
          </span>
        )}
      </div>
    </div>
  );
} 