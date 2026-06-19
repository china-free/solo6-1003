import { create } from 'zustand';
import type {
  Bonsai,
  CareEvent,
  Photo,
  Activity,
  WateringReminder,
  BonsaiFormData,
  AddWateringInput,
  AddFertilizingInput,
  AddPruningInput,
  FertilizerType,
} from '@/types';
import { storage } from '@/utils/storage';
import { generateId } from '@/utils/idGenerator';
import { getTodayString, getNextWateringDate, getDaysFromToday, getWateringStatus } from '@/utils/dateUtils';
import { compressImage } from '@/utils/photoHandler';

interface BonsaiState {
  bonsais: Bonsai[];
  careEvents: CareEvent[];
  photos: Photo[];
  isInitialized: boolean;
  init: () => void;
  getBonsaiById: (id: string) => Bonsai | undefined;
  getEventsByBonsaiId: (bonsaiId: string) => CareEvent[];
  getWateringEvents: (bonsaiId: string) => CareEvent[];
  getFertilizingEvents: (bonsaiId: string) => CareEvent[];
  getPruningEvents: (bonsaiId: string) => CareEvent[];
  getPhotosByBonsaiId: (bonsaiId: string) => Photo[];
  getPhotoById: (id: string) => Photo | undefined;
  getEventPhotos: (eventId: string) => Photo[];
  getWateringReminders: () => WateringReminder[];
  getRecentActivities: (limit?: number) => Activity[];
  getStats: () => { total: number; needWateringToday: number; overdue: number; thisMonthCare: number };
  addBonsai: (data: BonsaiFormData) => Promise<Bonsai>;
  updateBonsai: (id: string, data: Partial<BonsaiFormData>) => Promise<void>;
  deleteBonsai: (id: string) => void;
  addWateringEvent: (input: AddWateringInput) => Promise<void>;
  addFertilizingEvent: (input: AddFertilizingInput) => Promise<void>;
  addPruningEvent: (input: AddPruningInput) => Promise<void>;
  addStandalonePhoto: (bonsaiId: string, file: File, caption?: string) => Promise<Photo>;
  deletePhoto: (photoId: string) => void;
  refresh: () => void;
}

const generateMockData = (): {
  bonsais: Bonsai[];
  careEvents: CareEvent[];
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

  const careEvents: CareEvent[] = [
    { id: generateId(), bonsaiId: bonsaiId1, type: 'watering', timestamp: createDate(4), notes: '浇透水', photoIds: [] },
    { id: generateId(), bonsaiId: bonsaiId1, type: 'watering', timestamp: createDate(9), notes: '', photoIds: [] },
    { id: generateId(), bonsaiId: bonsaiId1, type: 'watering', timestamp: createDate(14), notes: '天气炎热，多浇了一些', photoIds: [] },
    { id: generateId(), bonsaiId: bonsaiId2, type: 'watering', timestamp: createDate(2), notes: '', photoIds: [] },
    { id: generateId(), bonsaiId: bonsaiId2, type: 'watering', timestamp: createDate(5), notes: '', photoIds: [] },
    { id: generateId(), bonsaiId: bonsaiId2, type: 'watering', timestamp: createDate(8), notes: '雨天，少浇水', photoIds: [] },
    { id: generateId(), bonsaiId: bonsaiId3, type: 'watering', timestamp: createDate(5), notes: '', photoIds: [] },
    { id: generateId(), bonsaiId: bonsaiId3, type: 'watering', timestamp: createDate(9), notes: '', photoIds: [] },
    { id: generateId(), bonsaiId: bonsaiId1, type: 'fertilizing', timestamp: createDate(30), notes: '春季施肥', photoIds: [], fertilizerType: 'slow_release', amount: '15g' },
    { id: generateId(), bonsaiId: bonsaiId1, type: 'fertilizing', timestamp: createDate(60), notes: '液肥灌根', photoIds: [], fertilizerType: 'liquid', amount: '1:1000' },
    { id: generateId(), bonsaiId: bonsaiId2, type: 'fertilizing', timestamp: createDate(20), notes: '', photoIds: [], fertilizerType: 'slow_release', amount: '10g' },
    { id: generateId(), bonsaiId: bonsaiId3, type: 'fertilizing', timestamp: createDate(25), notes: '叶面喷施', photoIds: [], fertilizerType: 'liquid', amount: '1:800' },
    { id: generateId(), bonsaiId: bonsaiId1, type: 'pruning', timestamp: createDate(60), notes: '造型修剪，去除徒长枝', photoIds: [], pruningLocation: '主干上部，顶部枝条' },
    { id: generateId(), bonsaiId: bonsaiId2, type: 'pruning', timestamp: createDate(30), notes: '缩枝整型', photoIds: [], pruningLocation: '左侧第一分枝' },
    { id: generateId(), bonsaiId: bonsaiId3, type: 'pruning', timestamp: createDate(45), notes: '控制高度，促进侧枝', photoIds: [], pruningLocation: '顶部和右侧' },
  ];

  return { bonsais, careEvents, photos: [] };
};

