"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { adminAPI, FamilyStats, FamilyUsersResponse } from "@/lib/api";
import { useRealtimeData, useRealtimeNotifications } from '@/lib/hooks';

// 가족 모니터링 섹션 컴포넌트
function FamilyMonitoringSection({ 
  familyStatsResponse, 
  selectedFamily, 
  familyUsers, 
  onLoadFamilyUsers, 
  onDeleteFamily 
}: {
  familyStatsResponse: { families: FamilyStats[]; total_families: number } | null;
  selectedFamily: FamilyStats | null;
  familyUsers: FamilyUsersResponse | null;
  onLoadFamilyUsers: (familyId: number) => void;
  onDeleteFamily: (familyId: number, familyName: string) => void;
}) {

  const handleLoadFamilyUsers = (familyId: number) => {
    onLoadFamilyUsers(familyId);
  };

  const handleDeleteFamily = (familyId: number, familyName: string) => {
    onDeleteFamily(familyId, familyName);
  };

  return (
    <div className="space-y-6">
      {/* 가족 목록 */}
      <div>
        <h4 className="text-lg font-medium text-gray-700 mb-4">가족 그룹 목록 ({familyStatsResponse?.total_families || 0}개)</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {familyStatsResponse?.families?.map((family: FamilyStats) => (
            <div key={family.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <h5 className="font-semibold text-gray-800">{family.name}</h5>
                <span className="text-sm text-gray-500">{family.member_count}명</span>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">이벤트</span>
                  <span className="font-medium">{family.activity_summary.total_events}개</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">게시글</span>
                  <span className="font-medium">{family.activity_summary.total_posts}개</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">사진</span>
                  <span className="font-medium">{family.activity_summary.total_photos}개</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">최근 7일</span>
                  <span className="font-medium text-blue-600">
                    {family.recent_activity.events_7days + family.recent_activity.posts_7days + family.recent_activity.photos_7days}개
                  </span>
                </div>
              </div>
              
              <div className="flex space-x-2 mt-3">
                <button
                  onClick={() => handleLoadFamilyUsers(family.id)}
                  className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700 transition-colors"
                >
                  구성원 보기
                </button>
                <button
                  onClick={() => handleDeleteFamily(family.id, family.name)}
                  className="bg-red-600 text-white px-3 py-1 rounded text-xs hover:bg-red-700 transition-colors"
                >
                  삭제
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 선택된 가족의 구성원 상세 정보 */}
      {selectedFamily && familyUsers && (
        <div className="border-t pt-6">
          <h4 className="text-lg font-medium text-gray-700 mb-4">
            {selectedFamily.name} 가족 구성원 ({familyUsers.total_users}명)
          </h4>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200 rounded-lg">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">사용자</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">역할</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">이벤트</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">게시글</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">사진</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {familyUsers.users.map((user: any) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div>
                        <div className="font-medium text-gray-900">{user.username}</div>
                        <div className="text-sm text-gray-500">{user.email || '이메일 없음'}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {user.role === 'admin' ? '관리자' : '일반 사용자'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">{user.activity_summary.events_created}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{user.activity_summary.posts_created}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{user.activity_summary.photos_uploaded}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {user.is_active ? '활성' : '비활성'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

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
  
  // 실시간 데이터 훅
  const { addNotification } = useRealtimeNotifications();
  const stats = useRealtimeData(() => adminAPI.getStats(), [], 10000); // 10초마다 새로고침
  
  // 가족 통계 데이터 상태
  const [familyStatsResponse, setFamilyStatsResponse] = useState<{ families: FamilyStats[]; total_families: number } | null>(null);
  const [selectedFamily, setSelectedFamily] = useState<FamilyStats | null>(null);
  const [familyUsers, setFamilyUsers] = useState<FamilyUsersResponse | null>(null);

  // 가족 통계 로드 함수
  const loadFamilyStats = async () => {
    try {
      const response = await adminAPI.getFamilyStats();
      setFamilyStatsResponse(response);
    } catch (error) {
      addNotification('error', '가족 통계를 불러올 수 없습니다.');
    }
  };

  useEffect(() => {
    // 관리자 로그인 상태 확인
    const isAdminLoggedIn = localStorage.getItem("isAdminLoggedIn");
    const currentAdminUser = localStorage.getItem("adminUser");
    
    if (isAdminLoggedIn === "true" && currentAdminUser) {
      setAdminUser(JSON.parse(currentAdminUser));
      // 가족 통계 로드
      loadFamilyStats();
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
              <button
                onClick={() => {
                  stats.refresh();
                  addNotification('info', '관리자 통계가 새로고침되었습니다.');
                }}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm"
              >
                새로고침
              </button>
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

        {/* 가족별 모니터링 */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-gray-800">👨‍👩‍👧‍👦 가족별 모니터링</h3>
            <button
              onClick={() => {
                // 가족 통계 새로고침
                addNotification('info', '가족 통계가 새로고침되었습니다.');
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
            >
              새로고침
            </button>
          </div>
          
          <FamilyMonitoringSection 
            familyStatsResponse={familyStatsResponse}
            selectedFamily={selectedFamily}
            familyUsers={familyUsers}
            onLoadFamilyUsers={async (familyId: number) => {
              try {
                const response = await adminAPI.getFamilyUsers(familyId);
                setFamilyUsers(response);
                const foundFamily = familyStatsResponse?.families.find((f: FamilyStats) => f.id === familyId);
                if (foundFamily) {
                  setSelectedFamily(foundFamily);
                }
              } catch (error) {
                addNotification('error', '가족 구성원을 불러올 수 없습니다.');
              }
            }}
            onDeleteFamily={async (familyId: number, familyName: string) => {
              if (!confirm(`정말로 '${familyName}' 가족 그룹을 삭제하시겠습니까?\n\n모든 구성원과 데이터가 영구적으로 삭제됩니다.`)) {
                return;
              }

              try {
                await adminAPI.deleteFamily(familyId);
                addNotification('success', '가족 그룹이 성공적으로 삭제되었습니다.');
                loadFamilyStats(); // 통계 새로고침
                setSelectedFamily(null);
                setFamilyUsers(null);
              } catch (error) {
                addNotification('error', '가족 그룹 삭제에 실패했습니다.');
              }
            }}
          />
        </div>

        {/* 시스템 상태 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">🖥️ 시스템 상태</h3>
            {stats.loading ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 mt-2">로딩 중...</p>
              </div>
            ) : stats.data?.stats ? (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">서버 상태</span>
                  <span className="text-green-600 font-medium">{stats.data.stats.serverStatus}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">시스템 업타임</span>
                  <span className="text-blue-600 font-medium">{stats.data.stats.systemUptime}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">메모리 사용량</span>
                  <span className="text-orange-600 font-medium">{stats.data.stats.memoryUsage}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">디스크 사용량</span>
                  <span className="text-purple-600 font-medium">{stats.data.stats.diskUsage}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">마지막 백업</span>
                  <span className="text-gray-800 font-medium">{stats.data.stats.lastBackup}</span>
                </div>
                {stats.lastUpdated && (
                  <div className="text-xs text-gray-500 pt-2 border-t">
                    마지막 업데이트: {stats.lastUpdated.toLocaleTimeString()}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-red-600">통계를 불러올 수 없습니다</p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">📈 사용 통계</h3>
            {stats.loading ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 mt-2">로딩 중...</p>
              </div>
            ) : stats.data?.stats ? (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">총 사용자</span>
                  <span className="text-blue-600 font-medium">{stats.data.stats.totalUsers}명</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">관리자</span>
                  <span className="text-red-600 font-medium">{stats.data.stats.adminUsers}명</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">일반 사용자</span>
                  <span className="text-green-600 font-medium">{stats.data.stats.regularUsers}명</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">총 가족</span>
                  <span className="text-purple-600 font-medium">{stats.data.stats.totalFamilies}개</span>
                </div>
                {stats.lastUpdated && (
                  <div className="text-xs text-gray-500 pt-2 border-t">
                    마지막 업데이트: {stats.lastUpdated.toLocaleTimeString()}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-red-600">통계를 불러올 수 없습니다</p>
              </div>
            )}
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