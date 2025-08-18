import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== 'production';
const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';

const nextConfig: NextConfig = {
  // API 프록시 설정 (개발 환경에서만)
  async rewrites() {
    // Only rewrite uploads to backend; API routes are handled by Next API Route proxy
    return [
      {
        source: '/uploads/:path*',
        destination: `${backendUrl}/uploads/:path*`,
      },
    ];
  },
  
  // 보안 헤더 추가
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
  // 프로덕션 빌드에서 ESLint 에러로 빌드 실패 방지
  eslint: {
    ignoreDuringBuilds: !isDev,
  },
};

export default nextConfig;
