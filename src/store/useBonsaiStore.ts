import { create } from 'zustand';
import type {
  Bonsai,
  WateringRecord,
  FertilizingRecord,
  PruningRecord,
  Photo,
  Activity,
  WateringReminder,
  BonsaiFormData,
} from '@/types';
import { storage } from '@/utils/storage';
import { generateId } from '@/utils/idGenerator';
import { getTodayString, getNextWateringDate, getDaysFromToday, getWateringStatus } from '@/utils/dateUtils';
import { compressImage } from '@/utils/photoHandler';

interface BonsaiState {
  bonsais: Bonsai[];
  wateringRecords: WateringRecord[];
  fertilizingRecords: FertilizingRecord[];
  pruningRecords: PruningRecord[];
  photos: Photo[];
  isInitialized: boolean;
  init: () => void;
  getBonsaiById: (id: string) => Bonsai | undefined;
  getWateringRecordsByBonsaiId: (bonsaiId: string) => WateringRecord[];
  getFertilizingRecordsByBonsaiId: (bonsaiId: string) => FertilizingRecord[];
  getPruningRecordsByBonsaiId: (bonsaiId: string) => PruningRecord[];
  getPhotosByBonsaiId: (bonsaiId: string) => Photo[];
  getPhotoById: (id: string) => Photo | undefined;
  getWateringReminders: () => WateringReminder[];
  getRecentActivities: (limit?: number) => Activity[];
  getStats: () => { total: number; needWateringToday: number; overdue: number; thisMonthCare: number };
  addBonsai: (data: BonsaiFormData) => Promise<Bonsai>;
  updateBonsai: (id: string, data: Partial<BonsaiFormData>) => Promise<void>;
  deleteBonsai: (id: string) => void;
  addWateringRecord: (bonsaiId: string, notes?: string) => void;
  addFertilizingRecord: (bonsaiId: string, type: 'slow_release' | 'liquid', amount: string, notes?: string) => void;
  addPruningRecord: (bonsaiId: string, branchLocation: string, notes?: string, beforePhotoId?: string | null, afterPhotoId?: string | null) => void;
  addPhoto: (bonsaiId: string, file: File, caption?: string) => Promise<Photo>;
  deletePhoto: (photoId: string) => void;
  refresh: () => void;
}

const generateMockData = (): {
  bonsais: Bonsai[];
  wateringRecords: WateringRecord[];
  fertilizingRecords: FertilizingRecord[];
  pruningRecords: PruningRecord[];
  photos: Photo[];
} => {
  const now = new Date();
  const bonsaiId1 = generateId();
  const bonsaiId2 = generateId();
  const bonsaiId3 = generateId();

  const createDate = (daysAgo: number): string => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString();
  };

  const bonsais: Bonsai[] = [
    {
      id: bonsaiId1,
      name: '青松',
      species: '黑松',
      age: 15,
      careNotes: '喜阳，耐旱，春季每月施缓释肥一次，夏季注意遮阴。',
      wateringCycle: 5,
      lastWateredDate: createDate(4),
      lastPrunedDate: createDate(60),
      thumbnailId: null,
      createdAt: createDate(365),
      updatedAt: createDate(4),
    },
    {
      id: bonsaiId2,
      name: '雅韵',
      species: '榔榆',
      age: 8,
      careNotes: '喜湿润，耐寒，秋冬季节注意保温。',
      wateringCycle: 3,
      lastWateredDate: createDate(2),
      lastPrunedDate: createDate(30),
      thumbnailId: null,
      createdAt: createDate(200),
      updatedAt: createDate(2),
    },
    {
      id: bonsaiId3,
      name: '翠影',
      species: '雀梅',
      age: 12,
      careNotes: '喜温暖湿润，不耐寒，冬季移入室内。',
      wateringCycle: 4,
      lastWateredDate: createDate(5),
      lastPrunedDate: createDate(45),
      thumbnailId: null,
      createdAt: createDate(300),
      updatedAt: createDate(5),
    },
  ];

  const wateringRecords: WateringRecord[] = [
    { id: generateId(), bonsaiId: bonsaiId1, date: createDate(4), notes: '浇透水' },
    { id: generateId(), bonsaiId: bonsaiId1, date: createDate(9), notes: '' },
    { id: generateId(), bonsaiId: bonsaiId1, date: createDate(14), notes: '天气炎热，多浇了一些' },
    { id: generateId(), bonsaiId: bonsaiId2, date: createDate(2), notes: '' },
    { id: generateId(), bonsaiId: bonsaiId2, date: createDate(5), notes: '' },
    { id: generateId(), bonsaiId: bonsaiId2, date: createDate(8), notes: '雨天，少浇水' },
    { id: generateId(), bonsaiId: bonsaiId3, date: createDate(5), notes: '' },
    { id: generateId(), bonsaiId: bonsaiId3, date: createDate(9), notes: '' },
  ];

  const fertilizingRecords: FertilizingRecord[] = [
    { id: generateId(), bonsaiId: bonsaiId1, date: createDate(30), type: 'slow_release', amount: '15g', notes: '春季施肥' },
    { id: generateId(), bonsaiId: bonsaiId1, date: createDate(60), type: 'liquid', amount: '1:1000', notes: '液肥灌根' },
    { id: generateId(), bonsaiId: bonsaiId2, date: createDate(20), type: 'slow_release', amount: '10g', notes: '' },
    { id: generateId(), bonsaiId: bonsaiId3, date: createDate(25), type: 'liquid', amount: '1:800', notes: '叶面喷施' },
  ];

  const pruningRecords: PruningRecord[] = [
    { id: generateId(), bonsaiId: bonsaiId1, date: createDate(60), branchLocation: '主干上部，顶部枝条', notes: '造型修剪，去除徒长枝', beforePhotoId: null, afterPhotoId: null },
    { id: generateId(), bonsaiId: bonsaiId2, date: createDate(30), branchLocation: '左侧第一分枝', notes: '缩枝整型', beforePhotoId: null, afterPhotoId: null },
    { id: generateId(), bonsaiId: bonsaiId3, date: createDate(45), branchLocation: '顶部和右侧', notes: '控制高度，促进侧枝', beforePhotoId: null, afterPhotoId: null },
  ];

  const photos: Photo[] = [];

  return { bonsais, wateringRecords, fertilizingRecords, pruningRecords, photos };
};

