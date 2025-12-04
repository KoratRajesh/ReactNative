import { AiPhotoPickerViewProps } from './AiPhotoPicker.types';
/* eslint-disable react/destructuring-assignment */
const AiPhotoPickerView = (props: AiPhotoPickerViewProps) => {
  return (
    <div>
      <iframe
        src={props.url}
        style={{ flex: 1 }}
        onLoad={() => props.onLoad({ nativeEvent: { url: props.url } })}
      />
    </div>
  );
};

export default AiPhotoPickerView;
