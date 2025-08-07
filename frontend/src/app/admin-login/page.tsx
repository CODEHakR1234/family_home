"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authAPI, User } from "@/lib/api";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // 이미 관리자로 로그인되어 있으면 관리자 페이지로 리다이렉트
    const isAdminLoggedIn = localStorage.getItem("isAdminLoggedIn");
    if (isAdminLoggedIn === "true") {
      router.push("/admin");
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await authAPI.adminLogin(username, password);
      
      // 관리자 로그인 성공
      localStorage.setItem("isAdminLoggedIn", "true");
      localStorage.setItem("access_token", response.access_token);
      localStorage.setItem("adminUser", JSON.stringify(response.user));
      router.push("/admin");
    } catch (error) {
      setError(error instanceof Error ? error.message : "관리자 로그인에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-8">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
          {/* 헤더 */}
          <div className="text-center mb-8">
            <div className="text-4xl mb-4">🔐</div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">관리자 로그인</h1>
            <p className="text-gray-600">가족 웹사이트 관리자 전용</p>
          </div>

          {/* 로그인 폼 */}
          <form onSubmit={handleLogin} className="space-y-6" autoComplete="on">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                관리자 아이디
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="관리자 아이디를 입력하세요"
                required
                autoComplete="username"
                spellCheck="false"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                관리자 비밀번호
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="관리자 비밀번호를 입력하세요"
                required
                autoComplete="current-password"
                spellCheck="false"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "로그인 중..." : "관리자 로그인"}
            </button>
          </form>

          {/* 일반 로그인 링크 */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              일반 사용자이신가요?{" "}
              <Link href="/login" className="text-blue-600 hover:text-blue-800 font-medium">
                일반 로그인하기
              </Link>
            </p>
          </div>

          {/* 관리자 계정 정보 (개발 환경에서만 표시) */}
          {process.env.NODE_ENV === 'development' && (
            <div className="mt-6 p-4 bg-red-50 rounded-lg border border-red-200">
              <h3 className="text-sm font-medium text-red-700 mb-2">🔐 개발용 관리자 계정</h3>
              <p className="text-xs text-red-600">
                아이디: <span className="font-mono">admin</span><br />
                비밀번호: <span className="font-mono">admin1234</span>
              </p>
              <p className="text-xs text-red-500 mt-2">
                ⚠️ 이 정보는 개발 환경에서만 표시됩니다.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
} 