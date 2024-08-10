import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import FastImage from 'react-native-fast-image';

import { StyledText } from '@components';

import styles from './styles';
import { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import { colors } from '@foundation';
import { Props } from './types';

const AnimatedPicTileHeader = ({ compliment, isSuperliked }: Props) => {
  const topSectionHeight = useSharedValue(0);
  const topSectionBottomMargin = useSharedValue(0);
  const topSectionOpacity = useSharedValue(0);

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

  useEffect(() => {
    // Start the animation after 1 second
    setTimeout(() => {
      topSectionHeight.value = withTiming(200, { duration: 1000 }); // Expand to 200px over 1 second
      topSectionBottomMargin.value = withTiming(20, { duration: 1000 });
      topSectionOpacity.value = withTiming(1, { duration: 1000 });
    }, 1000);
  }, [topSectionBottomMargin, topSectionHeight, topSectionOpacity]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: topSectionOpacity.value,
      marginHorizontal: 16,
      backgroundColor: colors.red,
      height: topSectionHeight.value,
      marginBottom: topSectionBottomMargin.value,
    };
  });

  return (
    <View>
      <View style={styles.actionWrapper}>
        <FastImage source={rootElementData.icon} style={styles.actionIcon} />
        <StyledText variant="h4">{rootElementData.text}</StyledText>
      </View>
      <Animated.View style={animatedStyle} />
    </View>
  );
};

export default AnimatedPicTileHeader;
