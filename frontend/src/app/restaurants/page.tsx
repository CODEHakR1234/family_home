"use client";

import { useState } from "react";
import Link from "next/link";

interface Restaurant {
  id: string;
  name: string;
  category: string;
  address: string;
  phone: string;
  rating: number;
  priceRange: "저렴" | "보통" | "고급";
  description: string;
  addedBy: string;
  addedAt: string;
  favorite: boolean;
  visited: boolean;
  notes: string;
}

export default function Restaurants() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([
    {
      id: "1",
      name: "맛있는 피자집",
      category: "피자",
      address: "서울시 강남구 테헤란로 123",
      phone: "02-1234-5678",
      rating: 4.5,
      priceRange: "보통",
      description: "정말 맛있는 피자를 파는 곳입니다. 가족들이 모두 좋아해요!",
      addedBy: "엄마",
      addedAt: "2024-12-10",
      favorite: true,
      visited: true,
      notes: "치즈 피자와 페퍼로니 피자가 최고!"
    },
    {
      id: "2",
      name: "신선한 회집",
      category: "회/초밥",
      address: "서울시 마포구 홍대로 456",
      phone: "02-2345-6789",
      rating: 4.8,
      priceRange: "고급",
      description: "신선한 회와 초밥을 즐길 수 있는 곳입니다.",
      addedBy: "아빠",
      addedAt: "2024-12-08",
      favorite: false,
      visited: false,
      notes: "연어 초밥이 정말 맛있어요!"
    },
  ]);

  const [newRestaurant, setNewRestaurant] = useState({
    name: "",
    category: "한식",
    address: "",
    phone: "",
    rating: 5,
    priceRange: "보통" as "저렴" | "보통" | "고급",
    description: "",
    notes: "",
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("rating");

  const categories = [
    "한식", "중식", "일식", "양식", "피자", "햄버거", "회/초밥", 
    "치킨", "분식", "카페", "디저트", "기타"
  ];

  const addRestaurant = () => {
    if (newRestaurant.name && newRestaurant.address) {
      const restaurant: Restaurant = {
        id: Date.now().toString(),
        ...newRestaurant,
        addedBy: "엄마", // 실제로는 로그인한 사용자
        addedAt: new Date().toISOString().split('T')[0],
        favorite: false,
        visited: false,
      };
      setRestaurants([...restaurants, restaurant]);
      setNewRestaurant({
        name: "", category: "한식", address: "", phone: "", 
        rating: 5, priceRange: "보통", description: "", notes: ""
      });
      setShowAddForm(false);
    }
  };

  const toggleFavorite = (id: string) => {
    setRestaurants(restaurants.map(restaurant =>
      restaurant.id === id 
        ? { ...restaurant, favorite: !restaurant.favorite }
        : restaurant
    ));
  };

  const toggleVisited = (id: string) => {
    setRestaurants(restaurants.map(restaurant =>
      restaurant.id === id 
        ? { ...restaurant, visited: !restaurant.visited }
        : restaurant
    ));
  };

  const deleteRestaurant = (id: string) => {
    setRestaurants(restaurants.filter(restaurant => restaurant.id !== id));
  };

  const getPriceRangeColor = (priceRange: string) => {
    switch (priceRange) {
      case "저렴": return "bg-green-100 text-green-800";
      case "보통": return "bg-yellow-100 text-yellow-800";
      case "고급": return "bg-red-100 text-red-800";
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
          return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
        default:
          return 0;
      }
    });

  const favoriteCount = restaurants.filter(r => r.favorite).length;
  const visitedCount = restaurants.filter(r => r.visited).length;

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
                onChange={(e) => setNewRestaurant({ ...newRestaurant, category: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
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
                value={newRestaurant.priceRange}
                onChange={(e) => setNewRestaurant({ ...newRestaurant, priceRange: e.target.value as "저렴" | "보통" | "고급" })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="저렴">저렴</option>
                <option value="보통">보통</option>
                <option value="고급">고급</option>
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
                onClick={addRestaurant}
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
                  <option key={category} value={category}>{category}</option>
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
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriceRangeColor(restaurant.priceRange)}`}>
                          {restaurant.priceRange}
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
                    {restaurant.addedBy}님이 {restaurant.addedAt}에 추가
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
                const categoryRestaurants = restaurants.filter(r => r.category === category);
                const visitedRestaurants = categoryRestaurants.filter(r => r.visited);
                return (
                  <div key={category} className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="font-medium text-gray-800">{category}</div>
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