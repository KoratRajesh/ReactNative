import { useReducer, useRef, useState } from 'react';
import { Dimensions, Modal, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';

import { BottomSheet, BottomSheetRef, Show, StyledText } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { ComplimentCard } from '../PendingMatchCard/components';

const TRANSPARENT_COLORS = [colors.transparent, colors.transparent];
const UGC_FC_BADGE_RSTZNR =
  'https://res.cloudinary.com/schmooze/image/upload/v1689060734/app-assets/ugc_fc_badge_rstznr.png';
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
  const supervibeSheetRef = useRef<BottomSheetRef>(null);

  return (
    <View>
      <View style={[styles.wrapper, { marginBottom: isSuperLiked ? 20 : 0 }]}>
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
            <FastImage
              source={{ uri: UGC_FC_BADGE_RSTZNR }}
              style={{
                width: 32,
                height: 32,
              }}
            />
          </Pressable>
        </Show>
        <Pressable onPress={() => setIsModalVisible(true)}>
          <FastImage
            resizeMode="cover"
            source={{ uri: url }}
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
          <Pressable
            style={{
              bottom: -40,
              left: 0,
              position: 'absolute',
            }}
            onPress={() => supervibeSheetRef.current?.present()}
          >
            <FastImage
              resizeMode="contain"
              source={require('@images/match-recommendation-screen/SupervibeTooltip.webp')}
              style={{ height: 60, width: 220 }}
            />
          </Pressable>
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
          <FastImage
            source={{ uri: url }}
            style={{
              width: Dimensions.get('screen').width,
              aspectRatio: 3 / 4,
            }}
          />
        </View>
      </Modal>
      <BottomSheet ref={supervibeSheetRef}>
        <View
          style={{
            backgroundColor: colors.white,
            padding: 20,
            flexDirection: 'column',
            gap: 20,
            alignItems: 'center',
          }}
        >
          <FastImage
            source={require('@images/match-recommendation-screen/SupervibeBatch.webp')}
            style={{ height: 138, aspectRatio: 1 }}
          />
          <StyledText style={{ textAlign: 'center' }} variant="b1-m">
            {
              "They're super into you! Schmooze them back and slide into their DMs now :)"
            }
          </StyledText>
        </View>
      </BottomSheet>
    </View>
  );
};

export default ProfilePicTile;
