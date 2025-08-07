"use client";

import { useState } from "react";
import Link from "next/link";

interface Event {
  id: string;
  title: string;
  date: string;
  description: string;
  familyMember: string;
  color: string;
}

export default function Calendar() {
  const [events, setEvents] = useState<Event[]>([
    {
      id: "1",
      title: "아빠 생일",
      date: "2024-12-15",
      description: "아빠 생일 파티 준비",
      familyMember: "아빠",
      color: "bg-red-500",
    },
    {
      id: "2",
      title: "가족 여행",
      date: "2024-12-20",
      description: "제주도 가족 여행",
      familyMember: "전체",
      color: "bg-blue-500",
    },
  ]);

  const [newEvent, setNewEvent] = useState({
    title: "",
    date: "",
    description: "",
    familyMember: "전체",
  });

  const [showAddForm, setShowAddForm] = useState(false);

  const addEvent = () => {
    if (newEvent.title && newEvent.date) {
      const event: Event = {
        id: Date.now().toString(),
        ...newEvent,
        color: getRandomColor(),
      };
      setEvents([...events, event]);
      setNewEvent({ title: "", date: "", description: "", familyMember: "전체" });
      setShowAddForm(false);
    }
  };

  const getRandomColor = () => {
    const colors = ["bg-red-500", "bg-blue-500", "bg-green-500", "bg-yellow-500", "bg-purple-500", "bg-pink-500"];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const deleteEvent = (id: string) => {
    setEvents(events.filter(event => event.id !== id));
  };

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
                value={newEvent.date}
                onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="설명"
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={newEvent.familyMember}
                onChange={(e) => setNewEvent({ ...newEvent, familyMember: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="전체">전체</option>
                <option value="아빠">아빠</option>
                <option value="엄마">엄마</option>
                <option value="아들">아들</option>
                <option value="딸">딸</option>
              </select>
            </div>
            <button
              onClick={addEvent}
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
                <div className={`w-4 h-4 rounded-full ${event.color} flex-shrink-0 mt-1`}></div>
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
                <span>📅 {new Date(event.date).toLocaleDateString('ko-KR')}</span>
                <span className={`px-2 py-1 rounded-full text-xs text-white ${event.color}`}>
                  {event.familyMember}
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
