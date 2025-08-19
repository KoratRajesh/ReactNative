import { useCallback, useContext, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import FastImage from '@d11/react-native-fast-image';

import { Divider, Show, StyledText } from '@components';

import { ScrollHandlerProviderSetterContext } from '@navigation/flows/PostOnboarding/providers/ScrollHandlerProvider/ScrollHandlerProvider';
import { ComplimentCard } from '../PendingMatchCard/components';
import AnimatedLottieView from 'lottie-react-native';
import styles from './styles';
import { Props } from './types';
import { useHeaderAnimation, useIconAnimation } from './hooks';

import { colors } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';

const duration = 500;
const horizontalMargin = 16;
const charPerLine = 32;
const animationConfig = {
  duration,
  easing: Easing.bezier(0.4, 0, 0.2, 1),
};
const AnimatedPicTileHeader = ({
  compliment,
  isSuperliked,
  name,
  variant,
  onPressHeader,
}: Props) => {
  const isComplimented = useMemo(() => !!compliment, [compliment]);
  const estimatedHeight = useMemo(() => {
    if (!isComplimented || !compliment?.message) return 0;
    const charCount = compliment.message.length;

    const minHeight =
      compliment.section === 'WATCHLIST' || compliment.section === 'ARTISTS'
        ? 100
        : 72;

    const lines = Math.ceil(charCount / charPerLine);
    return Math.max(minHeight, 28 + lines * 20);
    // return 160;
  }, [compliment?.message, compliment?.section, isComplimented]);

  const topSectionHeight = useSharedValue(0);
  const topSectionBottomMargin = useSharedValue(0);
  const topSectionOpacity = useSharedValue(0);
  const topSectionHorizontalMargin = useSharedValue(horizontalMargin);
  const contentOpacity = useSharedValue(0);
  const iconScale = useSharedValue(1);

  const [isDividerVisible, setIsDividerVisible] = useState(false);

  const setOnScrollDragFn = useContext(ScrollHandlerProviderSetterContext);

  const rootElementData = useMemo(() => {
    if (isSuperliked) {
      return {
        icon: require('@images/match-recommendation-screen/SuperlikeBlue.webp'),
        text: `${name} supervibed you!`,
        isLottie: false,
      };
    } else if (compliment) {
      return {
        icon: require('@images/match-recommendation-screen/blueThunder.webp'),
        text: `${name} complimented you!`,
        isLottie: false,
      };
    } else {
      return {
        icon: require('@assets/lottie/match-recommendation/sy-nudge.json'),
        text: `${name} schmoozed you!`,
        isLottie: true,
      };
    }
  }, [compliment, isSuperliked, name]);

  const expandHeader = useCallback(() => {
    if (topSectionHeight.value) return;
    setIsDividerVisible(true);
    topSectionHeight.value = withTiming(estimatedHeight, animationConfig);
    topSectionBottomMargin.value = withTiming(20, animationConfig);
    topSectionOpacity.value = withTiming(1, animationConfig);
    topSectionHorizontalMargin.value = withTiming(0, animationConfig);
    contentOpacity.value = withTiming(1, {
      duration: duration * 3,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    });
  }, [
    contentOpacity,
    estimatedHeight,
    topSectionBottomMargin,
    topSectionHeight,
    topSectionHorizontalMargin,
    topSectionOpacity,
  ]);

  const collapseHeader = useCallback(() => {
    if (!topSectionHeight.value) return;
    setIsDividerVisible(false);
    topSectionHeight.value = withTiming(0, { duration });
    topSectionBottomMargin.value = withTiming(0, { duration });
    topSectionOpacity.value = withTiming(0, { duration });
    topSectionHorizontalMargin.value = withTiming(horizontalMargin, {
      duration,
    });
    contentOpacity.value = withTiming(0, { duration: duration / 3 });
  }, [
    contentOpacity,
    topSectionBottomMargin,
    topSectionHeight,
    topSectionHorizontalMargin,
    topSectionOpacity,
  ]);
  const toggleHeader = useCallback(() => {
    if (!isComplimented) return;
    if (isDividerVisible) {
      runOnJS(setIsDividerVisible)(false);
      collapseHeader();
    } else {
      AnalyticsManager.logEvent({
        eventName: 'Expand Compliment Card',
        eventType: EventEnum.MatchRecCard,
        properties: { action: 'tap' },
      });
      expandHeader();
    }
  }, [collapseHeader, expandHeader, isComplimented, isDividerVisible]);

  const onPress = useCallback(() => {
    if (onPressHeader) {
      onPressHeader();
    }
    if (isComplimented) {
      toggleHeader();
    }
  }, [isComplimented, onPressHeader, toggleHeader]);

  const expandIcon = useCallback(() => {
    iconScale.value = withTiming(1.375, { duration });
  }, [iconScale]);

  const collapseIcon = useCallback(() => {
    iconScale.value = withTiming(1, { duration });
  }, [iconScale]);

  useHeaderAnimation(
    isComplimented,
    collapseHeader,
    expandHeader,
    setOnScrollDragFn,
    variant
  );

  useIconAnimation(isComplimented, expandIcon, collapseIcon);
  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: topSectionOpacity.value,
      height: topSectionHeight.value,
      backgroundColor:
        variant === 'green'
          ? colors.greenShades.matchRecCard
          : colors.common.white,
      marginBottom: topSectionBottomMargin.value,
      overflow: 'hidden',
    };
  }, [variant]);

  const borderStyle = useMemo(
    () =>
      variant === 'blue' ? styles.actionWrapperBlue : styles.actionWrapperGreen,
    [variant]
  );

  const iconScaleStyle = useAnimatedStyle(() => {
    return {
      transform: isComplimented ? undefined : [{ scale: iconScale.value }],
    };
  });

  return (
    <View>
      <Pressable
        style={[
          styles.actionWrapper,
          borderStyle,
          { borderBottomWidth: isDividerVisible ? 0 : 1.2 },
        ]}
        onPress={onPress}
      >
        <Animated.View style={[styles.innerActionRow, iconScaleStyle]}>
          <StyledText
            variant="b2-b"
            style={{
              color:
                variant === 'green'
                  ? colors.greenShades.gShadesGreen_3
                  : colors.primary.yaleBlue,
            }}
          >
            {rootElementData.text}
          </StyledText>
          <Show
            when={!rootElementData.isLottie}
            fallback={
              <AnimatedLottieView
                autoPlay
                loop
                source={rootElementData.icon}
                speed={0.65}
                style={styles.actionIcon}
              />
            }
          >
            <FastImage
              resizeMode="contain"
              source={rootElementData.icon}
              style={styles.actionIcon}
            />
          </Show>
        </Animated.View>
      </Pressable>
      <Show when={isComplimented}>
        <>
          <Show when={isDividerVisible}>
            <Divider
              color={
                variant === 'green'
                  ? colors.greenShades.greenDull2
                  : colors.divider.dividerWhiteDiv
              }
            />
          </Show>
          <Animated.View
            style={[styles.complimentView, borderStyle, animatedStyle]}
          >
            <ComplimentCard
              compliment={compliment!}
              contentOpacity={contentOpacity}
            />
          </Animated.View>
          <Show when={isDividerVisible}>
            <FastImage
              style={styles.heartDivider}
              source={
                variant === 'blue'
                  ? require('@images/match-recommendation-screen/heart-divider-blue.webp')
                  : require('@images/match-recommendation-screen/heart-divider-green.webp')
              }
            />
          </Show>
        </>
      </Show>
    </View>
  );
};

export default AnimatedPicTileHeader;
