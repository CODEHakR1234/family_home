"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { User } from "@/lib/api";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // 로그인 상태 확인
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    const currentUser = localStorage.getItem("currentUser");
    
    if (isLoggedIn === "true" && currentUser) {
      setUser(JSON.parse(currentUser));
    } else {
      // 로그인되지 않았으면 로그인 페이지로 이동
      router.push("/login");
      return;
    }
    
    setIsLoading(false);
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("currentUser");
    router.push("/login");
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">👨‍👩‍👧‍👦</div>
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* 헤더 */}
        <header className="text-center mb-12">
          <div className="flex items-center justify-between mb-6">
            <div className="text-left">
              <h1 className="text-4xl font-bold text-gray-800 mb-2">
                👨‍👩‍👧‍👦 우리 가족 웹사이트
              </h1>
              <p className="text-lg text-gray-600">
                {user?.family_name} 가족만의 특별한 공간에서 소중한 추억을 만들어보세요
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-600">안녕하세요, {user?.username}님!</p>
                <p className="text-xs text-gray-500">{user?.familyName} 가족</p>
              </div>
              <div className="flex items-center space-x-2">
                <Link
                  href="/admin-login"
                  className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm"
                >
                  관리자
                </Link>
                <button
                  onClick={handleLogout}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm"
                >
                  로그아웃
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* 메인 기능 카드들 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <Link href="/calendar" className="group">
            <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
              <div className="text-4xl mb-4">📅</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">
                가족 일정 공유
              </h3>
              <p className="text-gray-600 text-sm">
                중요한 일정들을 함께 관리하고 놓치지 마세요
              </p>
            </div>
          </Link>

          <Link href="/album" className="group">
            <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
              <div className="text-4xl mb-4">📸</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">
                사진 앨범
              </h3>
              <p className="text-gray-600 text-sm">
                소중한 추억들을 사진으로 간직하세요
              </p>
            </div>
          </Link>

          <Link href="/todo" className="group">
            <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
              <div className="text-4xl mb-4">✅</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">
                TODO 리스트
              </h3>
              <p className="text-gray-600 text-sm">
                가족의 할 일들을 체계적으로 관리하세요
              </p>
            </div>
          </Link>

          <Link href="/board" className="group">
            <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
              <div className="text-4xl mb-4">📝</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">
                가족 게시판
              </h3>
              <p className="text-gray-600 text-sm">
                가족만의 이야기를 나누는 공간입니다
              </p>
            </div>
          </Link>
        </div>

        {/* 새로운 기능 카드들 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <Link href="/profile" className="group">
            <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
              <div className="text-4xl mb-4">👨‍👩‍👧‍👦</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">
                가족 프로필
              </h3>
              <p className="text-gray-600 text-sm">
                각 가족 구성원의 정보를 관리하세요
              </p>
            </div>
          </Link>

          <Link href="/shopping" className="group">
            <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
              <div className="text-4xl mb-4">🛒</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">
                장보기 리스트
              </h3>
              <p className="text-gray-600 text-sm">
                함께 쇼핑 리스트를 관리하세요
              </p>
            </div>
          </Link>

          <Link href="/restaurants" className="group">
            <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
              <div className="text-4xl mb-4">🍽️</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">
                가족 맛집 공유
              </h3>
              <p className="text-gray-600 text-sm">
                좋아하는 맛집을 지도로 공유하세요
              </p>
            </div>
          </Link>
        </div>

        {/* 하단 메시지 */}
        <footer className="text-center">
          <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              💝 가족의 소중함을 기억하세요
            </h2>
            <p className="text-gray-600">
              매일매일이 특별한 우리 가족의 이야기를 기록하고 공유해보세요.
              <br />
              작은 순간들이 모여 큰 행복이 됩니다.
            </p>
          </div>
        </footer>
      </div>
    </main>
  );
}
