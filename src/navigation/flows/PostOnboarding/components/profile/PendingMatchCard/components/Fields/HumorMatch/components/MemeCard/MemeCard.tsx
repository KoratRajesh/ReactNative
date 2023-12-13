import { ReactNode, useCallback, useContext, useRef, useState } from 'react';
import {
  Pressable,
  View,
  ViewStyle,
  StyleSheet,
  LayoutChangeEvent,
  Image,
  Animated,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { ResizeMode } from 'expo-av';

import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import {
  FullScreenIcon,
  IconButton,
  Show,
  StyledText,
  MuteIcon,
  UnMuteIcon,
  VideoContent,
} from '@components';
import { useUserDetailsQuery, useVideoPlayQuery } from '@hooks';
import { colors, dimensions } from '@foundation';

import type { IPovMeta } from '@api/v3/matches/types';

import styles from './styles';
import type { Props } from './types';
import { ScrollPercentValueContext } from '../../../../../providers';

const extraBorderStyles: ViewStyle = {
  borderBottomLeftRadius: 12,
  borderBottomRightRadius: 12,
};

// POV Meme Card

const MemeCard = ({
  variant,
  showModal,
  onPressPrev,
  onPressNext,
  matchProfilePhoto,
  oldFlow,
  povItem,
  shouldPlayVideo,
}: Props) => {
  const cardScrollPercent = useContext(ScrollPercentValueContext);
  const isVideo = povItem.contentType === 'video';
  console.log(cardScrollPercent);

  const videoOutOfRange = cardScrollPercent < 5 || cardScrollPercent > 45;
  const { data: isMuted } = useVideoPlayQuery({
    select: (data) => data.isMuted,
  });
  const [cardHeight, setCardHeight] = useState(0);
  const queryClient = useQueryClient();
  const opacityAnimation = useRef(new Animated.Value(0)).current;

  const cardHeightSetter = useCallback(
    (e: LayoutChangeEvent) => setCardHeight(e.nativeEvent.layout.height),
    []
  );

  const toggleMute = useCallback(
    (isVideo: boolean) => {
      if (!isVideo) return;
      setTimeout(() => {
        Animated.timing(opacityAnimation, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }).start(() => {
          setTimeout(() => {
            Animated.timing(opacityAnimation, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }).start();
          }, 1000);
        });
      }, 0);
      queryClient.setQueryData(
        QueryKeyGenerator.MemeVideoPlay(),
        (prev: VideoPlayQueryData) => {
          return { ...prev, isMuted: !prev.isMuted };
        }
      );
    },
    [opacityAnimation, queryClient]
  );

  let footer: ReactNode = null;
  switch (povItem.cardType) {
    case 'common_insights':
      footer = (
        <CommonInsightsFooter
          matchProfilePhoto={matchProfilePhoto}
          meta={povItem.meta}
          variant={variant}
        />
      );
      break;
    case 'schmooze_predicts':
      footer = (
        <GenericFooter
          variant={variant}
          prompt={
            oldFlow
              ? povItem.prompt
              : povItem.meta.schmoozePredicts?.prompt ?? ''
          }
        />
      );
      break;
  }
  const shouldPlay = shouldPlayVideo && !videoOutOfRange;

  return (
    <Pressable
      style={{ flex: 1 }}
      onLayout={cardHeightSetter}
      onPress={() => toggleMute(isVideo)}
    >
      <View style={styles.povContainer}>
        <Pressable
          style={[styles.actionButtons, styles.previousButton]}
          onPress={onPressPrev}
        />
        <Pressable
          style={[styles.actionButtons, styles.nextButton]}
          onPress={onPressNext}
        />
        <View style={styles.fullScreenIcon}>
          <IconButton
            colorScheme="white"
            icon={<FullScreenIcon color={colors.black} size={dimensions[4]} />}
            size="sm"
            onPress={showModal}
          />
        </View>

        <Image
          blurRadius={75}
          resizeMode="cover"
          source={{ uri: povItem.contentUrl.replace('.mp4', '.webp') }}
          style={styles.gradient}
        />
        {/* Add video here */}
        <Show
          when={isVideo}
          fallback={
            <FastImage
              resizeMode="contain"
              source={{ uri: povItem.contentUrl }}
              style={styles.povMeme}
            />
          }
        >
          <>
            <Animated.View
              style={[
                styles.pressablePlay,
                {
                  opacity: opacityAnimation,
                  top: cardHeight / 2 - dimensions[11] * 1.5,
                },
              ]}
            >
              <Show
                when={!isMuted}
                fallback={
                  <UnMuteIcon
                    color={colors.white}
                    fillColor={colors.white}
                    size={dimensions[6]}
                  />
                }
              >
                <MuteIcon
                  color={colors.white}
                  fillColor={colors.white}
                  size={dimensions[6]}
                />
              </Show>
            </Animated.View>
            <VideoContent
              isLooping
              isMuted={isMuted}
              resizeMode={ResizeMode.CONTAIN}
              shouldPlay={shouldPlay}
              source={{ uri: povItem.contentUrl }}
              style={styles.povMeme}
            />
          </>
        </Show>
        <LinearGradient
          end={[0, 1]}
          locations={[0, 0.0727, 0.1197, 0.1627]}
          start={[0, 0]}
          colors={[
            'rgba(0, 0, 0, 0.40)',
            'rgba(0, 0, 0, 0.08)',
            'rgba(0, 0, 0, 0.02)',
            'rgba(0, 0, 0, 0.00)',
          ]}
          style={{
            ...StyleSheet.absoluteFillObject,
            borderRadius: 12,
          }}
        />
      </View>
      {footer}
      <Show when={povItem.cardType === 'schmooze_predicts'}>
        <View style={styles.predictionTooltip}>
          <HeaderTooltip header={povItem.meta.schmoozePredicts?.header ?? ''} />
        </View>
      </Show>
    </Pressable>
  );
};

