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

export type FertilizerType = 'slow_release' | 'liquid';

export interface WateringRecord {
  id: string;
  bonsaiId: string;
  date: string;
  notes: string;
}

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

export type CareEventType = 'watering' | 'fertilizing' | 'pruning';

export interface CareEventBase {
  id: string;
  bonsaiId: string;
  type: CareEventType;
  timestamp: string;
  notes: string;
  photoIds: string[];
}

export interface WateringCareEvent extends CareEventBase {
  type: 'watering';
}

export interface FertilizingCareEvent extends CareEventBase {
  type: 'fertilizing';
  fertilizerType: FertilizerType;
  amount: string;
}

export interface PruningCareEvent extends CareEventBase {
  type: 'pruning';
  pruningLocation: string;
}

export type CareEvent = WateringCareEvent | FertilizingCareEvent | PruningCareEvent;

export interface Photo {
  id: string;
  bonsaiId: string;
  dataUrl: string;
  date: string;
  caption: string;
  careEventId: string | null;
}

export type ActivityType = 'watering' | 'fertilizing' | 'pruning' | 'photo';

export interface Activity {
  id: string;
  bonsaiId: string;
  bonsaiName: string;
  type: ActivityType;
  date: string;
  description: string;
  photoThumbnailUrl?: string;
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
  careEvents: CareEvent[];
  photos: Photo[];
}

export type BonsaiFormData = Omit<Bonsai, 'id' | 'createdAt' | 'updatedAt' | 'lastWateredDate' | 'lastPrunedDate' | 'thumbnailId'> & {
  thumbnailFile?: File | null;
};

export interface AddWateringInput {
  bonsaiId: string;
  notes?: string;
  photoFiles?: File[];
}

export interface AddFertilizingInput {
  bonsaiId: string;
  fertilizerType: FertilizerType;
  amount: string;
  notes?: string;
  photoFiles?: File[];
}

export interface AddPruningInput {
  bonsaiId: string;
  pruningLocation: string;
  notes?: string;
  beforePhotoFile?: File | null;
  afterPhotoFile?: File | null;
  otherPhotoFiles?: File[];
}

export type AddCareEventInput = AddWateringInput | AddFertilizingInput | AddPruningInput;
