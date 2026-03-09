import { OutlinedText, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { useCallback, useEffect, useMemo } from 'react';
import { Platform, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import styles from './styles';
import { Props } from './types';

// Memoized asset map to prevent recreation on every render
const assetMap = {
  blue: {
    compatibilityImage: require('@images/match-recommendation-screen/humor-comp-blue.webp'),
    background: require('@images/match-recommendation-screen/blue-bg-doodle.webp'),
    borderColor: colors.divider.dividerBlueDiv,
    backgroundColor: colors.background.arcticBlue,
    wrapperBackgroundColor: colors.common.white,
  },
  green: {
    compatibilityImage: require('@images/match-recommendation-screen/humor-comp-green.webp'),
    background: require('@images/match-recommendation-screen/green-bg-doodle.webp'),
    borderColor: colors.greenShades.greenDull2,
    backgroundColor: '#DBF49F',
    wrapperBackgroundColor: colors.common.transparent,
  },
} as const;
const PercentageContainer = ({
  variant,
  matchProfilePhoto,
  humorScore,
  isPovCardVisible,
  isEmptyData,
}: Props) => {
  const formatted = useMemo(() => {
    const score = parseFloat(humorScore);
    return isNaN(score) ? '0.0' : score.toFixed(1);
  }, [humorScore]);

  const currentAsset = useMemo(() => assetMap[variant], [variant]);

  const { data: selfPhoto } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  const selfPhotoUrl = useMemo(
    () => selfPhoto?.[0]?.photoUrl ?? '',
    [selfPhoto]
  );

  const initialOffset = isEmptyData ? 0 : 28;
  const selfPhotoY = useSharedValue(initialOffset);
  const matchPhotoY = useSharedValue(initialOffset);

  const triggerAnimation = useCallback(() => {
    'worklet';
    selfPhotoY.value = withTiming(0, { duration: 600 });
    matchPhotoY.value = withTiming(0, { duration: 600 });
  }, [selfPhotoY, matchPhotoY]);

  useEffect(() => {
    if (
      isPovCardVisible &&
      !isEmptyData &&
      selfPhotoY.value === initialOffset
    ) {
      triggerAnimation();
    }
  }, [
    isPovCardVisible,
    isEmptyData,
    triggerAnimation,
    selfPhotoY.value,
    initialOffset,
  ]);

  const selfPhotoStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: selfPhotoY.value }],
  }));

  const matchPhotoStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: matchPhotoY.value }],
  }));

  const wrapperStyle = useMemo(
    () => [
      styles.wrapper,
      {
        borderColor: currentAsset.borderColor,
        backgroundColor: currentAsset.wrapperBackgroundColor,
      },
    ],
    [currentAsset]
  );

  const backgroundViewStyle = useMemo(
    () => [
      styles.backgroundView,
      { backgroundColor: currentAsset.backgroundColor },
    ],
    [currentAsset]
  );

  const selfAvatarStyle = useMemo(
    () => [
      styles.avatar,
      {
        position: 'relative' as const,
        transform: [{ rotate: '-10deg' }],
        borderColor: currentAsset.backgroundColor,
      },
    ],
    [currentAsset]
  );

  const matchAvatarStyle = useMemo(
    () => [
      styles.avatar,
      {
        transform: [{ rotate: '10deg' }],
        borderColor: currentAsset.backgroundColor,
      },
    ],
    [currentAsset]
  );

  const scoreWrapStyle = useMemo(
    () => [styles.scoreWrap, { borderColor: currentAsset.borderColor }],
    [currentAsset]
  );

  const textVariant = useMemo(
    () => (Platform.OS === 'ios' ? 'b1-m' : 'b2-m'),
    []
  );

  const scoreText = useMemo(() => `${formatted}% `, [formatted]);

  return (
    <View style={wrapperStyle}>
      <View style={backgroundViewStyle} />
      <FastImage
        resizeMode="cover"
        source={currentAsset.background}
        style={styles.backgroundImage}
      />

      <View style={styles.vibeMatchWrap}>
        <StyledText style={styles.vibeMatchText} variant={textVariant}>
          You both are
        </StyledText>
        <View style={styles.centerContainer}>
          <View style={styles.avatarWrapper}>
            <Animated.View style={selfPhotoStyle}>
              <FastImage
                source={{ uri: selfPhotoUrl }}
                style={selfAvatarStyle}
              />
            </Animated.View>
            <Animated.View style={matchPhotoStyle}>
              <FastImage
                source={{ uri: matchProfilePhoto }}
                style={matchAvatarStyle}
              />
            </Animated.View>
          </View>
          <View style={scoreWrapStyle}>
            <OutlinedText variant="h3-pro">{scoreText}</OutlinedText>
          </View>
        </View>
        <StyledText style={styles.vibeMatchText} variant={textVariant}>
          Vibe match
        </StyledText>
      </View>
    </View>
  );
};

export default PercentageContainer;
