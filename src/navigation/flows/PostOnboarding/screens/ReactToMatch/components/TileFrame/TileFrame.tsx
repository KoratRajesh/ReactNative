import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { dimensions } from '@foundation';

import MatchTile from '../MatchTile';
import SelfTile from '../SelfTile';

import styles from './styles';
import type { Props } from './types';

const TileFrame = ({
  matchId,
  matchPicUrl,
  navigateToMatchProfile,
  variant,
}: Props) => {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withSpring(1);
  }, [progress]);

  const firstTileStyle = useAnimatedStyle(() => {
    const rotation = interpolate(progress.value, [0, 1], [-15, -6.77]);
    return {
      opacity: progress.value,
      transform: [
        { rotate: `${rotation}deg` },
        {
          translateX: interpolate(
            progress.value,
            [0, 1],
            [-dimensions[10], dimensions[2.5]]
          ),
        },
      ],
      zIndex: 1,
    };
  });

  const secondTileStyle = useAnimatedStyle(() => {
    const rotation = interpolate(progress.value, [0, 1], [17, 8.21]);
    return {
      opacity: progress.value,
      transform: [
        { rotate: `${rotation}deg` },
        {
          translateX: interpolate(
            progress.value,
            [0, 1],
            [dimensions[10], -dimensions[2.5]]
          ),
        },
      ],
    };
  });

  return (
    <View style={styles.wrapper}>
      <Animated.View style={firstTileStyle}>
        <MatchTile
          matchId={matchId}
          navigateToMatchProfile={navigateToMatchProfile}
          profilePicUrl={matchPicUrl}
          variant={variant}
        />
      </Animated.View>
      <Animated.View style={secondTileStyle}>
        <SelfTile variant={variant} />
      </Animated.View>
    </View>
  );
};

export default TileFrame;