export const useBonsaiStore = create<BonsaiState>((set, get) => ({
  bonsais: [],
  wateringRecords: [],
  fertilizingRecords: [],
  pruningRecords: [],
  photos: [],
  isInitialized: false,

  init: () => {
    const storedBonsais = storage.getBonsais();
    if (storedBonsais.length === 0) {
      const mockData = generateMockData();
      storage.saveBonsais(mockData.bonsais);
      storage.saveWateringRecords(mockData.wateringRecords);
      storage.saveFertilizingRecords(mockData.fertilizingRecords);
      storage.savePruningRecords(mockData.pruningRecords);
      storage.savePhotos(mockData.photos);
      set({
        bonsais: mockData.bonsais,
        wateringRecords: mockData.wateringRecords,
        fertilizingRecords: mockData.fertilizingRecords,
        pruningRecords: mockData.pruningRecords,
        photos: mockData.photos,
        isInitialized: true,
      });
    } else {
      set({
        bonsais: storedBonsais,
        wateringRecords: storage.getWateringRecords(),
        fertilizingRecords: storage.getFertilizingRecords(),
        pruningRecords: storage.getPruningRecords(),
        photos: storage.getPhotos(),
        isInitialized: true,
      });
    }
  },

  getBonsaiById: (id) => get().bonsais.find(b => b.id === id),

  getWateringRecordsByBonsaiId: (bonsaiId) =>
    get().wateringRecords.filter(r => r.bonsaiId === bonsaiId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),

  getFertilizingRecordsByBonsaiId: (bonsaiId) =>
    get().fertilizingRecords.filter(r => r.bonsaiId === bonsaiId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),

  getPruningRecordsByBonsaiId: (bonsaiId) =>
    get().pruningRecords.filter(r => r.bonsaiId === bonsaiId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),

  getPhotosByBonsaiId: (bonsaiId) =>
    get().photos.filter(p => p.bonsaiId === bonsaiId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),

  getPhotoById: (id) => get().photos.find(p => p.id === id),

  getWateringReminders: () => {
    const { bonsais } = get();
    return bonsais
      .map(bonsai => {
        const nextWateringDate = getNextWateringDate(
          bonsai.lastWateredDate,
          bonsai.createdAt,
          bonsai.wateringCycle
        );
        const daysRemaining = getDaysFromToday(nextWateringDate);
        return {
          bonsaiId: bonsai.id,
          bonsaiName: bonsai.name,
          thumbnailId: bonsai.thumbnailId,
          nextWateringDate,
          daysRemaining,
          status: getWateringStatus(daysRemaining),
        };
      })
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
  },

  getRecentActivities: (limit = 10) => {
    const { bonsais, wateringRecords, fertilizingRecords, pruningRecords, photos } = get();
    const activities: Activity[] = [];

    const bonsaiMap = new Map(bonsais.map(b => [b.id, b.name]));

    wateringRecords.forEach(r => {
      const name = bonsaiMap.get(r.bonsaiId);
      if (name) {
        activities.push({
          id: r.id,
          bonsaiId: r.bonsaiId,
          bonsaiName: name,
          type: 'watering',
          date: r.date,
          description: r.notes || '浇水',
        });
      }
    });

    fertilizingRecords.forEach(r => {
      const name = bonsaiMap.get(r.bonsaiId);
      if (name) {
        const typeName = r.type === 'slow_release' ? '缓释肥' : '液肥';
        activities.push({
          id: r.id,
          bonsaiId: r.bonsaiId,
          bonsaiName: name,
          type: 'fertilizing',
          date: r.date,
          description: `施用${typeName} ${r.amount}${r.notes ? ` - ${r.notes}` : ''}`,
        });
      }
    });

    pruningRecords.forEach(r => {
      const name = bonsaiMap.get(r.bonsaiId);
      if (name) {
        activities.push({
          id: r.id,
          bonsaiId: r.bonsaiId,
          bonsaiName: name,
          type: 'pruning',
          date: r.date,
          description: `修剪 ${r.branchLocation}${r.notes ? ` - ${r.notes}` : ''}`,
        });
      }
    });

    photos.forEach(p => {
      const name = bonsaiMap.get(p.bonsaiId);
      if (name) {
        activities.push({
          id: p.id,
          bonsaiId: p.bonsaiId,
          bonsaiName: name,
          type: 'photo',
          date: p.date,
          description: p.caption || '拍照存档',
        });
      }
    });

    return activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, limit);
  },

  getStats: () => {
    const reminders = get().getWateringReminders();
    const today = getTodayString();
    const thisMonthStart = new Date();
    thisMonthStart.setDate(1);
    thisMonthStart.setHours(0, 0, 0, 0);

    const { wateringRecords, fertilizingRecords, pruningRecords } = get();
    const allRecords = [...wateringRecords, ...fertilizingRecords, ...pruningRecords];
    const thisMonthCare = allRecords.filter(r => new Date(r.date) >= thisMonthStart).length;

    return {
      total: get().bonsais.length,
      needWateringToday: reminders.filter(r => r.status === 'today').length,
      overdue: reminders.filter(r => r.status === 'overdue').length,
      thisMonthCare,
    };
  },

  addBonsai: async (data) => {
    const now = new Date().toISOString();
    let thumbnailId: string | null = null;

    if (data.thumbnailFile) {
      const dataUrl = await compressImage(data.thumbnailFile, 600, 0.85);
      const photoId = generateId();
      const photo: Photo = {
        id: photoId,
        bonsaiId: '',
        dataUrl,
        date: now,
        caption: '盆景照片',
      };
      const photos = [...get().photos, photo];
      get().photos = photos;
      storage.savePhotos(photos);
      thumbnailId = photoId;
    }

    const bonsai: Bonsai = {
      id: generateId(),
      name: data.name,
      species: data.species,
      age: data.age,
      careNotes: data.careNotes,
      wateringCycle: data.wateringCycle,
      lastWateredDate: null,
      lastPrunedDate: null,
      thumbnailId,
      createdAt: now,
      updatedAt: now,
    };

    if (thumbnailId) {
      const photos = get().photos.map(p =>
        p.id === thumbnailId ? { ...p, bonsaiId: bonsai.id } : p
      );
      set({ photos });
      storage.savePhotos(photos);
    }

    const bonsais = [...get().bonsais, bonsai];
    set({ bonsais });
    storage.saveBonsais(bonsais);
    return bonsai;
  },

  updateBonsai: async (id, data) => {
    const now = new Date().toISOString();
    let thumbnailId = get().getBonsaiById(id)?.thumbnailId ?? null;

    if (data.thumbnailFile) {
      const dataUrl = await compressImage(data.thumbnailFile, 600, 0.85);
      const photoId = generateId();
      const photo: Photo = {
        id: photoId,
        bonsaiId: id,
        dataUrl,
        date: now,
        caption: '盆景照片',
      };
      const photos = [...get().photos, photo];
      set({ photos });
      storage.savePhotos(photos);
      thumbnailId = photoId;
    }

    const bonsais = get().bonsais.map(b =>
      b.id === id
        ? {
            ...b,
            name: data.name ?? b.name,
            species: data.species ?? b.species,
            age: data.age ?? b.age,
            careNotes: data.careNotes ?? b.careNotes,
            wateringCycle: data.wateringCycle ?? b.wateringCycle,
            thumbnailId,
            updatedAt: now,
          }
        : b
    );
    set({ bonsais });
    storage.saveBonsais(bonsais);
  },

  deleteBonsai: (id) => {
    const bonsais = get().bonsais.filter(b => b.id !== id);
    const wateringRecords = get().wateringRecords.filter(r => r.bonsaiId !== id);
    const fertilizingRecords = get().fertilizingRecords.filter(r => r.bonsaiId !== id);
    const pruningRecords = get().pruningRecords.filter(r => r.bonsaiId !== id);
    const photos = get().photos.filter(p => p.bonsaiId !== id);

    set({ bonsais, wateringRecords, fertilizingRecords, pruningRecords, photos });
    storage.saveBonsais(bonsais);
    storage.saveWateringRecords(wateringRecords);
    storage.saveFertilizingRecords(fertilizingRecords);
    storage.savePruningRecords(pruningRecords);
    storage.savePhotos(photos);
  },

  addWateringRecord: (bonsaiId, notes = '') => {
    const now = new Date().toISOString();
    const record: WateringRecord = {
      id: generateId(),
      bonsaiId,
      date: now,
      notes,
    };
    const wateringRecords = [...get().wateringRecords, record];
    set({ wateringRecords });
    storage.saveWateringRecords(wateringRecords);

    const bonsais = get().bonsais.map(b =>
      b.id === bonsaiId ? { ...b, lastWateredDate: now, updatedAt: now } : b
    );
    set({ bonsais });
    storage.saveBonsais(bonsais);
  },

  addFertilizingRecord: (bonsaiId, type, amount, notes = '') => {
    const now = new Date().toISOString();
    const record: FertilizingRecord = {
      id: generateId(),
      bonsaiId,
      date: now,
      type,
      amount,
      notes,
    };
    const fertilizingRecords = [...get().fertilizingRecords, record];
    set({ fertilizingRecords });
    storage.saveFertilizingRecords(fertilizingRecords);

    const bonsais = get().bonsais.map(b =>
      b.id === bonsaiId ? { ...b, updatedAt: now } : b
    );
    set({ bonsais });
    storage.saveBonsais(bonsais);
  },

  addPruningRecord: (bonsaiId, branchLocation, notes = '', beforePhotoId = null, afterPhotoId = null) => {
    const now = new Date().toISOString();
    const record: PruningRecord = {
      id: generateId(),
      bonsaiId,
      date: now,
      branchLocation,
      beforePhotoId,
      afterPhotoId,
      notes,
    };
    const pruningRecords = [...get().pruningRecords, record];
    set({ pruningRecords });
    storage.savePruningRecords(pruningRecords);

    const bonsais = get().bonsais.map(b =>
      b.id === bonsaiId ? { ...b, lastPrunedDate: now, updatedAt: now } : b
    );
    set({ bonsais });
    storage.saveBonsais(bonsais);
  },

  addPhoto: async (bonsaiId, file, caption = '') => {
    const now = new Date().toISOString();
    const dataUrl = await compressImage(file);
    const photo: Photo = {
      id: generateId(),
      bonsaiId,
      dataUrl,
      date: now,
      caption,
    };
    const photos = [...get().photos, photo];
    set({ photos });
    storage.savePhotos(photos);

    const bonsai = get().getBonsaiById(bonsaiId);
    if (bonsai && !bonsai.thumbnailId) {
      const bonsais = get().bonsais.map(b =>
        b.id === bonsaiId ? { ...b, thumbnailId: photo.id, updatedAt: now } : b
      );
      set({ bonsais });
      storage.saveBonsais(bonsais);
    }

    return photo;
  },

  deletePhoto: (photoId) => {
    const photos = get().photos.filter(p => p.id !== photoId);
    set({ photos });
    storage.savePhotos(photos);

    const bonsais = get().bonsais.map(b =>
      b.thumbnailId === photoId ? { ...b, thumbnailId: null } : b
    );
    set({ bonsais });
    storage.saveBonsais(bonsais);
  },

  refresh: () => {
    set({
      bonsais: storage.getBonsais(),
      wateringRecords: storage.getWateringRecords(),
      fertilizingRecords: storage.getFertilizingRecords(),
      pruningRecords: storage.getPruningRecords(),
      photos: storage.getPhotos(),
    });
  },
}));
