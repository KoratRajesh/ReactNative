import { registerWebModule, NativeModule } from 'expo';

import { ChangeEventPayload } from './AiPhotoPicker.types';

type AiPhotoPickerModuleEvents = {
  onChange: (params: ChangeEventPayload) => void;
}

class AiPhotoPickerModule extends NativeModule<AiPhotoPickerModuleEvents> {
  PI = Math.PI;
  async setValueAsync(value: string): Promise<void> {
    this.emit('onChange', { value });
  }
  hello() {
    return 'Hello world! 👋';
  }
};

export default registerWebModule(AiPhotoPickerModule, 'AiPhotoPickerModule');
