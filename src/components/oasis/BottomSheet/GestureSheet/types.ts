import { ColorValue } from 'react-native';

export type Props = {
  children?: React.ReactNode;
  handlerBackgroundColor?: ColorValue;
  handlerContainerBackgroundColor?: ColorValue;
  onHeightChange?: (height: number) => void;
};

export type GestureSheetRef = {
  expand: () => void;
  collapse: () => void;
};
