import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, X, Save } from 'lucide-react';
import { useBonsaiStore } from '@/store/useBonsaiStore';
import type { BonsaiFormData } from '@/types';

const BonsaiForm = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { init, isInitialized, getBonsaiById, getPhotoById, addBonsai, updateBonsai } = useBonsaiStore();

  const [formData, setFormData] = useState<BonsaiFormData>({
    name: '',
    species: '',
    age: 0,
    careNotes: '',
    wateringCycle: 5,
    thumbnailFile: null,
  });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isInitialized) {
      init();
    }
  }, [init, isInitialized]);

  useEffect(() => {
    if (isEdit && isInitialized) {
      const bonsai = getBonsaiById(id!);
      if (bonsai) {
        setFormData({
          name: bonsai.name,
          species: bonsai.species,
          age: bonsai.age,
          careNotes: bonsai.careNotes,
          wateringCycle: bonsai.wateringCycle,
          thumbnailFile: null,
        });
        if (bonsai.thumbnailId) {
          const photo = getPhotoById(bonsai.thumbnailId);
          if (photo) {
            setPreviewUrl(photo.dataUrl);
          }
        }
      }
    }
  }, [isEdit, id, isInitialized, getBonsaiById, getPhotoById]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, thumbnailFile: file });
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const clearFile = () => {
    setFormData({ ...formData, thumbnailFile: null });
    setPreviewUrl(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.species.trim()) return;

    setSaving(true);
    try {
      if (isEdit) {
        await updateBonsai(id!, formData);
      } else {
        await addBonsai(formData);
      }
      navigate('/bonsai');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-forest-600 hover:text-forest-800 mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        返回
      </button>

      <div className="card p-8 animate-fade-in">
        <h1 className="font-serif text-2xl font-semibold text-forest-900 mb-8">
          {isEdit ? '编辑盆景' : '新增盆景'}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="label">盆景照片</label>
            {previewUrl ? (
              <div className="relative w-full h-64 rounded-xl overflow-hidden bg-forest-100">
                <img
                  src={previewUrl}
                  alt="预览"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={clearFile}
                  className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <label className="block w-full h-64 border-2 border-dashed border-forest-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-forest-500 hover:bg-forest-50/50 transition-all">
                <Upload className="w-12 h-12 text-forest-400 mb-3" />
                <p className="text-forest-600 font-medium">点击上传照片</p>
                <p className="text-sm text-forest-500 mt-1">支持 JPG、PNG 格式</p>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </label>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label">盆景名称 *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="如：青松、雅韵..."
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="label">树种 *</label>
              <input
                type="text"
                value={formData.species}
                onChange={(e) => setFormData({ ...formData, species: e.target.value })}
                placeholder="如：黑松、榔榆、雀梅..."
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="label">桩龄（年）</label>
              <input
                type="number"
                min="0"
                value={formData.age || ''}
                onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 0 })}
                placeholder="盆景的树龄"
                className="input-field"
              />
            </div>

            <div>
              <label className="label">浇水周期（天）</label>
              <input
                type="number"
                min="1"
                value={formData.wateringCycle || ''}
                onChange={(e) => setFormData({ ...formData, wateringCycle: parseInt(e.target.value) || 5 })}
                placeholder="如：5"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label">养护特点</label>
            <textarea
              value={formData.careNotes}
              onChange={(e) => setFormData({ ...formData, careNotes: e.target.value })}
              placeholder="记录该盆景的养护要点，如喜阳/喜阴、耐旱程度、施肥要点、季节注意事项等..."
              className="input-field resize-none min-h-[120px]"
              rows={4}
            />
          </div>

          <div className="flex gap-4 justify-end pt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-outline"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={saving || !formData.name.trim() || !formData.species.trim()}
              className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-5 h-5" />
              {saving ? '保存中...' : isEdit ? '保存修改' : '创建盆景'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BonsaiForm;
