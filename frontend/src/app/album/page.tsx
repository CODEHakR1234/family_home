"use client";

import { useState } from "react";
import Link from "next/link";

interface Photo {
  id: string;
  title: string;
  description: string;
  date: string;
  familyMember: string;
  imageUrl: string;
}

export default function Album() {
  const [photos, setPhotos] = useState<Photo[]>([
    {
      id: "1",
      title: "가족 여행",
      description: "제주도에서 찍은 가족 사진",
      date: "2024-11-15",
      familyMember: "전체",
      imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
    },
    {
      id: "2",
      title: "아이들 놀이터",
      description: "공원에서 즐거운 시간",
      date: "2024-11-10",
      familyMember: "아이들",
      imageUrl: "https://images.unsplash.com/photo-1542810634-71277d95dcbb?w=400&h=300&fit=crop",
    },
  ]);

  const [newPhoto, setNewPhoto] = useState({
    title: "",
    description: "",
    date: "",
    familyMember: "전체",
    imageUrl: "",
  });

  const [showAddForm, setShowAddForm] = useState(false);

  const addPhoto = () => {
    if (newPhoto.title && newPhoto.imageUrl) {
      const photo: Photo = {
        id: Date.now().toString(),
        ...newPhoto,
      };
      setPhotos([...photos, photo]);
      setNewPhoto({ title: "", description: "", date: "", familyMember: "전체", imageUrl: "" });
      setShowAddForm(false);
    }
  };

  const deletePhoto = (id: string) => {
    setPhotos(photos.filter(photo => photo.id !== id));
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* 헤더 */}
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <Link href="/" className="text-blue-600 hover:text-blue-800 mb-4 inline-block">
                ← 홈으로 돌아가기
              </Link>
              <h1 className="text-3xl font-bold text-gray-800">📸 사진 앨범</h1>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              {showAddForm ? "취소" : "새 사진 추가"}
            </button>
          </div>
        </header>

        {/* 새 사진 추가 폼 */}
        {showAddForm && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
            <h3 className="text-xl font-semibold mb-4">새 사진 추가</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="사진 제목"
                value={newPhoto.title}
                onChange={(e) => setNewPhoto({ ...newPhoto, title: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="date"
                value={newPhoto.date}
                onChange={(e) => setNewPhoto({ ...newPhoto, date: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="이미지 URL"
                value={newPhoto.imageUrl}
                onChange={(e) => setNewPhoto({ ...newPhoto, imageUrl: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={newPhoto.familyMember}
                onChange={(e) => setNewPhoto({ ...newPhoto, familyMember: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="전체">전체</option>
                <option value="아빠">아빠</option>
                <option value="엄마">엄마</option>
                <option value="아들">아들</option>
                <option value="딸">딸</option>
                <option value="아이들">아이들</option>
              </select>
            </div>
            <textarea
              placeholder="사진 설명"
              value={newPhoto.description}
              onChange={(e) => setNewPhoto({ ...newPhoto, description: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 mt-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
            <button
              onClick={addPhoto}
              className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              사진 추가
            </button>
          </div>
        )}

        {/* 사진 그리드 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {photos.map((photo) => (
            <div key={photo.id} className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
              <div className="relative">
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  className="w-full h-48 object-cover"
                />
                <button
                  onClick={() => deletePhoto(photo.id)}
                  className="absolute top-2 right-2 bg-red-500 text-white w-8 h-8 rounded-full hover:bg-red-700 transition-colors flex items-center justify-center"
                >
                  ×
                </button>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">{photo.title}</h3>
                <p className="text-gray-600 mb-3">{photo.description}</p>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>📅 {new Date(photo.date).toLocaleDateString('ko-KR')}</span>
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                    {photo.familyMember}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {photos.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📸</div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">아직 등록된 사진이 없습니다</h3>
            <p className="text-gray-500">소중한 추억을 사진으로 추가해보세요!</p>
          </div>
        )}
      </div>
    </main>
  );
}
