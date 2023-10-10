import { useReducer, useRef, useState } from 'react';
import { Dimensions, Modal, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';

import { BottomSheet, BottomSheetRef, Show, StyledText } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import {
  ComplimentCard,
  ComplimentSection,
} from '../PendingMatchCard/components';

const TRANSPARENT_COLORS = [colors.transparent, colors.transparent];
const UGC_FC_BADGE_RSTZNR =
  'https://res.cloudinary.com/schmooze/image/upload/v1689060734/app-assets/ugc_fc_badge_rstznr.png';
const gradientColors = [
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
  variant,
  handleComplimentPress,
}: Props) => {
  const [isImageLoaded, markImageAsLoaded] = useReducer(() => true, false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const visibleGradient = isImageLoaded ? gradientColors : TRANSPARENT_COLORS;
  const supervibeSheetRef = useRef<BottomSheetRef>(null);

  const gradientBorderStyles = {
    borderBottomLeftRadius: dimensions[5],
    borderBottomRightRadius: dimensions[5],
  };

  return (
    <>
      <View style={[styles.wrapper, { marginBottom: isSuperLiked ? 20 : 0 }]}>
        <Show when={showUGCBadge}>
          <Pressable style={styles.ugcBadge} onPress={openUgcSheet}>
            <FastImage
              source={{ uri: UGC_FC_BADGE_RSTZNR }}
              style={styles.ugcBadgeImage}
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
        <LinearGradient
          colors={visibleGradient}
          style={[
            styles.gradient,
            variant == 'blue' ? gradientBorderStyles : null,
          ]}
        >
          {children}
        </LinearGradient>
        <Show when={isSuperLiked}>
          <Pressable
            style={styles.supervibeToolTip}
            onPress={() => supervibeSheetRef.current?.present()}
          >
            <FastImage
              resizeMode="contain"
              source={require('@images/match-recommendation-screen/SupervibeTooltip.webp')}
              style={styles.tooltipImage}
            />
          </Pressable>
        </Show>
      </View>
      <Show when={variant == 'green'}>
        <ComplimentSection
          borderRadius={dimensions[5]}
          handleComplimentPress={handleComplimentPress}
          section="PHOTO_DUMP"
          variant={variant}
        />
      </Show>
      <Show when={!!compliment}>
        <ComplimentCard compliment={compliment!} />
      </Show>
      <Modal transparent visible={isModalVisible}>
        <View style={styles.fullScreenModal}>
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
        <View style={styles.supervibeSheet}>
          <FastImage
            source={require('@images/match-recommendation-screen/SupervibeBadge.webp')}
            style={{ height: 138, aspectRatio: 1 }}
          />
          <StyledText style={{ textAlign: 'center' }} variant="b1-m">
            {
              "They're super into you! Schmooze them back and slide into their DMs now :)"
            }
          </StyledText>
        </View>
      </BottomSheet>
    </>
  );
};

export default ProfilePicTile;
