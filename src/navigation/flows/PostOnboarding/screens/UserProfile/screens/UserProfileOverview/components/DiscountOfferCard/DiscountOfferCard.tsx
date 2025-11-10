import { CrossIcon, StyledText } from '@components';
import { colors, gradients } from '@foundation';
import { Pressable, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import styles from './styles';
import { Props } from './types';

const ROTATION_DURATION = 6500;

const DiscountOfferCard = ({
  dismissModal,
  discount,
  subTitle,
  bgUrl,
}: Props) => {
  const rotation = useSharedValue(0);
  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, {
        duration: bgUrl ? 0 : ROTATION_DURATION,
        easing: Easing.linear,
      }),
      -1, // Infinite loop
      false // No reverse
    );
  }, [bgUrl, rotation]);

  // Animated style
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));
  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={gradients.premiumGradient}
        style={styles.insideWrapper}
      >
        {bgUrl ? (
          <View style={styles.bgImage}>
            <FastImage source={{ uri: bgUrl }} style={styles.bgImage} />
            <View style={styles.scrim} />
          </View>
        ) : null}
        <View style={styles.innerWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@images/user-profile/PIP_crown.webp')}
            style={styles.premiumLogo}
          />
          <StyledText style={styles.title} variant="h3">
            {`${discount ? discount + '%' : '10%'}`} off premium
          </StyledText>
          {subTitle}
        </View>
        {bgImage ? null : (
          <Animated.View style={[animatedStyle, styles.bgImage]}>
            <FastImage
              source={require('@images/user-profile/rays.webp')}
              style={styles.bgImage}
            />
          </Animated.View>
        )}
        <Pressable
          hitSlop={32}
          style={styles.crossIconWrapper}
          onPress={dismissModal}
        >
          <CrossIcon color={colors.common.white} size={16} />
        </Pressable>
      </LinearGradient>
    </View>
  );
};

export default DiscountOfferCard;
