import * as React from 'react';

import { AiPhotoPickerViewProps } from './AiPhotoPicker.types';

export default function AiPhotoPickerView(props: AiPhotoPickerViewProps) {
  return (
    <div>
      <iframe
        style={{ flex: 1 }}
        src={props.url}
        onLoad={() => props.onLoad({ nativeEvent: { url: props.url } })}
      />
    </div>
  );
}