export default MemeCard;

export const GenericFooter = ({
  variant,
  prompt,
}: {
  variant: 'blue' | 'green';
  prompt: string;
}) => {
  return (
    <LinearGradient
      colors={['#102E42', '#000000']}
      style={[
        styles.upperDodgeContainer,
        variant == 'blue' ? extraBorderStyles : null,
      ]}
    >
      <StyledText numberOfLines={2} style={styles.dodgeText} variant="b2-m">
        {prompt}
      </StyledText>
    </LinearGradient>
  );
};

export const CommonInsightsFooter = ({
  variant,
  meta,
  matchProfilePhoto,
}: {
  variant: 'blue' | 'green';
  meta: IPovMeta;
  matchProfilePhoto: string;
}) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });
  const profilePicture = userMedia?.[0]?.photoUrl ?? '';

  return (
    <View style={[styles.footer, variant == 'blue' ? extraBorderStyles : null]}>
      <LinearGradient colors={['#102E42', '#000000']} style={styles.insights}>
        <View style={styles.innerInsights}>
          <FastImage
            source={{ uri: matchProfilePhoto }}
            style={styles.profilePicture}
          />
          <StyledText
            numberOfLines={3}
            style={styles.footerText}
            variant="b2-m"
          >
            {meta.commonInsights?.prompt ?? ''}
          </StyledText>
          <FastImage
            source={{ uri: profilePicture }}
            style={styles.profilePicture}
          />
        </View>
      </LinearGradient>
    </View>
  );
};

const HeaderTooltip = ({ header }: { header: string }) => (
  <View
    style={{
      paddingHorizontal: 8,
      paddingVertical: 6,
      backgroundColor: colors.tidalGreen,
      alignItems: 'center',
      borderRadius: 12,
    }}
  >
    <StyledText
      style={{ textAlign: 'center', fontWeight: 'bold' }}
      variant="b2-m"
    >
      {header}
    </StyledText>
  </View>
);
