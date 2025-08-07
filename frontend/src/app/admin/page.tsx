"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface AdminUser {
  id: string;
  username: string;
  familyName: string;
  email: string;
  role: string;
}

export default function AdminDashboard() {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // 관리자 로그인 상태 확인
    const isAdminLoggedIn = localStorage.getItem("isAdminLoggedIn");
    const currentAdminUser = localStorage.getItem("adminUser");
    
    if (isAdminLoggedIn === "true" && currentAdminUser) {
      setAdminUser(JSON.parse(currentAdminUser));
    } else {
      // 관리자 로그인되지 않았으면 관리자 로그인 페이지로 이동
      router.push("/admin-login");
      return;
    }
    
    setIsLoading(false);
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("isAdminLoggedIn");
    localStorage.removeItem("adminUser");
    router.push("/admin-login");
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🔐</div>
          <p className="text-gray-600">관리자 로딩 중...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* 헤더 */}
        <header className="text-center mb-12">
          <div className="flex items-center justify-between mb-6">
            <div className="text-left">
              <h1 className="text-4xl font-bold text-gray-800 mb-2">
                🔐 관리자 대시보드
              </h1>
              <p className="text-lg text-gray-600">
                가족 웹사이트 관리 및 모니터링
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-600">관리자: {adminUser?.username}님</p>
                <p className="text-xs text-gray-500">시스템 관리자</p>
              </div>
              <div className="flex items-center space-x-2">
                <Link
                  href="/"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
                >
                  홈으로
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

        {/* 관리자 기능 카드들 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="text-4xl mb-4">👥</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              사용자 관리
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              가족 계정 및 사용자 정보 관리
            </p>
            <Link href="/admin/users" className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm block text-center">
              사용자 목록 보기
            </Link>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              시스템 통계
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              웹사이트 사용 통계 및 분석
            </p>
            <Link href="/admin/stats" className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors text-sm block text-center">
              통계 보기
            </Link>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="text-4xl mb-4">🔧</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              시스템 설정
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              웹사이트 설정 및 구성 관리
            </p>
            <button className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition-colors text-sm">
              설정 관리
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="text-4xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              콘텐츠 관리
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              게시판 및 콘텐츠 관리
            </p>
            <button className="w-full bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 transition-colors text-sm">
              콘텐츠 관리
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="text-4xl mb-4">🛡️</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              보안 관리
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              보안 설정 및 접근 권한 관리
            </p>
            <button className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-colors text-sm">
              보안 설정
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="text-4xl mb-4">💾</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              백업 관리
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              데이터 백업 및 복원 관리
            </p>
            <Link href="/admin/backup" className="w-full bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm block text-center">
              백업 관리
            </Link>
          </div>
        </div>

        {/* 시스템 상태 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">🖥️ 시스템 상태</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">서버 상태</span>
                <span className="text-green-600 font-medium">정상</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">데이터베이스</span>
                <span className="text-green-600 font-medium">연결됨</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">마지막 백업</span>
                <span className="text-gray-800 font-medium">2024-12-13 02:00</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">📈 사용 통계</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">총 사용자</span>
                <span className="text-blue-600 font-medium">1명</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">활성 가족</span>
                <span className="text-green-600 font-medium">1개</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">총 게시글</span>
                <span className="text-purple-600 font-medium">0개</span>
              </div>
            </div>
          </div>
        </div>

        {/* 하단 메시지 */}
        <footer className="text-center">
          <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              🔐 관리자 권한으로 안전하게 관리하세요
            </h2>
            <p className="text-gray-600">
              시스템 관리 및 사용자 데이터를 안전하게 관리하고 있습니다.
              <br />
              모든 관리 작업은 로그에 기록됩니다.
            </p>
          </div>
        </footer>
      </div>
    </main>
  );
} 