import { View, Pressable } from 'react-native';
import { Props } from './types';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';
import Animated, {
  // FadeIn,
  // FadeOut,
  SlideInLeft,
  SlideInRight,
  SlideOutLeft,
  SlideOutRight,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useEffect, useState } from 'react';
import { MenuHorizontalIcon, Show, StyledText } from '@components';
import GradientOverlay from '../GradientOverlay';
import { borderRadii, colors, dimensions } from '@foundation';
import FastImage from 'react-native-fast-image';
import { convertBase100ToHex } from '@utils';

const MemeActionButtons = ({
  // onClosePress,
  // onCringePress,
  onLolPress,
  onMehPress,
}: // onMenuPress,
// onRelatePress,
// onWowPress,
Props) => {
  const [showMenuOptions, setShowMenuOptions] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const gradientOverlayOpacity = useSharedValue(0);
  const buttonOpacity = useSharedValue(1);

  useEffect(() => {
    gradientOverlayOpacity.value = withTiming(showMenuOptions ? 0.6 : 0, {
      duration: 500,
    });
    buttonOpacity.value = withTiming(showMenuOptions ? 0 : 1, {
      duration: 500,
    });

    if (showMenuOptions) {
      setIsAnimating(true);
    } else {
      setTimeout(() => setIsAnimating(false), 300); // Wait for animation to complete before hiding
    }
  }, [buttonOpacity, gradientOverlayOpacity, showMenuOptions]);

  const gradientAnimatedStyle = useAnimatedStyle(() => ({
    opacity: gradientOverlayOpacity.value,
  }));
  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: buttonOpacity.value,
  }));

  const relateScale = useSharedValue(0.3);
  const relateOpacity = useSharedValue(0);
  useEffect(() => {
    if (showMenuOptions) {
      relateScale.value = withTiming(1, { duration: 500 });
      relateOpacity.value = withTiming(1, { duration: 500 });
    } else {
      relateScale.value = withTiming(0.3, { duration: 500 });
      relateOpacity.value = withTiming(0, { duration: 500 });
    }
  }, [relateOpacity, relateScale, showMenuOptions]);

  const relateAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: relateScale.value }],
    opacity: relateOpacity.value,
  }));

  return (
    <View
      style={[
        styles.wrapper,
        showMenuOptions ? { height: '100%', justifyContent: 'flex-end' } : null,
      ]}
    >
      <Show when={isAnimating}>
        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            justifyContent: 'flex-end',
          }}
        >
          <Animated.View
            style={[
              {
                height: '100%',
                width: '100%',
                position: 'absolute',
              },
              gradientAnimatedStyle,
            ]}
          >
            <GradientOverlay
              colors={['#FFFFFF', '#DEFFF0', '#91E5BF', '#76C3A0']}
              locations={[0, 0.3, 0.6, 1]}
            >
              <View />
            </GradientOverlay>
          </Animated.View>
          <View>
            <View
              style={{
                width: '100%',
                bottom: 90,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Animated.View
                entering={SlideInLeft.duration(500)}
                exiting={SlideOutLeft.duration(300)}
              >
                <View style={styles.menuOptionsWrapper}>
                  <View
                    style={{
                      width: dimensions[1],
                    }}
                  >
                    <GradientOverlay
                      colors={['#FF6B6B', '#FD8D7F', '#FFC1B9']}
                      locations={[0, 0.5, 1]}
                    >
                      <View />
                    </GradientOverlay>
                  </View>
                  <View style={styles.menuSideOptions}>
                    <Animated.View style={styles.leftOptionsWrapper}>
                      <StyledText style={styles.buttonTitle} variant={'b2-m'}>
                        Cringe
                      </StyledText>
                      <AnimatedLottieView
                        autoPlay
                        cacheComposition={false}
                        source={require('@lottie/meme-swipe/cringe.json')}
                        style={styles.lottie}
                      />
                    </Animated.View>
                    <Animated.View style={styles.leftOptionsWrapper}>
                      <StyledText style={styles.buttonTitle} variant={'b2-m'}>
                        Meh
                      </StyledText>
                      <AnimatedLottieView
                        autoPlay
                        cacheComposition={false}
                        source={require('@lottie/meme-swipe/meh.json')}
                        style={styles.lottie}
                      />
                    </Animated.View>
                  </View>
                </View>
              </Animated.View>
              <Animated.View
                style={[
                  {
                    backgroundColor:
                      colors.common.black + convertBase100ToHex(40),
                    width: dimensions[18],
                    height: dimensions[18],
                    borderRadius: borderRadii.full,
                    justifyContent: 'center',
                    alignItems: 'center',
                  },
                  relateAnimatedStyle,
                ]}
              >
                <AnimatedLottieView
                  autoPlay
                  cacheComposition={false}
                  source={require('@lottie/meme-swipe/relate.json')}
                  style={styles.lottie}
                />
                <StyledText style={styles.buttonTitle} variant={'b2-m'}>
                  Relate
                </StyledText>
              </Animated.View>
              <Animated.View
                entering={SlideInRight.duration(500)}
                exiting={SlideOutRight.duration(300)}
              >
                <View style={styles.menuOptionsWrapper}>
                  <View style={styles.menuSideOptions}>
                    <Animated.View style={styles.rightOptionsWrapper}>
                      <AnimatedLottieView
                        autoPlay
                        cacheComposition={false}
                        source={require('@lottie/meme-swipe/wow.json')}
                        style={styles.lottie}
                      />
                      <StyledText style={styles.buttonTitle} variant={'b2-m'}>
                        Cringe
                      </StyledText>
                    </Animated.View>
                    <Animated.View style={styles.rightOptionsWrapper}>
                      <AnimatedLottieView
                        autoPlay
                        cacheComposition={false}
                        source={require('@lottie/meme-swipe/lol.json')}
                        style={styles.lottie}
                      />
                      <StyledText style={styles.buttonTitle} variant={'b2-m'}>
                        Meh
                      </StyledText>
                    </Animated.View>
                  </View>
                  <View
                    style={{
                      width: dimensions[1],
                    }}
                  >
                    <GradientOverlay
                      colors={['#009A5A', '#78D2AC']}
                      locations={[0, 1]}
                    >
                      <View />
                    </GradientOverlay>
                  </View>
                </View>
              </Animated.View>
            </View>
            <FastImage
              resizeMode="contain"
              source={require('@images/meme-swipe-screen/arch.webp')}
              style={{
                width: '100%',
                height: 140,
                position: 'absolute',
                bottom: 90,
              }}
            />
          </View>
        </View>
      </Show>
      <View style={styles.actionBar}>
        <View style={styles.actionButtons}>
          <Animated.View style={buttonAnimatedStyle}>
            <Pressable style={styles.buttonWrapper} onPress={onMehPress}>
              <AnimatedLottieView
                autoPlay
                cacheComposition={false}
                loop={false}
                source={require('@lottie/meme-swipe/meh.json')}
                style={styles.lottie}
              />
            </Pressable>
          </Animated.View>
          <Pressable
            style={styles.buttonWrapper}
            onPress={() => {
              setShowMenuOptions(!showMenuOptions);
            }}
          >
            <MenuHorizontalIcon color={colors.red} size={dimensions[8]} />
          </Pressable>
          <Animated.View style={buttonAnimatedStyle}>
            <Pressable style={styles.buttonWrapper} onPress={onLolPress}>
              <AnimatedLottieView
                autoPlay
                cacheComposition={false}
                loop={false}
                source={require('@lottie/meme-swipe/lol.json')}
                style={styles.lottie}
              />
            </Pressable>
          </Animated.View>
        </View>
      </View>
    </View>
  );
};

export default MemeActionButtons;
