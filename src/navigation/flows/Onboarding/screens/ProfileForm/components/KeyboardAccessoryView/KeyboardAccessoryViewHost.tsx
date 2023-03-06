import { PortalHost } from '@gorhom/portal';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { useKeyboardInsets } from '@hooks';

const KeyboardAccessoryViewHost = () => {
  const { height, progress } = useKeyboardInsets();
  const wrapperStyle = useAnimatedStyle(() => {
    const isKeyboardNotHidden = progress.value > 0.1;

    return {
      bottom: height.value,
      display: isKeyboardNotHidden ? 'flex' : 'none',
      left: 0,
      position: 'absolute',
      right: 0,
    };
  });

  return (
    <Animated.View style={wrapperStyle}>
      <PortalHost name="KeyboardAccessoryViewPortalHost" />
    </Animated.View>
  );
};

export default KeyboardAccessoryViewHost;
