import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import FastImage from 'react-native-fast-image';

import { StyledText } from '@components';

import styles from './styles';
import { useCallback, useContext, useEffect, useMemo } from 'react';
import { Pressable } from 'react-native';
import { colors } from '@foundation';
import { Props } from './types';
import { ScrollHandlerProviderSetterContext } from '@navigation/flows/PostOnboarding/providers/ScrollHandlerProvider/ScrollHandlerProvider';
import { ComplimentCard } from '../PendingMatchCard/components';

const duration = 500;

const AnimatedPicTileHeader = ({ compliment, isSuperliked }: Props) => {
  const topSectionHeight = useSharedValue(0);
  const topSectionBottomMargin = useSharedValue(0);
  const topSectionOpacity = useSharedValue(0);
  const topSectionHorizontalMargin = useSharedValue(16);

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
    if (topSectionHeight.value) {
      collapseHeader();
    } else {
      expandHeader();
    }
  }, [collapseHeader, expandHeader, topSectionHeight.value]);

  useEffect(() => {
    setTimeout(() => {
      expandHeader();
    }, 200);
    if (setOnScrollDragFn) {
      setOnScrollDragFn({
        collapseHeader,
        expandHeader,
      });
    }
  }, [collapseHeader, expandHeader, setOnScrollDragFn]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: topSectionOpacity.value,
      backgroundColor: colors.greenShades.matchRecCard,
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
    <Animated.View style={animatedMarginStyles}>
      <Pressable style={styles.actionWrapper} onPress={toggleHeader}>
        <FastImage source={rootElementData.icon} style={styles.actionIcon} />
        <StyledText variant="h4">{rootElementData.text}</StyledText>
      </Pressable>
      <Animated.View style={animatedStyle}>
        <ComplimentCard compliment={compliment!} />
      </Animated.View>
    </Animated.View>
  );
};

export default AnimatedPicTileHeader;
