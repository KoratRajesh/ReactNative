import * as Reanimated from 'react-native-reanimated';

import { AnalyticsManager, EventEnum } from '@managers';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  Pressable,
  View,
} from 'react-native';
import {
  BottomSheet,
  BottomSheetRef,
  GradientText,
  HighlightedText,
  ShareUpsideIcon,
  Show,
  StyledText,
} from '@components';
import { FadeIn, FadeOut } from 'react-native-reanimated';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { Props, TooltipProps } from './types';
import { borderRadii, colors, dimensions } from '@foundation';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  useFetchMyProfileMemeInsightsQuery,
  useInsightAddtToProfileMutation,
  useInsightFeedbackMutation,
  useUserDetailsQuery,
} from '@hooks';

import AddToMyProfileButtons from '../AddToMyProfileButtons';
import AddToProfileGuideSheet from '../AddToProfileGuideSheet';
import FastImage from '@d11/react-native-fast-image';
import ItsMeOrNotButton from '../ItsMeOrNotButtons';
import { LinearGradient } from 'expo-linear-gradient';
import PIAccuracyFeedbackSheet from '../PIAccuracyFeedbackSheet';
import RemoveFromProfileButtons from '../RemoveFromProfileButtons';
import ShareFeedbackButtons from '../ShareFeedbackButtons';
import Tip from '@components/oasis/Tooltip/Tip';
import Toast from 'react-native-toast-message';
import { convertBase100ToHex } from '@utils';
import styles from './styles';

const BUTTONS_HEIGHT = 64;
const FIXED_HEIGHT = 100;

