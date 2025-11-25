import { requireNativeView } from 'expo';
import * as React from 'react';

import { AiPhotoPickerViewProps } from './AiPhotoPicker.types';

const NativeView: React.ComponentType<AiPhotoPickerViewProps> =
  requireNativeView('AiPhotoPicker');

export default function AiPhotoPickerView(props: AiPhotoPickerViewProps) {
  return <NativeView {...props} />;
}
