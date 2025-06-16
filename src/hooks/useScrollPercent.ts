import { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

interface Args {
  onUpdate?: (
    scrollPercent: number,
    event: NativeSyntheticEvent<NativeScrollEvent>,
    offsetY: number
  ) => void;
}

const useScrollPercent = ({ onUpdate }: Args = {}) => {
  const scrollPercent = useSharedValue(0);
  const scrollOffsetY = useSharedValue(0);
  const updateScrollPercent = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const percent =
      (event.nativeEvent.contentOffset.y * 100) /
      (event.nativeEvent.contentSize.height -
        event.nativeEvent.layoutMeasurement.height);

    scrollPercent.value = percent;
    scrollOffsetY.value = offsetY;

    if (onUpdate) {
      onUpdate(percent, event, offsetY);
    }
  };

  return {
    scrollPercent,
    scrollOffsetY,
    updateScrollPercent,
  };
};

export default useScrollPercent;
