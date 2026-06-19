import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Edit3,
  Trash2,
  Droplets,
  Leaf,
  Scissors,
  Image,
  Calendar,
  Clock,
  Info,
  Plus,
  Upload,
  ChevronLeft,
  TreePine,
  X,
} from 'lucide-react';
import { useBonsaiStore } from '@/store/useBonsaiStore';
import PhotoGallery from '@/components/PhotoGallery';
import Modal from '@/components/Modal';
import { formatDate, formatDateTime, getNextWateringDate, getDaysFromToday, getWateringStatus } from '@/utils/dateUtils';
import type { FertilizerType } from '@/types';

type TabType = 'info' | 'watering' | 'fertilizing' | 'pruning' | 'photos';

const BonsaiDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    init,
    isInitialized,
    getBonsaiById,
    getWateringRecordsByBonsaiId,
    getFertilizingRecordsByBonsaiId,
    getPruningRecordsByBonsaiId,
    getPhotosByBonsaiId,
    getPhotoById,
    addWateringRecord,
    addFertilizingRecord,
    addPruningRecord,
    addPhoto,
    deletePhoto,
    deleteBonsai,
  } = useBonsaiStore();

  const [activeTab, setActiveTab] = useState<TabType>('info');
  const [showWateringModal, setShowWateringModal] = useState(false);
  const [showFertilizingModal, setShowFertilizingModal] = useState(false);
  const [showPruningModal, setShowPruningModal] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [wateringNotes, setWateringNotes] = useState('');
  const [fertilizerType, setFertilizerType] = useState<FertilizerType>('slow_release');
  const [fertilizerAmount, setFertilizerAmount] = useState('');
  const [fertilizerNotes, setFertilizerNotes] = useState('');
  const [pruningLocation, setPruningLocation] = useState('');
  const [pruningNotes, setPruningNotes] = useState('');
  const [beforePhotoFile, setBeforePhotoFile] = useState<File | null>(null);
  const [afterPhotoFile, setAfterPhotoFile] = useState<File | null>(null);
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [pruningUploading, setPruningUploading] = useState(false);

  useEffect(() => {
    if (!isInitialized) {
      init();
    }
  }, [init, isInitialized]);

  if (!id) return null;

  const bonsai = getBonsaiById(id);
  const wateringRecords = getWateringRecordsByBonsaiId(id);
  const fertilizingRecords = getFertilizingRecordsByBonsaiId(id);
  const pruningRecords = getPruningRecordsByBonsaiId(id);
  const photos = getPhotosByBonsaiId(id);
  const thumbnail = bonsai?.thumbnailId ? getPhotoById(bonsai.thumbnailId) : null;

  if (!isInitialized || !bonsai) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-forest-600">加载中...</div>
      </div>
    );
  }

  const nextWateringDate = getNextWateringDate(
    bonsai.lastWateredDate,
    bonsai.createdAt,
    bonsai.wateringCycle
  );
  const daysRemaining = getDaysFromToday(nextWateringDate);
  const wateringStatus = getWateringStatus(daysRemaining);

  const handleAddWatering = () => {
    addWateringRecord(id, wateringNotes);
    setWateringNotes('');
    setShowWateringModal(false);
  };

  const handleAddFertilizing = () => {
    if (!fertilizerAmount.trim()) return;
    addFertilizingRecord(id, fertilizerType, fertilizerAmount, fertilizerNotes);
    setFertilizerAmount('');
    setFertilizerNotes('');
    setShowFertilizingModal(false);
  };

  const handleAddPruning = async () => {
    if (!pruningLocation.trim()) return;
    setPruningUploading(true);
    try {
      let beforePhotoId: string | null = null;
      let afterPhotoId: string | null = null;

      if (beforePhotoFile) {
        const photo = await addPhoto(id, beforePhotoFile, '修剪前');
        beforePhotoId = photo.id;
      }
      if (afterPhotoFile) {
        const photo = await addPhoto(id, afterPhotoFile, '修剪后');
        afterPhotoId = photo.id;
      }

      addPruningRecord(id, pruningLocation, pruningNotes, beforePhotoId, afterPhotoId);
      setPruningLocation('');
      setPruningNotes('');
      setBeforePhotoFile(null);
      setAfterPhotoFile(null);
      setShowPruningModal(false);
    } finally {
      setPruningUploading(false);
    }
  };

  const handleAddPhoto = async () => {
    if (!photoFile) return;
    setUploading(true);
    try {
      await addPhoto(id, photoFile, photoCaption);
      setPhotoFile(null);
      setPhotoCaption('');
      setShowPhotoModal(false);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = () => {
    deleteBonsai(id);
    navigate('/bonsai');
  };

  const getStatusBadgeClass = () => {
    switch (wateringStatus) {
      case 'overdue':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'today':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'upcoming':
        return 'bg-sky-100 text-sky-800 border-sky-200';
      default:
        return 'bg-forest-100 text-forest-800 border-forest-200';
    }
  };

  const getStatusText = () => {
    switch (wateringStatus) {
      case 'overdue':
        return `逾期 ${Math.abs(daysRemaining)} 天`;
      case 'today':
        return '今日需浇水';
      case 'upcoming':
        return `${daysRemaining} 天后浇水`;
      default:
        return `${daysRemaining} 天后浇水`;
    }
  };

  const tabs: { id: TabType; label: string; icon: any }[] = [
    { id: 'info', label: '基础档案', icon: Info },
    { id: 'watering', label: '浇水记录', icon: Droplets },
    { id: 'fertilizing', label: '施肥记录', icon: Leaf },
    { id: 'pruning', label: '修剪日志', icon: Scissors },
    { id: 'photos', label: '照片时间线', icon: Image },
  ];

  return (
    <div className="min-h-screen">
      <div className="relative h-64 md:h-80 bg-gradient-to-br from-forest-700 to-forest-900 overflow-hidden">
        {thumbnail && (
          <img
            src={thumbnail.dataUrl}
            alt={bonsai.name}
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/90 via-forest-900/50 to-transparent" />
        
        <div className="absolute top-4 left-8">
          <button
            onClick={() => navigate('/bonsai')}
            className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            返回列表
          </button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="flex items-start justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="font-serif text-4xl font-bold text-white">
                  {bonsai.name}
                </h1>
                <span className={`badge border ${getStatusBadgeClass()}`}>
                  <Droplets className="w-3 h-3 mr-1" />
                  {getStatusText()}
                </span>
              </div>
              <p className="text-white/80 text-lg mb-2">{bonsai.species}</p>
              <div className="flex items-center gap-6 text-white/70 text-sm">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {bonsai.age} 年桩
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  浇水周期：{bonsai.wateringCycle} 天
                </span>
                {bonsai.lastWateredDate && (
                  <span className="flex items-center gap-1">
                    <Droplets className="w-4 h-4" />
                    上次浇水：{formatDate(bonsai.lastWateredDate)}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to={`/bonsai/${id}/edit`}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <Edit3 className="w-4 h-4" />
                编辑
              </Link>
              <button
                onClick={() => setShowDeleteModal(true)}
                className="px-4 py-2 bg-red-500/80 hover:bg-red-500 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                删除
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="border-b border-forest-100 bg-white">
        <div className="px-8">
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-4 border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-forest-600 text-forest-800 font-medium'
                    : 'border-transparent text-forest-500 hover:text-forest-700'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-8">
        {activeTab === 'info' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
            <div className="lg:col-span-2 space-y-6">
              <div className="card p-6">
                <h3 className="font-serif text-lg font-semibold text-forest-900 mb-4">
                  养护特点
                </h3>
                <p className="text-forest-700 leading-relaxed">
                  {bonsai.careNotes || '暂无养护特点记录'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="card p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-sky-100 flex items-center justify-center">
                      <Droplets className="w-5 h-5 text-sky-700" />
                    </div>
                    <h4 className="font-medium text-forest-900">浇水信息</h4>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-forest-600">浇水周期</span>
                      <span className="font-medium text-forest-800">{bonsai.wateringCycle} 天</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-forest-600">上次浇水</span>
                      <span className="font-medium text-forest-800">
                        {bonsai.lastWateredDate ? formatDate(bonsai.lastWateredDate) : '暂无记录'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-forest-600">下次浇水</span>
                      <span className={`font-medium ${wateringStatus === 'overdue' ? 'text-red-600' : wateringStatus === 'today' ? 'text-amber-600' : 'text-forest-800'}`}>
                        {formatDate(nextWateringDate)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowWateringModal(true)}
                    className="w-full mt-4 btn-outline flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    记录浇水
                  </button>
                </div>

                <div className="card p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-earth-100 flex items-center justify-center">
                      <Scissors className="w-5 h-5 text-earth-700" />
                    </div>
                    <h4 className="font-medium text-forest-900">修剪信息</h4>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-forest-600">上次修剪</span>
                      <span className="font-medium text-forest-800">
                        {bonsai.lastPrunedDate ? formatDate(bonsai.lastPrunedDate) : '暂无记录'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-forest-600">桩龄</span>
                      <span className="font-medium text-forest-800">{bonsai.age} 年</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-forest-600">创建时间</span>
                      <span className="font-medium text-forest-800">
                        {formatDate(bonsai.createdAt)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowPruningModal(true)}
                    className="w-full mt-4 btn-outline flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    记录修剪
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="card p-6">
                <h3 className="font-serif text-lg font-semibold text-forest-900 mb-4">
                  快捷操作
                </h3>
                <div className="space-y-3">
                  <button
                    onClick={() => setShowWateringModal(true)}
                    className="w-full p-4 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 flex items-center gap-3 transition-colors"
                  >
                    <Droplets className="w-5 h-5" />
                    <span className="font-medium">记录浇水</span>
                  </button>
                  <button
                    onClick={() => setShowFertilizingModal(true)}
                    className="w-full p-4 rounded-xl bg-forest-50 hover:bg-forest-100 text-forest-800 flex items-center gap-3 transition-colors"
                  >
                    <Leaf className="w-5 h-5" />
                    <span className="font-medium">记录施肥</span>
                  </button>
                  <button
                    onClick={() => setShowPruningModal(true)}
                    className="w-full p-4 rounded-xl bg-earth-50 hover:bg-earth-100 text-earth-800 flex items-center gap-3 transition-colors"
                  >
                    <Scissors className="w-5 h-5" />
                    <span className="font-medium">记录修剪</span>
                  </button>
                  <button
                    onClick={() => setShowPhotoModal(true)}
                    className="w-full p-4 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 flex items-center gap-3 transition-colors"
                  >
                    <Upload className="w-5 h-5" />
                    <span className="font-medium">上传照片</span>
                  </button>
                </div>
              </div>

              <div className="card p-6">
                <h3 className="font-serif text-lg font-semibold text-forest-900 mb-4">
                  数据统计
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-forest-600">浇水次数</span>
                    <span className="font-bold text-forest-800">{wateringRecords.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-forest-600">施肥次数</span>
                    <span className="font-bold text-forest-800">{fertilizingRecords.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-forest-600">修剪次数</span>
                    <span className="font-bold text-forest-800">{pruningRecords.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-forest-600">照片数量</span>
                    <span className="font-bold text-forest-800">{photos.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'watering' && (
          <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif text-xl font-semibold text-forest-900">
                浇水记录
              </h3>
              <button
                onClick={() => setShowWateringModal(true)}
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                记录浇水
              </button>
            </div>

            {wateringRecords.length > 0 ? (
              <div className="card overflow-hidden">
                <table className="w-full">
                  <thead className="bg-forest-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-medium text-forest-800">时间</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-forest-800">备注</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-forest-100">
                    {wateringRecords.map((record, index) => (
                      <tr key={record.id} className="hover:bg-forest-50/50" style={{ animationDelay: `${index * 0.05}s` }}>
                        <td className="px-6 py-4 text-forest-900">
                          {formatDateTime(record.date)}
                        </td>
                        <td className="px-6 py-4 text-forest-700">
                          {record.notes || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="card p-12 text-center">
                <Droplets className="w-16 h-16 mx-auto mb-4 text-forest-300" />
                <h4 className="font-serif text-lg font-semibold text-forest-900 mb-2">
                  暂无浇水记录
                </h4>
                <p className="text-forest-600">记录每次浇水，帮助您养成良好的养护习惯</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'fertilizing' && (
          <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif text-xl font-semibold text-forest-900">
                施肥记录
              </h3>
              <button
                onClick={() => setShowFertilizingModal(true)}
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                记录施肥
              </button>
            </div>

            {fertilizingRecords.length > 0 ? (
              <div className="card overflow-hidden">
                <table className="w-full">
                  <thead className="bg-forest-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-medium text-forest-800">时间</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-forest-800">类型</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-forest-800">用量</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-forest-800">备注</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-forest-100">
                    {fertilizingRecords.map((record, index) => (
                      <tr key={record.id} className="hover:bg-forest-50/50" style={{ animationDelay: `${index * 0.05}s` }}>
                        <td className="px-6 py-4 text-forest-900">
                          {formatDateTime(record.date)}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`badge ${record.type === 'slow_release' ? 'bg-forest-100 text-forest-800' : 'bg-amber-100 text-amber-800'}`}>
                            {record.type === 'slow_release' ? '缓释肥' : '液肥'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-forest-700 font-medium">
                          {record.amount}
                        </td>
                        <td className="px-6 py-4 text-forest-600">
                          {record.notes || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="card p-12 text-center">
                <Leaf className="w-16 h-16 mx-auto mb-4 text-forest-300" />
                <h4 className="font-serif text-lg font-semibold text-forest-900 mb-2">
                  暂无施肥记录
                </h4>
                <p className="text-forest-600">记录每次施肥，帮助您科学管理盆景营养</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'pruning' && (
          <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif text-xl font-semibold text-forest-900">
                修剪日志
              </h3>
              <button
                onClick={() => setShowPruningModal(true)}
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                记录修剪
              </button>
            </div>

            {pruningRecords.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {pruningRecords.map((record, index) => {
                  const beforePhoto = record.beforePhotoId ? getPhotoById(record.beforePhotoId) : null;
                  const afterPhoto = record.afterPhotoId ? getPhotoById(record.afterPhotoId) : null;
                  return (
                    <div key={record.id} className="card p-6 animate-fade-in-up" style={{ animationDelay: `${index * 0.05}s`, opacity: 0 }}>
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-earth-100 flex items-center justify-center">
                            <Scissors className="w-5 h-5 text-earth-700" />
                          </div>
                          <div>
                            <p className="text-sm text-forest-500">{formatDateTime(record.date)}</p>
                            <p className="font-medium text-forest-900">{record.branchLocation}</p>
                          </div>
                        </div>
                      </div>
                      {(beforePhoto || afterPhoto) && (
                        <div className={`mb-4 grid gap-3 ${beforePhoto && afterPhoto ? 'grid-cols-2' : 'grid-cols-1'}`}>
                          {beforePhoto && (
                            <div className="relative group">
                              <div className="aspect-video rounded-lg overflow-hidden bg-forest-50">
                                <img
                                  src={beforePhoto.dataUrl}
                                  alt="修剪前"
                                  className="w-full h-full object-cover cursor-pointer transition-transform group-hover:scale-105"
                                  onClick={() => window.open(beforePhoto.dataUrl, '_blank')}
                                />
                              </div>
                              <span className="absolute top-2 left-2 px-2 py-1 bg-amber-600/90 text-white text-xs rounded-md font-medium">
                                修剪前
                              </span>
                            </div>
                          )}
                          {afterPhoto && (
                            <div className="relative group">
                              <div className="aspect-video rounded-lg overflow-hidden bg-forest-50">
                                <img
                                  src={afterPhoto.dataUrl}
                                  alt="修剪后"
                                  className="w-full h-full object-cover cursor-pointer transition-transform group-hover:scale-105"
                                  onClick={() => window.open(afterPhoto.dataUrl, '_blank')}
                                />
                              </div>
                              <span className="absolute top-2 left-2 px-2 py-1 bg-forest-600/90 text-white text-xs rounded-md font-medium">
                                修剪后
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                      {record.notes && (
                        <div className="p-4 bg-parchment/50 rounded-xl">
                          <p className="text-sm text-forest-700">{record.notes}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="card p-12 text-center">
                <Scissors className="w-16 h-16 mx-auto mb-4 text-forest-300" />
                <h4 className="font-serif text-lg font-semibold text-forest-900 mb-2">
                  暂无修剪记录
                </h4>
                <p className="text-forest-600">记录每次修剪，追踪盆景造型历程</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'photos' && (
          <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif text-xl font-semibold text-forest-900">
                照片时间线
              </h3>
              <button
                onClick={() => setShowPhotoModal(true)}
                className="btn-primary flex items-center gap-2"
              >
                <Upload className="w-5 h-5" />
                上传照片
              </button>
            </div>

            <PhotoGallery
              photos={photos}
              onDelete={deletePhoto}
              showDelete={true}
            />
          </div>
        )}
      </div>

      <Modal
        isOpen={showWateringModal}
        onClose={() => setShowWateringModal(false)}
        title="记录浇水"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="label">备注（可选）</label>
            <textarea
              value={wateringNotes}
              onChange={(e) => setWateringNotes(e.target.value)}
              placeholder="记录浇水情况，如水量、天气等..."
              className="input-field resize-none"
              rows={3}
            />
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <button
              onClick={() => setShowWateringModal(false)}
              className="btn-outline"
            >
              取消
            </button>
            <button onClick={handleAddWatering} className="btn-primary">
              确认浇水
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showFertilizingModal}
        onClose={() => setShowFertilizingModal(false)}
        title="记录施肥"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="label">肥料类型</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setFertilizerType('slow_release')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  fertilizerType === 'slow_release'
                    ? 'border-forest-500 bg-forest-50'
                    : 'border-forest-200 hover:border-forest-300'
                }`}
              >
                <Leaf className={`w-6 h-6 mx-auto mb-2 ${fertilizerType === 'slow_release' ? 'text-forest-600' : 'text-forest-400'}`} />
                <p className={`font-medium ${fertilizerType === 'slow_release' ? 'text-forest-800' : 'text-forest-600'}`}>
                  缓释肥
                </p>
              </button>
              <button
                onClick={() => setFertilizerType('liquid')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  fertilizerType === 'liquid'
                    ? 'border-amber-500 bg-amber-50'
                    : 'border-forest-200 hover:border-forest-300'
                }`}
              >
                <Droplets className={`w-6 h-6 mx-auto mb-2 ${fertilizerType === 'liquid' ? 'text-amber-600' : 'text-forest-400'}`} />
                <p className={`font-medium ${fertilizerType === 'liquid' ? 'text-amber-800' : 'text-forest-600'}`}>
                  液肥
                </p>
              </button>
            </div>
          </div>
          <div>
            <label className="label">用量</label>
            <input
              type="text"
              value={fertilizerAmount}
              onChange={(e) => setFertilizerAmount(e.target.value)}
              placeholder="如：15g 或 1:1000"
              className="input-field"
            />
          </div>
          <div>
            <label className="label">备注（可选）</label>
            <textarea
              value={fertilizerNotes}
              onChange={(e) => setFertilizerNotes(e.target.value)}
              placeholder="施肥方法、注意事项等..."
              className="input-field resize-none"
              rows={3}
            />
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <button
              onClick={() => setShowFertilizingModal(false)}
              className="btn-outline"
            >
              取消
            </button>
            <button onClick={handleAddFertilizing} className="btn-primary">
              确认施肥
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showPruningModal}
        onClose={() => {
          setShowPruningModal(false);
          setBeforePhotoFile(null);
          setAfterPhotoFile(null);
          setPruningLocation('');
          setPruningNotes('');
        }}
        title="记录修剪"
        size="md"
      >
        <div className="space-y-5">
          <div>
            <label className="label">修剪位置 *</label>
            <input
              type="text"
              value={pruningLocation}
              onChange={(e) => setPruningLocation(e.target.value)}
              placeholder="如：主干上部、左侧第一分枝..."
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">修剪前照片（可选）</label>
              {beforePhotoFile ? (
                <div className="relative">
                  <img
                    src={URL.createObjectURL(beforePhotoFile)}
                    alt="修剪前预览"
                    className="w-full h-36 object-cover rounded-xl"
                  />
                  <button
                    onClick={() => setBeforePhotoFile(null)}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <span className="absolute top-2 left-2 px-2 py-0.5 bg-amber-600/90 text-white text-xs rounded-md font-medium">
                    修剪前
                  </span>
                </div>
              ) : (
                <label className="block w-full h-36 border-2 border-dashed border-forest-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-amber-500 hover:bg-amber-50/50 transition-all">
                  <Image className="w-8 h-8 text-forest-400 mb-1.5" />
                  <p className="text-forest-600 text-sm font-medium">上传修剪前照片</p>
                  <p className="text-xs text-forest-500 mt-0.5">点击选择图片</p>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setBeforePhotoFile(e.target.files?.[0] || null)}
                  />
                </label>
              )}
            </div>
            <div>
              <label className="label">修剪后照片（可选）</label>
              {afterPhotoFile ? (
                <div className="relative">
                  <img
                    src={URL.createObjectURL(afterPhotoFile)}
                    alt="修剪后预览"
                    className="w-full h-36 object-cover rounded-xl"
                  />
                  <button
                    onClick={() => setAfterPhotoFile(null)}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <span className="absolute top-2 left-2 px-2 py-0.5 bg-forest-600/90 text-white text-xs rounded-md font-medium">
                    修剪后
                  </span>
                </div>
              ) : (
                <label className="block w-full h-36 border-2 border-dashed border-forest-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-forest-500 hover:bg-forest-50/50 transition-all">
                  <Image className="w-8 h-8 text-forest-400 mb-1.5" />
                  <p className="text-forest-600 text-sm font-medium">上传修剪后照片</p>
                  <p className="text-xs text-forest-500 mt-0.5">点击选择图片</p>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setAfterPhotoFile(e.target.files?.[0] || null)}
                  />
                </label>
              )}
            </div>
          </div>
          <div>
            <label className="label">备注（可选）</label>
            <textarea
              value={pruningNotes}
              onChange={(e) => setPruningNotes(e.target.value)}
              placeholder="修剪目的、造型思路等..."
              className="input-field resize-none"
              rows={3}
            />
          </div>
          <div className="flex gap-3 justify-end pt-4 border-t border-forest-100">
            <button
              onClick={() => {
                setShowPruningModal(false);
                setBeforePhotoFile(null);
                setAfterPhotoFile(null);
                setPruningLocation('');
                setPruningNotes('');
              }}
              className="btn-outline"
            >
              取消
            </button>
            <button
              onClick={handleAddPruning}
              disabled={!pruningLocation.trim() || pruningUploading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {pruningUploading ? '保存中...' : '确认记录'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showPhotoModal}
        onClose={() => {
          setShowPhotoModal(false);
          setPhotoFile(null);
          setPhotoCaption('');
        }}
        title="上传照片"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="label">选择照片</label>
            {photoFile ? (
              <div className="relative">
                <img
                  src={URL.createObjectURL(photoFile)}
                  alt="预览"
                  className="w-full h-48 object-cover rounded-xl"
                />
                <button
                  onClick={() => setPhotoFile(null)}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="block w-full h-48 border-2 border-dashed border-forest-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-forest-500 hover:bg-forest-50/50 transition-all">
                <Upload className="w-10 h-10 text-forest-400 mb-2" />
                <p className="text-forest-600">点击选择照片</p>
                <p className="text-sm text-forest-500">支持 JPG、PNG 格式</p>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                />
              </label>
            )}
          </div>
          <div>
            <label className="label">说明（可选）</label>
            <input
              type="text"
              value={photoCaption}
              onChange={(e) => setPhotoCaption(e.target.value)}
              placeholder="如：春季新芽、修剪后造型..."
              className="input-field"
            />
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <button
              onClick={() => {
                setShowPhotoModal(false);
                setPhotoFile(null);
                setPhotoCaption('');
              }}
              className="btn-outline"
            >
              取消
            </button>
            <button
              onClick={handleAddPhoto}
              disabled={!photoFile || uploading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? '上传中...' : '确认上传'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="确认删除"
        size="sm"
      >
        <div className="text-center py-4">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
            <Trash2 className="w-8 h-8 text-red-600" />
          </div>
          <h4 className="font-serif text-lg font-semibold text-forest-900 mb-2">
            确定要删除「{bonsai.name}」吗？
          </h4>
          <p className="text-forest-600 mb-6">
            删除后将无法恢复，包括所有养护记录和照片
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => setShowDeleteModal(false)}
              className="btn-outline"
            >
              取消
            </button>
            <button onClick={handleDelete} className="btn-danger">
              确认删除
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default BonsaiDetail;
