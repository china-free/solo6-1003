import { useState } from 'react';
import { X, Trash2, Download } from 'lucide-react';
import type { Photo } from '@/types';
import { formatDate } from '@/utils/dateUtils';

interface PhotoGalleryProps {
  photos: Photo[];
  onDelete?: (photoId: string) => void;
  showDelete?: boolean;
}

const PhotoGallery = ({ photos, onDelete, showDelete = false }: PhotoGalleryProps) => {
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  const handleDownload = (photo: Photo) => {
    const link = document.createElement('a');
    link.href = photo.dataUrl;
    link.download = `bonsai-${formatDate(photo.date)}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (photos.length === 0) {
    return (
      <div className="text-center py-12 bg-parchment/50 rounded-2xl">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-forest-100 flex items-center justify-center">
          <Download className="w-8 h-8 text-forest-400" />
        </div>
        <p className="text-forest-600">暂无照片</p>
        <p className="text-sm text-forest-500 mt-1">上传照片记录盆景成长历程</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {photos.map((photo, index) => (
          <div
            key={photo.id}
            className="group relative aspect-square rounded-xl overflow-hidden bg-forest-100 cursor-pointer animate-fade-in-up"
            style={{ animationDelay: `${index * 0.05}s`, opacity: 0 }}
            onClick={() => setSelectedPhoto(photo)}
          >
            <img
              src={photo.dataUrl}
              alt={photo.caption || '盆景照片'}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <p className="text-white text-sm font-medium truncate">
                  {photo.caption || formatDate(photo.date)}
                </p>
                <p className="text-white/70 text-xs">{formatDate(photo.date)}</p>
              </div>
            </div>
            {showDelete && onDelete && (
              <button
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(photo.id);
                }}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-8 animate-fade-in"
          onClick={() => setSelectedPhoto(null)}
        >
          <button
            className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
            onClick={() => setSelectedPhoto(null)}
          >
            <X className="w-6 h-6" />
          </button>

          <div className="max-w-5xl max-h-full flex flex-col items-center">
            <img
              src={selectedPhoto.dataUrl}
              alt={selectedPhoto.caption || '盆景照片'}
              className="max-w-full max-h-[70vh] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
            <div className="mt-6 text-center text-white">
              <h3 className="text-xl font-medium mb-2">
                {selectedPhoto.caption || '盆景照片'}
              </h3>
              <p className="text-white/70 mb-4">{formatDate(selectedPhoto.date)}</p>
              <div className="flex gap-3 justify-center">
                <button
                  className="px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors flex items-center gap-2"
                  onClick={() => handleDownload(selectedPhoto)}
                >
                  <Download className="w-4 h-4" />
                  下载
                </button>
                {showDelete && onDelete && (
                  <button
                    className="px-4 py-2 bg-red-500/80 rounded-lg hover:bg-red-500 transition-colors flex items-center gap-2"
                    onClick={() => {
                      onDelete(selectedPhoto.id);
                      setSelectedPhoto(null);
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                    删除
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PhotoGallery;
