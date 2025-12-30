import { SharedValue } from 'react-native-reanimated';

export type Props = {
  opacity: SharedValue<number>;
  onClose: () => void;
  onSchmoozePress: () => void;
  onSupervibePress: () => void;
  onComplimentPress: () => void;
  onSnoozePress: () => void;
  onClosePress?: () => void;
  showAICompliment: boolean;
  isPendingMatchRec: boolean;
  showClose?: boolean;
};
