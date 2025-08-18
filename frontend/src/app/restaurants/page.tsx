"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { restaurantsAPI, type Restaurant } from "@/lib/api";
import { useRealtimeNotifications } from '@/lib/hooks';

export default function Restaurants() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("rating");
  
  // 실시간 알림 훅
  const { addNotification } = useRealtimeNotifications();

  const [newRestaurant, setNewRestaurant] = useState({
    name: "",
    category: "KOREAN" as "KOREAN" | "CHINESE" | "JAPANESE" | "WESTERN" | "CAFE" | "DESSERT" | "OTHER",
    address: "",
    phone: "",
    rating: 5,
    price_range: "MEDIUM" as "LOW" | "MEDIUM" | "HIGH" | "LUXURY",
    description: "",
    notes: "",
  });

  const categories = [
    { value: "KOREAN", label: "한식" },
    { value: "CHINESE", label: "중식" },
    { value: "JAPANESE", label: "일식" },
    { value: "WESTERN", label: "양식" },
    { value: "CAFE", label: "카페" },
    { value: "DESSERT", label: "디저트" },
    { value: "OTHER", label: "기타" }
  ];

  useEffect(() => {
    loadRestaurants();
  }, []);

  const loadRestaurants = async () => {
    try {
      // 현재 로그인한 사용자의 family_id 가져오기
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const family_id = currentUser.family_id || 1;
      
      const restaurantsData = await restaurantsAPI.getRestaurants({ family_id: family_id });
      setRestaurants(restaurantsData);
      setIsLoading(false);
    } catch (error) {
      addNotification('error', '맛집 정보를 불러올 수 없습니다.');
      setIsLoading(false);
    }
  };

  const createRestaurant = async () => {
    try {
      if (!newRestaurant.name.trim() || !newRestaurant.address.trim()) return;
      
      // 현재 로그인한 사용자의 family_id 가져오기
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const family_id = currentUser.family_id || 1;
      
      await restaurantsAPI.createRestaurant({
        name: newRestaurant.name,
        category: newRestaurant.category,
        address: newRestaurant.address,
        phone: newRestaurant.phone,
        rating: newRestaurant.rating,
        price_range: newRestaurant.price_range,
        description: newRestaurant.description,
        notes: newRestaurant.notes,
        family_id: family_id,
      });
      
      // 서버에서 최신 데이터를 다시 로드
      await loadRestaurants();
      setNewRestaurant({
        name: "", category: "KOREAN", address: "", phone: "", 
        rating: 5, price_range: "MEDIUM", description: "", notes: ""
      });
      setShowAddForm(false);
    } catch (error) {
      addNotification('error', '맛집 정보 생성에 실패했습니다.');
    }
  };

  const toggleFavorite = async (id: number) => {
    try {
      await restaurantsAPI.updateRestaurant(id, { favorite: !restaurants.find(r => r.id === id)?.favorite });
      await loadRestaurants();
    } catch (error) {
      addNotification('error', '즐겨찾기 설정에 실패했습니다.');
    }
  };

  const toggleVisited = async (id: number) => {
    try {
      await restaurantsAPI.updateRestaurant(id, { visited: !restaurants.find(r => r.id === id)?.visited });
      await loadRestaurants();
    } catch (error) {
      addNotification('error', '방문 상태 설정에 실패했습니다.');
    }
  };

  const deleteRestaurant = async (id: number) => {
    try {
      await restaurantsAPI.deleteRestaurant(id);
      await loadRestaurants();
    } catch (error) {
      addNotification('error', '맛집 정보 삭제에 실패했습니다.');
    }
  };

  const getPriceRangeColor = (priceRange: Restaurant["price_range"]) => {
    switch (priceRange) {
      case "LOW": return "bg-green-100 text-green-800";
      case "MEDIUM": return "bg-yellow-100 text-yellow-800";
      case "HIGH": return "bg-red-100 text-red-800";
      case "LUXURY": return "bg-purple-100 text-purple-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getRatingStars = (rating: number) => {
    return "⭐".repeat(Math.floor(rating)) + "☆".repeat(5 - Math.floor(rating));
  };

  const filteredAndSortedRestaurants = restaurants
    .filter(restaurant => {
      if (filter === "all") return true;
      if (filter === "favorite") return restaurant.favorite;
      if (filter === "visited") return restaurant.visited;
      if (filter === "not-visited") return !restaurant.visited;
      return restaurant.category === filter;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.rating - a.rating;
        case "name":
          return a.name.localeCompare(b.name);
        case "addedAt":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        default:
          return 0;
      }
    });

  const favoriteCount = restaurants.filter(r => r.favorite).length;
  const visitedCount = restaurants.filter(r => r.visited).length;

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🍽️</div>
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* 헤더 */}
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <Link href="/" className="text-blue-600 hover:text-blue-800 mb-4 inline-block">
                ← 홈으로 돌아가기
              </Link>
              <h1 className="text-3xl font-bold text-gray-800">🍽️ 가족 맛집 공유</h1>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 transition-colors"
            >
              {showAddForm ? "취소" : "맛집 추가"}
            </button>
          </div>
        </header>

        {/* 새 맛집 추가 폼 */}
        {showAddForm && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
            <h3 className="text-xl font-semibold mb-4">새 맛집 추가</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="맛집 이름"
                value={newRestaurant.name}
                onChange={(e) => setNewRestaurant({ ...newRestaurant, name: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <select
                value={newRestaurant.category}
                onChange={(e) => setNewRestaurant({ ...newRestaurant, category: e.target.value as Restaurant["category"] })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {categories.map(category => (
                  <option key={category.value} value={category.value}>{category.label}</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="주소"
                value={newRestaurant.address}
                onChange={(e) => setNewRestaurant({ ...newRestaurant, address: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <input
                type="text"
                placeholder="전화번호"
                value={newRestaurant.phone}
                onChange={(e) => setNewRestaurant({ ...newRestaurant, phone: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <div className="flex items-center space-x-4">
                <label className="text-sm font-medium text-gray-700">평점:</label>
                <select
                  value={newRestaurant.rating}
                  onChange={(e) => setNewRestaurant({ ...newRestaurant, rating: Number(e.target.value) })}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  {[1, 2, 3, 4, 5].map(rating => (
                    <option key={rating} value={rating}>{rating}점</option>
                  ))}
                </select>
              </div>
              <select
                value={newRestaurant.price_range}
                onChange={(e) => setNewRestaurant({ ...newRestaurant, price_range: e.target.value as Restaurant["price_range"] })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="LOW">저렴</option>
                <option value="MEDIUM">보통</option>
                <option value="HIGH">고급</option>
                <option value="LUXURY">럭셔리</option>
              </select>
              <textarea
                placeholder="맛집 설명"
                value={newRestaurant.description}
                onChange={(e) => setNewRestaurant({ ...newRestaurant, description: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 md:col-span-2"
                rows={3}
              />
              <textarea
                placeholder="메모 (추천 메뉴, 팁 등)"
                value={newRestaurant.notes}
                onChange={(e) => setNewRestaurant({ ...newRestaurant, notes: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 md:col-span-2"
                rows={2}
              />
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={createRestaurant}
                className="bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 transition-colors"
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
                onChange={(e) => setFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="all">전체</option>
                <option value="favorite">즐겨찾기</option>
                <option value="visited">방문한 곳</option>
                <option value="not-visited">방문하지 않은 곳</option>
                {categories.map(category => (
                  <option key={category.value} value={category.value}>{category.label}</option>
                ))}
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="rating">평점순</option>
                <option value="name">이름순</option>
                <option value="addedAt">추가일순</option>
              </select>
            </div>
            <div className="text-sm text-gray-600">
              즐겨찾기: {favoriteCount} • 방문: {visitedCount} • 전체: {restaurants.length}
            </div>
          </div>
        </div>

        {/* 맛집 목록 */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">맛집 목록</h2>
          
          {filteredAndSortedRestaurants.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredAndSortedRestaurants.map((restaurant) => (
                <div
                  key={restaurant.id}
                  className={`border rounded-xl p-6 ${
                    restaurant.favorite 
                      ? 'border-orange-300 bg-orange-50' 
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">
                        {restaurant.name}
                        {restaurant.favorite && <span className="ml-2 text-orange-500">❤️</span>}
                      </h3>
                      <p className="text-sm text-gray-600 mb-1">{restaurant.category}</p>
                      <p className="text-sm text-gray-600 mb-2">{restaurant.address}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span>{getRatingStars(restaurant.rating)} {restaurant.rating}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriceRangeColor(restaurant.price_range)}`}>
                          {restaurant.price_range}
                        </span>
                        <span className={restaurant.visited ? 'text-green-600' : 'text-gray-400'}>
                          {restaurant.visited ? '방문함' : '미방문'}
                        </span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => toggleFavorite(restaurant.id)}
                        className={`p-2 rounded-lg ${
                          restaurant.favorite 
                            ? 'bg-orange-100 text-orange-600' 
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        ❤️
                      </button>
                      <button
                        onClick={() => toggleVisited(restaurant.id)}
                        className={`p-2 rounded-lg ${
                          restaurant.visited 
                            ? 'bg-green-100 text-green-600' 
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        ✅
                      </button>
                      <button
                        onClick={() => deleteRestaurant(restaurant.id)}
                        className="p-2 rounded-lg bg-red-100 text-red-600"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                  
                  {restaurant.description && (
                    <p className="text-gray-700 mb-3">{restaurant.description}</p>
                  )}
                  
                  {restaurant.notes && (
                    <div className="bg-yellow-50 p-3 rounded-lg mb-3">
                      <p className="text-sm text-gray-700"><strong>메모:</strong> {restaurant.notes}</p>
                    </div>
                  )}
                  
                  <div className="text-xs text-gray-500">
                    {restaurant.creator_name ?? '익명'}님이 {new Date(restaurant.created_at).toLocaleDateString('ko-KR')}에 추가
                    {restaurant.phone && ` • 📞 ${restaurant.phone}`}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">🍽️</div>
              <p className="text-gray-600">등록된 맛집이 없습니다.</p>
              <p className="text-gray-500 text-sm mt-2">새로운 맛집을 추가해보세요!</p>
            </div>
          )}
        </div>

        {/* 카테고리별 통계 */}
        {restaurants.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6 mt-8 border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">카테고리별 통계</h3>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              {categories.map(category => {
                const categoryRestaurants = restaurants.filter(r => r.category === category.value);
                const visitedRestaurants = categoryRestaurants.filter(r => r.visited);
                return (
                  <div key={category.value} className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="font-medium text-gray-800">{category.label}</div>
                    <div className="text-sm text-gray-600">
                      {visitedRestaurants.length} / {categoryRestaurants.length}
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