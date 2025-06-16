import { SharedValue } from 'react-native-reanimated';

export type Props = {
  floatingButtonOpacity: SharedValue<number>;
  onModalPress: () => void;
  variant: 'blue' | 'green';
};
