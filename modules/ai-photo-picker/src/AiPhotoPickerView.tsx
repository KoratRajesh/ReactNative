import { requireNativeView } from 'expo';
import * as React from 'react';

import { AiPhotoPickerViewProps } from './AiPhotoPicker.types';

const NativeView: React.ComponentType<AiPhotoPickerViewProps> =
  requireNativeView('AiPhotoPicker');

/* eslint-disable-next-line react/function-component-definition */
export default function AiPhotoPickerView(props: AiPhotoPickerViewProps) {
  return <NativeView {...props} />;
}
