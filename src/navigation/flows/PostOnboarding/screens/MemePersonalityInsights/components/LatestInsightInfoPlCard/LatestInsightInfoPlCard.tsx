import { AnalyticsManager, EventEnum } from '@managers';
import {
  ArrowIcon,
  BottomSheetRef,
  Divider,
  PlusIcon,
  ShareIcon,
  Show,
  StyledText,
} from '@components';
import { LatestInsightAddToProfileProps, Props } from './types';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { Modal, Platform, Pressable, View } from 'react-native';
import ViewShot, { captureRef } from 'react-native-view-shot';
import {
  useFetchMyProfileMemeInsightsQuery,
  useInsightShareUrlMutation,
  useOracleCuratedForYouQuery,
  usePaginatedMemeInsightsQuery,
} from '@hooks';
import { useMemo, useRef, useState } from 'react';

import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import PersonalityInsightsMainCard from '../PersonalityInsightsMainCard';
import PersonalityInsightsShareSheet from '../PersonalityInsightsShareSheet';
import SwipeMemesToRevealView from '../SwipeMemesToRevealView';
import { colors } from '@foundation';
import styles from './styles';
import { uploadImageToS3 } from '@api';

const FIXED_HEIGHT = 44;

const LatestInsightInfoPlCard = ({
  onTapOpenInsightHome,
  onTapViewPersonality,
  onTapAddToProfile,
}: Props) => {
  const { data: insights } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const feedbackInsighId = primitiveStorage.getNumber(
    MetaInfoStorageKeys.LastFeedbackInsightId
  );

  const { data: curatedForYou } = useOracleCuratedForYouQuery({});
  const matchmakerInsight = curatedForYou?.matchmakerInsight;
  const selectedInsight = useMemo(() => {
    const allInsights =
      insights?.pages?.flatMap((page) => page.insights.all) ?? [];
    if (allInsights.length === 0) return matchmakerInsight ?? null;
    const [first, second] = allInsights;
    const isNotRelatable = first.status === 'NOT_RELATABLE';
    const noFeedback = !feedbackInsighId || first.id !== feedbackInsighId;
    if (isNotRelatable && noFeedback && second !== undefined) {
      return second;
    }
    return first;
  }, [insights, feedbackInsighId, matchmakerInsight]);

  const haveFeedback =
    selectedInsight != null &&
    feedbackInsighId &&
    selectedInsight.id === feedbackInsighId;

  const eventSend = (section: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Insight card',
      properties: {
        section,
      },
    });
  };

  const onTapFeedback = () => {
    eventSend('Feedback”');
  };

  const onTapSwipeMemesToReveal = () => {
    eventSend('Locked');
    onTapOpenInsightHome();
  };

  if (haveFeedback) {
    return (
      <View style={styles.headerWrap}>
        <StyledText style={styles.title} variant="h4">
          Your Schmooze personality
        </StyledText>
        <Pressable onPress={onTapFeedback}>
          <View style={styles.feedbackStateWrapper}>
            <AnimatedLottieView
              autoPlay
              loop
              cacheComposition={false}
              source={require('@assets/lottie/personality-insights/pi_without_bg.json')}
              speed={1}
              style={styles.emptyStateLottie}
            />
            <StyledText style={styles.feedbackInfoText} variant="b2-m">
              We have shared your feedback with Schmooze AI. Keep swiping to
              improve the prediction about personality 💁🏻
            </StyledText>
          </View>
        </Pressable>
      </View>
    );
  }
  if (selectedInsight) {
    return (
      <LatestInsightAddToProfileCard
        insight={selectedInsight}
        onTapAddToProfile={onTapAddToProfile}
        onTapViewPersonality={onTapViewPersonality}
      />
    );
  }
  return (
    <View style={styles.headerWrap}>
      <StyledText style={styles.title} variant="h4">
        Your Schmooze personality
      </StyledText>
      <SwipeMemesToRevealView
        onTapSwipeMemesToReveal={onTapSwipeMemesToReveal}
      />
    </View>
  );
};

export default LatestInsightInfoPlCard;

