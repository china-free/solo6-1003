import type { Bonsai, WateringRecord, FertilizingRecord, PruningRecord, Photo, AppData } from '@/types';

const STORAGE_KEYS = {
  BONSAIS: 'bonsai_manager_bonsais',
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

export const storage = {
  getBonsais: (): Bonsai[] => getFromStorage(STORAGE_KEYS.BONSAIS, []),
  saveBonsais: (bonsais: Bonsai[]): void => saveToStorage(STORAGE_KEYS.BONSAIS, bonsais),

  getWateringRecords: (): WateringRecord[] => getFromStorage(STORAGE_KEYS.WATERING_RECORDS, []),
  saveWateringRecords: (records: WateringRecord[]): void =>
    saveToStorage(STORAGE_KEYS.WATERING_RECORDS, records),

  getFertilizingRecords: (): FertilizingRecord[] => getFromStorage(STORAGE_KEYS.FERTILIZING_RECORDS, []),
  saveFertilizingRecords: (records: FertilizingRecord[]): void =>
    saveToStorage(STORAGE_KEYS.FERTILIZING_RECORDS, records),

  getPruningRecords: (): PruningRecord[] => getFromStorage(STORAGE_KEYS.PRUNING_RECORDS, []),
  savePruningRecords: (records: PruningRecord[]): void =>
    saveToStorage(STORAGE_KEYS.PRUNING_RECORDS, records),

  getPhotos: (): Photo[] => {
    const stored = localStorage.getItem(STORAGE_KEYS.PHOTOS);
    if (!stored) return [];
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  },
  savePhotos: (photos: Photo[]): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.PHOTOS, JSON.stringify(photos));
    } catch (error) {
      console.error('Error saving photos to localStorage:', error);
    }
  },

  exportAll: (): AppData => {
    return {
      bonsais: storage.getBonsais(),
      wateringRecords: storage.getWateringRecords(),
      fertilizingRecords: storage.getFertilizingRecords(),
      pruningRecords: storage.getPruningRecords(),
      photos: storage.getPhotos(),
    };
  },

  importAll: (data: AppData, overwrite: boolean = false): void => {
    if (overwrite) {
      storage.saveBonsais(data.bonsais);
      storage.saveWateringRecords(data.wateringRecords);
      storage.saveFertilizingRecords(data.fertilizingRecords);
      storage.savePruningRecords(data.pruningRecords);
      storage.savePhotos(data.photos);
    } else {
      const existingBonsais = storage.getBonsais();
      const existingIds = new Set(existingBonsais.map(b => b.id));
      const newBonsais = data.bonsais.filter(b => !existingIds.has(b.id));
      storage.saveBonsais([...existingBonsais, ...newBonsais]);

      const existingWatering = storage.getWateringRecords();
      const existingWateringIds = new Set(existingWatering.map(r => r.id));
      const newWatering = data.wateringRecords.filter(r => !existingWateringIds.has(r.id));
      storage.saveWateringRecords([...existingWatering, ...newWatering]);

      const existingFertilizing = storage.getFertilizingRecords();
      const existingFertilizingIds = new Set(existingFertilizing.map(r => r.id));
      const newFertilizing = data.fertilizingRecords.filter(r => !existingFertilizingIds.has(r.id));
      storage.saveFertilizingRecords([...existingFertilizing, ...newFertilizing]);

      const existingPruning = storage.getPruningRecords();
      const existingPruningIds = new Set(existingPruning.map(r => r.id));
      const newPruning = data.pruningRecords.filter(r => !existingPruningIds.has(r.id));
      storage.savePruningRecords([...existingPruning, ...newPruning]);

      const existingPhotos = storage.getPhotos();
      const existingPhotoIds = new Set(existingPhotos.map(p => p.id));
      const newPhotos = data.photos.filter(p => !existingPhotoIds.has(p.id));
      storage.savePhotos([...existingPhotos, ...newPhotos]);
    }
  },

  clearAll: (): void => {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  },
};
