import { Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import Reanimated, { useAnimatedStyle } from 'react-native-reanimated';
import { styles } from './styles';
import type { Props } from './types';
import { colors } from '@foundation';

const BG_COLORS = ['#093B5D', '#03253A'] as const;
const FAB = ({ floatingButtonOpacity, onModalPress, variant }: Props) => {
  const AnimatedPressable = Reanimated.createAnimatedComponent(Pressable);

  const floatingButtonStyle = useAnimatedStyle(() => {
    return {
      display: floatingButtonOpacity.value === 0 ? 'none' : 'flex',
      opacity: floatingButtonOpacity.value,
    };
  }, []);

  return (
    <AnimatedPressable
      style={[
        styles.floatingButton,
        floatingButtonStyle,
        {
          backgroundColor:
            variant === 'green'
              ? colors.background.tidalGreen
              : colors.background.arcticBlue,
        },
      ]}
      onPress={onModalPress}
    >
      <LinearGradient colors={BG_COLORS} style={styles.linearGradient}>
        <FastImage
          source={
            variant === 'green'
              ? require('@images/common/menu-pr.webp')
              : require('@images/common/green-tick.webp')
          }
          style={[
            styles.floatingButtonIcon,
            variant === 'green' && { height: 24 },
          ]}
        />
      </LinearGradient>
    </AnimatedPressable>
  );
};

export default FAB;
