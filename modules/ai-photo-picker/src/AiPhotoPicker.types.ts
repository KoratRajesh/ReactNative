import type { StyleProp, ViewStyle } from 'react-native';

export type OnLoadEventPayload = {
  url: string;
};

export type AiPhotoPickerModuleEvents = {
  onChange: (params: ChangeEventPayload) => void;
  progress: (params: ProgressEventPayload) => void;
};

export type ChangeEventPayload = {
  value: string;
};

export type ProgressEventPayload = {
  progress: string[];
};

export type AiPhotoPickerViewProps = {
  url: string;
  onLoad: (event: { nativeEvent: OnLoadEventPayload }) => void;
  style?: StyleProp<ViewStyle>;
};






