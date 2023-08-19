import { useReducer, useState } from 'react';
import { Dimensions, Modal, Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

import { Show } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { ComplimentCard } from '../PendingMatchCard/components';

const TRANSPARENT_COLORS = [colors.transparent, colors.transparent];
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
  const [isModalVisible, setIsModalVisible] = useState(false);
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
        <Pressable onPress={() => setIsModalVisible(true)}>
          <Image
            contentFit="cover"
            source={url}
            style={styles.image}
            onLoad={markImageAsLoaded}
          />
        </Pressable>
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
      <Modal transparent visible={isModalVisible}>
        <View
          style={{
            flex: 1,
            gap: dimensions[7],
            justifyContent: 'center',
          }}
        >
          <Pressable
            style={styles.backgroundWrapper}
            onPress={() => setIsModalVisible(false)}
          />
          <Image
            source={url}
            style={{
              width: Dimensions.get('screen').width,
              aspectRatio: 3 / 4,
            }}
          />
        </View>
      </Modal>
    </View>
  );
};

export default ProfilePicTile;