const LatestInsightAddToProfileCard = ({
  insight,
  onTapViewPersonality,
  onTapAddToProfile,
}: LatestInsightAddToProfileProps) => {
  const [imageWidth, setImageWidth] = useState(0);
  const onImageLoad = (event) => {
    const { width, height } = event.nativeEvent;
    const calculatedWidth = (width / height) * FIXED_HEIGHT;
    setImageWidth(calculatedWidth);
  };

  const { data: myInsights = [] } = useFetchMyProfileMemeInsightsQuery({
    select: (data) => data.insights ?? [],
  });
  const isRelatable = insight?.status === 'RELATABLE';
  const isAddedInProfile = myInsights.some((pi) => pi.id === insight?.id);
  const isNotRelatable = insight?.status === 'NOT_RELATABLE';

  const shareInsightRef = useRef<ViewShot>(null);
  const timestamp = new Date().toISOString().replace(/[:.-]/g, '');
  const newFileName = `Schmooze_${timestamp}.png`;
  const [shareImageUrl, setShareImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const shareBottomSheetRef = useRef<BottomSheetRef>(null);
  const { mutate: shareUrlMutate } = useInsightShareUrlMutation({});

  const hideNewTag =
    primitiveStorage.getBoolean(MetaInfoStorageKeys.InsightOpened) ??
    isRelatable;

  const onPressShareInsight = async () => {
    if (insight.shareUrl) {
      setShareImageUrl(insight.shareUrl);
      shareBottomSheetRef.current?.present();
      return;
    }
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    captureRef(shareInsightRef, {
      format: 'png',
      quality: 0.8,
      result: 'tmpfile',
      ...(Platform.OS === 'android' && { pixelRatio: 2 }),
    }).then(
      async (uri) => {
        const formattedUri = `file://${uri}`;
        setShareImageUrl(formattedUri);
        const response = await uploadImageToS3({
          filePath: uri,
          type: 'SCHMOOZE_INSIGHTS',
          // mime: 'png',
        });
        shareUrlMutate({
          insightId: insight.id,
          shareUrl: response?.url ?? '',
        });
        setShareImageUrl(response?.url ?? '');
        setLoading(false);
        shareBottomSheetRef.current?.present();
      },
      (error) => {
        console.error('Snapshot failed:', error);
        setLoading(false);
      }
    );
  };

  const eventSend = (section: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Insight card',
      properties: {
        section,
      },
    });
  };

  const onAddToProfile = () => {
    if (isAddedInProfile) {
      eventSend('Share');
      onPressShareInsight();
    } else if (isRelatable) {
      eventSend('Add to profile');
      onTapAddToProfile();
    } else {
      eventSend('New');
      onTapViewPersonality();
    }
  };
  if (isNotRelatable) {
    return (
      <View style={styles.headerWrap}>
        <StyledText style={styles.title} variant="h4">
          Your Schmooze personality
        </StyledText>
        <Pressable
          style={styles.fallbackStateWrapper}
          onPress={() => eventSend('Fallback')}
        >
          <AnimatedLottieView
            autoPlay
            loop
            cacheComposition={false}
            source={require('@assets/lottie/personality-insights/pi_without_bg.json')}
            speed={1}
            style={styles.fallbackStateLottie}
          />
          <StyledText style={styles.feedbackInfoText} variant="b2-m">
            {`Swipe memes consciously to get your "Schmooze AI Personality"`}
          </StyledText>
        </Pressable>
      </View>
    );
  }

  return (
    <>
      <View style={styles.wrapper}>
        <LinearGradient
          colors={insight.gradient}
          style={styles.gradientHeaderBg}
        />
        <FastImage
          source={{ uri: insight.pattern, cache: 'immutable' }}
          style={styles.bgImage}
        />
        <View style={styles.titleWrap}>
          <StyledText style={styles.titleText} variant="h4">
            {`${
              isAddedInProfile
                ? 'Show off your personality'
                : isRelatable
                ? 'Show your personality to matches'
                : 'Is this really you?'
            }`}
          </StyledText>
          <Show when={!hideNewTag}>
            <View style={styles.newTag}>
              <StyledText style={styles.newText} variant="c1-m">
                New
              </StyledText>
            </View>
          </Show>
        </View>
        <View style={styles.insideWrap}>
          <Pressable style={styles.infoWrap} onPress={onTapViewPersonality}>
            <FastImage
              resizeMode="contain"
              source={{ uri: insight.graphic, cache: 'immutable' }}
              style={[
                styles.graphics,
                {
                  width: imageWidth,
                },
              ]}
              onLoad={onImageLoad}
            />

            <StyledText
              numberOfLines={2}
              style={styles.insightText}
              variant="b2-m"
            >
              {insight.insightText}
            </StyledText>
          </Pressable>
          <Divider color={colors.divider.dividerWhiteDiv} />
          <Pressable style={styles.buttonWrapper} onPress={onAddToProfile}>
            <Show
              when={isAddedInProfile}
              fallback={
                <Show
                  when={isRelatable}
                  fallback={
                    <>
                      <StyledText style={styles.buttonText}>
                        View personality
                      </StyledText>
                      <ArrowIcon color={colors.primary.yaleBlue} size={14} />
                    </>
                  }
                >
                  <>
                    <PlusIcon color={colors.primary.yaleBlue} size={18} />
                    <StyledText style={styles.buttonText}>
                      Add to profile
                    </StyledText>
                  </>
                </Show>
              }
            >
              <>
                <ShareIcon
                  color={colors.primary.yaleBlue}
                  size={16}
                  strokeWidth={2.2}
                />
                <StyledText style={styles.buttonText}>
                  Share with friends
                </StyledText>
              </>
            </Show>
          </Pressable>
        </View>
      </View>
      <ViewShot
        ref={shareInsightRef}
        options={{ format: 'png', quality: 1, fileName: newFileName }}
        style={styles.shareCardWrapper}
      >
        {isAddedInProfile ? (
          <PersonalityInsightsMainCard forShareInsightUI insight={insight} />
        ) : null}
      </ViewShot>
      <PersonalityInsightsShareSheet
        ref={shareBottomSheetRef}
        data={{
          insightId: insight.id,
          shareUrl: shareImageUrl,
        }}
        onSubmit={() => {}}
        onDismiss={() => {
          shareBottomSheetRef.current?.dismiss();
        }}
      />
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={loading}
      >
        <View style={styles.loaderWrap}>
          <View style={styles.loaderBg} />
          <AnimatedLottieView
            autoPlay
            cacheComposition
            loop
            source={require('@lottie/common/loader.json')}
            style={styles.loaderLottie}
          />
        </View>
      </Modal>
    </>
  );
};
