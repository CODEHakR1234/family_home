"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { eventsAPI, type Event } from "@/lib/api";
import { useRealtimeNotifications } from '@/lib/hooks';

export default function Calendar() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // 실시간 알림 훅
  const { addNotification } = useRealtimeNotifications();

  const [newEvent, setNewEvent] = useState({
    title: "",
    event_date: "",
    description: "",
    color: "#3B82F6",
  });

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      // 현재 로그인한 사용자의 family_id 가져오기
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const family_id = currentUser.family_id || 1;
      
      const eventsData = await eventsAPI.getEvents({ family_id: family_id });
      setEvents(eventsData);
      setIsLoading(false);
    } catch (error) {
      addNotification('error', '이벤트를 불러올 수 없습니다.');
      setIsLoading(false);
    }
  };

  const createEvent = async () => {
    try {
      if (!newEvent.title.trim() || !newEvent.event_date) {
        alert("제목과 날짜를 입력하세요.");
        return;
      }
      const token = localStorage.getItem('access_token');
      if (!token) {
        alert("로그인이 필요합니다. 로그인 후 다시 시도하세요.");
        return;
      }
      
      // 현재 로그인한 사용자의 family_id 가져오기
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const family_id = currentUser.family_id || 1;
      
      // type="date"는 YYYY-MM-DD 형태이므로 ISO DateTime으로 변환
      const eventDateISO = new Date(newEvent.event_date).toISOString();

      await eventsAPI.createEvent({
        title: newEvent.title,
        description: newEvent.description,
        event_date: eventDateISO,
        family_id: family_id,
        color: newEvent.color,
      });
      
      // 서버에서 최신 데이터를 다시 로드
      await loadEvents();
      setNewEvent({ title: "", event_date: "", description: "", color: "#3B82F6" });
      setShowAddForm(false);
      alert("일정이 추가되었습니다.");
    } catch (error) {
      addNotification('error', error instanceof Error ? error.message : "일정 생성에 실패했습니다.");
    }
  };

  const deleteEvent = async (id: number) => {
    try {
      await eventsAPI.deleteEvent(id);
      // 서버에서 최신 데이터를 다시 로드
      await loadEvents();
    } catch (error) {
      addNotification('error', '이벤트 삭제에 실패했습니다.');
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">📅</div>
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* 헤더 */}
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <Link href="/" className="text-blue-600 hover:text-blue-800 mb-4 inline-block">
                ← 홈으로 돌아가기
              </Link>
              <h1 className="text-3xl font-bold text-gray-800">📅 가족 일정 공유</h1>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              {showAddForm ? "취소" : "새 일정 추가"}
            </button>
          </div>
        </header>

        {/* 새 일정 추가 폼 */}
        {showAddForm && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
            <h3 className="text-xl font-semibold mb-4">새 일정 추가</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="일정 제목"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="date"
                value={newEvent.event_date}
                onChange={(e) => setNewEvent({ ...newEvent, event_date: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="설명"
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="color"
                value={newEvent.color}
                onChange={(e) => setNewEvent({ ...newEvent, color: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={createEvent}
              className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              일정 추가
            </button>
          </div>
        )}

        {/* 일정 목록 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <div key={event.id} className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-start justify-between mb-4">
                <div 
                  className="w-4 h-4 rounded-full flex-shrink-0 mt-1" 
                  style={{ backgroundColor: event.color || '#3B82F6' }}
                ></div>
                <button
                  onClick={() => deleteEvent(event.id)}
                  className="text-red-500 hover:text-red-700 text-lg"
                >
                  ×
                </button>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">{event.title}</h3>
              <p className="text-gray-600 mb-2">{event.description}</p>
              <div className="flex items-center justify-between text-sm text-gray-500">
                <span>📅 {new Date(event.event_date).toLocaleDateString('ko-KR')}</span>
                <span 
                  className="px-2 py-1 rounded-full text-xs text-white"
                  style={{ backgroundColor: event.color || '#3B82F6' }}
                >
                  {event.creator_name || '전체'}
                </span>
              </div>
            </div>
          ))}
        </div>

        {events.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📅</div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">아직 등록된 일정이 없습니다</h3>
            <p className="text-gray-500">새 일정을 추가해보세요!</p>
          </div>
        )}
      </div>
    </main>
  );
}
