import { useEffect, useReducer, useRef, useState } from 'react';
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
import { InfoBottomSheet } from '@navigation/flows/PostOnboarding/screens/InviteYourCrush/screens/CrushList/components';
import { useAppAssets } from '@hooks';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const TRANSPARENT_COLORS = [
  colors.common.transparent,
  colors.common.transparent,
];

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
  name,
  crushFlow,
  crushDetails,
}: Props) => {
  const [isImageLoaded, markImageAsLoaded] = useReducer(() => true, false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const visibleGradient = isImageLoaded ? gradientColors : TRANSPARENT_COLORS;
  const supervibeSheetRef = useRef<BottomSheetRef>(null);
  const topSectionHeight = useSharedValue(48);
  const topSectionBottomMargin = useSharedValue(0);

  const crushSheetRef = useRef<BottomSheetRef>(null);
  const invitedCrushSheetRef = useRef<BottomSheetRef>(null);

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

  const { data: ugcBadge } = useAppAssets({
    select: (data) => data.other['ugc-fc-badge'],
  });

  useEffect(() => {
    // Start the animation after 1 second
    setTimeout(() => {
      topSectionHeight.value = withTiming(200, { duration: 1000 }); // Expand to 200px over 1 second
      topSectionBottomMargin.value = withTiming(20, { duration: 1000 });
    }, 1000);
  }, [topSectionBottomMargin, topSectionHeight]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      height: topSectionHeight.value,
      marginBottom: topSectionBottomMargin.value,
    };
  });

  return (
    <View>
      <Animated.View style={[styles.actionWrapper, animatedStyle]}>
        <FastImage
          source={require('@images/common/schmooze.webp')}
          style={styles.actionIcon}
        />
        <StyledText variant="h4">Schmoozed you</StyledText>
      </Animated.View>
      <View style={[styles.wrapper, { marginBottom: isSuperLiked ? 20 : 0 }]}>
        <Show when={showUGCBadge}>
          <Pressable style={styles.ugcBadge} onPress={openUgcSheet}>
            <FastImage
              resizeMode="contain"
              source={{ uri: ugcBadge }}
              style={styles.ugcBadgeImage}
            />
          </Pressable>
        </Show>
        <Pressable
          style={[styles.image, { borderRadius: 20, overflow: 'hidden' }]}
          onPress={onPress}
        >
          <Blurhash
            blurhash={mediaDetails.blurHash}
            style={StyleSheet.absoluteFillObject}
          />
          <FastImage
            resizeMode="cover"
            source={{ uri: mediaDetails.url }}
            style={{ flex: 1 }}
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
          <Show
            when={
              crushFlow ? crushDetails?.inviteUserType === 'INVITER' : false
            }
          >
            <Pressable
              style={styles.crushTooltipWrapper}
              onPress={() => crushSheetRef.current?.present()}
            >
              <FastImage
                resizeMode="contain"
                source={require('@images/match-recommendation-screen/crushTooltip.webp')}
                style={styles.crushTooltipImage}
              />
            </Pressable>
          </Show>
          <Show
            when={
              crushFlow ? crushDetails?.inviteUserType === 'INVITEE' : false
            }
          >
            <Pressable onPress={() => invitedCrushSheetRef.current?.present()}>
              <FastImage
                resizeMode="contain"
                source={require('@images/match-recommendation-screen/yourCrushTooltip.webp')}
                style={styles.yourCrushTooltipImage}
              />
            </Pressable>
          </Show>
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
        <View style={{ bottom: 20, elevation: -1 }}>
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
      <BottomSheet ref={crushSheetRef}>
        <View style={styles.crushSheet}>
          <FastImage
            source={{ uri: mediaDetails.url }}
            style={{
              height: 120,
              aspectRatio: 1,
              borderRadius: 60,
              marginBottom: 12,
            }}
          />
          <StyledText style={{ textAlign: 'center' }} variant="h3">
            {`${name} invited you as their crush!`}
          </StyledText>
          <StyledText
            variant="b2-m"
            style={{
              color: colors.typography.onyx,
            }}
          >
            If you schmooze them it will be a match
          </StyledText>
        </View>
      </BottomSheet>
      <BottomSheet ref={invitedCrushSheetRef}>
        <InfoBottomSheet
          data={{
            chatroomId: '',
            crushDetails: crushDetails
              ? {
                  description: crushDetails.description,
                  invitedDateMsg: crushDetails.invitedDateMsg,
                  name: crushDetails.inviteeName,
                  providerMeta: crushDetails.inviteeProviderMeta,
                }
              : {
                  description: '',
                  invitedDateMsg: '',
                  name: '',
                  providerMeta: '',
                },
            name: name,
            profilePhoto: mediaDetails.url,
            state: 'INVITE_SENT',
          }}
        />
      </BottomSheet>
    </View>
  );
};

export default ProfilePicTile;
