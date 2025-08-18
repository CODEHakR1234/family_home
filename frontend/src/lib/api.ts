// FastAPI 백엔드 API 클라이언트
// Next.js 프록시를 통해 호출 (/api/*)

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

// 가족 통계 타입
export interface FamilyActivitySummary {
  total_events: number;
  total_posts: number;
  total_comments: number;
  total_restaurants: number;
  total_albums: number;
  total_photos: number;
}

export interface FamilyRecentActivity {
  events_7days: number;
  posts_7days: number;
  photos_7days: number;
}

export interface FamilyStats {
  id: number;
  name: string;
  description: string | null;
  member_count: number;
  created_at: string | null;
  is_active: boolean;
  activity_summary: FamilyActivitySummary;
  recent_activity: FamilyRecentActivity;
}

export interface FamilyStatsResponse {
  success: boolean;
  total_families: number;
  families: FamilyStats[];
}

// 가족 구성원 활동 타입
export interface UserActivitySummary {
  events_created: number;
  posts_created: number;
  comments_created: number;
  restaurants_added: number;
  albums_created: number;
  photos_uploaded: number;
}

export interface FamilyUser {
  id: number;
  username: string;
  email: string | null;
  role: string;
  is_active: boolean;
  created_at: string | null;
  activity_summary: UserActivitySummary;
}

export interface FamilyUsersResponse {
  success: boolean;
  family: {
    id: number;
    name: string;
    description: string | null;
  };
  users: FamilyUser[];
  total_users: number;
}

// 가족 삭제 응답 타입
export interface FamilyDeleteResponse {
  success: boolean;
  message: string;
  deleted_family: {
    id: number;
    name: string;
    member_count: number;
  };
}



export interface RealtimeStatus {
  timestamp: string;
  today_activity: {
    events_created: number;
    posts_created: number;
    albums_created: number;
  };
  completion_stats: Record<string, never>;
  total_counts: {
    users: number;
    events: number;
    posts: number;
    albums: number;
  };
  error?: string;
}

// API 호출 헬퍼 함수
async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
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
    const response = await fetch(endpoint, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = (errorData as { detail?: string }).detail || `HTTP error! status: ${response.status}`;
      console.error(`API Error (${endpoint}):`, errorMessage);
      throw new Error(errorMessage);
    }

    return response.json();
  } catch (error) {
    console.error(`API Call Failed (${endpoint}):`, error);
    throw error;
  }
}

