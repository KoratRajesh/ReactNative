import { SharedValue } from 'react-native-reanimated';
export type Props = {
  navigateToPrevScreen: () => void;
  onPressMoreOptions: () => void;
  smallHeaderOpacity: number;
  headerHeight: SharedValue<number>;
};
