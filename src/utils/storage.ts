import type {
  Bonsai,
  CareEvent,
  Photo,
  AppData,
  WateringRecord,
  FertilizingRecord,
  PruningRecord,
} from '@/types';
import { generateId } from './idGenerator';

const STORAGE_KEYS = {
  BONSAIS: 'bonsai_manager_bonsais',
  CARE_EVENTS: 'bonsai_manager_care_events',
  WATERING_RECORDS: 'bonsai_manager_watering',
  FERTILIZING_RECORDS: 'bonsai_manager_fertilizing',
  PRUNING_RECORDS: 'bonsai_manager_pruning',
  PHOTOS: 'bonsai_manager_photos',
};

const getFromStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const saveToStorage = <T>(key: string, data: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

const migrateLegacyData = (): { careEvents: CareEvent[]; photos: Photo[] } => {
  const wateringRecords: WateringRecord[] = getFromStorage(STORAGE_KEYS.WATERING_RECORDS, []);
  const fertilizingRecords: FertilizingRecord[] = getFromStorage(STORAGE_KEYS.FERTILIZING_RECORDS, []);
  const pruningRecords: PruningRecord[] = getFromStorage(STORAGE_KEYS.PRUNING_RECORDS, []);
  const photos: Photo[] = getFromStorage(STORAGE_KEYS.PHOTOS, []).map((p: any) => ({
    ...p,
    careEventId: null,
  })) as Photo[];

  const careEvents: CareEvent[] = [];

  wateringRecords.forEach(r => {
    careEvents.push({
      id: r.id,
      bonsaiId: r.bonsaiId,
      type: 'watering',
      timestamp: r.date,
      notes: r.notes || '',
      photoIds: [],
    });
  });

  fertilizingRecords.forEach(r => {
    careEvents.push({
      id: r.id,
      bonsaiId: r.bonsaiId,
      type: 'fertilizing',
      timestamp: r.date,
      notes: r.notes || '',
      photoIds: [],
      fertilizerType: r.type,
      amount: r.amount,
    });
  });

  pruningRecords.forEach(r => {
    const photoIds: string[] = [];
    if (r.beforePhotoId) photoIds.push(r.beforePhotoId);
    if (r.afterPhotoId) photoIds.push(r.afterPhotoId);
    careEvents.push({
      id: r.id,
      bonsaiId: r.bonsaiId,
      type: 'pruning',
      timestamp: r.date,
      notes: r.notes || '',
      photoIds,
      pruningLocation: r.branchLocation,
    });
    const updatedPhotos = photos.map(p => {
      if (p.id === r.beforePhotoId || p.id === r.afterPhotoId) {
        return { ...p, careEventId: r.id };
      }
      return p;
    });
    photos.splice(0, photos.length, ...updatedPhotos);
  });

  return { careEvents, photos };
};

export const storage = {
  getBonsais: (): Bonsai[] => getFromStorage(STORAGE_KEYS.BONSAIS, []),
  saveBonsais: (bonsais: Bonsai[]): void => saveToStorage(STORAGE_KEYS.BONSAIS, bonsais),

  getCareEvents: (): CareEvent[] => {
    let events = getFromStorage(STORAGE_KEYS.CARE_EVENTS, null) as CareEvent[] | null;
    if (!events) {
      const hasLegacy =
        localStorage.getItem(STORAGE_KEYS.WATERING_RECORDS) ||
        localStorage.getItem(STORAGE_KEYS.FERTILIZING_RECORDS) ||
        localStorage.getItem(STORAGE_KEYS.PRUNING_RECORDS);
      if (hasLegacy) {
        const { careEvents, photos } = migrateLegacyData();
        events = careEvents;
        saveToStorage(STORAGE_KEYS.CARE_EVENTS, careEvents);
        saveToStorage(STORAGE_KEYS.PHOTOS, photos);
        localStorage.removeItem(STORAGE_KEYS.WATERING_RECORDS);
        localStorage.removeItem(STORAGE_KEYS.FERTILIZING_RECORDS);
        localStorage.removeItem(STORAGE_KEYS.PRUNING_RECORDS);
      } else {
        events = [];
      }
    }
    return events;
  },

  saveCareEvents: (events: CareEvent[]): void => saveToStorage(STORAGE_KEYS.CARE_EVENTS, events),

  getPhotos: (): Photo[] => {
    let photos = getFromStorage(STORAGE_KEYS.PHOTOS, null) as Photo[] | null;
    if (!photos) {
      const hasLegacyPhotos = localStorage.getItem(STORAGE_KEYS.PHOTOS);
      if (hasLegacyPhotos) {
        try {
          const raw = JSON.parse(hasLegacyPhotos);
          photos = raw.map((p: any) => ({ ...p, careEventId: null }));
        } catch {
          photos = [];
        }
      } else {
        photos = [];
      }
      saveToStorage(STORAGE_KEYS.PHOTOS, photos);
    }
    return photos;
  },

  savePhotos: (photos: Photo[]): void => saveToStorage(STORAGE_KEYS.PHOTOS, photos),

  exportAll: (): AppData => {
    return {
      bonsais: storage.getBonsais(),
      careEvents: storage.getCareEvents(),
      photos: storage.getPhotos(),
    };
  },

  importAll: (data: AppData, overwrite: boolean = false): void => {
    if (overwrite) {
      storage.saveBonsais(data.bonsais);
      storage.saveCareEvents(data.careEvents || []);
      storage.savePhotos(data.photos);
    } else {
      const existingBonsais = storage.getBonsais();
      const existingBonsaiIds = new Set(existingBonsais.map(b => b.id));
      const newBonsais = data.bonsais.filter(b => !existingBonsaiIds.has(b.id));
      storage.saveBonsais([...existingBonsais, ...newBonsais]);

      const existingEvents = storage.getCareEvents();
      const existingEventIds = new Set(existingEvents.map(e => e.id));
      const newEvents = (data.careEvents || []).filter(e => !existingEventIds.has(e.id));
      storage.saveCareEvents([...existingEvents, ...newEvents]);

      const existingPhotos = storage.getPhotos();
      const existingPhotoIds = new Set(existingPhotos.map(p => p.id));
      const newPhotos = data.photos.filter(p => !existingPhotoIds.has(p.id));
      storage.savePhotos([...existingPhotos, ...newPhotos]);
    }
  },

  clearAll: (): void => {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  },

  getLegacyWateringRecords: (): WateringRecord[] => getFromStorage(STORAGE_KEYS.WATERING_RECORDS, []),
  getLegacyFertilizingRecords: (): FertilizingRecord[] => getFromStorage(STORAGE_KEYS.FERTILIZING_RECORDS, []),
  getLegacyPruningRecords: (): PruningRecord[] => getFromStorage(STORAGE_KEYS.PRUNING_RECORDS, []),
};
