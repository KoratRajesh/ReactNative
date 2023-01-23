import { PortalHost } from '@gorhom/portal';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';

const KeyboardAccessoryViewHost = () => {
  const { height, progress } = useReanimatedKeyboardAnimation();
  const wrapperStyle = useAnimatedStyle(() => {
    const isKeyboardNotHidden = progress.value !== 0;

    return {
      bottom: 0,
      display: isKeyboardNotHidden ? 'flex' : 'none',
      left: 0,
      position: 'absolute',
      right: 0,
      transform: [{ translateY: height.value }],
    };
  });

  return (
    <Animated.View style={wrapperStyle}>
      <PortalHost name="KeyboardAccessoryViewPortalHost" />
    </Animated.View>
  );
};

export default KeyboardAccessoryViewHost;
