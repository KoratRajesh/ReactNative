import type { SharedValue } from 'react-native-reanimated';

export interface Props {
  scrollOffset: Readonly<SharedValue<number>>;
}

export interface SubmitProps {
  isUpdate: boolean;
  originalID?: number;
}