const processPhotoFiles = async (
  files: File[],
  bonsaiId: string,
  careEventId: string,
  captions: string[] = []
): Promise<{ photos: Photo[]; photoIds: string[] }> => {
  const photos: Photo[] = [];
  const photoIds: string[] = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const dataUrl = await compressImage(file);
    const photoId = generateId();
    const photo: Photo = {
      id: photoId,
      bonsaiId,
      dataUrl,
      date: new Date().toISOString(),
      caption: captions[i] || '',
      careEventId,
    };
    photos.push(photo);
    photoIds.push(photoId);
  }
  return { photos, photoIds };
};

export const useBonsaiStore = create<BonsaiState>((set, get) => ({
  bonsais: [],
  careEvents: [],
  photos: [],
  isInitialized: false,

  init: () => {
    const storedBonsais = storage.getBonsais();
    if (storedBonsais.length === 0) {
      const mockData = generateMockData();
      storage.saveBonsais(mockData.bonsais);
      storage.saveCareEvents(mockData.careEvents);
      storage.savePhotos(mockData.photos);
      set({
        bonsais: mockData.bonsais,
        careEvents: mockData.careEvents,
        photos: mockData.photos,
        isInitialized: true,
      });
    } else {
      set({
        bonsais: storedBonsais,
        careEvents: storage.getCareEvents(),
        photos: storage.getPhotos(),
        isInitialized: true,
      });
    }
  },

  getBonsaiById: (id) => get().bonsais.find(b => b.id === id),

  getEventsByBonsaiId: (bonsaiId) =>
    get().careEvents
      .filter(e => e.bonsaiId === bonsaiId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),

  getWateringEvents: (bonsaiId) =>
    get().getEventsByBonsaiId(bonsaiId).filter(e => e.type === 'watering'),

  getFertilizingEvents: (bonsaiId) =>
    get().getEventsByBonsaiId(bonsaiId).filter(e => e.type === 'fertilizing'),

  getPruningEvents: (bonsaiId) =>
    get().getEventsByBonsaiId(bonsaiId).filter(e => e.type === 'pruning'),

  getPhotosByBonsaiId: (bonsaiId) =>
    get().photos
      .filter(p => p.bonsaiId === bonsaiId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),

  getPhotoById: (id) => get().photos.find(p => p.id === id),

  getEventPhotos: (eventId) =>
    get().photos.filter(p => p.careEventId === eventId),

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
    const { bonsais, careEvents, photos } = get();
    const activities: Activity[] = [];

    const bonsaiMap = new Map(bonsais.map(b => [b.id, b.name]));

    careEvents.forEach(event => {
      const name = bonsaiMap.get(event.bonsaiId);
      if (!name) return;

      let description = event.notes;
      if (event.type === 'fertilizing') {
        const typeName = (event.fertilizerType as FertilizerType) === 'slow_release' ? '缓释肥' : '液肥';
        description = `施用${typeName} ${event.amount}${event.notes ? ` - ${event.notes}` : ''}`;
      } else if (event.type === 'pruning') {
        description = `修剪 ${event.pruningLocation}${event.notes ? ` - ${event.notes}` : ''}`;
      } else {
        description = event.notes || '浇水';
      }

      const eventPhotos = get().getEventPhotos(event.id);
      const firstThumbnail = eventPhotos.length > 0 ? eventPhotos[0].dataUrl : undefined;

      activities.push({
        id: event.id,
        bonsaiId: event.bonsaiId,
        bonsaiName: name,
        type: event.type,
        date: event.timestamp,
        description,
        photoThumbnailUrl: firstThumbnail,
      });
    });

    photos
      .filter(p => !p.careEventId)
      .forEach(photo => {
        const name = bonsaiMap.get(photo.bonsaiId);
        if (name) {
          activities.push({
            id: photo.id,
            bonsaiId: photo.bonsaiId,
            bonsaiName: name,
            type: 'photo',
            date: photo.date,
            description: photo.caption || '拍照存档',
            photoThumbnailUrl: photo.dataUrl,
          });
        }
      });

    return activities
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit);
  },

  getStats: () => {
    const reminders = get().getWateringReminders();
    const thisMonthStart = new Date();
    thisMonthStart.setDate(1);
    thisMonthStart.setHours(0, 0, 0, 0);

    const thisMonthCare = get().careEvents.filter(
      e => new Date(e.timestamp) >= thisMonthStart
    ).length;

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
    let newPhotos: Photo[] = [];

    if (data.thumbnailFile) {
      const dataUrl = await compressImage(data.thumbnailFile, 600, 0.85);
      const photoId = generateId();
      const photo: Photo = {
        id: photoId,
        bonsaiId: '',
        dataUrl,
        date: now,
        caption: '盆景照片',
        careEventId: null,
      };
      newPhotos.push(photo);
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
      newPhotos = newPhotos.map(p =>
        p.id === thumbnailId ? { ...p, bonsaiId: bonsai.id } : p
      );
    }

    const bonsais = [...get().bonsais, bonsai];
    const photos = [...get().photos, ...newPhotos];

    set({ bonsais, photos });
    storage.saveBonsais(bonsais);
    storage.savePhotos(photos);
    return bonsai;
  },

  updateBonsai: async (id, data) => {
    const now = new Date().toISOString();
    let thumbnailId = get().getBonsaiById(id)?.thumbnailId ?? null;
    let newPhotos: Photo[] = [];

    if (data.thumbnailFile) {
      const dataUrl = await compressImage(data.thumbnailFile, 600, 0.85);
      const photoId = generateId();
      const photo: Photo = {
        id: photoId,
        bonsaiId: id,
        dataUrl,
        date: now,
        caption: '盆景照片',
        careEventId: null,
      };
      newPhotos.push(photo);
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
    const photos = [...get().photos, ...newPhotos];

    set({ bonsais, photos });
    storage.saveBonsais(bonsais);
    storage.savePhotos(photos);
  },

  deleteBonsai: (id) => {
    const bonsais = get().bonsais.filter(b => b.id !== id);
    const careEvents = get().careEvents.filter(e => e.bonsaiId !== id);
    const photos = get().photos.filter(p => p.bonsaiId !== id);

    set({ bonsais, careEvents, photos });
    storage.saveBonsais(bonsais);
    storage.saveCareEvents(careEvents);
    storage.savePhotos(photos);
  },

  addWateringEvent: async (input) => {
    const now = new Date().toISOString();
    const eventId = generateId();

    let allPhotos = [...get().photos];
    const photoIds: string[] = [];

    if (input.photoFiles && input.photoFiles.length > 0) {
      const { photos, photoIds: ids } = await processPhotoFiles(
        input.photoFiles,
        input.bonsaiId,
        eventId
      );
      allPhotos = [...allPhotos, ...photos];
      photoIds.push(...ids);
    }

    const event: CareEvent = {
      id: eventId,
      bonsaiId: input.bonsaiId,
      type: 'watering',
      timestamp: now,
      notes: input.notes || '',
      photoIds,
    };

    const careEvents = [...get().careEvents, event];
    const bonsais = get().bonsais.map(b =>
      b.id === input.bonsaiId ? { ...b, lastWateredDate: now, updatedAt: now } : b
    );

    const bonsai = bonsais.find(b => b.id === input.bonsaiId);
    if (bonsai && !bonsai.thumbnailId && photoIds.length > 0) {
      const idx = bonsais.findIndex(b => b.id === input.bonsaiId);
      bonsais[idx] = { ...bonsais[idx], thumbnailId: photoIds[0] };
    }

    set({ careEvents, bonsais, photos: allPhotos });
    storage.saveCareEvents(careEvents);
    storage.saveBonsais(bonsais);
    storage.savePhotos(allPhotos);
  },

  addFertilizingEvent: async (input) => {
    const now = new Date().toISOString();
    const eventId = generateId();

    let allPhotos = [...get().photos];
    const photoIds: string[] = [];

    if (input.photoFiles && input.photoFiles.length > 0) {
      const { photos, photoIds: ids } = await processPhotoFiles(
        input.photoFiles,
        input.bonsaiId,
        eventId
      );
      allPhotos = [...allPhotos, ...photos];
      photoIds.push(...ids);
    }

    const event: CareEvent = {
      id: eventId,
      bonsaiId: input.bonsaiId,
      type: 'fertilizing',
      timestamp: now,
      notes: input.notes || '',
      photoIds,
      fertilizerType: input.fertilizerType,
      amount: input.amount,
    };

    const careEvents = [...get().careEvents, event];
    const bonsais = get().bonsais.map(b =>
      b.id === input.bonsaiId ? { ...b, updatedAt: now } : b
    );

    const bonsai = bonsais.find(b => b.id === input.bonsaiId);
    if (bonsai && !bonsai.thumbnailId && photoIds.length > 0) {
      const idx = bonsais.findIndex(b => b.id === input.bonsaiId);
      bonsais[idx] = { ...bonsais[idx], thumbnailId: photoIds[0] };
    }

    set({ careEvents, bonsais, photos: allPhotos });
    storage.saveCareEvents(careEvents);
    storage.saveBonsais(bonsais);
    storage.savePhotos(allPhotos);
  },

  addPruningEvent: async (input) => {
    const now = new Date().toISOString();
    const eventId = generateId();

    let allPhotos = [...get().photos];
    const photoIds: string[] = [];
    const photoFiles: File[] = [];
    const captions: string[] = [];

    if (input.beforePhotoFile) {
      photoFiles.push(input.beforePhotoFile);
      captions.push('修剪前');
    }
    if (input.afterPhotoFile) {
      photoFiles.push(input.afterPhotoFile);
      captions.push('修剪后');
    }
    if (input.otherPhotoFiles && input.otherPhotoFiles.length > 0) {
      photoFiles.push(...input.otherPhotoFiles);
      input.otherPhotoFiles.forEach(() => captions.push(''));
    }

    if (photoFiles.length > 0) {
      const { photos, photoIds: ids } = await processPhotoFiles(
        photoFiles,
        input.bonsaiId,
        eventId,
        captions
      );
      allPhotos = [...allPhotos, ...photos];
      photoIds.push(...ids);
    }

    const event: CareEvent = {
      id: eventId,
      bonsaiId: input.bonsaiId,
      type: 'pruning',
      timestamp: now,
      notes: input.notes || '',
      photoIds,
      pruningLocation: input.pruningLocation,
    };

    const careEvents = [...get().careEvents, event];
    const bonsais = get().bonsais.map(b =>
      b.id === input.bonsaiId ? { ...b, lastPrunedDate: now, updatedAt: now } : b
    );

    const bonsai = bonsais.find(b => b.id === input.bonsaiId);
    if (bonsai && !bonsai.thumbnailId && photoIds.length > 0) {
      const afterIdx = captions.indexOf('修剪后');
      const thumbId = afterIdx >= 0 ? photoIds[afterIdx] : photoIds[0];
      const idx = bonsais.findIndex(b => b.id === input.bonsaiId);
      bonsais[idx] = { ...bonsais[idx], thumbnailId: thumbId };
    }

    set({ careEvents, bonsais, photos: allPhotos });
    storage.saveCareEvents(careEvents);
    storage.saveBonsais(bonsais);
    storage.savePhotos(allPhotos);
  },

  addStandalonePhoto: async (bonsaiId, file, caption = '') => {
    const now = new Date().toISOString();
    const dataUrl = await compressImage(file);
    const photo: Photo = {
      id: generateId(),
      bonsaiId,
      dataUrl,
      date: now,
      caption,
      careEventId: null,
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

    const careEvents = get().careEvents.map(e =>
      e.photoIds.includes(photoId)
        ? { ...e, photoIds: e.photoIds.filter(id => id !== photoId) }
        : e
    );
    set({ careEvents });
    storage.saveCareEvents(careEvents);

    const bonsais = get().bonsais.map(b =>
      b.thumbnailId === photoId ? { ...b, thumbnailId: null } : b
    );
    set({ bonsais });
    storage.saveBonsais(bonsais);
  },

  refresh: () => {
    set({
      bonsais: storage.getBonsais(),
      careEvents: storage.getCareEvents(),
      photos: storage.getPhotos(),
    });
  },
}));
