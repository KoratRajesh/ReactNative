import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import FastImage from 'react-native-fast-image';

import { BottomSheet, BottomSheetRef, Show, StyledText } from '@components';

import styles from './styles';
import { useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { Pressable, View } from 'react-native';
import { Props } from './types';
import { ScrollHandlerProviderSetterContext } from '@navigation/flows/PostOnboarding/providers/ScrollHandlerProvider/ScrollHandlerProvider';
import { ComplimentCard } from '../PendingMatchCard/components';

const duration = 500;

const AnimatedPicTileHeader = ({
  compliment,
  isSuperliked,
  name,
  variant,
}: Props) => {
  const isComplimented = useMemo(() => !!compliment, [compliment]);

  const topSectionHeight = useSharedValue(0);
  const topSectionBottomMargin = useSharedValue(0);
  const topSectionOpacity = useSharedValue(0);
  const topSectionHorizontalMargin = useSharedValue(16);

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
        text: 'Complimented you',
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
    topSectionHeight.value = withTiming(160, { duration });
    topSectionBottomMargin.value = withTiming(20, { duration });
    topSectionOpacity.value = withTiming(1, { duration });
    topSectionHorizontalMargin.value = withTiming(0, { duration });
  }, [
    topSectionBottomMargin,
    topSectionHeight,
    topSectionHorizontalMargin,
    topSectionOpacity,
  ]);

  const collapseHeader = useCallback(() => {
    if (!topSectionHeight.value) return;
    topSectionHeight.value = withTiming(0, { duration });
    topSectionBottomMargin.value = withTiming(0, { duration });
    topSectionOpacity.value = withTiming(0, { duration });
    topSectionHorizontalMargin.value = withTiming(16, { duration });
  }, [
    topSectionBottomMargin,
    topSectionHeight,
    topSectionHorizontalMargin,
    topSectionOpacity,
  ]);

  const toggleHeader = useCallback(() => {
    if (!isComplimented) return;
    if (topSectionHeight.value) {
      collapseHeader();
    } else {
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
      marginBottom: topSectionBottomMargin.value,
    };
  });

  const animatedMarginStyles = useAnimatedStyle(() => {
    return {
      marginHorizontal: topSectionHorizontalMargin.value,
    };
  });

  return (
    <>
      <Animated.View style={animatedMarginStyles}>
        <Pressable
          style={[
            styles.actionWrapper,
            variant === 'blue'
              ? styles.actionWrapperBlue
              : styles.actionWrapperGreen,
          ]}
          onPress={onPress}
        >
          <FastImage source={rootElementData.icon} style={styles.actionIcon} />
          <StyledText variant="h4">{rootElementData.text}</StyledText>
        </Pressable>
        <Show when={isComplimented}>
          <Animated.View style={animatedStyle}>
            <ComplimentCard compliment={compliment!} />
          </Animated.View>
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
