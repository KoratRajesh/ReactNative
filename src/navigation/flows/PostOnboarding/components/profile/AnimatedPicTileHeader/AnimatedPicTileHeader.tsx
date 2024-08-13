import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import FastImage from 'react-native-fast-image';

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
import { colors } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';

const duration = 500;
const horizontalMargin = 16;

const charPerLine = 32;

const AnimatedPicTileHeader = ({
  compliment,
  isSuperliked,
  name,
  variant,
}: Props) => {
  const isComplimented = useMemo(() => !!compliment, [compliment]);
  const estimatedHeight = useMemo(() => {
    if (!isComplimented || !compliment?.message) return 0;

    const lines = Math.ceil(compliment.message.length / charPerLine);
    return Math.min(160, 100 + (lines - 1) * 15);
  }, [compliment?.message, isComplimented]);

  const topSectionHeight = useSharedValue(0);
  const topSectionBottomMargin = useSharedValue(0);
  const topSectionOpacity = useSharedValue(0);
  const topSectionHorizontalMargin = useSharedValue(horizontalMargin);

  const [isDividerVisible, setIsDividerVisible] = useState(false);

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
  }, [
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
  }, [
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

  useEffect(() => {
    if (!isComplimented) return;
    setTimeout(() => {
      expandHeader();
    }, 200);
    if (setOnScrollDragFn) {
      setOnScrollDragFn({
        collapseHeader,
        expandHeader,
      });
    }
  }, [collapseHeader, expandHeader, isComplimented, setOnScrollDragFn]);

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

  return (
    <>
      <Animated.View style={animatedMarginStyles}>
        <Pressable
          style={[styles.actionWrapper, borderStyle]}
          onPress={onPress}
        >
          <FastImage source={rootElementData.icon} style={styles.actionIcon} />
          <StyledText variant="h4">{rootElementData.text}</StyledText>
        </Pressable>
        <Show when={isComplimented}>
          <>
            <View style={styles.divider}>
              <Divider color={colors.divider.dividerWhiteDiv} />
            </View>
            <Animated.View
              style={[styles.complimentView, borderStyle, animatedStyle]}
            >
              <ComplimentCard compliment={compliment!} />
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
