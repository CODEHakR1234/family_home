// FastAPI 백엔드 API 클라이언트

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

// API 응답 타입
interface ApiResponse<T = any> {
  success?: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 사용자 타입
export interface User {
  id: number;
  username: string;
  email?: string;
  family_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

// 로그인 응답 타입
export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

// 통계 타입
export interface Stats {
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

// 백업 타입
export interface Backup {
  id: string;
  name: string;
  size: string;
  createdAt: string;
  status: string;
  type: string;
  isSystemBackup: boolean;
}

// API 호출 헬퍼 함수
async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = API_BASE_URL ? `${API_BASE_URL}${endpoint}` : endpoint;
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  // 토큰이 있으면 헤더에 추가
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers = {
      ...config.headers,
      'Authorization': `Bearer ${token}`,
    };
  }

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error('API 호출 오류:', error);
    console.error('URL:', url);
    console.error('Config:', config);
    throw error;
  }
}

// 인증 관련 API
export const authAPI = {
  // 로그인
  login: async (username: string, password: string): Promise<LoginResponse> => {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    
    try {
      const response = await fetch(`/api/auth/login`, {
        method: 'POST',
        headers: {
          // FormData 사용 시 Content-Type을 설정하지 않음 (브라우저가 자동으로 설정)
        },
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Login failed');
      }
      
      return response.json();
    } catch (error) {
      console.error('로그인 API 오류:', error);
      console.error('API URL:', `${API_BASE_URL}/api/auth/login`);
      throw error;
    }
  },

  // 관리자 로그인
  adminLogin: async (username: string, password: string): Promise<LoginResponse> => {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    
    const response = await fetch(`/api/auth/admin-login`, {
      method: 'POST',
      headers: {
        // FormData 사용 시 Content-Type을 설정하지 않음 (브라우저가 자동으로 설정)
      },
      body: formData,
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Admin login failed');
    }
    
    return response.json();
  },

  // 회원가입
  register: async (userData: {
    username: string;
    password: string;
    family_name: string;
    email?: string;
    role?: string;
  }): Promise<User> => {
    return apiCall<User>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  // 현재 사용자 정보
  getCurrentUser: async (): Promise<User> => {
    return apiCall<User>('/api/auth/me');
  },
};

// 사용자 관리 API
export const usersAPI = {
  // 사용자 목록 조회
  getUsers: async (): Promise<User[]> => {
    return apiCall<User[]>('/api/users');
  },

  // 사용자 생성
  createUser: async (userData: {
    username: string;
    password: string;
    family_name: string;
    email?: string;
    role?: string;
  }): Promise<User> => {
    return apiCall<User>('/api/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  // 사용자 정보 수정
  updateUser: async (userId: number, userData: Partial<User>): Promise<User> => {
    return apiCall<User>(`/api/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },

  // 사용자 삭제
  deleteUser: async (userId: number): Promise<{ message: string }> => {
    return apiCall<{ message: string }>(`/api/users/${userId}`, {
      method: 'DELETE',
    });
  },
};

// 관리자 API
export const adminAPI = {
  // 시스템 통계 조회
  getStats: async (): Promise<{ success: boolean; stats: Stats }> => {
    return apiCall<{ success: boolean; stats: Stats }>('/api/admin/stats');
  },

  // 백업 목록 조회
  getBackups: async (): Promise<{ success: boolean; backups: Backup[] }> => {
    return apiCall<{ success: boolean; backups: Backup[] }>('/api/admin/backups');
  },

  // 백업 생성
  createBackup: async (type: string = 'manual'): Promise<{
    success: boolean;
    backup: Backup;
    message: string;
  }> => {
    return apiCall<{ success: boolean; backup: Backup; message: string }>('/api/admin/backups', {
      method: 'POST',
      body: JSON.stringify({ type }),
    });
  },
}; 