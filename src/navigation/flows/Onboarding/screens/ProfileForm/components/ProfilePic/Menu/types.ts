import type { Image } from 'react-native-image-crop-picker';

import type states from '../states';

export interface Props {
  picState?: keyof typeof states;
  onImageUpload: (image: Image) => void;
  onProcessComplete: () => void;
  buttonHandler: () => void;
}

export type ButtonHandler = (() => void) | (() => Promise<void>);
