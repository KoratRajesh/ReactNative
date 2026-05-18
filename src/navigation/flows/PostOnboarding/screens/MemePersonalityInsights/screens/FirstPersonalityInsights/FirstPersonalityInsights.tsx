import * as Haptics from 'expo-haptics';

import { uploadImageToS3 } from '@api';
import { MemeInsight } from '@api/v2/meme-insights/types';
import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  FaqIcon,
  ScreenFrame,
  ShareIcon,
  Show,
  StyledText,
} from '@components';
import Tip from '@components/oasis/Tooltip/Tip';
import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import {
  useFetchMyProfileMemeInsightsQuery,
  useInsightAddtToProfileMutation,
  useInsightShareUrlMutation,
  usePaginatedMemeInsightsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { convertBase100ToHex } from '@utils';
import LottieView from 'lottie-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Platform, Pressable, View, ViewStyle } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import ViewShot, { captureRef } from 'react-native-view-shot';
import { LoaderModal } from '../../../Home/components';
import {
  AddInsightInProfileModal,
  PersonalityInsightsMainCard,
  WhatIsItBottomSheet,
} from '../../components';
import PersonalityInsightsShareSheet from '../../components/PersonalityInsightsShareSheet';
import styles from './styles';
import { Props } from './types';

const FirstPersonalityInsights = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyle: ViewStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };
  const shareInsightRef = useRef<ViewShot>(null);
  const whatIsItSheetRef = useRef<BottomSheetRef>(null);
  const [loading, setLoading] = useState(false);

  const loaderRef = useRef<LottieView>(null);
  const [showTip, setShowTip] = useState(false);

  const { mutate: shareUrlMutate } = useInsightShareUrlMutation({});
  const insightDataRef = useRef<MemeInsight | null>(null);

  const { data: myInsights = [] } = useFetchMyProfileMemeInsightsQuery({
    select: (data) => data.insights ?? [],
  });
  const { mutateAsync: addRemoveInsight } = useInsightAddtToProfileMutation({});

  const { data: insights } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const allInsights =
    insights?.pages?.flatMap((page) => page.insights.all) ?? [];

  const [shareImageUrl, setShareImageUrl] = useState('');
  const shareBottomSheetRef = useRef<BottomSheetRef>(null);
  const [selectedInsight, setSelectedInsight] = useState<MemeInsight>(
    allInsights[0]
  );

  const [showContent, setShowContent] = useState(false);
  const [showFooterHeader, setShowFooterHeader] = useState(false);
  const [showAddInsightModal, setShowAddInsightModal] = useState(false);

  useEffect(() => {
    const contentTimeout = setTimeout(() => setShowContent(true), 500);
    const footerTimeout = setTimeout(() => setShowFooterHeader(true), 4000);

    return () => {
      clearTimeout(contentTimeout);
      clearTimeout(footerTimeout);
    };
  }, []);

  const onTapAddInsight = useCallback(() => {
    setShowAddInsightModal(true);
  }, []);

  const lastPage = useMemo(
    () =>
      insights?.pages?.length
        ? insights.pages[insights.pages.length - 1]
        : undefined,
    [insights?.pages]
  );

  const commonMixpanelProperties = useMemo(
    () => ({
      source: 'First Personality Insights',
      no_of_insights: allInsights.length,
      is_empty_state: 'no',
      remaining_swipe_count: lastPage?.remainingSwipeCount ?? 0,
      first_insight_generated:
        lastPage?.firstInsightGenerated ?? false ? 'yes' : 'no',
    }),
    [
      allInsights.length,
      lastPage?.firstInsightGenerated,
      lastPage?.remainingSwipeCount,
    ]
  );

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
          ...commonMixpanelProperties,
          ...(properties ?? {}),
        },
      });
    },
    [commonMixpanelProperties]
  );

  const onPressAddInsight = useCallback(
    async (insight: MemeInsight) => {
      setShowAddInsightModal(false);
      logEvent(EventEnum.MemeInsightCard, 'Add to profile', {
        promptId: insight.promptId,
      });
      const updatedInsights = [...myInsights, insight];
      await addRemoveInsight({ myInsights: updatedInsights });
      Toast.show({
        type: 'successToast',
        text1: `Successfully added to your profile. Want to check it out?`,
      });
    },
    [addRemoveInsight, logEvent, myInsights]
  );

  const closeButtonHandler = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.goBack();
  };

  const quesionButtonHandler = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    whatIsItSheetRef.current?.present();
    logEvent(EventEnum.MemeInsightFTUE, 'Info icon');
  };

  const onTapShareWithFriends = (insight: MemeInsight) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    console.log('insight selected', insight);
    setSelectedInsight(insight);
    insightDataRef.current = insight;
    setTimeout(() => {
      onPressShareInsight();
    }, 1000);
    // navigation.goBack();
  };

  const onPressShareInsight = async () => {
    if (selectedInsight?.shareUrl) {
      setShareImageUrl(selectedInsight.shareUrl);
      shareBottomSheetRef.current?.present();
      return;
    }
    setLoading(true);
    loaderRef.current?.play();
    await new Promise((resolve) => setTimeout(resolve, 2000));
    captureRef(shareInsightRef, {
      format: 'png',
      quality: 0.8,
      result: 'tmpfile',
      ...(Platform.OS === 'android' && { pixelRatio: 2 }),
    }).then(
      async (uri) => {
        console.log('Image saved to:', uri);
        const formattedUri = `file://${uri}`;
        setShareImageUrl(formattedUri);
        const response = await uploadImageToS3({
          filePath: uri,
          type: 'SCHMOOZE_INSIGHTS',
          // mime: 'png',
        });
        shareUrlMutate({
          insightId: insightDataRef.current?.id,
          shareUrl: response?.url ?? '',
        });
        console.log(response);
        setShareImageUrl(response?.url ?? '');
        if (insightDataRef.current)
          insightDataRef.current = {
            ...insightDataRef.current,
            shareUrl: response?.url ?? '',
          };
        setSelectedInsight((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            shareUrl: response?.url ?? '',
          };
        });
        setLoading(false);
        shareBottomSheetRef.current?.present();
      },
      (error) => {
        console.error('Snapshot failed:', error);
      }
    );
  };

  useEffect(() => {
    const timeout1 = setTimeout(() => {
      setShowTip(true);
    }, 8000);
    const timeout2 = setTimeout(() => {
      setShowTip(false);
    }, 13000);
    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, []);

  const timestamp = new Date().toISOString().replace(/[:.-]/g, '');
  const newFileName = `Schmooze_${timestamp}.png`;
  const scale = useSharedValue(0.75);
  useEffect(() => {
    if (showContent) {
      scale.value = withTiming(1, { duration: 400 });
    }
  }, [scale, showContent]);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const onTapRemove = (insightID: number) => {
    logEvent(EventEnum.MemeInsightCard, 'Remove from profile', {
      promptId: allInsights.length > 0 ? allInsights[0].promptId : 1,
    });
    onTapRemoveInsite(insightID);
  };

  const onTapRemoveInsite = useCallback(
    async (insightId: number) => {
      try {
        const updatedInsights = myInsights.filter(
          (insight) => insight.id !== insightId
        );
        await addRemoveInsight({ myInsights: updatedInsights });
      } catch (error) {
        console.error('Error removing insight:', error);
      }
    },
    [myInsights, addRemoveInsight]
  );

  const onPressShareOutsideCard = () => {
    logEvent(EventEnum.MemeInsightFTUE, 'Share outside card');
    onTapShareWithFriends(allInsights[0]);
  };

  return (
    <ScreenFrame>
      <FastImage
        source={require('@images/meme-personality-insights/pi_screen_bg.webp')}
        style={styles.bgImage}
      />
      <View style={styles.wrapper}>
        {showContent ? (
          <Animated.View
            entering={FadeIn.duration(800)}
            style={[styles.wrapper, animatedStyle]}
          >
            <View style={styles.cardWrapper}>
              <PersonalityInsightsMainCard
                showAnimation
                showInfoIcon
                eventProperties={commonMixpanelProperties}
                insight={allInsights[0]}
                onTapRemove={() => onTapRemove(allInsights[0]?.id)}
                onTapShareButton={onTapShareWithFriends}
                onThatsMeSuccess={onTapAddInsight}
              />
            </View>
          </Animated.View>
        ) : null}

        {/* for Share Insights Card  */}
        <ViewShot
          ref={shareInsightRef}
          options={{ format: 'png', quality: 1, fileName: newFileName }}
          style={styles.shareCardWrapper}
        >
          <PersonalityInsightsMainCard
            forShareInsightUI
            insight={allInsights[0]}
          />
        </ViewShot>

        {showFooterHeader ? (
          <Animated.View
            entering={FadeInDown.duration(600)}
            style={[styles.footer, buttonWrapperStyle]}
          >
            <View style={styles.divider} />
            <Pressable
              style={styles.shareButton}
              onPress={onPressShareOutsideCard}
            >
              <ShareIcon
                color={colors.typography.tDisabled}
                size={dimensions[4]}
                strokeWidth={2}
              />
              <StyledText style={styles.shareButtonText} variant="b1-m">
                Share with friends
              </StyledText>
            </Pressable>
          </Animated.View>
        ) : null}
      </View>
      {showFooterHeader ? (
        <Animated.View
          entering={FadeInUp.duration(600)}
          style={[styles.headerWrap, wrapperStyle]}
        >
          <View style={styles.headerButtons}>
            <Pressable style={styles.closeButton} onPress={closeButtonHandler}>
              <CrossIcon color={colors.background.white} size={dimensions[4]} />
            </Pressable>
            <Pressable
              style={styles.closeButton}
              onPress={quesionButtonHandler}
            >
              <FaqIcon size={dimensions[4]} />
            </Pressable>
            <Show when={showTip}>
              <WhatIsThisTooltip />
            </Show>
          </View>
        </Animated.View>
      ) : null}
      <BottomSheet ref={whatIsItSheetRef}>
        <WhatIsItBottomSheet />
      </BottomSheet>
      <PersonalityInsightsShareSheet
        ref={shareBottomSheetRef}
        data={{
          insightId: insightDataRef.current?.id ?? -1,
          shareUrl: shareImageUrl,
        }}
        onDismiss={() => {
          shareBottomSheetRef.current?.dismiss();
        }}
        onSubmit={() => {
          // shareBottomSheetRef.current?.dismiss();
        }}
      />
      <Modal transparent visible={loading}>
        <LoaderModal ref={loaderRef} />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showAddInsightModal}
      >
        {!!allInsights?.length && (
          <AddInsightInProfileModal
            from={'FTUE'}
            gradient={allInsights[0]?.gradient}
            graphic={allInsights[0]?.graphic}
            insightText={allInsights[0]?.insightText}
            onClose={() => setShowAddInsightModal(false)}
            onTapAdd={() => onPressAddInsight(allInsights[0])}
          />
        )}
      </Modal>
    </ScreenFrame>
  );
};

const WhatIsThisTooltip = () => {
  return (
    <Animated.View
      entering={FadeIn.duration(500)}
      exiting={FadeOut.duration(150)}
      style={styles.tooltipWrapper}
    >
      <View style={styles.tipWrapper}>
        <Tip color={colors.common.white + convertBase100ToHex(14)} size={8} />
      </View>
      <View style={styles.toolTipTextWrapper}>
        <StyledText style={styles.tooltipText} variant="b2-m">
          What is this?
        </StyledText>
      </View>
    </Animated.View>
  );
};

export default FirstPersonalityInsights;
