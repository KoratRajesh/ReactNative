import { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

interface Args {
  onUpdate?: (
    scrollPercent: number,
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => void;
}

const useScrollPercent = ({ onUpdate }: Args = {}) => {
  const scrollPercent = useSharedValue(0);
  const updateScrollPercent = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const percent =
      (event.nativeEvent.contentOffset.y * 100) /
      (event.nativeEvent.contentSize.height -
        event.nativeEvent.layoutMeasurement.height);

    scrollPercent.value = percent;

    if (onUpdate) {
      onUpdate(percent, event);
    }
  };

  return {
    scrollPercent,
    updateScrollPercent,
  };
};

export default useScrollPercent;
