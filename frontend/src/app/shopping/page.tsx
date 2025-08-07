"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface ShoppingItem {
  id: string;
  name: string;
  category: string;
  quantity: string;
  addedBy: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
  addedAt: string;
}

export default function Shopping() {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [newItem, setNewItem] = useState({
    name: "",
    category: "식료품",
    quantity: "1개",
    priority: "medium" as "low" | "medium" | "high",
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [filter, setFilter] = useState<"all" | "completed" | "pending">("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // 카테고리 목록
  const categories = [
    "식료품", "과일/채소", "육류/생선", "유제품", "냉동식품", 
    "조미료", "음료", "과자/간식", "생활용품", "기타"
  ];

  const addItem = () => {
    if (newItem.name.trim()) {
      const item: ShoppingItem = {
        id: Date.now().toString(),
        ...newItem,
        addedBy: "엄마", // 실제로는 로그인한 사용자
        completed: false,
        addedAt: new Date().toISOString(),
      };
      setItems([...items, item]);
      setNewItem({ name: "", category: "식료품", quantity: "1개", priority: "medium" });
      setShowAddForm(false);
    }
  };

  const toggleItem = (id: string) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
  };

  const deleteItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-500";
      case "medium": return "bg-yellow-500";
      case "low": return "bg-green-500";
      default: return "bg-gray-500";
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case "high": return "높음";
      case "medium": return "보통";
      case "low": return "낮음";
      default: return "보통";
    }
  };

  const filteredItems = items.filter(item => {
    const statusMatch = filter === "all" || 
      (filter === "completed" && item.completed) || 
      (filter === "pending" && !item.completed);
    
    const categoryMatch = categoryFilter === "all" || item.category === categoryFilter;
    
    return statusMatch && categoryMatch;
  });

  const completedCount = items.filter(item => item.completed).length;
  const totalCount = items.length;

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* 헤더 */}
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <Link href="/" className="text-blue-600 hover:text-blue-800 mb-4 inline-block">
                ← 홈으로 돌아가기
              </Link>
              <h1 className="text-3xl font-bold text-gray-800">🛒 장보기 리스트</h1>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              {showAddForm ? "취소" : "물품 추가"}
            </button>
          </div>
        </header>

        {/* 새 물품 추가 폼 */}
        {showAddForm && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
            <h3 className="text-xl font-semibold mb-4">새 물품 추가</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <input
                type="text"
                placeholder="물품명"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <select
                value={newItem.category}
                onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="수량 (예: 1개, 2kg)"
                value={newItem.quantity}
                onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <select
                value={newItem.priority}
                onChange={(e) => setNewItem({ ...newItem, priority: e.target.value as "low" | "medium" | "high" })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="low">우선순위 낮음</option>
                <option value="medium">우선순위 보통</option>
                <option value="high">우선순위 높음</option>
              </select>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={addItem}
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                추가
              </button>
            </div>
          </div>
        )}

        {/* 필터 및 통계 */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as "all" | "completed" | "pending")}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="all">전체</option>
                <option value="pending">구매 예정</option>
                <option value="completed">구매 완료</option>
              </select>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="all">전체 카테고리</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div className="text-sm text-gray-600">
              완료: {completedCount} / 전체: {totalCount}
            </div>
          </div>
        </div>

        {/* 장보기 리스트 */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">장보기 목록</h2>
          
          {filteredItems.length > 0 ? (
            <div className="space-y-4">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    item.completed 
                      ? 'bg-gray-50 border-gray-200' 
                      : 'bg-white border-gray-300'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => toggleItem(item.id)}
                      className="w-5 h-5 text-green-600 rounded focus:ring-green-500"
                    />
                    <div>
                      <h3 className={`font-medium ${
                        item.completed ? 'line-through text-gray-500' : 'text-gray-800'
                      }`}>
                        {item.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {item.category} • {item.quantity} • {item.addedBy}님이 추가
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      item.completed 
                        ? 'bg-gray-100 text-gray-600' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {getPriorityText(item.priority)}
                    </span>
                    <button
                      onClick={() => deleteItem(item.id)}
                      className="text-red-600 hover:text-red-800 transition-colors"
                    >
                      삭제
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">🛒</div>
              <p className="text-gray-600">장보기 목록이 비어있습니다.</p>
              <p className="text-gray-500 text-sm mt-2">새로운 물품을 추가해보세요!</p>
            </div>
          )}
        </div>

        {/* 카테고리별 요약 */}
        {items.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6 mt-8 border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">카테고리별 요약</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {categories.map(category => {
                const categoryItems = items.filter(item => item.category === category);
                const completedItems = categoryItems.filter(item => item.completed);
                return (
                  <div key={category} className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="font-medium text-gray-800">{category}</div>
                    <div className="text-sm text-gray-600">
                      {completedItems.length} / {categoryItems.length}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  );
} 