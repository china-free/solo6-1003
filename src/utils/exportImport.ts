import type { AppData } from '@/types';
import { storage } from './storage';

export const exportData = (): void => {
  const data = storage.exportAll();
  const dataStr = JSON.stringify(data, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `bonsai-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const importData = (file: File, overwrite: boolean = false): Promise<void> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string) as AppData;
        
        if (!data.bonsais && !Array.isArray(data.bonsais)) {
          reject(new Error('无效的数据格式'));
          return;
        }

        storage.importAll(data, overwrite);
        resolve();
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = () => reject(new Error('读取文件失败'));
    reader.readAsText(file);
  });
};

export const validateBackupFile = (file: File): Promise<boolean> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        const hasBonsais = data.bonsais && Array.isArray(data.bonsais);
        const hasPhotos = data.photos && Array.isArray(data.photos);
        const hasNewFormat = data.careEvents && Array.isArray(data.careEvents);
        const hasLegacyFormat =
          data.wateringRecords && Array.isArray(data.wateringRecords) &&
          data.fertilizingRecords && Array.isArray(data.fertilizingRecords) &&
          data.pruningRecords && Array.isArray(data.pruningRecords);
        const isValid = hasBonsais && hasPhotos && (hasNewFormat || hasLegacyFormat);
        resolve(isValid);
      } catch {
        resolve(false);
      }
    };
    reader.onerror = () => resolve(false);
    reader.readAsText(file);
  });
};
