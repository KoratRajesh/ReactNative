import { LinearGradient } from 'expo-linear-gradient';
import { CrossIcon, HighlightedText, StyledText } from '@components';

import { Props } from './types';
import styles from './styles';

import { colors, gradients } from '@foundation';
import FastImage from 'react-native-fast-image';
import { Pressable, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';

const ROTATION_DURATION = 2000;

const ValentineOfferCard = ({ dismissModal }: Props) => {
  const rotation = useSharedValue(0);
  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: ROTATION_DURATION, easing: Easing.linear }),
      -1, // Infinite loop
      false // No reverse
    );
  }, [rotation]);

  // Animated style
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));
  return (
    <LinearGradient colors={gradients.premiumGradient} style={styles.wrapper}>
      <Animated.View style={[animatedStyle, styles.bgImage]}>
        <FastImage
          resizeMode="cover"
          source={require('@images/user-profile/rays.webp')}
          style={styles.bgImage}
        />
      </Animated.View>
      <View style={styles.innerWrapper}>
        <FastImage
          source={require('@images/common/golden-crown.webp')}
          style={styles.premiumLogo}
        />
        <StyledText style={styles.title} variant="h2">
          10% off premium
        </StyledText>
        <HighlightedText
          color={colors.background.tidalGreen}
          colorVariant="b2-m"
          coloredWords={['14-Feb-25']}
          normalColor={colors.common.white}
          style={styles.title}
          text="Valentine's Day special offer till 14-Feb-25"
          variant="b2-m"
        />
      </View>
      <Pressable style={styles.crossIconWrapper} onPress={dismissModal}>
        <CrossIcon color={colors.common.white} size={16} />
      </Pressable>
    </LinearGradient>
  );
};

export default ValentineOfferCard;