/* eslint-disable react-hooks/rules-of-hooks */
const PersonalityInsightsMainCard = ({
  onTapShareButton,
  forShareInsightUI,
  showAnimation = false,
  onTapRemove,
  onTapAddMore,
  insight,
  showInfoIcon = false,
}: Props) => {
  if (!insight) return null;
  const addToProfileGuideSheetRef = useRef<BottomSheetRef>(null);
  const piAccuracyFeedbackSheetRef = useRef<BottomSheetRef>(null);
  const { data: user } = useUserDetailsQuery();
  const { mutateAsync } = useInsightFeedbackMutation({
    onSuccess: () => {
      setShowAddToMyProfile(true);
    },
  });
  const { mutate } = useInsightFeedbackMutation({});

  const { data: myInsights = [] } = useFetchMyProfileMemeInsightsQuery({
    select: (data) => data.insights ?? [],
  });
  const { mutateAsync: addCardInProfile } = useInsightAddtToProfileMutation({
    onSuccess: () => onSuccess(),
  });

  const onSuccess = () => {
    Toast.show({
      type: 'successToast',
      text1: `Successfully added to your profile. Want to check it out?`,
    });
  };

  const [showAddToMyProfile, setShowAddToMyProfile] = useState(
    insight?.status === 'RELATABLE'
  );
  const [showAddToToolTip, setShowAddToToolTip] = useState(false);
  // const [showAddToToolTip, setShowAddToToolTip] = useState(
  //   !(
  //     primitiveStorage.getBoolean(MetaInfoStorageKeys.ShouldHidePiProfileTip) ??
  //     false
  //   )
  // );
  // const [isAddedInProfile, setIsAddedInProfile] = useState(false);
  const isAddedInProfile = myInsights.some((pi) => pi.id === insight.id);
  const [showShareFeedback, setShowShareFeedback] = useState(
    insight?.status === 'NOT_RELATABLE'
  );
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
    primitiveStorage.set(MetaInfoStorageKeys.ShouldHidePiProfileTip, true);
    setShowAddToToolTip(false);
    setTimeout(() => {
      addToProfileGuideSheetRef.current?.present();
    }, 0);
  };

  const onTapAddToProfile = () => {
    // primitiveStorage.set(MetaInfoStorageKeys.ShouldHidePiProfileTip, true);
    setShowAddToToolTip(false);
    // setTimeout(() => {
    //   addToProfileGuideSheetRef.current?.present();
    // }, 50);
    // setIsAddedInProfile(true);
    if (myInsights.length > 9) {
      if (onTapAddMore) onTapAddMore();
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeInsightCard,
        eventName: 'Add to profile',
        properties: {
          promptId: insight.promptId,
        },
      });
      const updatedInsights = [...myInsights, insight];
      addCardInProfile({ myInsights: updatedInsights });
    }
    // if (onTapShareButton) onTapShareButton(insight);
  };

  const onTapNotMe = () => {
    mutateAsync({ insightId: insight.id, interactionStatus: 'NOT_RELATABLE' });
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeInsightCard,
      eventName: 'Not relatable',
      properties: {
        promptId: insight.promptId,
      },
    });
    setShowShareFeedback(true);
  };
  const onTapThatsMe = () => {
    mutateAsync({ insightId: insight.id, interactionStatus: 'RELATABLE' });
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeInsightCard,
      eventName: 'Relatable',
      properties: {
        promptId: insight.promptId,
      },
    });
    startRotation();
    // setTimeout(() => {
    //   setShowAddToMyProfile(true);
    if (showInfoIcon) setShowAddToToolTip(true);
    // }, 500);
  };

  const onSubmitFeedback = (feedback: string) => {
    mutate({
      insightId: insight.id,
      interactionStatus: 'NOT_RELATABLE',
      feedbackText: feedback,
    });
    piAccuracyFeedbackSheetRef.current?.dismiss();
    primitiveStorage.set(MetaInfoStorageKeys.LastFeedbackInsightId, insight.id);
    Toast.show({
      type: 'successToast',
      text1: `Feedback submitted! Thank you for helping us understand.`,
    });
  };

  const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);

  const rotation = useRef(new Animated.Value(0)).current;
  const startRotation = () => {
    Animated.timing(rotation, {
      toValue: 1, // Rotate to 24deg
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      rotation.setValue(0);
      setShowAddToMyProfile(true);
      // setShowAddToToolTip(true);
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
    const calculatedWidth = (width / height) * FIXED_HEIGHT;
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
    new Animated.Value(showAnimation ? 0 : BUTTONS_HEIGHT)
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

  const onTapHastag = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeInsightCard,
      eventName: 'Tag clicked',
      properties: {
        promptId: insight.promptId,
      },
    });
  };

  return (
    <View style={forShareInsightUI ? styles.shareWrapper : styles.wrapper}>
      <LinearGradient
        colors={insight.gradient}
        style={forShareInsightUI ? styles.shareCard : styles.card}
        onLayout={onCardLayout}
      >
        <FastImage
          source={{ uri: insight.pattern, cache: 'immutable' }}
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
              {forShareInsightUI
                ? `MY SCHMOOZE PERSONALITY`
                : `YOUR SCHMOOZE PERSONALITY`}
            </GradientText>
            <Show when={!forShareInsightUI}>
              <Pressable
                style={styles.shareButton}
                onPress={() => {
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.MemeInsightCard,
                    eventName: 'Inside share icon',
                    properties: {
                      promptId: insight.promptId,
                    },
                  });
                  if (onTapShareButton) onTapShareButton(insight);
                }}
              >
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
          <View style={styles.infoWrap}>
            <AnimatedFastImage
              resizeMode="contain"
              source={{ uri: insight.graphic, cache: 'immutable' }}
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
              exactMatch
              backgroundColor={colors.common.black + convertBase100ToHex(80)}
              color={colors.background.tidalGreen}
              coloredWords={insight.highlightWords}
              normalColor={colors.common.white}
              text={insight.insightText}
            />
          </View>
        </Animated.View>
        <Show
          when={!forShareInsightUI}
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
                  Curated by Schmooze based on my meme swipes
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
            <View style={styles.bottomInfo}>
              <StyledText style={styles.suggestionTextWrap}>
                <StyledText style={styles.bullet} variant="c1">
                  ✦
                </StyledText>{' '}
                <StyledText style={styles.suggestionText} variant="b2-ri">
                  Created by Schmooze, designed JUST for you!
                </StyledText>
              </StyledText>
              <Show when={insight.isMothersDayInsight ?? false}>
                <Pressable
                  style={styles.motherDayTagWrap}
                  onPress={onTapHastag}
                >
                  <StyledText style={styles.motherDayTagText} variant="c1">
                    #MothersDaySpecial
                  </StyledText>
                </Pressable>
              </Show>
            </View>
          </Animated.View>
        </Show>
      </LinearGradient>
      <Show
        when={!forShareInsightUI}
        fallback={
          <View
            style={{
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent:
                insight.isMothersDayInsight ?? false
                  ? 'space-between'
                  : 'flex-end',
              paddingHorizontal: dimensions[4],
              paddingVertical: dimensions[2],
            }}
          >
            <Show when={insight.isMothersDayInsight ?? false}>
              <StyledText
                style={{ color: colors.typography.onyx }}
                variant="c1-m"
              >
                #MothersDaySpecial
              </StyledText>
            </Show>
            <FastImage
              source={require('@images/UGCFlow/ribben-logo.webp')}
              style={{ aspectRatio: 4.8, height: dimensions[5] }}
            />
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
                showInfoIcon={showInfoIcon}
                showShareFeedback={showShareFeedback}
                onTapAddToProfile={onTapAddToProfile}
                onTapInfo={onTapInfo}
                onTapNotMe={onTapNotMe}
                onTapRemove={onTapRemove}
                onTapShareFeedback={onTapShareFeedback}
                onTapThatsMe={onTapThatsMe}
              />
            </View>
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
  onTapRemove,
  onTapAddToProfile,
  onTapInfo,
  onTapShareFeedback,
  onTapNotMe,
  onTapThatsMe,
  showInfoIcon,
}) => {
  const skipNextAnimation = useRef(
    showAddToMyProfile || showShareFeedback || isAddedInProfile
  );
  const opacity = useRef(new Animated.Value(skipNextAnimation ? 1 : 0)).current;
  const scale = useRef(new Animated.Value(skipNextAnimation ? 1 : 0.9)).current;
  useEffect(() => {
    if (showAddToMyProfile || showShareFeedback || isAddedInProfile) {
      opacity.setValue(1);
      scale.setValue(1);
      skipNextAnimation.current = false;
      return;
    }
    opacity.setValue(0);
    scale.setValue(0.9);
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
      {isAddedInProfile ? (
        <RemoveFromProfileButtons onTapRemove={onTapRemove} />
      ) : showShareFeedback ? (
        <ShareFeedbackButtons onTapShareFeedback={onTapShareFeedback} />
      ) : showAddToMyProfile ? (
        <AddToMyProfileButtons
          showInfoIcon={showInfoIcon}
          onTapAddToProfile={onTapAddToProfile}
          onTapInfo={onTapInfo}
        />
      ) : (
        <ItsMeOrNotButton onTapNotMe={onTapNotMe} onTapThatsMe={onTapThatsMe} />
      )}
    </Animated.View>
  );
};
