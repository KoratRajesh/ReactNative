import { useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import FastImage from 'react-native-fast-image';
import AnimatedLottieView from 'lottie-react-native';

import {
  BottomSheet,
  BottomSheetRef,
  Divider,
  Show,
  StyledText,
} from '@components';

import { ScrollHandlerProviderSetterContext } from '@navigation/flows/PostOnboarding/providers/ScrollHandlerProvider/ScrollHandlerProvider';
import { ComplimentCard } from '../PendingMatchCard/components';

import styles from './styles';
import { Props } from './types';
import { useHeaderAnimation, useIconAnimation } from './hooks';

import { colors } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { useAppAssets } from '@hooks';

const duration = 500;
const horizontalMargin = 16;

const charPerLine = 32;

const AnimatedPicTileHeader = ({
  compliment,
  isSuperliked,
  name,
  variant,
}: Props) => {
  const { data: lotties } = useAppAssets({ select: (data) => data.lotties });

  const lottieUri = useMemo(() => {
    if (!lotties) return '';
    if (variant === 'green') {
      return lotties['green-shimmer'];
    } else {
      return lotties['yellow-shimmer'];
    }
  }, [lotties, variant]);

  const isComplimented = useMemo(() => !!compliment, [compliment]);
  const estimatedHeight = useMemo(() => {
    if (!isComplimented || !compliment?.message) return 0;

    const lines = Math.ceil(compliment.message.length / charPerLine);
    return Math.min(160, 120 + (lines - 1) * 15);
  }, [compliment?.message, isComplimented]);

  const lottieRef = useRef<AnimatedLottieView>(null);

  const topSectionHeight = useSharedValue(0);
  const topSectionBottomMargin = useSharedValue(0);
  const topSectionOpacity = useSharedValue(0);
  const topSectionHorizontalMargin = useSharedValue(horizontalMargin);
  const contentOpacity = useSharedValue(0);
  const iconScale = useSharedValue(1);

  const [isDividerVisible, setIsDividerVisible] = useState(false);
  const [lottieCount, setLottieCount] = useState(0);

  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const setOnScrollDragFn = useContext(ScrollHandlerProviderSetterContext);

  const rootElementData = useMemo(() => {
    if (isSuperliked) {
      return {
        icon: require('@images/user-profile/SuperlikeCircle.webp'),
        text: 'Supervibed you',
      };
    } else if (compliment) {
      return {
        icon: require('@images/user-profile/ThunderCircle.webp'),
        text: 'Sent a compliment',
      };
    } else {
      return {
        icon: require('@images/common/schmooze.webp'),
        text: 'Schmoozed you',
      };
    }
  }, [compliment, isSuperliked]);

  const expandHeader = useCallback(() => {
    if (topSectionHeight.value) return;
    setIsDividerVisible(true);
    topSectionHeight.value = withTiming(estimatedHeight, { duration });
    topSectionBottomMargin.value = withTiming(20, { duration });
    topSectionOpacity.value = withTiming(1, { duration });
    topSectionHorizontalMargin.value = withTiming(0, { duration });
    contentOpacity.value = withTiming(1, { duration: duration * 3 });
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
    if (topSectionHeight.value) {
      AnalyticsManager.logEvent({
        eventName: 'Collapse Compliment Card',
        eventType: EventEnum.MatchRecCard,
        properties: { action: 'touch' },
      });
      collapseHeader();
    } else {
      AnalyticsManager.logEvent({
        eventName: 'Expand Compliment Card',
        eventType: EventEnum.MatchRecCard,
        properties: { action: 'touch' },
      });
      expandHeader();
    }
  }, [collapseHeader, expandHeader, isComplimented, topSectionHeight.value]);

  const onPress = useCallback(() => {
    if (isComplimented) {
      toggleHeader();
    } else {
      if (bottomSheetRef.current) {
        bottomSheetRef.current.present();
      }
    }
  }, [isComplimented, toggleHeader]);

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

  const onAnimationFinish = useCallback(() => {
    if (lottieCount == 1) return;
    setLottieCount((count) => count + 1);
    lottieRef.current?.play();
  }, [lottieCount]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: topSectionOpacity.value,
      height: topSectionHeight.value,
      backgroundColor:
        variant === 'green'
          ? colors.greenShades.matchRecCard
          : colors.common.white,
      marginBottom: topSectionBottomMargin.value,
    };
  });

  const animatedMarginStyles = useAnimatedStyle(() => {
    return {
      marginHorizontal: topSectionHorizontalMargin.value,
    };
  });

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
    <>
      <Animated.View style={animatedMarginStyles}>
        <Pressable
          style={[styles.actionWrapper, borderStyle]}
          onPress={onPress}
        >
          <Show when={!isComplimented}>
            <AnimatedLottieView
              ref={lottieRef}
              autoPlay
              loop={false}
              resizeMode="cover"
              source={{ uri: lottieUri }}
              speed={0.75}
              style={styles.lottie}
              onAnimationFinish={onAnimationFinish}
            />
          </Show>
          <Animated.View style={[iconScaleStyle, styles.innerActionRow]}>
            <FastImage
              resizeMode="contain"
              source={rootElementData.icon}
              style={styles.actionIcon}
            />
            <StyledText
              variant="h4"
              style={{
                color:
                  variant === 'green'
                    ? colors.greenShades.gShadesGreen_3
                    : colors.primary.yaleBlue,
              }}
            >
              {rootElementData.text}
            </StyledText>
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
      </Animated.View>
      <BottomSheet ref={bottomSheetRef}>
        <View style={styles.bottomSheetContent}>
          <FastImage
            style={styles.schmoozedYouBadge}
            source={
              isSuperliked
                ? require('@images/match-recommendation-screen/GreenSupervibe.webp')
                : require('@images/match-recommendation-screen/schmoozeBadge.webp')
            }
          />
          <View style={styles.bottomSheetTextWrapper}>
            <StyledText style={styles.bottomSheetDescription} variant="b1-m">
              {name} {isSuperliked ? 'Supervibed' : `Schmozed`} you. Schmooze
              them back to connect instantly.
            </StyledText>
          </View>
        </View>
      </BottomSheet>
    </>
  );
};

export default AnimatedPicTileHeader;
