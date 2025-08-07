"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authAPI, User } from "@/lib/api";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // 이미 로그인되어 있으면 홈으로 리다이렉트
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (isLoggedIn === "true") {
      router.push("/");
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await authAPI.login(username, password);
      
      // 로그인 성공
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("access_token", response.access_token);
      localStorage.setItem("currentUser", JSON.stringify(response.user));
      router.push("/");
    } catch (error) {
      setError(error instanceof Error ? error.message : "로그인에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-8">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
          {/* 헤더 */}
          <div className="text-center mb-8">
            <div className="text-4xl mb-4">👨‍👩‍👧‍👦</div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">우리 가족 웹사이트</h1>
            <p className="text-gray-600">가족만의 특별한 공간에 오신 것을 환영합니다</p>
          </div>

          {/* 로그인 폼 */}
          <form onSubmit={handleLogin} className="space-y-6" autoComplete="on">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                아이디
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="아이디를 입력하세요"
                required
                autoComplete="username"
                spellCheck="false"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                비밀번호
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="비밀번호를 입력하세요"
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
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "로그인 중..." : "로그인"}
            </button>
          </form>

          {/* 회원가입 링크 */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              아직 계정이 없으신가요?{" "}
              <Link href="/register" className="text-blue-600 hover:text-blue-800 font-medium">
                회원가입하기
              </Link>
            </p>
          </div>

          {/* 데모 계정 정보 (개발 환경에서만 표시) */}
          {process.env.NODE_ENV === 'development' && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-sm font-medium text-gray-700 mb-2">💡 개발용 데모 계정</h3>
              <p className="text-xs text-gray-600">
                아이디: <span className="font-mono">family</span><br />
                비밀번호: <span className="font-mono">1234</span>
              </p>
              <p className="text-xs text-gray-500 mt-2">
                ⚠️ 이 정보는 개발 환경에서만 표시됩니다.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
} 