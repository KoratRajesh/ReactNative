import { useReducer } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

import { Show } from '@components';

import { convertBase100ToHex } from '@utils';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const TRANSPARENT_COLORS = [colors.transparent, colors.transparent];
const COLORS = [
  colors.transparent,
  colors.black + convertBase100ToHex(72),
  colors.black + convertBase100ToHex(88),
];

const ProfilePicTile = ({ children, url }: Props) => {
  const [isImageLoaded, markImageAsLoaded] = useReducer(() => true, false);
  const visibleGradient = isImageLoaded ? COLORS : TRANSPARENT_COLORS;

  return (
    <View style={styles.wrapper}>
      <Image
        contentFit="cover"
        source={url}
        style={styles.image}
        onLoad={markImageAsLoaded}
      />
      <Show when={!isImageLoaded}>
        <View style={[styles.image, styles.imageFallback]} />
      </Show>
      <LinearGradient colors={visibleGradient} style={styles.gradient}>
        {children}
      </LinearGradient>
    </View>
  );
};

export default ProfilePicTile;
