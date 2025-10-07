import { Pressable, View } from 'react-native';
import { Circle, Svg } from 'react-native-svg';
import FastImage, { Source } from '@d11/react-native-fast-image';
import styles from './styles';
import type { Props, RingProps } from './types';
import { colors, constants } from '@foundation';
import { useMemo } from 'react';
import { RefreshIcon, Show } from '@components';

const NewMatchTile = ({
  createdAt,
  profilePicUrl,
  onPress,
  matchtype,
  expireAfter,
  totalTime,
}: Props) => {
  const msLeft =
    (expireAfter ?? createdAt + constants.MS_IN_TWO_DAYS) - Date.now();
  const showRematch = msLeft < 1;
  const expireTime = expireAfter
    ? totalTime * constants.MS_IN_HOUR
    : constants.MS_IN_TWO_DAYS;
  const percentLeft = showRematch
    ? 100
    : Math.max((msLeft * 100) / expireTime, 0);

  const badgeSource: Source | null = useMemo(() => {
    switch (matchtype) {
      case 'COMPLIMENT':
        return require('@assets/images/chat-list-screen/compliment-s.webp');
      case 'SUPERLIKE':
        return require('@assets/images/chat-list-screen/suopervibe-s.webp');
      case 'POKE':
        return require('@assets/images/poke/circularPoke.webp');
      default:
        return null;
    }
  }, [matchtype]);

  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <View style={styles.ringWrapper}>
        <Ring percent={percentLeft} />
      </View>
      <FastImage
        resizeMode="cover"
        source={{ uri: profilePicUrl, cache: 'web' }}
        style={styles.image}
      />
      <Show when={showRematch}>
        <View style={styles.imageOverlay} />
      </Show>
      {showRematch ? (
        <View style={styles.rematchIconWrap}>
          <RefreshIcon color={colors.primary.yaleBlue} size={12} />
        </View>
      ) : badgeSource ? (
        <FastImage
          resizeMode="contain"
          source={badgeSource}
          style={styles.icon}
        />
      ) : null}
    </Pressable>
  );
};

const Ring = ({ percent }: RingProps) => {
  const radius = 47;
  const strokeWidth = 4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - percent / 100);
  return (
    <Svg height="100%" viewBox="0 0 100 100" width="100%">
      <Circle
        cx="50"
        cy="50"
        fill="none"
        r={radius}
        stroke="none"
        strokeWidth={strokeWidth}
      />
      <Circle
        cx="50"
        cy="50"
        fill="none"
        r={radius}
        stroke={colors.typography.blueDisabled}
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        strokeLinecap="round"
        strokeWidth={strokeWidth}
        transform="rotate(-270 50 50)"
      />
    </Svg>
  );
};

export default NewMatchTile;
