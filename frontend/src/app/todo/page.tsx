"use client";

import { useState } from "react";
import Link from "next/link";

interface Todo {
  id: string;
  title: string;
  description: string;
  familyMember: string;
  priority: "low" | "medium" | "high";
  completed: boolean;
  dueDate: string;
}

export default function Todo() {
  const [todos, setTodos] = useState<Todo[]>([
    {
      id: "1",
      title: "장보기",
      description: "주말 장보기 리스트 준비",
      familyMember: "엄마",
      priority: "high",
      completed: false,
      dueDate: "2024-12-14",
    },
    {
      id: "2",
      title: "숙제하기",
      description: "수학 문제집 10페이지",
      familyMember: "아들",
      priority: "medium",
      completed: true,
      dueDate: "2024-12-13",
    },
  ]);

  const [newTodo, setNewTodo] = useState({
    title: "",
    description: "",
    familyMember: "전체",
    priority: "medium" as "low" | "medium" | "high",
    dueDate: "",
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [filter, setFilter] = useState<"all" | "completed" | "pending">("all");

  const addTodo = () => {
    if (newTodo.title) {
      const todo: Todo = {
        id: Date.now().toString(),
        ...newTodo,
        completed: false,
      };
      setTodos([...todos, todo]);
      setNewTodo({ title: "", description: "", familyMember: "전체", priority: "medium", dueDate: "" });
      setShowAddForm(false);
    }
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-500";
      case "medium": return "bg-yellow-500";
      case "low": return "bg-green-500";
      default: return "bg-gray-500";
    }
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === "completed") return todo.completed;
    if (filter === "pending") return !todo.completed;
    return true;
  });

  const completedCount = todos.filter(todo => todo.completed).length;
  const totalCount = todos.length;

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
              <h1 className="text-3xl font-bold text-gray-800">✅ TODO 리스트</h1>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              {showAddForm ? "취소" : "새 할 일 추가"}
            </button>
          </div>
        </header>

        {/* 진행률 표시 */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">진행률</h3>
            <span className="text-sm text-gray-600">{completedCount} / {totalCount} 완료</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-green-500 h-2 rounded-full transition-all duration-300"
              style={{ width: totalCount > 0 ? `${(completedCount / totalCount) * 100}%` : '0%' }}
            ></div>
          </div>
        </div>

        {/* 필터 버튼 */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === "all" ? "bg-blue-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            전체 ({totalCount})
          </button>
          <button
            onClick={() => setFilter("pending")}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === "pending" ? "bg-blue-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            진행중 ({totalCount - completedCount})
          </button>
          <button
            onClick={() => setFilter("completed")}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === "completed" ? "bg-blue-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            완료 ({completedCount})
          </button>
        </div>

        {/* 새 할 일 추가 폼 */}
        {showAddForm && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
            <h3 className="text-xl font-semibold mb-4">새 할 일 추가</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="할 일 제목"
                value={newTodo.title}
                onChange={(e) => setNewTodo({ ...newTodo, title: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="date"
                value={newTodo.dueDate}
                onChange={(e) => setNewTodo({ ...newTodo, dueDate: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={newTodo.familyMember}
                onChange={(e) => setNewTodo({ ...newTodo, familyMember: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="전체">전체</option>
                <option value="아빠">아빠</option>
                <option value="엄마">엄마</option>
                <option value="아들">아들</option>
                <option value="딸">딸</option>
              </select>
              <select
                value={newTodo.priority}
                onChange={(e) => setNewTodo({ ...newTodo, priority: e.target.value as "low" | "medium" | "high" })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="low">낮음</option>
                <option value="medium">보통</option>
                <option value="high">높음</option>
              </select>
            </div>
            <textarea
              placeholder="상세 설명"
              value={newTodo.description}
              onChange={(e) => setNewTodo({ ...newTodo, description: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 mt-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
            <button
              onClick={addTodo}
              className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              할 일 추가
            </button>
          </div>
        )}

        {/* TODO 목록 */}
        <div className="space-y-4">
          {filteredTodos.map((todo) => (
            <div 
              key={todo.id} 
              className={`bg-white rounded-xl shadow-lg p-6 border border-gray-100 transition-all duration-300 ${
                todo.completed ? 'opacity-75' : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mt-1 ${
                      todo.completed 
                        ? 'bg-green-500 border-green-500 text-white' 
                        : 'border-gray-300 hover:border-green-500'
                    }`}
                  >
                    {todo.completed && '✓'}
                  </button>
                  <div className="flex-1">
                    <h3 className={`text-xl font-semibold text-gray-800 mb-2 ${
                      todo.completed ? 'line-through text-gray-500' : ''
                    }`}>
                      {todo.title}
                    </h3>
                    <p className={`text-gray-600 mb-3 ${
                      todo.completed ? 'line-through text-gray-400' : ''
                    }`}>
                      {todo.description}
                    </p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>👤 {todo.familyMember}</span>
                      {todo.dueDate && (
                        <span>📅 {new Date(todo.dueDate).toLocaleDateString('ko-KR')}</span>
                      )}
                      <span className={`px-2 py-1 rounded-full text-xs text-white ${getPriorityColor(todo.priority)}`}>
                        {todo.priority === 'high' ? '높음' : todo.priority === 'medium' ? '보통' : '낮음'}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="text-red-500 hover:text-red-700 text-lg ml-4"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredTodos.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">✅</div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              {filter === "all" ? "아직 등록된 할 일이 없습니다" : 
               filter === "completed" ? "완료된 할 일이 없습니다" : "진행중인 할 일이 없습니다"}
            </h3>
            <p className="text-gray-500">새로운 할 일을 추가해보세요!</p>
          </div>
        )}
      </div>
    </main>
  );
}
