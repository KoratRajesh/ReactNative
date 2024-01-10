import { useReducer, useRef, useState } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';

import {
  AnimatedModal,
  BottomSheet,
  BottomSheetRef,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';

import type { Props } from './types';
import {
  ComplimentCard,
  ComplimentSection,
} from '../PendingMatchCard/components';
import { Blurhash } from 'react-native-blurhash';

const TRANSPARENT_COLORS = [colors.transparent, colors.transparent];
const UGC_FC_BADGE_RSTZNR =
  'https://vormir.schmooze.tech/app-assets/other/ugc-fc-badge.png';
const gradientColors = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.6)',
  'rgba(0, 0, 0, 0.9)',
];

const ProfilePicTile = ({
  children,
  mediaDetails,
  openUgcSheet,
  showUGCBadge,
  compliment,
  isSuperLiked,
  variant,
  onPressPhoto,
}: Props) => {
  const [isImageLoaded, markImageAsLoaded] = useReducer(() => true, false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const visibleGradient = isImageLoaded ? gradientColors : TRANSPARENT_COLORS;
  const supervibeSheetRef = useRef<BottomSheetRef>(null);

  const gradientBorderStyles = {
    borderBottomLeftRadius: dimensions[5],
    borderBottomRightRadius: dimensions[5],
  };
  const onPress = () => {
    if (onPressPhoto) {
      onPressPhoto();
    } else {
      setIsModalVisible(true);
    }
  };

  return (
    <View>
      <View style={[styles.wrapper, { marginBottom: isSuperLiked ? 20 : 0 }]}>
        <Show when={showUGCBadge}>
          <Pressable style={styles.ugcBadge} onPress={openUgcSheet}>
            <FastImage
              source={{ uri: UGC_FC_BADGE_RSTZNR }}
              style={styles.ugcBadgeImage}
            />
          </Pressable>
        </Show>
        <Pressable
          style={{ borderRadius: 20, overflow: 'hidden' }}
          onPress={onPress}
        >
          <Blurhash
            blurhash={mediaDetails.blurHash}
            style={StyleSheet.absoluteFillObject}
          />
          <FastImage
            resizeMode="cover"
            source={{ uri: mediaDetails.url }}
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
          meta={{ index: 0 }}
          section="PHOTO_DUMP"
          variant={variant}
        />
      </Show>
      <Show when={!!compliment}>
        <View style={{ bottom: 20 }}>
          <ComplimentCard compliment={compliment!} />
        </View>
      </Show>
      <Show when={isModalVisible}>
        <AnimatedModal
          imageRatio={3 / 4}
          showBlur={false}
          uri={mediaDetails.url}
          onClose={() => setIsModalVisible(false)}
        />
      </Show>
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
    </View>
  );
};

export default ProfilePicTile;
