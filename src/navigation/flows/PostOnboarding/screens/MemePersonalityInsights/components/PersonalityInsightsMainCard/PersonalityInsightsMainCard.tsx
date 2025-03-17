import {
  Animated,
  Easing,
  LayoutChangeEvent,
  Pressable,
  View,
} from 'react-native';
import styles from './styles';
import {
  BottomSheet,
  BottomSheetRef,
  GradientText,
  HighlightedText,
  OutlinedText,
  ShareUpsideIcon,
  Show,
  StyledText,
} from '@components';
import ItsMeOrNotButton from '../ItsMeOrNotButtons';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Props, TooltipProps } from './types';
import { useCallback, useEffect, useRef, useState } from 'react';
import AnimatedLottieView from 'lottie-react-native';
import AddToProfileGuideSheet from '../AddToProfileGuideSheet';
import PIAccuracyFeedbackSheet from '../PIAccuracyFeedbackSheet';
import { useUserDetailsQuery } from '@hooks';
import Toast from 'react-native-toast-message';
import AddToMyProfileButtons from '../AddToMyProfileButtons';
import Tip from '@components/oasis/Tooltip/Tip';
import * as Reanimated from 'react-native-reanimated';
import { FadeIn, FadeOut } from 'react-native-reanimated';
import ShareFeedbackButtons from '../ShareFeedbackButtons';
import * as Haptics from 'expo-haptics';

const BUTTONS_HEIGHT = 64;
const gradientColors = ['#475A4E', '#2F3B41'];

