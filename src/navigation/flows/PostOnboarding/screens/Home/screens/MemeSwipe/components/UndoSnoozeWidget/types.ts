import { StyleProp, ViewStyle } from 'react-native';

export interface Props {
  showUndoWidget: boolean;
  name?: string;
  style?: StyleProp<ViewStyle>;
  isHeaderVisible: boolean;
}
