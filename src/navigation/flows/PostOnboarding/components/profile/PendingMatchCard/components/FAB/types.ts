import { SharedValue } from 'react-native-reanimated';

export type Props = {
  floatingButtonOpacity: SharedValue<number>;
  isModalVisible: boolean;
  onModalPress: () => void;
  showRizz: boolean;
  navigateToRizz: () => void;
};