const PersonalityInsightsMainCard = ({
  onTapShareButton,
  forShareInsiteUI,
  showAnimation = false,
}: Props) => {
  const addToProfileGuideSheetRef = useRef<BottomSheetRef>(null);
  const piAccuracyFeedbackSheetRef = useRef<BottomSheetRef>(null);
  const { data: user } = useUserDetailsQuery();
  const raysLottieRef = useRef<AnimatedLottieView>(null);
  const [showAddToMyProfile, setShowAddToMyProfile] = useState(false);
  const [showAddToToolTip, setShowAddToToolTip] = useState(false);
  const [isAddedInProfile, setIsAddedInProfile] = useState(false);
  const [showShareFeedback, setShowShareFeedback] = useState(false);

  const [cardLayout, setCardLayout] = useState({ height: 0, y: 0 });
  const onCardLayout = (event: LayoutChangeEvent) => {
    const { height, y } = event.nativeEvent.layout;
    setCardLayout({ height, y });
  };

  const onTapClose = () => {
    addToProfileGuideSheetRef.current?.dismiss();
  };

  const onTapShareFeedback = () => {
    piAccuracyFeedbackSheetRef.current?.present();
  };

  const onTapInfo = () => {
    setShowAddToToolTip(false);
    setTimeout(() => {
      addToProfileGuideSheetRef.current?.present();
    }, 0);
  };

  const onTapAddToProfile = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeout(() => {
      addToProfileGuideSheetRef.current?.present();
    }, 50);
    setIsAddedInProfile(true);
  };

  const onTapNotMe = () => {
    setShowShareFeedback(true);
  };
  const onTapThatsMe = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    startRotation();
    // setTimeout(() => {
    //   setShowAddToMyProfile(true);
    //   setShowAddToToolTip(true);
    // }, 500);
  };

  const onSubmitFeedback = () => {
    piAccuracyFeedbackSheetRef.current?.dismiss();
    Toast.show({
      type: 'successToast',
      text1: `Feedback submitted! Thanks for helping us understand.`,
    });
  };

  const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);
  //Rotate animation
  const rotation = useRef(new Animated.Value(0)).current;

  const startRotation = () => {
    raysLottieRef.current?.play();
    Animated.timing(rotation, {
      toValue: 1, // Rotate to 24deg
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      rotation.setValue(0);
      setShowAddToMyProfile(true);
      setShowAddToToolTip(true);
    });
    // Animated.sequence([
    //   Animated.timing(rotation, {
    //     toValue: 1,
    //     duration: 200,
    //     useNativeDriver: true,
    //   }),
    //   Animated.timing(rotation, {
    //     toValue: 0,
    //     duration: 200,
    //     useNativeDriver: true,
    //   }),
    // ]).start(() => {
    //   setShowAddToMyProfile(true);
    //   setShowAddToToolTip(true);
    // });
  };

  const rotateInterpolate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '24deg'],
  });

  const [imageWidth, setImageWidth] = useState(0);
  const onImageLoad = (event) => {
    const { width, height } = event.nativeEvent;
    const calculatedWidth = (width / height) * 100;
    setImageWidth(calculatedWidth);
  };

  const runAnimation = useCallback(
    (animatedValues: Animated.Value[], toValue: number, duration: number) => {
      return Animated.parallel(
        animatedValues.map((value) =>
          Animated.timing(value, {
            toValue,
            duration,
            useNativeDriver: true,
          })
        )
      );
    },
    []
  );
  const opacityTitle = useRef(
    new Animated.Value(showAnimation ? 0 : 1)
  ).current;
  const opacityCuratedTitle = useRef(
    new Animated.Value(showAnimation ? 0 : 1)
  ).current;
  const translateInfo = useRef(
    new Animated.Value(showAnimation ? -30 : 0)
  ).current;
  const opacityInfo = useRef(new Animated.Value(showAnimation ? 0 : 1)).current;
  const animatedHeight = useRef(
    new Animated.Value(showAnimation ? 0 : 1)
  ).current;
  const [showButtons, setShowButtons] = useState(showAnimation ? false : true);

  useEffect(() => {
    if (!showAnimation) return;
    const startAnimations = () => {
      runAnimation([translateInfo], 0, 600).start();
      runAnimation([opacityTitle], 1, 600).start();
      runAnimation([opacityCuratedTitle, opacityInfo], 1, 800).start();
    };
    const showButtonsAnimation = () => {
      Animated.timing(animatedHeight, {
        toValue: BUTTONS_HEIGHT,
        duration: 600,
        useNativeDriver: false, // Needed for height animation
      }).start(() => setShowButtons(true));
    };
    const timeout1 = setTimeout(startAnimations, 600);
    const timeout2 = setTimeout(showButtonsAnimation, 1400);
    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, [
    showAnimation,
    runAnimation,
    translateInfo,
    opacityTitle,
    opacityCuratedTitle,
    opacityInfo,
    animatedHeight,
  ]);

  return (
    <View style={forShareInsiteUI ? styles.shareWrapper : styles.wrapper}>
      <LinearGradient
        colors={gradientColors}
        style={forShareInsiteUI ? styles.shareCard : styles.card}
        onLayout={onCardLayout}
      >
        <FastImage
          source={require('@images/meme-personality-insights/p2.webp')}
          style={styles.bgImage}
        />
        <Animated.View
          style={{
            opacity: opacityTitle,
            zIndex: 1,
          }}
        >
          <View style={styles.headerTitleWrap}>
            <GradientText
              gradientColors={['#E1F5A2', '#8DCFA3']}
              style={styles.gradientText}
            >
              {forShareInsiteUI
                ? `MY PERSONALITY INSIGHTS`
                : `YOUR PERSONALITY INSIGHTS`}
            </GradientText>
            <Show when={!forShareInsiteUI}>
              <Pressable style={styles.shareButton} onPress={onTapShareButton}>
                <ShareUpsideIcon
                  color={colors.typography.tDisabled}
                  size={dimensions[3.5]}
                />
              </Pressable>
            </Show>
          </View>
        </Animated.View>
        <Animated.View
          style={{
            transform: [{ translateY: translateInfo }],
            opacity: opacityInfo,
            zIndex: 1,
          }}
        >
          <AnimatedLottieView
            ref={raysLottieRef}
            cacheComposition={false}
            loop={false}
            source={require('@assets/lottie/personality-insights/rays.json')}
            speed={1.5}
            style={styles.rayLottie}
          />
          <View style={styles.infoWrap}>
            <AnimatedFastImage
              resizeMode="contain"
              source={require('@images/meme-personality-insights/g3.webp')}
              style={[
                styles.graphics,
                {
                  width: imageWidth,
                  transform: [{ rotate: rotateInterpolate }],
                },
              ]}
              onLoad={onImageLoad}
            />
            <HighlightedText
              backgroundColor={colors.common.black + convertBase100ToHex(80)}
              color={colors.background.tidalGreen}
              coloredWords={['bookstore']}
              normalColor={colors.common.white}
              text={`You can get lost among shelves of a where stories come alive. You can get lost among the shelves of a  where stories come alive. You can get lost among the shelves of a bookstore.`}
            />
          </View>
        </Animated.View>
        <Show
          when={!forShareInsiteUI}
          fallback={
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Show when={!!user?.userMedia}>
                <FastImage
                  resizeMode="cover"
                  source={{ uri: user?.userMedia?.[0]?.photoUrl ?? '' }}
                  style={{
                    height: 28,
                    width: 28,
                    borderRadius: borderRadii.full,
                  }}
                />
              </Show>
              <View>
                <StyledText
                  style={{ color: colors.common.white }}
                  variant="b2-m"
                >
                  {user?.firstName}
                </StyledText>
                <StyledText
                  style={{ color: colors.typography.tDisabled }}
                  variant="c2-m"
                >
                  Curated by Schmooze based on your meme swipes
                </StyledText>
              </View>
            </View>
          }
        >
          <Animated.View
            style={{
              opacity: opacityCuratedTitle,
              zIndex: 1,
            }}
          >
            <StyledText style={styles.suggestionTextWrap}>
              <StyledText style={styles.bullet} variant="c1">
                ✦
              </StyledText>{' '}
              <StyledText style={styles.suggestionText} variant="b2-ri">
                Created by Schmooze, designed for you!
              </StyledText>
            </StyledText>
          </Animated.View>
        </Show>
      </LinearGradient>
      <Show
        when={!forShareInsiteUI}
        fallback={
          <View
            style={{
              paddingHorizontal: 16,
              paddingVertical: 8,
              gap: 4,
              flexDirection: 'row',
              justifyContent: 'flex-end',
            }}
          >
            <FastImage
              resizeMode="contain"
              source={require('@images/meme-personality-insights/flying_doge.webp')}
              style={{ height: 20, width: 20 }}
            />
            <OutlinedText variant="b2-m">SCHMOOZE </OutlinedText>
          </View>
        }
      >
        <Animated.View
          style={[
            styles.buttonContainer,
            {
              height: animatedHeight,
              top: -dimensions[5],
            },
          ]}
        >
          <Show when={showButtons}>
            <View style={styles.buttonInsideWrap}>
              <AnimatedSwitcher
                isAddedInProfile={isAddedInProfile}
                showAddToMyProfile={showAddToMyProfile}
                showShareFeedback={showShareFeedback}
                onTapAddToProfile={onTapAddToProfile}
                onTapInfo={onTapInfo}
                onTapNotMe={onTapNotMe}
                onTapShareFeedback={onTapShareFeedback}
                onTapThatsMe={onTapThatsMe}
              />
            </View>
            {/* <View style={styles.buttonInsideWrap}>
              <Show
                when={showAddToMyProfile || showShareFeedback}
                fallback={
                  <ItsMeOrNotButton
                    onTapNotMe={onTapNotMe}
                    onTapThatsMe={onTapThatsMe}
                  />
                }
              >
                <Show
                  when={showAddToMyProfile}
                  fallback={
                    <ShareFeedbackButtons
                      onTapShareFeedback={onTapShareFeedback}
                    />
                  }
                >
                  <AddToMyProfileButtons
                    isAdded={isAddedInProfile}
                    onTapAddToProfile={onTapAddToProfile}
                    onTapInfo={onTapInfo}
                  />
                </Show>
              </Show>
            </View> */}
          </Show>
        </Animated.View>
      </Show>
      <Show when={showAddToToolTip}>
        <ThisWilllookTooltip top={cardLayout.height + cardLayout.y + 64} />
      </Show>
      <BottomSheet ref={addToProfileGuideSheetRef}>
        <AddToProfileGuideSheet onTapClose={onTapClose} />
      </BottomSheet>
      <BottomSheet ref={piAccuracyFeedbackSheetRef}>
        <PIAccuracyFeedbackSheet
          isLoading={false}
          onSubmit={onSubmitFeedback}
        />
      </BottomSheet>
    </View>
  );
};

