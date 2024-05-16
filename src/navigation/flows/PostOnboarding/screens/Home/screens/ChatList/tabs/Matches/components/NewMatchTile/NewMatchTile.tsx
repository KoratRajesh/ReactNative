import { Pressable, View } from 'react-native';
import { Defs, LinearGradient, Path, Stop, Svg } from 'react-native-svg';
import FastImage from 'react-native-fast-image';

import { Show, StyledText } from '@components';

import styles from './styles';

import type { Props, RingProps } from './types';
import { colors } from '@foundation';

const MS_IN_HOUR = 3600000;
const MS_IN_TWO_DAYS = 2 * 24 * MS_IN_HOUR;

const NewMatchTile = ({ createdAt, name, profilePicUrl, onPress }: Props) => {
  const msLeft = createdAt + MS_IN_TWO_DAYS - Date.now();
  const percentLeft = (msLeft * 100) / MS_IN_TWO_DAYS;
  const hoursLeft = Math.round(msLeft / MS_IN_HOUR);

  return (
    <Show when={msLeft > 0}>
      <Pressable style={styles.wrapper} onPress={onPress}>
        <View style={styles.innerWrapper}>
          <View style={styles.ringWrapper}>
            <Ring percent={percentLeft} />
          </View>

          <FastImage
            resizeMode="cover"
            source={{ uri: profilePicUrl, cache: 'immutable' }}
            style={styles.image}
          />

          <View style={styles.durationWrapper}>
            <StyledText style={styles.duration} variant="c1-m">
              {hoursLeft} hrs
            </StyledText>
          </View>
        </View>

        <StyledText
          variant="b2-m"
          style={{
            color: colors._newColors.typography.onyx,
          }}
        >
          {name}
        </StyledText>
      </Pressable>
    </Show>
  );
};

const Ring = ({ percent }: RingProps) => {
  const dash = 330;
  const remainingDash = ((100 - percent) * dash) / 100;

  return (
    <Svg fill="none" height="100%" viewBox="0 0 94 94" width="100%">
      <Path
        d="M46 92H18C9.163 92 2 84.837 2 76V18C2 9.163 9.163 2 18 2h58c8.837 0 16 7.163 16 16v58c0 8.837-7.163 16-16 16H48"
        stroke="#F1F1F1"
        strokeWidth={3.5}
      />
      <Path
        d="M46 92H18C9.163 92 2 84.837 2 76V18C2 9.163 9.163 2 18 2h58c8.837 0 16 7.163 16 16v58c0 8.837-7.163 16-16 16H48"
        stroke="url(#a)"
        strokeDasharray={dash}
        strokeDashoffset={remainingDash}
        strokeLinecap="round"
        strokeWidth={3.5}
      />
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id="a"
          x1={47}
          x2={47}
          y1={2}
          y2={92}
        >
          <Stop stopColor="#1883E5" />
          <Stop offset={1} stopColor="#1BC6DE" />
        </LinearGradient>
      </Defs>
    </Svg>
  );
};

export default NewMatchTile;
