import { Image } from 'react-native-image-crop-picker';

import { states } from '../states';

export interface Props {
  picState?: keyof typeof states;
  onImageUpload?: (image: Image) => void;
  onProcessComplete?: () => void;
}

export type ButtonHandler = (() => void) | (() => Promise<void>);
