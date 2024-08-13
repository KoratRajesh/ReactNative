import { Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import Reanimated, {
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { styles } from './styles';
import type { Props } from './types';

const FAB = ({ floatingButtonOpacity, onModalPress }: Props) => {
  const widthValue = useSharedValue(60);
  const AnimatedPressable = Reanimated.createAnimatedComponent(Pressable);

  const floatingButtonStyle = useAnimatedStyle(() => {
    return {
      display: floatingButtonOpacity.value === 0 ? 'none' : 'flex',
      opacity: floatingButtonOpacity.value,
      width: widthValue.value,
    };
  }, []);

  return (
    <AnimatedPressable
      style={[styles.floatingButton, floatingButtonStyle, { aspectRatio: 1 }]}
      onPress={onModalPress}
    >
      <LinearGradient
        colors={['#0D476E', '#042337']}
        style={styles.linearGradient}
      >
        <FastImage
          source={require('@images/common/schmooze.webp')}
          style={styles.floatingButtonIcon}
        />
      </LinearGradient>
    </AnimatedPressable>
  );
};

export default FAB;
