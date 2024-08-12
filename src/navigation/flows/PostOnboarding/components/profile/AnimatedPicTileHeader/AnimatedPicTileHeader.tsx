import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import FastImage from 'react-native-fast-image';

import { StyledText } from '@components';

import styles from './styles';
import { useCallback, useContext, useEffect, useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { colors } from '@foundation';
import { Props } from './types';
import { ScrollHandlerProviderSetterContext } from '@navigation/flows/PostOnboarding/providers/ScrollHandlerProvider/ScrollHandlerProvider';

const AnimatedPicTileHeader = ({ compliment, isSuperliked }: Props) => {
  const topSectionHeight = useSharedValue(0);
  const topSectionBottomMargin = useSharedValue(0);
  const topSectionOpacity = useSharedValue(0);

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
    topSectionHeight.value = withTiming(200, { duration: 1000 });
    topSectionBottomMargin.value = withTiming(20, { duration: 1000 });
    topSectionOpacity.value = withTiming(1, { duration: 1000 });
  }, [topSectionBottomMargin, topSectionHeight, topSectionOpacity]);

  const collapseHeader = useCallback(() => {
    if (!topSectionHeight.value) return;
    topSectionHeight.value = withTiming(0, { duration: 1000 });
    topSectionBottomMargin.value = withTiming(0, { duration: 1000 });
    topSectionOpacity.value = withTiming(0, { duration: 1000 });
  }, [topSectionBottomMargin, topSectionHeight, topSectionOpacity]);

  const toggleHeader = useCallback(() => {
    if (topSectionHeight.value) {
      collapseHeader();
    } else {
      expandHeader();
    }
  }, [collapseHeader, expandHeader, topSectionHeight.value]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      expandHeader();
    }, 1000);
    if (setOnScrollDragFn) {
      setOnScrollDragFn(() => collapseHeader);
    }
    return () => clearTimeout(timeout);
  }, [setOnScrollDragFn, collapseHeader, expandHeader]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: topSectionOpacity.value,
      marginHorizontal: 16,
      backgroundColor: colors.greenShades.matchRecCard,
      height: topSectionHeight.value,
      marginBottom: topSectionBottomMargin.value,
    };
  });

  return (
    <View>
      <Pressable style={styles.actionWrapper} onPress={toggleHeader}>
        <FastImage source={rootElementData.icon} style={styles.actionIcon} />
        <StyledText variant="h4">{rootElementData.text}</StyledText>
      </Pressable>
      <Animated.View style={animatedStyle} />
    </View>
  );
};

export default AnimatedPicTileHeader;
