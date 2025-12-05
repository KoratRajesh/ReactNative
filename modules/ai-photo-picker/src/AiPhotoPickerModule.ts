import { NativeModule, requireNativeModule } from 'expo';

import { AiPhotoPickerModuleEvents } from './AiPhotoPicker.types';
import { PhotoData } from '@navigation/aiphotopicker/types';

export type EventResponse = {
  failedProcessed?: number;
  progressPercent?: number;
  remainingImages?: number;
  successfulProcessed?: number;
  totalImages?: number;
  totalProcessed?: number;
  data?: {
    results?: PhotoData[];
  };
};
export interface ModuleWithEvents {
  addListener?: (
    eventName: string,
    listener: (data: EventResponse) => void
  ) => { remove?: () => void };
  getPhotos: (referenceImage: string) => Promise<FinalResponse>;
}
type FinalResponse = {
  failedProcessed?: number;
  finalAvailableMemoryMB?: string;
  finalMemoryUsage?: string;
  finalProcessedImages?: number;
  time?: string;
  timeTakenToGetDataFromDbInSec?: string;
  timeTakenToScanGalleryInSec?: string;
  totalImagesProcessed?: string;
  data?: PhotoData[];
};
declare class AiPhotoPickerModule extends NativeModule<AiPhotoPickerModuleEvents> {
  PI: number;
  hello(): string;
  setValueAsync(value: string): Promise<void>;
  getPhotos: (photo1: string) => Promise<FinalResponse>;
  isFaceAvailable: (image: string) => Promise<boolean>;
  getFilePath: (image: string) => Promise<string>;
  expirePhotoPickerCache: () => void;
  clearObjectBoxDatabase: () => void;
  saveBitmapTolocal: (image: string) => Promise<string>;
  downloadModel: (forceDownload: boolean) => Promise<{
    success: boolean;
    modelPath: string;
    fileSize: number;
    exists: boolean;
  }>;
  compareSinglePhoto: (
    image: string,
    referenceImage: string
  ) => Promise<{
    score: string;
    photoTimestamp: string;
  }>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<AiPhotoPickerModule>('AiPhotoPicker');
