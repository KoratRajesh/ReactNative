import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import Avatar from '../../Avatar';
import AvatarRow from '../../AvatarRow';
import { StyledText } from '@components';

import styles from './styles';

import type { ProgressBarProps, Props } from './types';

const FirstLockedMatchesState = ({
  percentComplete,
  profilePicList,
}: Props) => {
  const firstMatchUrl =
    profilePicList.length > 0 ? profilePicList[0] : undefined;
  const secondMatchUrl =
    profilePicList.length > 1 ? profilePicList[1] : undefined;

  return (
    <>
      <View style={styles.contentWrapper}>
        <StyledText variant="b2-m">
          Swipe to see first compatible profile
        </StyledText>
        <View style={styles.progressBarWrapper}>
          <ProgressBar progress={percentComplete} />
          <StyledText variant="c1-m">💗</StyledText>
        </View>
      </View>
      <AvatarRow
        firstAvatar={<Avatar isBlurred imageUrl={firstMatchUrl} />}
        secondAvatar={<Avatar isBlurred imageUrl={secondMatchUrl} />}
      />
    </>
  );
};

const ProgressBar = ({ progress }: ProgressBarProps) => {
  const progressAnimation = useSharedValue(0);
  useEffect(() => {
    progressAnimation.value = withSpring(Math.min(progress, 100), {
      damping: 15,
    });
  }, [progress, progressAnimation]);

  const progressBarStyle = useAnimatedStyle(() => {
    return {
      opacity: progressAnimation.value === 0 ? 0 : 1,
      width: `${progressAnimation.value}%`,
    };
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.emptyBar} />
      <Animated.View style={[styles.bar, progressBarStyle]} />
    </View>
  );
};

export default FirstLockedMatchesState;
