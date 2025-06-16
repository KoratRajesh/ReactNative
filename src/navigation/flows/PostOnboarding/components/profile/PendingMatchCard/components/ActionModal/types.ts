import { SharedValue } from 'react-native-reanimated';

export type Props = {
  opacity: SharedValue<number>;
  onClose: () => void;
  onSchmoozePress: () => void;
  onSupervibePress: () => void;
  onSnoozePress: () => void;
  isPendingMatchRec: boolean;
};
