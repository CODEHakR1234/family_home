"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { albumsAPI, type Album, type Photo } from "@/lib/api";

export default function Album() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [selectedAlbum, setSelectedAlbum] = useState<Album | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAlbumForm, setShowAlbumForm] = useState(false);
  const [showPhotoForm, setShowPhotoForm] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const [newAlbum, setNewAlbum] = useState({
    title: "",
    description: "",
  });

  const [newPhoto, setNewPhoto] = useState({
    title: "",
    description: "",
    photo_date: "",
  });

  useEffect(() => {
    loadAlbums();
  }, []);

  const loadAlbums = async () => {
    try {
      // 현재 로그인한 사용자의 family_id 가져오기
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const family_id = currentUser.family_id || 1;
      
      const albumsData = await albumsAPI.getAlbums(family_id);
      setAlbums(albumsData);
      setIsLoading(false);
    } catch (error) {
      console.error("앨범 로드 실패:", error);
      setIsLoading(false);
    }
  };

  const loadPhotos = async (albumId: number) => {
    try {
      const photosData = await albumsAPI.getPhotos(albumId);
      setPhotos(photosData);
    } catch (error) {
      console.error("사진 로드 실패:", error);
    }
  };

  const createAlbum = async () => {
    try {
      if (!newAlbum.title.trim()) {
        alert("앨범 제목을 입력하세요.");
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
      
      await albumsAPI.createAlbum({
        title: newAlbum.title,
        description: newAlbum.description,
        family_id: family_id,
      });
      
      // 서버에서 최신 데이터를 다시 로드
      await loadAlbums();
      setNewAlbum({ title: "", description: "" });
      setShowAlbumForm(false);
      alert("앨범이 생성되었습니다.");
    } catch (error) {
      alert(error instanceof Error ? error.message : "앨범 생성에 실패했습니다.");
    }
  };

  const uploadPhoto = async () => {
    try {
      if (!selectedAlbum) return;
      if (selectedFiles.length === 0 && !newPhoto.title.trim()) return;

      if (selectedFiles.length > 0) {
        await albumsAPI.uploadPhotosBatch(selectedAlbum.id, selectedFiles, {
          title_prefix: newPhoto.title || undefined,
          description: newPhoto.description || undefined,
          photo_date: newPhoto.photo_date || undefined,
        });
      } else {
        // 단일 파일 업로드 폴백 (혹시 files API 미지원 브라우저 고려)
        const fileInput = document.getElementById('photo-file') as HTMLInputElement | null;
        const file = fileInput?.files?.[0];
        if (!file) return;
        await albumsAPI.uploadPhoto(selectedAlbum.id, {
          title: newPhoto.title,
          description: newPhoto.description,
          photo_date: newPhoto.photo_date || undefined,
          file,
        });
      }

      await loadPhotos(selectedAlbum.id);
      setNewPhoto({ title: "", description: "", photo_date: "" });
      setSelectedFiles([]);
      setShowPhotoForm(false);
      alert('사진이 업로드되었습니다.');
    } catch (error) {
      console.error("사진 업로드 실패:", error);
      alert(error instanceof Error ? error.message : '업로드에 실패했습니다.');
    }
  };

  const deleteAlbum = async (albumId: number) => {
    try {
      await albumsAPI.deleteAlbum(albumId);
      // 서버에서 최신 데이터를 다시 로드
      await loadAlbums();
      if (selectedAlbum?.id === albumId) {
        setSelectedAlbum(null);
        setPhotos([]);
      }
    } catch (error) {
      console.error("앨범 삭제 실패:", error);
    }
  };

  const deletePhoto = async (photoId: number) => {
    try {
      await albumsAPI.deletePhoto(photoId);
      // 서버에서 최신 사진 데이터를 다시 로드
      if (selectedAlbum) {
        await loadPhotos(selectedAlbum.id);
      }
    } catch (error) {
      console.error("사진 삭제 실패:", error);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    setSelectedFiles(files);
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">📸</div>
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </main>
    );
  }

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
            <div className="flex space-x-2">
              <button
                onClick={() => setShowAlbumForm(!showAlbumForm)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                {showAlbumForm ? "취소" : "앨범 만들기"}
              </button>
              {selectedAlbum && (
                <button
                  onClick={() => setShowPhotoForm(!showPhotoForm)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                  {showPhotoForm ? "취소" : "사진 추가"}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* 앨범 생성 폼 */}
        {showAlbumForm && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
            <h3 className="text-xl font-semibold mb-4">새 앨범 만들기</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="앨범 제목"
                value={newAlbum.title}
                onChange={(e) => setNewAlbum({ ...newAlbum, title: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="앨범 설명 (선택사항)"
                value={newAlbum.description}
                onChange={(e) => setNewAlbum({ ...newAlbum, description: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={createAlbum}
              className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              앨범 만들기
            </button>
          </div>
        )}

        {/* 사진 업로드 폼 */}
        {showPhotoForm && selectedAlbum && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
            <h3 className="text-xl font-semibold mb-4">사진 추가 - {selectedAlbum.title}</h3>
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
                value={newPhoto.photo_date}
                onChange={(e) => setNewPhoto({ ...newPhoto, photo_date: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                id="photo-file"
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <textarea
              placeholder="사진 설명 (선택사항)"
              value={newPhoto.description}
              onChange={(e) => setNewPhoto({ ...newPhoto, description: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 mt-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
            <button
              onClick={uploadPhoto}
              disabled={selectedFiles.length === 0 && !newPhoto.title.trim()}
              className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400"
            >
              사진 업로드
            </button>
          </div>
        )}

        {/* 앨범 목록 */}
        {!selectedAlbum && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {albums.map((album) => (
              <div key={album.id} className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-gray-800">{album.title}</h3>
                  <button
                    onClick={() => deleteAlbum(album.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    삭제
                  </button>
                </div>
                {album.description && (
                  <p className="text-gray-600 mb-4">{album.description}</p>
                )}
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span>📸 {album.photo_count || 0}장</span>
                  <span>👤 {album.creator_name}</span>
                </div>
                <button
                  onClick={() => {
                    setSelectedAlbum(album);
                    loadPhotos(album.id);
                  }}
                  className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  앨범 보기
                </button>
              </div>
            ))}
          </div>
        )}

        {/* 앨범 상세 (사진 목록) */}
        {selectedAlbum && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <button
                  onClick={() => {
                    setSelectedAlbum(null);
                    setPhotos([]);
                  }}
                  className="text-blue-600 hover:text-blue-800 mb-2 inline-block"
                >
                  ← 앨범 목록으로
                </button>
                <h2 className="text-2xl font-bold text-gray-800">{selectedAlbum.title}</h2>
                {selectedAlbum.description && (
                  <p className="text-gray-600">{selectedAlbum.description}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {photos.map((photo) => (
                <div key={photo.id} className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
                  <div className="relative">
                    <img
                      src={photo.image_url}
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
                    {photo.description && (
                      <p className="text-gray-600 mb-3">{photo.description}</p>
                    )}
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      {photo.photo_date && (
                        <span>📅 {new Date(photo.photo_date).toLocaleDateString('ko-KR')}</span>
                      )}
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                        {photo.uploader_name}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {photos.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📸</div>
                <h3 className="text-xl font-semibold text-gray-600 mb-2">이 앨범에는 아직 사진이 없습니다</h3>
                <p className="text-gray-500">소중한 추억을 사진으로 추가해보세요!</p>
              </div>
            )}
          </div>
        )}

        {albums.length === 0 && !selectedAlbum && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📸</div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">아직 만들어진 앨범이 없습니다</h3>
            <p className="text-gray-500">첫 번째 앨범을 만들어보세요!</p>
          </div>
        )}
      </div>
    </main>
  );
}
