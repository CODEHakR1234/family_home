"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useRealtimeData, useRealtimeNotifications } from '@/lib/hooks';
import { adminAPI } from '@/lib/api';

interface SystemStats {
  totalUsers: number;
  adminUsers: number;
  regularUsers: number;
  totalFamilies: number;
  serverStatus: string;
  lastBackup: string;
  systemUptime: string;
  memoryUsage: string;
  diskUsage: string;
}

export default function SystemStats() {
  const [error] = useState("");
  const router = useRouter();
  
  // 실시간 데이터 훅
  const { addNotification } = useRealtimeNotifications();
  const stats = useRealtimeData(() => adminAPI.getStats(), [], 5000); // 5초마다 새로고침

  useEffect(() => {
    // 관리자 로그인 상태 확인
    const isAdminLoggedIn = localStorage.getItem("isAdminLoggedIn");
    if (isAdminLoggedIn !== "true") {
      router.push("/admin-login");
      return;
    }
  }, [router]);

  if (stats.loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">📊</div>
          <p className="text-gray-600">통계 데이터 로딩 중...</p>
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
                📊 시스템 통계
              </h1>
              <p className="text-lg text-gray-600">
                웹사이트 사용 통계 및 시스템 분석
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  stats.refresh();
                  addNotification('info', '통계 데이터가 새로고침되었습니다.');
                }}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm"
              >
                새로고침
              </button>
              <Link
                href="/admin"
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm"
              >
                대시보드로
              </Link>
              <Link
                href="/"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                홈으로
              </Link>
            </div>
          </div>
        </header>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {stats.data?.stats && (
          <>
            {/* 주요 통계 카드 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center">
                  <div className="text-3xl mr-4">👥</div>
                  <div>
                    <p className="text-gray-600 text-sm">총 사용자</p>
                    <p className="text-2xl font-bold text-blue-600">{stats.data.stats.totalUsers}명</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center">
                  <div className="text-3xl mr-4">👨‍👩‍👧‍👦</div>
                  <div>
                    <p className="text-gray-600 text-sm">가족 수</p>
                    <p className="text-2xl font-bold text-green-600">{stats.data.stats.totalFamilies}개</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center">
                  <div className="text-3xl mr-4">🔐</div>
                  <div>
                    <p className="text-gray-600 text-sm">관리자</p>
                    <p className="text-2xl font-bold text-red-600">{stats.data.stats.adminUsers}명</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center">
                  <div className="text-3xl mr-4">📈</div>
                  <div>
                    <p className="text-gray-600 text-sm">일반 사용자</p>
                    <p className="text-2xl font-bold text-purple-600">{stats.data.stats.regularUsers}명</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 시스템 상태 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">🖥️ 시스템 상태</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">서버 상태</span>
                    <span className={`font-medium ${stats.data.stats.serverStatus === '정상' ? 'text-green-600' : 'text-red-600'}`}>
                      {stats.data.stats.serverStatus}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">시스템 가동시간</span>
                    <span className="text-gray-800 font-medium">{stats.data.stats.systemUptime}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">메모리 사용량</span>
                    <span className="text-gray-800 font-medium">{stats.data.stats.memoryUsage}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">디스크 사용량</span>
                    <span className="text-gray-800 font-medium">{stats.data.stats.diskUsage}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">💾 백업 정보</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">마지막 백업</span>
                    <span className="text-gray-800 font-medium">{stats.data.stats.lastBackup}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">백업 상태</span>
                    <span className="text-green-600 font-medium">정상</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">백업 크기</span>
                    <span className="text-gray-800 font-medium">2.3 MB</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">보관 기간</span>
                    <span className="text-gray-800 font-medium">30일</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 사용자 분포 차트 */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 mb-8">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">📊 사용자 분포</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-lg font-medium text-gray-700 mb-3">역할별 분포</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">일반 사용자</span>
                      <div className="flex items-center">
                        <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                          <div 
                            className="bg-green-600 h-2 rounded-full" 
                            style={{ width: `${(stats.data.stats.regularUsers / stats.data.stats.totalUsers) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{Math.round((stats.data.stats.regularUsers / stats.data.stats.totalUsers) * 100)}%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">관리자</span>
                      <div className="flex items-center">
                        <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                          <div 
                            className="bg-red-600 h-2 rounded-full" 
                            style={{ width: `${(stats.data.stats.adminUsers / stats.data.stats.totalUsers) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{Math.round((stats.data.stats.adminUsers / stats.data.stats.totalUsers) * 100)}%</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-lg font-medium text-gray-700 mb-3">가족별 분포</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">활성 가족</span>
                      <div className="flex items-center">
                        <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${(stats.data.stats.totalFamilies / Math.max(stats.data.stats.totalUsers, 1)) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{stats.data.stats.totalFamilies}개</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 최근 활동 */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">📅 최근 활동</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                      <span className="text-blue-600 text-sm">👥</span>
                    </div>
                    <span className="text-gray-700">새로운 사용자 등록</span>
                  </div>
                  <span className="text-gray-500 text-sm">방금 전</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                      <span className="text-green-600 text-sm">💾</span>
                    </div>
                    <span className="text-gray-700">자동 백업 완료</span>
                  </div>
                  <span className="text-gray-500 text-sm">2시간 전</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                      <span className="text-purple-600 text-sm">🔧</span>
                    </div>
                    <span className="text-gray-700">시스템 업데이트</span>
                  </div>
                  <span className="text-gray-500 text-sm">1일 전</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
} 