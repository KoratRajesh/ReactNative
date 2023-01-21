import { SharedValue } from 'react-native-reanimated';

export interface Props {
  scrollOffset: Readonly<SharedValue<number>>;
  onBackButtonPress?: () => void;
}
