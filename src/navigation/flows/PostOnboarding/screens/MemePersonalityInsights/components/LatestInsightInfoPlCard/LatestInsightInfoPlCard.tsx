import { Pressable, View } from 'react-native';
import {
  ArrowIcon,
  Divider,
  PlusIcon,
  ShareIcon,
  Show,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import {
  useFetchMyProfileMemeInsightsQuery,
  usePaginatedMemeInsightsQuery,
} from '@hooks';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { useMemo, useState } from 'react';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';
import SwipeMemesToRevealView from '../SwipeMemesToRevealView';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { LatestInsightAddToProfileProps, Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const FIXED_HEIGHT = 44;

const LatestInsightInfoPlCard = ({
  onTapOpenInsightHome,
  onTapViewPersonality,
  onTapAddToProfile,
  onTapShareInsight,
}: Props) => {
  const { data: insights } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const feedbackInsighId = primitiveStorage.getNumber(
    MetaInfoStorageKeys.LastFeedbackInsightId
  );
  const selectedInsight = useMemo(() => {
    const allInsights =
      insights?.pages?.flatMap((page) => page.insights.all) ?? [];
    return allInsights.length > 0 ? allInsights[0] : null;
  }, [insights]);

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
    );
  }
  if (selectedInsight) {
    return (
      <LatestInsightAddToProfileCard
        insight={selectedInsight}
        onTapAddToProfile={onTapAddToProfile}
        onTapShareInsight={onTapShareInsight}
        onTapViewPersonality={onTapViewPersonality}
      />
    );
  }
  return (
    <SwipeMemesToRevealView onTapSwipeMemesToReveal={onTapSwipeMemesToReveal} />
  );
};

export default LatestInsightInfoPlCard;

const LatestInsightAddToProfileCard = ({
  insight,
  onTapViewPersonality,
  onTapAddToProfile,
  onTapShareInsight,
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
      onTapShareInsight();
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
    );
  }

  return (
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
        <Show when={!isRelatable}>
          <View style={styles.newTag}>
            <StyledText style={styles.newText} variant="c1-m">
              New
            </StyledText>
          </View>
        </Show>
      </View>
      <View style={styles.insideWrap}>
        <View style={styles.infoWrap}>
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
        </View>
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
  );
};

//event  section: Fallback
