"use client";

import { useState } from "react";
import Link from "next/link";

interface Post {
  id: string;
  title: string;
  content: string;
  author: string;
  date: string;
  likes: number;
  comments: Comment[];
}

interface Comment {
  id: string;
  content: string;
  author: string;
  date: string;
}

export default function Board() {
  const [posts, setPosts] = useState<Post[]>([
    {
      id: "1",
      title: "주말 가족 여행 계획",
      content: "이번 주말에 가족 여행을 가려고 하는데, 어디로 가면 좋을까요? 아이들이 좋아할 만한 곳으로 추천해주세요!",
      author: "엄마",
      date: "2024-12-13",
      likes: 3,
      comments: [
        {
          id: "1",
          content: "에버랜드는 어떨까요? 아이들이 정말 좋아할 것 같아요!",
          author: "아빠",
          date: "2024-12-13",
        },
        {
          id: "2",
          content: "저는 동물원도 좋을 것 같아요! 🦁",
          author: "아들",
          date: "2024-12-13",
        },
      ],
    },
    {
      id: "2",
      title: "오늘 저녁 메뉴",
      content: "오늘 저녁에 뭘 먹을까요? 다들 원하는 메뉴가 있으면 말씀해주세요!",
      author: "엄마",
      date: "2024-12-12",
      likes: 2,
      comments: [
        {
          id: "3",
          content: "피자 먹고 싶어요! 🍕",
          author: "딸",
          date: "2024-12-12",
        },
      ],
    },
  ]);

  const [newPost, setNewPost] = useState({
    title: "",
    content: "",
    author: "엄마",
  });

  const [showAddForm, setShowAddForm] = useState(false);

  const addPost = () => {
    if (newPost.title && newPost.content) {
      const post: Post = {
        id: Date.now().toString(),
        ...newPost,
        date: new Date().toISOString().split('T')[0],
        likes: 0,
        comments: [],
      };
      setPosts([post, ...posts]);
      setNewPost({ title: "", content: "", author: "엄마" });
      setShowAddForm(false);
    }
  };

  const likePost = (id: string) => {
    setPosts(posts.map(post => 
      post.id === id ? { ...post, likes: post.likes + 1 } : post
    ));
  };

  const deletePost = (id: string) => {
    setPosts(posts.filter(post => post.id !== id));
  };

  const addComment = (postId: string, content: string, author: string) => {
    const comment: Comment = {
      id: Date.now().toString(),
      content,
      author,
      date: new Date().toISOString().split('T')[0],
    };
    
    setPosts(posts.map(post => 
      post.id === postId 
        ? { ...post, comments: [...post.comments, comment] }
        : post
    ));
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
              <select
                value={newPost.author}
                onChange={(e) => setNewPost({ ...newPost, author: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="아빠">아빠</option>
                <option value="엄마">엄마</option>
                <option value="아들">아들</option>
                <option value="딸">딸</option>
              </select>
              <textarea
                placeholder="내용을 입력하세요..."
                value={newPost.content}
                onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={5}
              />
              <button
                onClick={addPost}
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
              onLike={likePost}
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
  onLike, 
  onDelete, 
  onAddComment 
}: { 
  post: Post; 
  onLike: (id: string) => void; 
  onDelete: (id: string) => void;
  onAddComment: (postId: string, content: string, author: string) => void;
}) {
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState({ content: "", author: "엄마" });

  const handleAddComment = () => {
    if (newComment.content.trim()) {
      onAddComment(post.id, newComment.content, newComment.author);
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
              <span>👤 {post.author}</span>
              <span>📅 {new Date(post.date).toLocaleDateString('ko-KR')}</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onLike(post.id)}
                className="flex items-center space-x-1 text-blue-600 hover:text-blue-800"
              >
                <span>❤️</span>
                <span>{post.likes}</span>
              </button>
              <button
                onClick={() => setShowComments(!showComments)}
                className="flex items-center space-x-1 text-gray-600 hover:text-gray-800"
              >
                <span>💬</span>
                <span>{post.comments.length}</span>
              </button>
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
          <h4 className="font-semibold text-gray-800 mb-4">댓글 ({post.comments.length})</h4>
          
          {/* 댓글 목록 */}
          <div className="space-y-3 mb-4">
            {post.comments.map((comment) => (
              <div key={comment.id} className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-gray-800 mb-1">{comment.content}</p>
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <span>👤 {comment.author}</span>
                      <span>📅 {new Date(comment.date).toLocaleDateString('ko-KR')}</span>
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
