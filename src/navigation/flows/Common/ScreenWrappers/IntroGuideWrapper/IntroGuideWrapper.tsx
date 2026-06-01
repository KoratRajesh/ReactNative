import { PlayIcon, ScreenFrame, TopNavIconButton } from '@components';
import StyledText from '@components/oasis/StyledText';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { memo, useMemo, useRef, useState, useCallback, useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BackWithShaft from '@components/oasis/Icon/BackWithShaft';
import AnimatedLottieView from 'lottie-react-native';
import Animated, {
  FadeInUp,
  FadeInDown,
  FadeIn,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { convertBase100ToHex } from '@utils';
import FastImage from '@d11/react-native-fast-image';
import { IntroOptionType } from '@navigation/flows/PostOnboarding/screens/IntroGuide/types';

export type Props = {
  flow: 'onboarding' | 'home';
  onPressClose?: () => void;
  onPressPlay: () => void;
  onPressOption: (type: IntroOptionType) => void;
};

const SCREEN_BG = [
  '#66666600',
  '#00000066',
  '#101010CC',
  '#000000',
  '#000000',
] as const;

const SCREEN_BG_LOCATIONS = [0, 0.24, 0.73, 0.87, 1] as const;

const GUIDE_ITEMS: { icon: IntroOptionType; label: string }[] = [
  { icon: 'swipe', label: 'Swipe Memes' },
  { icon: 'search', label: 'Search People' },
  { icon: 'matchmaker', label: 'Talk to Matchmaker' },
];

const guideItemIcon = {
  three: require('@images/intro-icons/three.webp'),
  swipe: require('@images/intro-icons/intro-swipe.webp'),
  search: require('@images/intro-icons/intro-ai-search.webp'),
  matchmaker: require('@images/intro-icons/intro-mm.webp'),
};

const IntroGuideWrapper = ({
  flow,
  onPressClose,
  onPressOption,
  onPressPlay,
}: Props) => {
  const isHome = flow === 'home';
  const lottieRef = useRef<AnimatedLottieView>(null);
  const { top, bottom } = useSafeAreaInsets();

  const wrapperStyles = useMemo<ViewStyle>(
    () => ({ paddingTop: Math.max(top, dimensions[12]) }),
    [top]
  );

  const bottomStyles = useMemo<ViewStyle>(
    () => ({ paddingBottom: Math.max(bottom, dimensions[8]) }),
    [bottom]
  );
  const [showGetStarted, setShowGetStarted] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      setShowGetStarted(true);
    }, 2700);
  }, []);

  const onAnimationFinish = useCallback(() => {
    // setShowGetStarted(true);
  }, []);

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <AnimatedLottieView
          ref={lottieRef}
          autoPlay
          cacheComposition={false}
          loop={false}
          resizeMode="cover"
          source={require('@lottie/intro-guide/gp_women_nb.json')}
          style={styles.lottie}
          onAnimationFinish={onAnimationFinish}
        />
        {showGetStarted ? (
          <>
            <Animated.View
              entering={FadeIn.duration(800)}
              style={styles.bgGradient}
            >
              <LinearGradient
                colors={SCREEN_BG}
                locations={SCREEN_BG_LOCATIONS}
                style={styles.bgGradient}
              />
            </Animated.View>

            {/* Top - Back Button */}
            {isHome ? (
              <View style={[styles.header, wrapperStyles]}>
                <Pressable style={styles.closeButton} onPress={onPressClose}>
                  <BackWithShaft
                    color={colors.common.white}
                    size={dimensions[4]}
                  />
                </Pressable>
              </View>
            ) : null}

            {/* Center - Info Content */}
            <Animated.View
              entering={FadeInUp.duration(600).delay(200)}
              style={styles.centerContent}
            >
              <FastImage
                resizeMode="contain"
                source={guideItemIcon.three}
                style={styles.threeIcon}
              />
              <StyledText style={styles.titleText} variant="h1">
                {'ways to discover\npeople in schmooze'}
              </StyledText>
              <View style={styles.guideItemsContainer}>
                {GUIDE_ITEMS.map((item) => (
                  <Pressable
                    key={item.label}
                    style={styles.guideItem}
                    onPress={() => onPressOption(item.icon)}
                  >
                    <FastImage
                      resizeMode="contain"
                      source={guideItemIcon[item.icon]}
                      style={styles.guideItemIcon}
                    />
                    <StyledText style={styles.guideItemLabel} variant="b-ultra">
                      {item.label}
                    </StyledText>
                  </Pressable>
                ))}
              </View>
            </Animated.View>

            {/* Bottom - Play Button */}
            <Animated.View
              entering={FadeInDown.duration(600).delay(400)}
              style={[styles.bottomContainer, bottomStyles]}
            >
              <TopNavIconButton
                hideBorder
                withBackground
                colorScheme="blue"
                size="xl"
                icon={
                  <PlayIcon
                    color={colors.background.tidalGreen}
                    size={dimensions[5]}
                  />
                }
                onPress={onPressPlay}
              />
            </Animated.View>
          </>
        ) : null}
      </View>
    </ScreenFrame>
  );
};

const styles = StyleSheet.create({
  bgGradient: StyleSheet.absoluteFillObject,
  bottomContainer: {
    alignItems: 'flex-end',
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[4],
  },
  centerContent: {
    alignItems: 'flex-start',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
  closeButton: {
    backgroundColor: colors.common.black + convertBase100ToHex(20),
    borderColor: colors.common.white + convertBase100ToHex(17),
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    padding: dimensions[2],
  },
  guideItem: {
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(32),
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[3],
    height: dimensions[18],
    paddingHorizontal: dimensions[4],
  },
  guideItemIcon: {
    height: 56,
    width: 60,
  },
  guideItemLabel: {
    color: colors.background.tidalGreen,
  },
  guideItemsContainer: {
    gap: dimensions[4],
    marginTop: dimensions[7],
    width: '100%',
  },
  header: {
    alignItems: 'flex-start',
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  lottie: StyleSheet.absoluteFillObject,
  threeIcon: {
    alignSelf: 'center',
    aspectRatio: 1,
    width: 100,
  },
  titleText: {
    color: colors.common.white,
    marginTop: dimensions[1],
    textAlign: 'center',
    width: '100%',
  },
  wrapper: {
    flex: 1,
  },
});

export default memo(IntroGuideWrapper);
