import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import AvatarRow from '../../AvatarRow';
import LockedAvatar from '../../LockedAvatar';
import { StyledText } from '@components';

import styles from './styles';

import type { ProgressBarProps, Props } from './types';

const FirstLockedMatchesState = ({ percentComplete, profileList }: Props) => {
  const firstMatchUrl =
    profileList.length > 0 ? profileList[0].profilePicUrl : undefined;
  const secondMatchUrl =
    profileList.length > 1 ? profileList[1].profilePicUrl : undefined;

  return (
    <>
      <View style={styles.contentWrapper}>
        <StyledText variant="b2-m">Swipe memes & unlock matchrecs</StyledText>
        <View style={styles.progressBarWrapper}>
          <ProgressBar progress={percentComplete} />
          <StyledText variant="c1-m">💗</StyledText>
        </View>
      </View>
      <AvatarRow
        firstAvatar={<LockedAvatar imageUrl={firstMatchUrl} />}
        secondAvatar={<LockedAvatar imageUrl={secondMatchUrl} />}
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
