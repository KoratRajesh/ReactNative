import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { Show } from '@components';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const SHIMMER_COLOR = [colors.breezeBlue4, colors.coolMint1];
const SHIMMER_START = { x: 0, y: 0.5 };
const SHIMMER_END = { x: 0.8, y: 0.5 };

const LoadingCardStack = ({ isPending = false }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.profilePic}>
        <LinearGradient
          colors={SHIMMER_COLOR}
          end={SHIMMER_END}
          start={SHIMMER_START}
          style={styles.topBadge}
        />

        <View style={styles.details}>
          <LinearGradient
            colors={SHIMMER_COLOR}
            end={SHIMMER_END}
            start={SHIMMER_START}
            style={styles.name}
          />
          <View style={styles.pronounsWrapper}>
            <LinearGradient
              colors={SHIMMER_COLOR}
              end={SHIMMER_END}
              start={SHIMMER_START}
              style={styles.pronoun}
            />
            <LinearGradient
              colors={SHIMMER_COLOR}
              end={SHIMMER_END}
              start={SHIMMER_START}
              style={styles.pronoun}
            />
          </View>
          <LinearGradient
            colors={SHIMMER_COLOR}
            end={SHIMMER_END}
            start={SHIMMER_START}
            style={styles.matchPercent}
          />
        </View>
      </View>

      <View style={styles.fieldsWrapper}>
        <LinearGradient
          colors={SHIMMER_COLOR}
          end={SHIMMER_END}
          start={SHIMMER_START}
          style={styles.job}
        />
        <Show when={isPending}>
          <View style={styles.fab} />
        </Show>
      </View>
    </View>
  );
};

export default LoadingCardStack;