// 실시간 데이터 API
export const realtimeAPI = {
  // 실시간 데이터 상태
  getRealtimeStatus: async (): Promise<RealtimeStatus> => {
    return apiCall<RealtimeStatus>('/api/health/realtime');
  },
};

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
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.detail || 'Login failed';
        console.error('Login Error:', errorMessage);
        throw new Error(errorMessage);
      }
      
      return response.json();
    } catch (error) {
      console.error('Login Failed:', error);
      throw error;
    }
  },

  // 관리자 로그인
  adminLogin: async (username: string, password: string): Promise<LoginResponse> => {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    
    try {
      const response = await fetch(`/api/auth/admin-login`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.detail || 'Admin login failed';
        console.error('Admin Login Error:', errorMessage);
        throw new Error(errorMessage);
      }
      
      return response.json();
    } catch (error) {
      console.error('Admin Login Failed:', error);
      throw error;
    }
  },

  // 회원가입
  register: async (userData: {
    username: string;
    password: string;
    family_name: string;
    email?: string;
    role?: string;
  }): Promise<{ 
    success: boolean; 
    data: {
      user: User;
      family_status: string;
      family_message: string;
      family_id: number;
    }; 
    message: string 
  }> => {
    return apiCall<{ 
      success: boolean; 
      data: {
        user: User;
        family_status: string;
        family_message: string;
        family_id: number;
      }; 
      message: string 
    }>('/api/auth/register', {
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

  // 가족별 상세 통계 조회
  getFamilyStats: async (): Promise<FamilyStatsResponse> => {
    return apiCall<FamilyStatsResponse>('/api/admin/families/stats');
  },

  // 가족별 사용자 목록 조회
  getFamilyUsers: async (familyId: number): Promise<FamilyUsersResponse> => {
    return apiCall<FamilyUsersResponse>(`/api/admin/families/${familyId}/users`);
  },

  // 가족 그룹 삭제
  deleteFamily: async (familyId: number): Promise<FamilyDeleteResponse> => {
    return apiCall<FamilyDeleteResponse>(`/api/admin/families/${familyId}`, {
      method: 'DELETE',
    });
  },
};

// 프로필 API
export const profileAPI = {
  // 프로필 정보 조회
  getProfile: async (): Promise<User> => {
    return apiCall<User>('/api/profile/me');
  },

  // 프로필 정보 수정
  updateProfile: async (userData: {
    username?: string;
    email?: string;
    family_name?: string;
  }): Promise<User> => {
    return apiCall<User>('/api/profile/me', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },

  // 프로필 통계 조회
  getProfileStats: async (): Promise<{
    user_id: number;
    username: string;
    family_name: string;
    role: string;
    is_active: boolean;
    created_at: string;
    updated_at?: string;
    stats: {
      days_since_joined: string;
      account_status: string;
      user_type: string;
    };
  }> => {
    return apiCall<{
      user_id: number;
      username: string;
      family_name: string;
      role: string;
      is_active: boolean;
      created_at: string;
      updated_at?: string;
      stats: {
        days_since_joined: string;
        account_status: string;
        user_type: string;
      };
    }>('/api/profile/stats');
  },
};

// 이벤트 API
export interface Event {
  id: number;
  title: string;
  description?: string;
  event_date: string;
  family_id: number;
  created_by: number;
  color?: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  creator_name?: string;
  family_name?: string;
}

export const eventsAPI = {
  // 일정 목록 조회
  getEvents: async (params?: {
    family_id?: number;
    start_date?: string;
    end_date?: string;
  }): Promise<Event[]> => {
    const searchParams = new URLSearchParams();
    if (params?.family_id) searchParams.append('family_id', params.family_id.toString());
    if (params?.start_date) searchParams.append('start_date', params.start_date);
    if (params?.end_date) searchParams.append('end_date', params.end_date);
    
    const query = searchParams.toString();
    return apiCall<Event[]>(`/api/events${query ? `?${query}` : ''}`);
  },

  // 일정 생성
  createEvent: async (eventData: {
    title: string;
    description?: string;
    event_date: string;
    family_id: number;
    color?: string;
  }): Promise<Event> => {
    return apiCall<Event>('/api/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });
  },

  // 일정 수정
  updateEvent: async (eventId: number, eventData: Partial<Event>): Promise<Event> => {
    return apiCall<Event>(`/api/events/${eventId}`, {
      method: 'PUT',
      body: JSON.stringify(eventData),
    });
  },

  // 일정 삭제
  deleteEvent: async (eventId: number): Promise<{ message: string }> => {
    return apiCall<{ message: string }>(`/api/events/${eventId}`, {
      method: 'DELETE',
    });
  },

  // 월별 일정 조회
  getEventsByMonth: async (year: number, month: number, family_id?: number): Promise<Event[]> => {
    const query = family_id ? `?family_id=${family_id}` : '';
    return apiCall<Event[]>(`/api/events/calendar/${year}/${month}${query}`);
  },
};






// 게시판 API
export interface Post {
  id: number;
  title: string;
  content: string;
  family_id: number;
  created_by: number;
  likes_count: number;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  creator_name?: string;
  family_name?: string;
  comment_count?: number;
  comments?: Comment[];
}

export interface Comment {
  id: number;
  content: string;
  post_id: number;
  created_by: number;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  creator_name?: string;
  post_title?: string;
}

export const postsAPI = {
  // 게시글 목록 조회
  getPosts: async (family_id?: number): Promise<Post[]> => {
    const query = family_id ? `?family_id=${family_id}` : '';
    return apiCall<Post[]>(`/api/posts${query}`);
  },

  // 게시글 생성
  createPost: async (postData: {
    title: string;
    content: string;
    family_id: number;
  }): Promise<Post> => {
    return apiCall<Post>('/api/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    });
  },

  // 게시글 수정
  updatePost: async (postId: number, postData: Partial<Post>): Promise<Post> => {
    return apiCall<Post>(`/api/posts/${postId}`, {
      method: 'PUT',
      body: JSON.stringify(postData),
    });
  },

  // 게시글 삭제
  deletePost: async (postId: number): Promise<{ message: string }> => {
    return apiCall<{ message: string }>(`/api/posts/${postId}`, {
      method: 'DELETE',
    });
  },

  // 댓글 목록 조회
  getComments: async (postId: number): Promise<Comment[]> => {
    return apiCall<Comment[]>(`/api/posts/${postId}/comments`);
  },

  // 댓글 생성
  createComment: async (postId: number, commentData: {
    content: string;
  }): Promise<Comment> => {
    return apiCall<Comment>(`/api/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify(commentData),
    });
  },

  // 댓글 수정
  updateComment: async (commentId: number, commentData: {
    content: string;
  }): Promise<Comment> => {
    return apiCall<Comment>(`/api/posts/comments/${commentId}`, {
      method: 'PUT',
      body: JSON.stringify(commentData),
    });
  },

  // 댓글 삭제
  deleteComment: async (commentId: number): Promise<{ message: string }> => {
    return apiCall<{ message: string }>(`/api/posts/comments/${commentId}`, {
      method: 'DELETE',
    });
  },
};



// 맛집 API
export interface Restaurant {
  id: number;
  name: string;
  description?: string;
  address?: string;
  phone?: string;
  category: 'KOREAN' | 'CHINESE' | 'JAPANESE' | 'WESTERN' | 'CAFE' | 'DESSERT' | 'OTHER';
  price_range: 'LOW' | 'MEDIUM' | 'HIGH' | 'LUXURY';
  rating: number;
  family_id: number;
  created_by: number;
  website?: string;
  opening_hours?: string;
  notes?: string;
  favorite: boolean;
  visited: boolean;
  visited_at?: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  creator_name?: string;
  family_name?: string;
}

export const restaurantsAPI = {
  // 맛집 목록 조회
  getRestaurants: async (params?: {
    family_id?: number;
    category?: 'KOREAN' | 'CHINESE' | 'JAPANESE' | 'WESTERN' | 'CAFE' | 'DESSERT' | 'OTHER';
    price_range?: 'LOW' | 'MEDIUM' | 'HIGH' | 'LUXURY';
    min_rating?: number;
  }): Promise<Restaurant[]> => {
    const searchParams = new URLSearchParams();
    if (params?.family_id) searchParams.append('family_id', params.family_id.toString());
    if (params?.category) searchParams.append('category', params.category);
    if (params?.price_range) searchParams.append('price_range', params.price_range);
    if (params?.min_rating) searchParams.append('min_rating', params.min_rating.toString());
    
    const query = searchParams.toString();
    return apiCall<Restaurant[]>(`/api/restaurants${query ? `?${query}` : ''}`);
  },

  // 맛집 생성
  createRestaurant: async (restaurantData: {
    name: string;
    description?: string;
    address?: string;
    phone?: string;
    category: 'KOREAN' | 'CHINESE' | 'JAPANESE' | 'WESTERN' | 'CAFE' | 'DESSERT' | 'OTHER';
    price_range: 'LOW' | 'MEDIUM' | 'HIGH' | 'LUXURY';
    rating: number;
    family_id: number;
    website?: string;
    opening_hours?: string;
    notes?: string;
  }): Promise<Restaurant> => {
    return apiCall<Restaurant>('/api/restaurants', {
      method: 'POST',
      body: JSON.stringify(restaurantData),
    });
  },

  // 맛집 수정
  updateRestaurant: async (restaurantId: number, restaurantData: Partial<Restaurant>): Promise<Restaurant> => {
    return apiCall<Restaurant>(`/api/restaurants/${restaurantId}`, {
      method: 'PUT',
      body: JSON.stringify(restaurantData),
    });
  },

  // 맛집 삭제
  deleteRestaurant: async (restaurantId: number): Promise<{ message: string }> => {
    return apiCall<{ message: string }>(`/api/restaurants/${restaurantId}`, {
      method: 'DELETE',
    });
  },

  // 맛집 평점 업데이트
  rateRestaurant: async (restaurantId: number, rating: number): Promise<{ message: string; rating: number }> => {
    return apiCall<{ message: string; rating: number }>(`/api/restaurants/${restaurantId}/rate?rating=${rating}`, {
      method: 'PATCH',
    });
  },

  // 맛집 검색
  searchRestaurants: async (query: string, family_id?: number): Promise<Restaurant[]> => {
    const searchParams = new URLSearchParams({ q: query });
    if (family_id) searchParams.append('family_id', family_id.toString());
    return apiCall<Restaurant[]>(`/api/restaurants/search/?${searchParams.toString()}`);
  },

  // 맛집 통계
  getRestaurantStats: async (family_id?: number): Promise<{
    total: number;
    average_rating: number;
    categories: Record<string, number>;
    price_ranges: Record<string, number>;
  }> => {
    const query = family_id ? `?family_id=${family_id}` : '';
    return apiCall<{
      total: number;
      average_rating: number;
      categories: Record<string, number>;
      price_ranges: Record<string, number>;
    }>(`/api/restaurants/stats/summary${query}`);
  },
};

// 앨범 API
export interface Album {
  id: number;
  title: string;
  description?: string;
  family_id: number;
  created_by: number;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  creator_name?: string;
  family_name?: string;
  photo_count?: number;
}

export interface Photo {
  id: number;
  title: string;
  description?: string;
  image_url: string;
  album_id: number;
  family_id: number;
  uploaded_by: number;
  photo_date?: string;
  file_size?: number;
  file_type?: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  uploader_name?: string;
  album_title?: string;
  family_name?: string;
}

export const albumsAPI = {
  // 앨범 목록 조회
  getAlbums: async (family_id?: number): Promise<Album[]> => {
    const query = family_id ? `?family_id=${family_id}` : '';
    return apiCall<Album[]>(`/api/albums${query}`);
  },

  // 앨범 생성
  createAlbum: async (albumData: {
    title: string;
    description?: string;
    family_id: number;
  }): Promise<Album> => {
    return apiCall<Album>('/api/albums', {
      method: 'POST',
      body: JSON.stringify(albumData),
    });
  },

  // 앨범 수정
  updateAlbum: async (albumId: number, albumData: Partial<Album>): Promise<Album> => {
    return apiCall<Album>(`/api/albums/${albumId}`, {
      method: 'PUT',
      body: JSON.stringify(albumData),
    });
  },

  // 앨범 삭제
  deleteAlbum: async (albumId: number): Promise<{ message: string }> => {
    return apiCall<{ message: string }>(`/api/albums/${albumId}`, {
      method: 'DELETE',
    });
  },

  // 사진 업로드 (단건)
  uploadPhoto: async (albumId: number, photoData: {
    title: string;
    description?: string;
    photo_date?: string;
    file: File;
  }): Promise<Photo> => {
    const formData = new FormData();
    formData.append('title', photoData.title);
    if (photoData.description) formData.append('description', photoData.description);
    if (photoData.photo_date) {
      const iso = new Date(photoData.photo_date).toISOString();
      formData.append('photo_date', iso);
    }
    formData.append('file', photoData.file);

    const token = localStorage.getItem('access_token');
    const response = await fetch(`/api/albums/${albumId}/photos`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Upload failed');
    }

    return response.json();
  },

  // 사진 업로드 (배치)
  uploadPhotosBatch: async (albumId: number, files: File[], opts?: {
    title_prefix?: string;
    description?: string;
    photo_date?: string;
  }): Promise<Photo[]> => {
    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    if (opts?.title_prefix) formData.append('title_prefix', opts.title_prefix);
    if (opts?.description) formData.append('description', opts.description);
    if (opts?.photo_date) {
      const iso = new Date(opts.photo_date).toISOString();
      formData.append('photo_date', iso);
    }

    const token = localStorage.getItem('access_token');
    const response = await fetch(`/api/albums/${albumId}/photos/batch`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Batch upload failed');
    }

    return response.json();
  },

  // 앨범의 사진 목록 조회
  getPhotos: async (albumId: number): Promise<Photo[]> => {
    return apiCall<Photo[]>(`/api/albums/${albumId}/photos`);
  },

  // 사진 정보 수정
  updatePhoto: async (photoId: number, photoData: {
    title?: string;
    description?: string;
    photo_date?: string;
  }): Promise<Photo> => {
    return apiCall<Photo>(`/api/albums/photos/${photoId}`, {
      method: 'PUT',
      body: JSON.stringify(photoData),
    });
  },

  // 사진 삭제
  deletePhoto: async (photoId: number): Promise<{ message: string }> => {
    return apiCall<{ message: string }>(`/api/albums/photos/${photoId}`, {
      method: 'DELETE',
    });
  },
}; 