export default PersonalityInsightsMainCard;

const ThisWilllookTooltip = ({ top }: TooltipProps) => {
  const RAnimated = Reanimated.default;
  return (
    <RAnimated.View
      entering={FadeIn.duration(500)}
      exiting={FadeOut.duration(150)}
      style={[styles.tooltipWrapper, { top, right: 4 }]}
    >
      <View style={styles.tipWrapper}>
        <Tip color={colors.common.white + convertBase100ToHex(14)} size={8} />
      </View>
      <View style={styles.toolTipTextWrapper}>
        <StyledText style={styles.tooltipText} variant="b2-m">
          Tap to see how this will look on your profile
        </StyledText>
      </View>
    </RAnimated.View>
  );
};

const AnimatedSwitcher = ({
  showAddToMyProfile,
  showShareFeedback,
  isAddedInProfile,
  onTapAddToProfile,
  onTapInfo,
  onTapShareFeedback,
  onTapNotMe,
  onTapThatsMe,
}) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    opacity.setValue(0);
    scale.setValue(0.8);
    Animated.sequence([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 6,
        tension: 20,
        useNativeDriver: true,
      }),
    ]).start();
  }, [showAddToMyProfile, showShareFeedback, isAddedInProfile, opacity, scale]);

  return (
    <Animated.View style={{ opacity, transform: [{ scale }] }}>
      {showAddToMyProfile ? (
        <AddToMyProfileButtons
          isAdded={isAddedInProfile}
          onTapAddToProfile={onTapAddToProfile}
          onTapInfo={onTapInfo}
        />
      ) : showShareFeedback ? (
        <ShareFeedbackButtons onTapShareFeedback={onTapShareFeedback} />
      ) : (
        <ItsMeOrNotButton onTapNotMe={onTapNotMe} onTapThatsMe={onTapThatsMe} />
      )}
    </Animated.View>
  );
};
