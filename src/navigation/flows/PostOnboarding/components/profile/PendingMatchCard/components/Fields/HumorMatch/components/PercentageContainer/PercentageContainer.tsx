import { Platform, View } from 'react-native';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { OutlinedText, StyledText } from '@components';
import { colors } from '@foundation';
import { Props } from './types';
import { useUserDetailsQuery } from '@hooks';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';
const assetMap = {
  blue: {
    compatibilityImage: require('@images/match-recommendation-screen/humor-comp-blue.webp'),
    background: require('@images/match-recommendation-screen/blue-bg-doodle.webp'),
    borderColor: colors.divider.dividerBlueDiv,
    backgroundColor: colors.background.arcticBlue,
  },
  green: {
    compatibilityImage: require('@images/match-recommendation-screen/humor-comp-green.webp'),
    background: require('@images/match-recommendation-screen/green-bg-doodle.webp'),
    borderColor: colors.greenShades.greenDull2,
    backgroundColor: '#DBF49F',
  },
};
const PercentageContainer = ({
  variant,
  matchProfilePhoto,
  humorScore,
  isPovCardVisible,
  isEmptyData,
}: Props) => {
  const formatted = parseFloat(humorScore).toFixed(1);
  const { data: selfPhoto } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  // Slide-up shared values
  const selfPhotoY = useSharedValue(isEmptyData ? 0 : 28);
  const matchPhotoY = useSharedValue(isEmptyData ? 0 : 28);
  // Trigger slide-up when card becomes visible
  useEffect(() => {
    if (isPovCardVisible) {
      selfPhotoY.value = withTiming(0, { duration: 600 });
      matchPhotoY.value = withTiming(0, { duration: 600 });
    }
  }, [isPovCardVisible, matchPhotoY, selfPhotoY]);
  const selfPhotoStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: selfPhotoY.value }],
  }));
  const matchPhotoStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: matchPhotoY.value }],
  }));

  return (
    <View
      style={[
        styles.wrapper,
        { borderColor: assetMap[variant].borderColor },
        {
          backgroundColor:
            variant === 'blue'
              ? colors.common.white
              : colors.common.transparent,
        },
      ]}
    >
      <View
        style={[
          styles.backgroundView,
          { backgroundColor: assetMap[variant].backgroundColor },
        ]}
      />
      <FastImage
        resizeMode="cover"
        source={assetMap[variant].background}
        style={styles.backgroundImage}
      />

      <View style={styles.vibeMatchWrap}>
        <StyledText
          style={styles.vibeMatchText}
          variant={Platform.OS === 'ios' ? 'b1-m' : 'b2-m'}
        >
          You both are
        </StyledText>
        <View style={{ alignItems: 'center' }}>
          <View style={styles.avatarWrapper}>
            <Animated.View style={selfPhotoStyle}>
              <FastImage
                source={{ uri: selfPhoto?.[0]?.photoUrl ?? '' }}
                style={[
                  styles.avatar,
                  {
                    position: 'relative',
                    transform: [{ rotate: '-10deg' }],
                    borderColor: assetMap[variant].backgroundColor,
                  },
                ]}
              />
            </Animated.View>
            <Animated.View style={matchPhotoStyle}>
              <FastImage
                source={{ uri: matchProfilePhoto }}
                style={[
                  styles.avatar,
                  {
                    transform: [{ rotate: '10deg' }],
                    borderColor: assetMap[variant].backgroundColor,
                  },
                ]}
              />
            </Animated.View>
          </View>
          <View
            style={[
              styles.scoreWrap,
              {
                borderColor:
                  variant === 'blue'
                    ? colors.divider.dividerBlueDiv
                    : colors.greenShades.greenDull2,
              },
            ]}
          >
            <OutlinedText variant="h3-pro">{formatted + '% '}</OutlinedText>
          </View>
        </View>
        <StyledText
          style={styles.vibeMatchText}
          variant={Platform.OS === 'ios' ? 'b1-m' : 'b2-m'}
        >
          Vibe match
        </StyledText>
      </View>
    </View>
  );
};

export default PercentageContainer;
