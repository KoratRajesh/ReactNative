import { StyleProp, ViewStyle } from 'react-native';

export interface Props {
  showUndoWidget: boolean;
  name: string;
  photoUrl: string;
  style?: StyleProp<ViewStyle>;
  isShowFullWidget: boolean;
  onPressUndo: () => void;
  undos: number;
  variant: string;
}
