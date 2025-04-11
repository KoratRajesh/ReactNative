import { Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import Reanimated, { useAnimatedStyle } from 'react-native-reanimated';
import { styles } from './styles';
import type { Props } from './types';

const BG_COLORS = ['#093B5D', '#03253A'];
const FAB = ({ floatingButtonOpacity, onModalPress }: Props) => {
  const AnimatedPressable = Reanimated.createAnimatedComponent(Pressable);

  const floatingButtonStyle = useAnimatedStyle(() => {
    return {
      display: floatingButtonOpacity.value === 0 ? 'none' : 'flex',
      opacity: floatingButtonOpacity.value,
    };
  }, []);

  return (
    <AnimatedPressable
      style={[styles.floatingButton, floatingButtonStyle]}
      onPress={onModalPress}
    >
      <LinearGradient colors={BG_COLORS} style={styles.linearGradient}>
        <FastImage
          source={require('@images/common/schmooze.webp')}
          style={styles.floatingButtonIcon}
        />
      </LinearGradient>
    </AnimatedPressable>
  );
};

export default FAB;
