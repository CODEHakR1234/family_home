"use client";

import { useRealtimeData, useRealtimeNotifications } from '@/lib/hooks';
import { eventsAPI, postsAPI, albumsAPI, realtimeAPI } from '@/lib/api';

export default function RealtimeDashboard() {
  const { addNotification } = useRealtimeNotifications();

  // 실시간 데이터 훅들
  const events = useRealtimeData(() => eventsAPI.getEvents(), [], 5000);
  const posts = useRealtimeData(() => postsAPI.getPosts(), [], 10000);
  const albums = useRealtimeData(() => albumsAPI.getAlbums(), [], 10000);
  const realtimeStatus = useRealtimeData(() => realtimeAPI.getRealtimeStatus(), [], 2000);

  const handleRefresh = () => {
    events.refresh();
    posts.refresh();
    albums.refresh();
    realtimeStatus.refresh();
    addNotification('info', '데이터가 새로고침되었습니다.');
  };

  const getLastUpdated = (date: Date | null) => {
    if (!date) return '업데이트 없음';
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    
    if (seconds < 60) return `${seconds}초 전`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}분 전`;
    return `${Math.floor(seconds / 3600)}시간 전`;
  };

  // 날짜 계산 유틸리티 함수들
  const getWeekStart = () => {
    const now = new Date();
    return new Date(now.setDate(now.getDate() - now.getDay()));
  };

  const getWeekEnd = () => {
    const weekStart = getWeekStart();
    return new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);
  };

  const isThisWeek = (date: Date) => {
    const weekStart = getWeekStart();
    const weekEnd = getWeekEnd();
    return date >= weekStart && date <= weekEnd;
  };

  const isThisMonth = (date: Date) => {
    const now = new Date();
    return date.getMonth() === now.getMonth() && 
           date.getFullYear() === now.getFullYear();
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">실시간 대시보드</h2>
        <button
          onClick={handleRefresh}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          새로고침
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {/* 일정 통계 */}
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-green-800">일정</h3>
              <p className="text-2xl font-bold text-green-900">
                {events.data ? events.data.length : 0}
              </p>
              <p className="text-sm text-green-600">
                이번 주: {events.data ? events.data.filter(e => isThisWeek(new Date(e.event_date))).length : 0}
              </p>
            </div>
            <div className="text-4xl">📅</div>
          </div>
          <div className="mt-2 text-xs text-green-600">
            {events.loading ? '업데이트 중...' : `마지막 업데이트: ${getLastUpdated(events.lastUpdated)}`}
          </div>
        </div>

        {/* 게시글 통계 */}
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-purple-800">게시글</h3>
              <p className="text-2xl font-bold text-purple-900">
                {posts.data ? posts.data.length : 0}
              </p>
              <p className="text-sm text-purple-600">
                이번 달: {posts.data ? posts.data.filter(p => isThisMonth(new Date(p.created_at))).length : 0}
              </p>
            </div>
            <div className="text-4xl">📝</div>
          </div>
          <div className="mt-2 text-xs text-purple-600">
            {posts.loading ? '업데이트 중...' : `마지막 업데이트: ${getLastUpdated(posts.lastUpdated)}`}
          </div>
        </div>

        {/* 앨범 통계 */}
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-blue-800">앨범</h3>
              <p className="text-2xl font-bold text-blue-900">
                {albums.data ? albums.data.length : 0}
              </p>
              <p className="text-sm text-blue-600">
                총 사진: {albums.data ? albums.data.reduce((total, album) => total + (album.photo_count || 0), 0) : 0}장
              </p>
            </div>
            <div className="text-4xl">📸</div>
          </div>
          <div className="mt-2 text-xs text-blue-600">
            {albums.loading ? '업데이트 중...' : `마지막 업데이트: ${getLastUpdated(albums.lastUpdated)}`}
          </div>
        </div>

        {/* 장보기 통계 제거 */}
      </div>

      {/* 실시간 활동 로그 */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">최근 활동</h3>
        <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
          {/* 최근 할일 제거 */}
          {events.data && events.data.length > 0 && (
            <div className="mb-3">
              <p className="text-sm text-gray-600">
                📅 다음 일정: {events.data[0]?.title} ({new Date(events.data[0]?.event_date).toLocaleDateString()})
              </p>
            </div>
          )}
          {posts.data && posts.data.length > 0 && (
            <div className="mb-3">
              <p className="text-sm text-gray-600">
                💬 최근 게시글: {posts.data[0]?.title}
              </p>
            </div>
          )}
          {albums.data && albums.data.length > 0 && (
            <div className="mb-3">
              <p className="text-sm text-gray-600">
                📸 최근 앨범: {albums.data[0]?.title} ({albums.data[0]?.photo_count || 0}장)
              </p>
            </div>
          )}
          {/* 장보기 최근 항목 제거 */}
          
          {/* 실시간 시스템 상태 (현 기능만 반영) */}
          {realtimeStatus.data && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">📊 실시간 시스템 상태</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-gray-600">오늘 생성된 일정:</span>
                  <span className="ml-1 font-medium">{realtimeStatus.data.today_activity?.events_created || 0}개</span>
                </div>
                <div>
                  <span className="text-gray-600">오늘 생성된 게시글:</span>
                  <span className="ml-1 font-medium">{realtimeStatus.data.today_activity?.posts_created || 0}개</span>
                </div>
                <div>
                  <span className="text-gray-600">오늘 생성된 앨범:</span>
                  <span className="ml-1 font-medium">{realtimeStatus.data.today_activity?.albums_created || 0}개</span>
                </div>
              </div>
              <div className="mt-2 text-xs text-gray-500">
                마지막 업데이트: {realtimeStatus.data.timestamp ? new Date(realtimeStatus.data.timestamp).toLocaleTimeString() : 'N/A'}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 