import { NativeModule, requireNativeModule } from 'expo';

import { AiPhotoPickerModuleEvents } from './AiPhotoPicker.types';

declare class AiPhotoPickerModule extends NativeModule<AiPhotoPickerModuleEvents> {
  PI: number;
  hello(): string;
  setValueAsync(value: string): Promise<void>;
  getPhotos:(photo1:string) => Promise<string[]>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<AiPhotoPickerModule>('AiPhotoPicker');
