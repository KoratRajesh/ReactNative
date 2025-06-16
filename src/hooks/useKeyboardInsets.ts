import { useKeyboardHandler } from 'react-native-keyboard-controller';
import { useSharedValue } from 'react-native-reanimated';

const useKeyboardInsets = () => {
  const height = useSharedValue(0);
  const progress = useSharedValue(0);

  useKeyboardHandler(
    {
      onMove: (e) => {
        'worklet';
        progress.value = e.progress;
        height.value = e.height;
      },
    },
    []
  );

  return {
    height,
    progress,
  };
};

export default useKeyboardInsets;
