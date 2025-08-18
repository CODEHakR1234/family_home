"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User, profileAPI } from "@/lib/api";
import { useRealtimeNotifications } from '@/lib/hooks';

interface ProfileStats {
  user_id: number;
  username: string;
  family_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string | null;
  stats: {
    days_since_joined: string;
    account_status: string;
    user_type: string;
  };
}

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [profileStats, setProfileStats] = useState<ProfileStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();
  
  // 실시간 알림 훅
  const { addNotification } = useRealtimeNotifications();

  const [editForm, setEditForm] = useState({
    username: "",
    email: "",
    family_name: "",
  });
  
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    // 로그인 상태 확인
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    const currentUser = localStorage.getItem("currentUser");
    
    if (isLoggedIn === "true" && currentUser) {
      setUser(JSON.parse(currentUser));
      loadProfileData();
    } else {
      router.push("/login");
      return;
    }
    
    setIsLoading(false);
  }, [router]);

  const loadProfileData = async () => {
    try {
      const [profile, stats] = await Promise.all([
        profileAPI.getProfile(),
        profileAPI.getProfileStats()
      ]);
      
      setUser(profile);
      setProfileStats(stats as ProfileStats);
      setEditForm({
        username: profile.username,
        email: profile.email || "",
        family_name: profile.family_name,
      });
    } catch (error) {
      addNotification('error', '프로필 데이터를 불러올 수 없습니다.');
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setError("");
    setSuccess("");
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditForm({
      username: user?.username || "",
      email: user?.email || "",
      family_name: user?.family_name || "",
    });
    setError("");
    setSuccess("");
  };

  const handleSave = async () => {
    try {
      const updatedUser = await profileAPI.updateProfile(editForm);
      setUser(updatedUser);
      setIsEditing(false);
      setSuccess("프로필이 성공적으로 업데이트되었습니다!");
      
      // 로컬 스토리지 업데이트
      localStorage.setItem("currentUser", JSON.stringify(updatedUser));
      
      // 3초 후 성공 메시지 제거
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      setError(error instanceof Error ? error.message : "프로필 업데이트에 실패했습니다.");
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDeleteAccount = async () => {
    if (!confirm("정말로 계정을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) {
      return;
    }
    
    try {
      const response = await fetch('/api/profile/me', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      
      if (response.ok) {
        const result = await response.json();
        
        // 가족 그룹 삭제 여부에 따른 메시지
        if (result.family_deleted) {
          alert(`${result.message}\n\n${result.family_name} 가족 그룹도 함께 삭제되었습니다.`);
        } else {
          alert(result.message);
        }
        
        // 로그아웃 처리
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("access_token");
        localStorage.removeItem("currentUser");
        
        // 로그인 페이지로 이동
        router.push("/login");
      } else {
        const errorData = await response.json();
        setError(errorData.detail || "계정 삭제에 실패했습니다.");
      }
    } catch (error) {
      setError("계정 삭제 중 오류가 발생했습니다.");
    }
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
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <Link href="/" className="text-blue-600 hover:text-blue-800 mb-4 inline-block">
                ← 홈으로 돌아가기
              </Link>
              <h1 className="text-3xl font-bold text-gray-800">👨‍👩‍👧‍👦 가족 프로필</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-600">안녕하세요, {user?.username}님!</p>
                <p className="text-xs text-gray-500">{user?.family_name} 가족</p>
              </div>
            </div>
          </div>
        </header>

        {/* 성공/에러 메시지 */}
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <p className="text-green-600">{success}</p>
          </div>
        )}
        
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 프로필 정보 */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">프로필 정보</h2>
                {!isEditing ? (
                  <button
                    onClick={handleEdit}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    수정하기
                  </button>
                ) : (
                  <div className="flex space-x-2">
                    <button
                      onClick={handleSave}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      저장
                    </button>
                    <button
                      onClick={handleCancel}
                      className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      취소
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    아이디
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="username"
                      value={editForm.username}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <p className="text-gray-800 font-medium">{user?.username}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    이메일
                  </label>
                  {isEditing ? (
                    <input
                      type="email"
                      name="email"
                      value={editForm.email}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <p className="text-gray-800 font-medium">{user?.email || "이메일 미설정"}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    가족명
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="family_name"
                      value={editForm.family_name}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <p className="text-gray-800 font-medium">{user?.family_name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    계정 유형
                  </label>
                  <p className="text-gray-800 font-medium">
                    {user?.role === "admin" ? "관리자" : "일반 사용자"}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    계정 상태
                  </label>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    user?.is_active 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {user?.is_active ? "활성" : "비활성"}
                  </span>
                </div>
              </div>

              {/* 계정 삭제 섹션 */}
              {user?.role !== "admin" && (
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <h3 className="text-lg font-semibold text-red-600 mb-4">⚠️ 위험한 작업</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    계정을 삭제하면 모든 데이터가 영구적으로 삭제되며, 복구할 수 없습니다.
                  </p>
                  <button
                    onClick={handleDeleteAccount}
                    className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors font-medium"
                  >
                    🗑️ 계정 삭제
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 계정 통계 */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-xl font-bold text-gray-800 mb-6">계정 통계</h3>
              
              {profileStats ? (
                <div className="space-y-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {profileStats.stats.user_type}
                    </div>
                    <div className="text-sm text-gray-600">계정 유형</div>
                  </div>

                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {profileStats.stats.account_status}
                    </div>
                    <div className="text-sm text-gray-600">계정 상태</div>
                  </div>

                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {new Date(profileStats.created_at).toLocaleDateString('ko-KR')}
                    </div>
                    <div className="text-sm text-gray-600">가입일</div>
                  </div>

                  {profileStats.updated_at && (
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">
                        {new Date(profileStats.updated_at).toLocaleDateString('ko-KR')}
                      </div>
                      <div className="text-sm text-gray-600">최근 수정일</div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">📊</div>
                  <p className="text-gray-600">통계 정보를 불러오는 중...</p>
                </div>
              )}
            </div>

            {/* 빠른 액션 */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 mt-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">빠른 액션</h3>
              <div className="space-y-3">
                <Link
                  href="/"
                  className="block w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-center"
                >
                  홈으로 돌아가기
                </Link>
                {user?.role === "admin" && (
                  <Link
                    href="/admin"
                    className="block w-full bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-center"
                  >
                    관리자 대시보드
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
} 