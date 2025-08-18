"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authAPI } from "@/lib/api";

export default function Register() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
    familyName: "",
    email: "",
  });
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // 유효성 검사
    if (formData.password !== formData.confirmPassword) {
      setError("비밀번호가 일치하지 않습니다.");
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 4) {
      setError("비밀번호는 4자 이상이어야 합니다.");
      setIsLoading(false);
      return;
    }

    try {
      const response = await authAPI.register({
        username: formData.username,
        password: formData.password,
        family_name: formData.familyName,
        email: formData.email,
      });
      
      // 회원가입 성공 후 가족 상태 표시
      const familyStatus = response.data.family_status;
      const familyMessage = response.data.family_message;
      
      // 가족 상태에 따른 메시지 표시
      if (familyStatus === "existing") {
        setError(`✅ ${familyMessage} 자동 로그인을 진행합니다...`);
      } else {
        setError(`🎉 ${familyMessage} 자동 로그인을 진행합니다...`);
      }
      
      // 자동 로그인 시도
      try {
        const loginResponse = await authAPI.login(formData.username, formData.password);
        
        // 로그인 성공
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("access_token", loginResponse.access_token);
        localStorage.setItem("currentUser", JSON.stringify(loginResponse.user));
        
        // 잠시 후 홈으로 이동
        setTimeout(() => {
          router.push("/");
        }, 2000);
      } catch (loginError) {
        // 자동 로그인 실패 시 로그인 페이지로 이동
        setError("회원가입은 성공했지만 자동 로그인에 실패했습니다. 로그인해주세요.");
        setTimeout(() => {
          router.push("/login");
        }, 3000);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "회원가입에 실패했습니다.");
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
            <h1 className="text-2xl font-bold text-gray-800 mb-2">회원가입</h1>
            <p className="text-gray-600">우리 가족만의 특별한 공간을 만들어보세요</p>
          </div>

          {/* 회원가입 폼 */}
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                아이디 *
              </label>
              <input
                id="username"
                name="username"
                type="text"
                value={formData.username}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="아이디를 입력하세요"
                required
              />
            </div>

            <div>
              <label htmlFor="familyName" className="block text-sm font-medium text-gray-700 mb-2">
                가족 이름 *
              </label>
              <input
                id="familyName"
                name="familyName"
                type="text"
                value={formData.familyName}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="예: 김가족, 이가족"
                required
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                이메일
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="이메일을 입력하세요 (선택사항)"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                비밀번호 *
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="비밀번호를 입력하세요 (4자 이상)"
                required
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                비밀번호 확인 *
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="비밀번호를 다시 입력하세요"
                required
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
              className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "가입 중..." : "회원가입"}
            </button>
          </form>

          {/* 로그인 링크 */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              이미 계정이 있으신가요?{" "}
              <Link href="/login" className="text-blue-600 hover:text-blue-800 font-medium">
                로그인하기
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
} 