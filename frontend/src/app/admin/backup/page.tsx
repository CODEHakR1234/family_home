"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface BackupInfo {
  id: string;
  name: string;
  size: string;
  createdAt: string;
  status: string;
  type: string;
}

export default function BackupManagement() {
  const [backups, setBackups] = useState<BackupInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // 관리자 로그인 상태 확인
    const isAdminLoggedIn = localStorage.getItem("isAdminLoggedIn");
    if (isAdminLoggedIn !== "true") {
      router.push("/admin-login");
      return;
    }

    fetchBackups();
  }, [router]);

  const fetchBackups = async () => {
    try {
      const response = await fetch('/api/admin/backups');
      if (response.ok) {
        const data = await response.json();
        setBackups(data.backups);
      } else {
        setError("백업 목록을 불러오는데 실패했습니다.");
      }
    } catch (error) {
      setError("서버 연결에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateBackup = async (type: 'system' | 'manual' = 'manual') => {
    setIsCreatingBackup(true);
    try {
      const response = await fetch('/api/admin/backups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type }),
      });

      if (response.ok) {
        // 백업 목록 새로고침
        fetchBackups();
      } else {
        setError("백업 생성에 실패했습니다.");
      }
    } catch (error) {
      setError("서버 연결에 실패했습니다.");
    } finally {
      setIsCreatingBackup(false);
    }
  };

  const handleDeleteBackup = async (backupId: string) => {
    if (!confirm("정말로 이 백업을 삭제하시겠습니까?")) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/backups/${backupId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // 백업 목록 새로고침
        fetchBackups();
      } else {
        setError("백업 삭제에 실패했습니다.");
      }
    } catch (error) {
      setError("서버 연결에 실패했습니다.");
    }
  };

  const handleRestoreBackup = async (backupId: string) => {
    if (!confirm("정말로 이 백업으로 복원하시겠습니까? 현재 데이터가 덮어써집니다.")) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/backups/${backupId}/restore`, {
        method: 'POST',
      });

      if (response.ok) {
        alert("백업 복원이 완료되었습니다.");
      } else {
        setError("백업 복원에 실패했습니다.");
      }
    } catch (error) {
      setError("서버 연결에 실패했습니다.");
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">💾</div>
          <p className="text-gray-600">백업 목록 로딩 중...</p>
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
                💾 백업 관리
              </h1>
              <p className="text-lg text-gray-600">
                데이터 백업 및 복원 관리
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleCreateBackup('system')}
                disabled={isCreatingBackup}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors text-sm disabled:opacity-50"
              >
                {isCreatingBackup ? "백업 중..." : "시스템 백업"}
              </button>
              <button
                onClick={() => handleCreateBackup('manual')}
                disabled={isCreatingBackup}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm disabled:opacity-50"
              >
                {isCreatingBackup ? "백업 중..." : "애플리케이션 백업"}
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

        {/* 백업 유형 설명 */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 mb-8">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">📋 백업 유형 설명</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border-l-4 border-purple-500 pl-4">
              <h4 className="font-semibold text-purple-700 mb-2">🖥️ 시스템 백업</h4>
              <p className="text-gray-600 text-sm mb-2">전체 시스템 백업 (backup-script.sh 실행)</p>
              <ul className="text-gray-500 text-xs space-y-1">
                <li>• 전체 data 폴더 백업</li>
                <li>• 시스템 장애 대비</li>
                <li>• 자동 정리 (30일 보관)</li>
                <li>• 외부 저장소에 저장</li>
              </ul>
            </div>
            <div className="border-l-4 border-green-500 pl-4">
              <h4 className="font-semibold text-green-700 mb-2">💾 애플리케이션 백업</h4>
              <p className="text-gray-600 text-sm mb-2">관리자가 직접 관리하는 백업</p>
              <ul className="text-gray-500 text-xs space-y-1">
                <li>• 선택적 데이터 백업</li>
                <li>• 웹에서 직접 관리</li>
                <li>• 즉시 복원 가능</li>
                <li>• 테스트용으로 활용</li>
              </ul>
            </div>
          </div>
        </div>

        {/* 백업 정보 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center">
              <div className="text-3xl mr-4">💾</div>
              <div>
                <p className="text-gray-600 text-sm">총 백업</p>
                <p className="text-2xl font-bold text-blue-600">{backups.length}개</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center">
              <div className="text-3xl mr-4">✅</div>
              <div>
                <p className="text-gray-600 text-sm">성공한 백업</p>
                <p className="text-2xl font-bold text-green-600">
                  {backups.filter(b => b.status === '성공').length}개
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center">
              <div className="text-3xl mr-4">📅</div>
              <div>
                <p className="text-gray-600 text-sm">최근 백업</p>
                <p className="text-lg font-bold text-purple-600">
                  {backups.length > 0 ? new Date(backups[0].createdAt).toLocaleDateString('ko-KR') : '없음'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center">
              <div className="text-3xl mr-4">💿</div>
              <div>
                <p className="text-gray-600 text-sm">총 크기</p>
                <p className="text-2xl font-bold text-orange-600">
                  {backups.reduce((total, backup) => {
                    const size = parseFloat(backup.size.replace('MB', ''));
                    return total + size;
                  }, 0).toFixed(1)}MB
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 백업 목록 */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">백업 목록</h2>
            <span className="text-gray-600">최근 백업부터 표시</span>
          </div>

          {backups.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">백업명</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">크기</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">생성일</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">상태</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">유형</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">관리</th>
                  </tr>
                </thead>
                <tbody>
                  {backups.map((backup) => (
                    <tr key={backup.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                            <span className="text-blue-600 text-sm">💾</span>
                          </div>
                          <span className="font-medium">{backup.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{backup.size}</td>
                      <td className="py-3 px-4 text-gray-600">
                        {new Date(backup.createdAt).toLocaleString('ko-KR')}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          backup.status === '성공' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {backup.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          backup.type === '자동' 
                            ? 'bg-blue-100 text-blue-800' 
                            : 'bg-purple-100 text-purple-800'
                        }`}>
                          {backup.type}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleRestoreBackup(backup.id)}
                            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                          >
                            복원
                          </button>
                          <button
                            onClick={() => handleDeleteBackup(backup.id)}
                            className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-colors"
                          >
                            삭제
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">💾</div>
              <p className="text-gray-600">등록된 백업이 없습니다.</p>
              <p className="text-gray-500 text-sm mt-2">새 백업을 생성해보세요.</p>
            </div>
          )}
        </div>

        {/* 백업 설정 */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 mt-8">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">⚙️ 백업 설정</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                자동 백업 주기
              </label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="daily">매일</option>
                <option value="weekly">매주</option>
                <option value="monthly">매월</option>
                <option value="disabled">비활성화</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                백업 보관 기간
              </label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="7">7일</option>
                <option value="30" selected>30일</option>
                <option value="90">90일</option>
                <option value="365">1년</option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              설정 저장
            </button>
          </div>
        </div>
      </div>
    </main>
  );
} 