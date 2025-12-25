import { StyleProp, ViewStyle } from 'react-native';

export interface Props {
  showUndoWidget: boolean;
  name: string;
  photoUrl: string;
  style?: StyleProp<ViewStyle>;
  isHeaderVisible: boolean;
  onPressUndo: () => void;
}
