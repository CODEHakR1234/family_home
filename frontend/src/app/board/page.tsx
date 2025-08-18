"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { postsAPI, type Post } from "@/lib/api";
import { useRealtimeNotifications } from '@/lib/hooks';

export default function Board() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // 실시간 알림 훅
  const { addNotification } = useRealtimeNotifications();

  const [newPost, setNewPost] = useState({
    title: "",
    content: "",
  });

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      // 현재 로그인한 사용자의 family_id 가져오기
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const family_id = currentUser.family_id || 1;
      
      const postsData = await postsAPI.getPosts(family_id);
      setPosts(postsData);
      setIsLoading(false);
    } catch (error) {
      addNotification('error', '게시글을 불러올 수 없습니다.');
      setIsLoading(false);
    }
  };

  const createPost = async () => {
    try {
      if (!newPost.title.trim() || !newPost.content.trim()) {
        alert("제목과 내용을 입력하세요.");
        return;
      }
      const token = localStorage.getItem('access_token');
      if (!token) {
        alert("로그인이 필요합니다. 로그인 후 다시 시도하세요.");
        return;
      }
      
      // 현재 로그인한 사용자의 family_id 가져오기
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const family_id = currentUser.family_id || 1;
      
      await postsAPI.createPost({
        title: newPost.title,
        content: newPost.content,
        family_id: family_id,
      });
      
      // 서버에서 최신 데이터를 다시 로드
      await loadPosts();
      setNewPost({ title: "", content: "" });
      setShowAddForm(false);
      alert("게시글이 등록되었습니다.");
    } catch (error) {
      addNotification('error', error instanceof Error ? error.message : "게시글 생성에 실패했습니다.");
    }
  };

  const deletePost = async (id: number) => {
    try {
      await postsAPI.deletePost(id);
      // 서버에서 최신 데이터를 다시 로드
      await loadPosts();
    } catch (error) {
      addNotification('error', '게시글 삭제에 실패했습니다.');
    }
  };

  const addComment = async (postId: number, content: string) => {
    try {
      await postsAPI.createComment(postId, { content });
      // 서버에서 최신 데이터를 다시 로드
      await loadPosts();
    } catch (error) {
      addNotification('error', '댓글 생성에 실패했습니다.');
    }
  };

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
              <h1 className="text-3xl font-bold text-gray-800">📝 가족 게시판</h1>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              {showAddForm ? "취소" : "새 글 작성"}
            </button>
          </div>
        </header>

        {/* 새 글 작성 폼 */}
        {showAddForm && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
            <h3 className="text-xl font-semibold mb-4">새 글 작성</h3>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="제목"
                value={newPost.title}
                onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <textarea
                placeholder="내용을 입력하세요..."
                value={newPost.content}
                onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={5}
              />
              <button
                onClick={createPost}
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                글 작성
              </button>
            </div>
          </div>
        )}

                {/* 게시글 목록 */}
        <div className="space-y-6">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onDelete={deletePost}
              onAddComment={addComment}
            />
          ))}
        </div>

        {posts.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">아직 작성된 글이 없습니다</h3>
            <p className="text-gray-500">가족과의 이야기를 나누는 첫 글을 작성해보세요!</p>
          </div>
        )}
      </div>
    </main>
  );
}

function PostCard({ 
  post, 
  onDelete, 
  onAddComment 
}: { 
  post: Post; 
  onDelete: (id: number) => void;
  onAddComment: (postId: number, content: string) => void;
}) {
  const [showComments] = useState(false);
  const [newComment, setNewComment] = useState({ content: "", author: "엄마" });

  const handleAddComment = () => {
    if (newComment.content.trim()) {
      onAddComment(post.id, newComment.content);
      setNewComment({ content: "", author: "엄마" });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-800 mb-2">{post.title}</h3>
          <p className="text-gray-600 mb-4 whitespace-pre-wrap">{post.content}</p>
          <div className="flex items-center justify-between text-sm text-gray-500">
            <div className="flex items-center space-x-4">
              <span>👤 {post.creator_name ?? '익명'}</span>
              <span>📅 {new Date(post.created_at).toLocaleDateString('ko-KR')}</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onDelete(post.id)}
                className="text-red-500 hover:text-red-700"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 댓글 섹션 */}
      {showComments && (
        <div className="border-t border-gray-200 pt-4 mt-4">
          <h4 className="font-semibold text-gray-800 mb-4">댓글 ({post.comments?.length ?? 0})</h4>
          
          {/* 댓글 목록 */}
          <div className="space-y-3 mb-4">
            {post.comments?.map((comment) => (
              <div key={comment.id} className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-gray-800 mb-1">{comment.content}</p>
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <span>👤 {comment.creator_name ?? '익명'}</span>
                      <span>📅 {new Date(comment.created_at).toLocaleDateString('ko-KR')}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 새 댓글 작성 */}
          <div className="border-t border-gray-200 pt-4">
            <div className="flex space-x-2">
              <select
                value={newComment.author}
                onChange={(e) => setNewComment({ ...newComment, author: e.target.value })}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="아빠">아빠</option>
                <option value="엄마">엄마</option>
                <option value="아들">아들</option>
                <option value="딸">딸</option>
              </select>
              <input
                type="text"
                placeholder="댓글을 입력하세요..."
                value={newComment.content}
                onChange={(e) => setNewComment({ ...newComment, content: e.target.value })}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
              />
              <button
                onClick={handleAddComment}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
              >
                댓글
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
