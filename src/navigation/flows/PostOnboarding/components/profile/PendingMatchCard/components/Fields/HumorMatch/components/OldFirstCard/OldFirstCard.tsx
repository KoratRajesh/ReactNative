import { LinearGradient } from 'expo-linear-gradient';
import {
  View,
  StyleSheet,
  Pressable,
  ViewStyle,
  Dimensions,
  Animated,
} from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import FastImage from 'react-native-fast-image';

import RotatingImages from '../RotatingImages/RotatingImages';

import { OutlinedText, Show, StyledText } from '@components';
import { useUserDetailsQuery } from '@hooks';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import type { Props } from './types';

const imageWidth = Dimensions.get('screen').width - dimensions[10];
const imageHeight = (imageWidth * 4) / 3;

const AnimatedView = Animated.createAnimatedComponent(View);

const topBorderStyles = (value = 12) => {
  return { borderTopLeftRadius: value, borderTopRightRadius: value };
};
const extraBorderStyles: ViewStyle = {
  borderBottomLeftRadius: 12,
  borderBottomRightRadius: 12,
};

const OldFirstCard = ({
  variant,
  showContent,
  onPressPrev,
  onPressNext,
  showRive,
  showVideo,
  opacityValue,
  matchProfilePhoto,
  humorScore,
  showTapLottie,
  matchName,
}: Props) => {
  const { data: selfPhoto } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  const backgroundImage =
    variant === 'blue'
      ? ['#5396C6', '#2B6D82', '#0B2A39']
      : ['#68AA7A', '#97C37E', '#A3C686'];
  const compatibilityTextStyles = {
    color: variant === 'blue' ? colors.white : colors.black,
  };
  const bottomSource =
    variant === 'blue' ? ['#205669', '#205669'] : ['#81A97C', '#5A775F'];

  return (
    <>
      <LinearGradient
        colors={backgroundImage}
        style={[
          { flex: 1 },
          topBorderStyles(12),
          variant == 'blue' ? extraBorderStyles : null,
        ]}
      >
        <LinearGradient
          locations={[0, 0.0556, 0.0845]}
          colors={[
            'rgba(0, 0, 0, 0.414)',
            'rgba(0, 0, 0, 0.078)',
            'rgba(0, 0, 0, 0)',
          ]}
          style={{
            ...StyleSheet.absoluteFillObject,
            borderRadius: 12,
          }}
        />
        <FastImage
          source={require('@images/match-recommendation-screen/doddlecard.webp')}
          style={{
            width: imageWidth,
            height: imageHeight - 69,
            position: 'absolute',
            opacity: 0.6,
          }}
        />
        {!showContent ? (
          <AnimatedView
            style={{
              borderRadius: 12,
              backgroundColor: colors.black,
              opacity: opacityValue,
              ...StyleSheet.absoluteFillObject,
            }}
          />
        ) : null}
        <View style={styles.container}>
          <View
            style={[styles.imageContainer, { opacity: showContent ? 1 : 0 }]}
          >
            <RotatingImages
              matchPhoto={matchProfilePhoto}
              selfPhoto={selfPhoto?.[0]?.photoUrl ?? ''}
              variant={variant}
            />
          </View>

          <Pressable
            style={[styles.actionButtons, styles.previousButton]}
            onPress={onPressPrev}
          />
          <Pressable
            style={[styles.actionButtons, styles.nextButton]}
            onPress={onPressNext}
          />

          <View
            style={[
              styles.compatibilityContainer,
              { opacity: !showContent ? 0 : 1 },
            ]}
          >
            <StyledText style={compatibilityTextStyles} variant="h4">
              Compatibility Score
            </StyledText>
            <OutlinedText variant="h2">{`${humorScore}%`}</OutlinedText>
          </View>
        </View>
        <LinearGradient
          colors={bottomSource}
          style={[
            styles.lowerDodgeContainer,
            variant == 'blue' ? extraBorderStyles : null,
            { opacity: showContent ? 1 : 0 },
          ]}
        >
          <FastImage
            source={require('@images/match-recommendation-screen/starssdodge.webp')}
            style={styles.dodgeImage}
          />
          <StyledText style={styles.dodgeText} variant="h4">
            {`Swipe to see how you vibe with ${matchName}`}
          </StyledText>
        </LinearGradient>
        {showTapLottie ? (
          <AnimatedLottieView
            autoPlay
            source={require('@assets/lottie/match-recommendation/pov-tap.json')}
            style={{
              position: 'absolute',
              right: dimensions[2],
              alignSelf: 'center',
              top: imageHeight / 2 - 30,
              height: 100,
              width: 100,
            }}
          />
        ) : null}
      </LinearGradient>

      <Show fallback={<View />} when={showVideo}>
        <View
          style={[
            styles.background,
            {
              borderRadius: 12,
              overflow: 'hidden',
            },
          ]}
        >
          <AnimatedLottieView
            autoPlay={showRive}
            loop={false}
            style={[styles.background, { borderRadius: 12 }]}
            source={
              variant === 'blue'
                ? require('@lottie/match-recommendation/pov-intro-blue.json')
                : require('@lottie/match-recommendation/pov-intro.json')
            }
          />
        </View>
      </Show>
    </>
  );
};

export default OldFirstCard;
