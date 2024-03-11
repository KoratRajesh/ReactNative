import { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

export type Props = {
  updateScrollPercent: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  crossButtonPress: () => void;
};
