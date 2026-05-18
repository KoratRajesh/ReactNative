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
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useFetchMyProfileMemeInsightsQuery,
  useInsightAddtToProfileMutation,
  useInsightFeedbackMutation,
  useUserDetailsQuery,
} from '@hooks';

import AddToMyProfileButtons from '../AddToMyProfileButtons';
import AddToProfileGuideSheet from '../AddToProfileGuideSheet';
import FastImage, { OnLoadEvent } from '@d11/react-native-fast-image';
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
const FIXED_HEIGHT = 80;

const PersonalityInsightsMainCard = memo(
  ({
    onTapShareButton,
    forShareInsightUI,
    showAnimation = false,
    onTapRemove,
    onThatsMeSuccess,
    onTapAddMore,
    insight,
    showInfoIcon = false,
    eventProperties = {},
  }: Props) => {
    const addToProfileGuideSheetRef = useRef<BottomSheetRef>(null);
    const piAccuracyFeedbackSheetRef = useRef<BottomSheetRef>(null);
    const { data: user } = useUserDetailsQuery();

    const logEvent = useCallback(
      (
        eventType: EventEnum,
        eventName: string,
        properties?: Record<string, unknown>
      ) => {
        AnalyticsManager.logEvent({
          eventType: eventType,
          eventName: eventName,
          properties: {
            ...eventProperties,
            ...(properties ?? {}),
          },
        });
      },
      [eventProperties]
    );

    const { mutateAsync } = useInsightFeedbackMutation({
      onSuccess: () => {
        setTimeout(() => {
          setShowAddToMyProfile(true);
        }, 1000);
      },
    });
    const { mutate } = useInsightFeedbackMutation({});

    const { data: myInsights = [] } = useFetchMyProfileMemeInsightsQuery({
      select: (data) => data.insights ?? [],
    });
    const { mutateAsync: addCardInProfile } = useInsightAddtToProfileMutation({
      onSuccess: () => onSuccess(),
    });

    const onSuccess = useCallback(() => {
      Toast.show({
        type: 'successToast',
        text1: `Successfully added to your profile. Want to check it out?`,
      });
    }, []);

    const [showAddToMyProfile, setShowAddToMyProfile] = useState(
      insight?.status === 'RELATABLE'
    );
    const [showAddToToolTip, setShowAddToToolTip] = useState(false);

    const isAddedInProfile = useMemo(
      () => myInsights.some((pi) => pi.id === insight?.id),
      [myInsights, insight?.id]
    );
    const [showShareFeedback, setShowShareFeedback] = useState(
      insight?.status === 'NOT_RELATABLE'
    );

    const cardLayoutRef = useRef({ height: 0, y: 0 });
    const onCardLayout = useCallback((event: LayoutChangeEvent) => {
      const { height, y } = event.nativeEvent.layout;
      cardLayoutRef.current = { height, y };
    }, []);

    const onTapClose = useCallback(() => {
      addToProfileGuideSheetRef.current?.dismiss();
    }, []);

    const onTapShareFeedback = useCallback(() => {
      piAccuracyFeedbackSheetRef.current?.present();
    }, []);

    const onTapInfo = useCallback(() => {
      primitiveStorage.set(MetaInfoStorageKeys.ShouldHidePiProfileTip, true);
      setShowAddToToolTip(false);
      setTimeout(() => {
        addToProfileGuideSheetRef.current?.present();
      }, 0);
    }, []);

    const onTapAddToProfile = useCallback(() => {
      setShowAddToToolTip(false);
      logEvent(
        EventEnum.MemeInsightCard,
        myInsights.length > 9 ? 'Replace insight' : 'Add to profile',
        { promptId: insight.promptId }
      );
      if (myInsights.length > 9) {
        if (onTapAddMore) onTapAddMore();
      } else if (insight) {
        const updatedInsights = [...myInsights, insight];
        addCardInProfile({ myInsights: updatedInsights });
      }
    }, [logEvent, myInsights, insight, onTapAddMore, addCardInProfile]);

    const onTapNotMe = useCallback(() => {
      if (!insight) return;
      mutateAsync({
        insightId: insight.id,
        interactionStatus: 'NOT_RELATABLE',
      });
      logEvent(EventEnum.MemeInsightCard, 'Not relatable', {
        promptId: insight.promptId,
      });
      setShowShareFeedback(true);
    }, [insight, mutateAsync, logEvent]);

    const onTapThatsMe = useCallback(() => {
      if (!insight) return;
      mutateAsync({ insightId: insight.id, interactionStatus: 'RELATABLE' });
      logEvent(EventEnum.MemeInsightCard, 'Relatable', {
        promptId: insight.promptId,
        insight_type:
          insight.source === 'matchmaker' ? 'matchmaker' : 'meme_swipe',
      });
      if (onThatsMeSuccess) onThatsMeSuccess();
      if (showInfoIcon) setShowAddToToolTip(true);
    }, [insight, mutateAsync, logEvent, onThatsMeSuccess, showInfoIcon]);

    const onSubmitFeedback = useCallback(
      (feedback: string) => {
        if (!insight) return;
        mutate({
          insightId: insight.id,
          interactionStatus: 'NOT_RELATABLE',
          feedbackText: feedback,
        });
        piAccuracyFeedbackSheetRef.current?.dismiss();
        primitiveStorage.set(
          MetaInfoStorageKeys.LastFeedbackInsightId,
          insight.id
        );
        Toast.show({
          type: 'successToast',
          text1: `Feedback submitted! Thank you for helping us understand.`,
        });
      },
      [mutate, insight]
    );

    const [aspectRatio, setAspectRatio] = useState<number | undefined>(
      undefined
    );

    const onImageLoad = useCallback((event: OnLoadEvent) => {
      const { width, height } = event.nativeEvent;
      setAspectRatio(width / height);
    }, []);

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
    const opacityInfo = useRef(
      new Animated.Value(showAnimation ? 0 : 1)
    ).current;
    const animatedHeight = useRef(
      new Animated.Value(showAnimation ? 0 : BUTTONS_HEIGHT)
    ).current;
    const [showButtons, setShowButtons] = useState(
      showAnimation ? false : true
    );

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
          useNativeDriver: false,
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

    const onTapHastag = useCallback(() => {
      if (!insight) return;
      logEvent(EventEnum.MemeInsightCard, 'Tag clicked', {
        promptId: insight.promptId,
      });
    }, [insight, logEvent]);

    const gradientColors = useMemo(() => ['#E1F5A2', '#8DCFA3'], []);
    const cardGradientColors = useMemo(
      () => insight?.gradient || [],
      [insight?.gradient]
    );
    const graphicsStyle = useMemo(
      () => [styles.graphics, { height: FIXED_HEIGHT, aspectRatio }],
      [aspectRatio]
    );

    if (!insight) return null;

    return (
      <>
        <View style={forShareInsightUI ? styles.shareWrapper : styles.wrapper}>
          <LinearGradient
            colors={cardGradientColors}
            style={forShareInsightUI ? styles.shareCard : styles.card}
            onLayout={onCardLayout}
          >
            <FastImage
              source={{ uri: insight.pattern, cache: 'immutable' }}
              style={styles.bgImage}
            />
            <Animated.View style={{ opacity: opacityTitle, zIndex: 1 }}>
              <View style={styles.headerTitleWrap}>
                <GradientText
                  gradientColors={gradientColors}
                  style={styles.gradientText}
                  variant={forShareInsightUI ? 'h4' : 'b1-m'}
                >
                  {forShareInsightUI
                    ? insight.source === 'matchmaker'
                      ? `MY TYPE`
                      : `MY SCHMOOZE PERSONALITY`
                    : insight.source === 'matchmaker'
                    ? `YOUR TYPE`
                    : `YOUR SCHMOOZE PERSONALITY`}
                </GradientText>
                <Show when={!forShareInsightUI}>
                  <Pressable
                    style={styles.shareButton}
                    onPress={() => {
                      logEvent(EventEnum.MemeInsightCard, 'Inside share icon', {
                        promptId: insight.promptId,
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
                <FastImage
                  resizeMode="contain"
                  source={{ uri: insight.graphic, cache: 'immutable' }}
                  style={graphicsStyle}
                  onLoad={onImageLoad}
                />
                <HighlightedText
                  exactMatch
                  color={colors.background.tidalGreen}
                  coloredWords={insight.highlightWords}
                  normalColor={colors.common.white}
                  text={insight.insightText}
                  backgroundColor={
                    colors.common.black + convertBase100ToHex(80)
                  }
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
                      {insight.source === 'matchmaker'
                        ? 'Curated by Riya based on your conversation'
                        : 'Curated by Schmooze based on my meme swipes'}
                    </StyledText>
                  </View>
                </View>
              }
            >
              <Animated.View
                style={{ opacity: opacityCuratedTitle, zIndex: 1 }}
              >
                <View style={styles.bottomInfo}>
                  {insight.source === 'matchmaker' ? (
                    <View style={{ flexDirection: 'row', gap: 4 }}>
                      <FastImage
                        resizeMode="contain"
                        source={require('@images/chat-screen/dating-coach.webp')}
                        style={{ height: 14, aspectRatio: 1 }}
                      />
                      <StyledText style={styles.suggestionText} variant="c1-i">
                        Created by riya, designed just for you!
                      </StyledText>
                    </View>
                  ) : (
                    <StyledText style={styles.suggestionTextWrap}>
                      <StyledText style={styles.bullet} variant="c1">
                        ✦
                      </StyledText>{' '}
                      <StyledText style={styles.suggestionText} variant="c1-i">
                        Created by Schmooze, designed JUST for you!
                      </StyledText>
                    </StyledText>
                  )}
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
                { height: animatedHeight, top: -dimensions[5] },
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
          <Show when={!isAddedInProfile && showAddToToolTip}>
            <ThisWilllookTooltip
              top={cardLayoutRef.current.height + cardLayoutRef.current.y + 64}
            />
          </Show>
        </View>
        <BottomSheet ref={addToProfileGuideSheetRef}>
          <AddToProfileGuideSheet onTapClose={onTapClose} />
        </BottomSheet>
        <BottomSheet ref={piAccuracyFeedbackSheetRef}>
          <PIAccuracyFeedbackSheet
            isLoading={false}
            onSubmit={onSubmitFeedback}
          />
        </BottomSheet>
      </>
    );
  }
);

export default PersonalityInsightsMainCard;

const ThisWilllookTooltip = memo(({ top }: TooltipProps) => {
  const RAnimated = Reanimated.default;
  const tooltipWrapperStyle = useMemo(
    () => [styles.tooltipWrapper, { top, right: 4 }],
    [top]
  );
  const tipColor = useMemo(
    () => colors.common.white + convertBase100ToHex(14),
    []
  );

  return (
    <RAnimated.View
      entering={FadeIn.duration(500)}
      exiting={FadeOut.duration(150)}
      style={tooltipWrapperStyle}
    >
      <View style={styles.tipWrapper}>
        <Tip color={tipColor} size={8} />
      </View>
      <View style={styles.toolTipTextWrapper}>
        <StyledText style={styles.tooltipText} variant="b2-m">
          Tap to see how this will look on your profile
        </StyledText>
      </View>
    </RAnimated.View>
  );
});

interface AnimatedSwitcherProps {
  showAddToMyProfile: boolean;
  showShareFeedback: boolean;
  isAddedInProfile: boolean;
  onTapRemove?: () => void;
  onTapAddToProfile: () => void;
  onTapInfo: () => void;
  onTapShareFeedback: () => void;
  onTapNotMe: () => void;
  onTapThatsMe: () => void;
  showInfoIcon?: boolean;
}

const AnimatedSwitcher = memo(
  ({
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
  }: AnimatedSwitcherProps) => {
    const skipNextAnimation = useRef(
      showAddToMyProfile || showShareFeedback || isAddedInProfile
    );
    const opacity = useRef(
      new Animated.Value(skipNextAnimation.current ? 1 : 0)
    ).current;
    const scale = useRef(
      new Animated.Value(skipNextAnimation.current ? 1 : 0.9)
    ).current;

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
    }, [
      showAddToMyProfile,
      showShareFeedback,
      isAddedInProfile,
      opacity,
      scale,
    ]);

    const animatedStyle = useMemo(
      () => ({ opacity, transform: [{ scale }] }),
      [opacity, scale]
    );

    return (
      <Animated.View style={animatedStyle}>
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
          <ItsMeOrNotButton
            onTapNotMe={onTapNotMe}
            onTapThatsMe={onTapThatsMe}
          />
        )}
      </Animated.View>
    );
  }
);
