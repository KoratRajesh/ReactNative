import { useReducer } from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

import { Show } from '@components';

import { convertBase100ToHex } from '@utils';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';
import { ComplimentCard } from '../PendingMatchCard/components';

const TRANSPARENT_COLORS = [colors.transparent, colors.transparent];
const COLORS = [
  colors.transparent,
  colors.black + convertBase100ToHex(72),
  colors.black + convertBase100ToHex(88),
];
console.log({ COLORS });

const colorsss = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.6)',
  'rgba(0, 0, 0, 0.9)',
];
const ProfilePicTile = ({
  children,
  url,
  openUgcSheet,
  showUGCBadge,
  compliment,
  isSuperLiked,
}: Props) => {
  const [isImageLoaded, markImageAsLoaded] = useReducer(() => true, false);
  const visibleGradient = isImageLoaded ? colorsss : TRANSPARENT_COLORS;

  return (
    <View>
      <View style={styles.wrapper}>
        <Show when={showUGCBadge}>
          <Pressable
            style={{
              paddingRight: 45,
              paddingBottom: 45,
              position: 'absolute',
              left: 12,
              top: 20,
              zIndex: 4,
            }}
            onPress={openUgcSheet}
          >
            <Image
              source={
                'https://res.cloudinary.com/schmooze/image/upload/v1689060734/app-assets/ugc_fc_badge_rstznr.png'
              }
              style={{
                width: 32,
                height: 32,
              }}
            />
          </Pressable>
        </Show>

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
        <Show when={isSuperLiked}>
          <View
            style={{
              bottom: -35,
              left: 20,
              position: 'absolute',
            }}
          >
            <Image
              source={require('@images/match-recommendation-screen/SupervibeTooltip.webp')}
              style={{ height: 60, width: 260 }}
            />
          </View>
        </Show>
      </View>
      <Show when={!!compliment}>
        <ComplimentCard compliment={compliment!} />
      </Show>
    </View>
  );
};

export default ProfilePicTile;
