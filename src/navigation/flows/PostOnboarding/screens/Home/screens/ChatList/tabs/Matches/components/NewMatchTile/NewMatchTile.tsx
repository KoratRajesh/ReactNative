import { Pressable, View } from 'react-native';
import { Circle, Svg } from 'react-native-svg';
import FastImage, { Source } from '@d11/react-native-fast-image';
import styles from './styles';
import type { Props, RingProps } from './types';
import { colors } from '@foundation';
import { useMemo } from 'react';

const MS_IN_HOUR = 3600000;
const MS_IN_TWO_DAYS = 2 * 24 * MS_IN_HOUR;

const NewMatchTile = ({
  createdAt,
  profilePicUrl,
  onPress,
  matchtype,
  expireAfter,
  totalTime,
}: Props) => {
  const expiryAt = expireAfter ?? createdAt + MS_IN_TWO_DAYS;
  const expireTime = expireAfter ? totalTime * MS_IN_HOUR : MS_IN_TWO_DAYS;
  const msLeft = expiryAt - Date.now();
  const percentLeft = Math.max((msLeft * 100) / expireTime, 0);
  const showTile = msLeft > 0;

  const badgeSource: Source | null = useMemo(() => {
    switch (matchtype) {
      case 'COMPLIMENT':
        return require('@assets/images/chat-list-screen/compliment-s.webp');
      case 'SUPERLIKE':
        return require('@assets/images/chat-list-screen/suopervibe-s.webp');
      default:
        return null;
    }
  }, [matchtype]);

  if (!showTile) return null;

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
      {badgeSource ? (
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
