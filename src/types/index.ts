export interface Bonsai {
  id: string;
  name: string;
  species: string;
  age: number;
  careNotes: string;
  wateringCycle: number;
  lastWateredDate: string | null;
  lastPrunedDate: string | null;
  thumbnailId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WateringRecord {
  id: string;
  bonsaiId: string;
  date: string;
  notes: string;
}

export type FertilizerType = 'slow_release' | 'liquid';

export interface FertilizingRecord {
  id: string;
  bonsaiId: string;
  date: string;
  type: FertilizerType;
  amount: string;
  notes: string;
}

export interface PruningRecord {
  id: string;
  bonsaiId: string;
  date: string;
  branchLocation: string;
  beforePhotoId: string | null;
  afterPhotoId: string | null;
  notes: string;
}

export interface Photo {
  id: string;
  bonsaiId: string;
  dataUrl: string;
  date: string;
  caption: string;
}

export type ActivityType = 'watering' | 'fertilizing' | 'pruning' | 'photo';

export interface Activity {
  id: string;
  bonsaiId: string;
  bonsaiName: string;
  type: ActivityType;
  date: string;
  description: string;
}

export type WateringStatus = 'normal' | 'upcoming' | 'today' | 'overdue';

export interface WateringReminder {
  bonsaiId: string;
  bonsaiName: string;
  thumbnailId: string | null;
  nextWateringDate: string;
  daysRemaining: number;
  status: WateringStatus;
}

export interface AppData {
  bonsais: Bonsai[];
  wateringRecords: WateringRecord[];
  fertilizingRecords: FertilizingRecord[];
  pruningRecords: PruningRecord[];
  photos: Photo[];
}

export type BonsaiFormData = Omit<Bonsai, 'id' | 'createdAt' | 'updatedAt' | 'lastWateredDate' | 'lastPrunedDate' | 'thumbnailId'> & {
  thumbnailFile?: File | null;
};
