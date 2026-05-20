import {
  ArrowIcon,
  CrossIcon,
  MuteIcon,
  PrimaryButton,
  SendIcon,
  Show,
  StyledText,
  UnMuteIcon,
  VideoContent,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import useVideoPlayQuery, {
  VideoPlayQueryData,
} from '@hooks/useVideoPlayQuery';
import { AnalyticsManager, EventEnum } from '@managers';
import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  ImageBackground,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { TabView } from 'react-native-tab-view';
import { ResizeMode, VideoRef } from 'react-native-video';

import { IPov } from '@api/v3/matches/types';
import FastImage from '@d11/react-native-fast-image';
import { BothVibeGradientHeader } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields/HumorMatch/components';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { Image } from 'react-native';
import { Blurhash } from 'react-native-blurhash';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import type { Props } from './types';

const BG_COLORS = ['#194649', '#13233B'];
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const SCREEN_WIDTH = Dimensions.get('screen').width;
const ANIMATION_DURATION = 100;

const PovCards = memo(
  ({
    povDetails = [],
    index,
    showCompliment,
    onTapClose,
    onTapCompliment,
    showSendMessage = false,
    onTapSendReply,
  }: Props) => {
    const { top } = useSafeAreaInsets();
    const wrapperStyle = useMemo(
      () => ({ paddingTop: Math.max(top, dimensions[12]) }),
      [top]
    );
    const [currentIndex, setCurrentIndex] = useState(index);
    const queryClient = useQueryClient();
    const { data: isMuted } = useVideoPlayQuery({
      select: (data) => data.isMuted,
    });
    const [isPlaying, setIsPlaying] = useState(true);
    const [loading, setLoading] = useState(false);
    const playValueHolder = useMemo(() => new Animated.Value(0), []);
    const videoRef = useRef<VideoRef>(null);

    const listToRender = useMemo(() => {
      const modifiedList = [...povDetails];
      //TODO:
      // if (version == 0) {
      //   modifiedList.unshift(povDetails[0]);
      // }
      return modifiedList.filter(
        (item) => item.cardType === 'schmooze_predicts'
      );
    }, [povDetails]);

    const routes = useMemo(
      () =>
        listToRender.map((item, i) => ({
          key: `pov-${i}`,
          title: item.prompt,
        })),
      [listToRender]
    );

    const logNavigationEvent = useCallback((forward: boolean) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.POV2Preview,
        eventName: 'navigation button',
        properties: {
          direction: forward ? 'forward' : 'backward',
        },
      });
    }, []);

    const onPressPrev = useCallback(() => {
      logNavigationEvent(false);
      if (currentIndex > 0) {
        setCurrentIndex(currentIndex - 1);
      }
    }, [logNavigationEvent, currentIndex]);

    const onPressNext = useCallback(() => {
      logNavigationEvent(true);
      if (currentIndex < listToRender.length - 1) {
        setCurrentIndex(currentIndex + 1);
      }
    }, [logNavigationEvent, currentIndex, listToRender.length]);

    const onPressCompliment = useCallback(() => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.POV2Preview,
        eventName: 'compliment CTA clicked',
        properties: {
          // from: variant === 'green' ? 'PR' : 'SY', //TODO:
        },
      });
      onTapCompliment(currentIndex);
    }, [currentIndex, onTapCompliment]);

    const pauseVideo = useCallback(() => {
      if (videoRef.current) {
        Animated.timing(playValueHolder, {
          toValue: 1,
          duration: ANIMATION_DURATION,
          easing: Easing.ease,
          useNativeDriver: true,
        }).start((res) => {
          if (res.finished) {
            videoRef.current?.pause();
          }
        });
      }
    }, [playValueHolder]);

    const playVideo = useCallback(() => {
      Animated.timing(playValueHolder, {
        toValue: 0,
        duration: ANIMATION_DURATION,
        easing: Easing.ease,
        useNativeDriver: true,
      }).start((res) => {
        if (res.finished) {
          videoRef.current?.resume();
        }
      });
    }, [playValueHolder]);

    const handleOnPress = useCallback(() => {
      if (isPlaying) {
        pauseVideo();
      } else {
        playVideo();
      }
      setIsPlaying(!isPlaying);
    }, [isPlaying, pauseVideo, playVideo]);

    const toggleMute = useCallback(() => {
      queryClient.setQueryData(
        QueryKeyGenerator.MemeVideoPlay(),
        (prev: VideoPlayQueryData) => {
          return { ...prev, isMuted: !prev.isMuted };
        }
      );
    }, [queryClient]);

    const onVideoLoad = useCallback(() => setLoading(false), []);
    const onVideoLoadStart = useCallback(() => setLoading(true), []);

    const MuteIconComponent = useMemo(() => {
      if (!isMuted) {
        return (
          <MuteIcon
            color={colors.common.white}
            fillColor={colors.common.white}
            size={dimensions[5]}
          />
        );
      }
      return (
        <UnMuteIcon
          color={colors.common.white}
          fillColor={colors.common.white}
          size={dimensions[5]}
        />
      );
    }, [isMuted]);

    const renderItem = useCallback(
      ({ item: povItem }) => {
        const isVideo = povItem.contentType === 'video';
        const hasBlurhash = !!povItem.contentBlurhash;
        const showMuteIcon = isVideo && isPlaying;
        return (
          <View style={styles.renderItemWrap}>
            <View style={styles.insightWrap}>
              <StyledText style={styles.insightText} variant="h3-i">
                {povItem.prompt}
              </StyledText>
            </View>
            <View style={styles.mediaWrap}>
              <View style={styles.content}>
                <Show when={loading}>
                  <View style={styles.loaderWrapper}>
                    <AnimatedLottieView
                      autoPlay
                      cacheComposition
                      loop
                      source={require('@lottie/common/loader.json')}
                      style={styles.lottie}
                    />
                  </View>
                </Show>
                <View style={styles.povContainer}>
                  {hasBlurhash ? (
                    <Blurhash
                      blurhash={povItem.contentBlurhash}
                      style={StyleSheet.absoluteFillObject}
                    />
                  ) : (
                    <Image
                      blurRadius={50}
                      resizeMode="cover"
                      source={{ uri: povItem.thumbnailUrl ?? '' }}
                      style={StyleSheet.absoluteFillObject}
                    />
                  )}
                  {isVideo ? (
                    <Pressable style={styles.videoView} onPress={handleOnPress}>
                      <VideoContent
                        ref={videoRef}
                        repeat
                        muted={isMuted}
                        resizeMode={ResizeMode.CONTAIN}
                        source={{ uri: povItem.contentUrl }}
                        onLoad={onVideoLoad}
                        onLoadStart={onVideoLoadStart}
                      />

                      <AnimatedPressable
                        style={[
                          styles.pressablePlay,
                          { opacity: playValueHolder },
                        ]}
                        onPress={handleOnPress}
                      >
                        <FastImage
                          source={require('@images/UGCFlow/MemePreview.webp')}
                          style={{ flex: 1 }}
                        />
                      </AnimatedPressable>
                    </Pressable>
                  ) : (
                    <FastImage
                      resizeMode="contain"
                      source={{ uri: povItem.thumbnailUrl ?? '' }}
                      style={styles.povMeme}
                    />
                  )}
                </View>
                <Show when={showMuteIcon}>
                  <Pressable style={styles.muteIcon} onPress={toggleMute}>
                    {MuteIconComponent}
                  </Pressable>
                </Show>
              </View>
            </View>
          </View>
        );
      },
      [
        loading,
        isPlaying,
        isMuted,
        handleOnPress,
        playValueHolder,
        onVideoLoad,
        onVideoLoadStart,
        toggleMute,
        MuteIconComponent,
      ]
    );

    const logSwipeEvent = useCallback((forward: boolean) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.POV2Preview,
        eventName: 'navigation Swipe',
        properties: {
          direction: forward ? 'forward' : 'backward',
        },
      });
    }, []);

    const onIndexChange = useCallback(
      (newIndex: number) => {
        if (currentIndex !== newIndex && currentIndex < newIndex) {
          logSwipeEvent(true);
        }
        if (currentIndex !== newIndex && currentIndex > newIndex) {
          logSwipeEvent(false);
        }
        setCurrentIndex(newIndex);
        // if (onSnapToItem) onSnapToItem(newIndex);
      },
      [currentIndex, logSwipeEvent]
    );
    const renderMatchMakerItem = useCallback(
      ({ item: povItem }: { item: IPov }) => {
        return (
          <ImageBackground
            imageStyle={{ borderRadius: borderRadii.md }}
            source={require('@images/common/match-maker-background.webp')}
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              margin: dimensions[4],
              padding: dimensions[10],
            }}
          >
            <StyledText
              variant="h2-i"
              style={{
                color: colors.greenShades.gShadesGreen_10,
                textAlign: 'center',
              }}
            >
              {povItem.prompt}
            </StyledText>
          </ImageBackground>
        );
      },
      []
    );
    return (
      <View style={styles.wrapper}>
        <LinearGradient
          colors={BG_COLORS as [string, string]}
          locations={[0, 1]}
          style={styles.screenBgGradient}
        />
        <View style={[styles.headerView, wrapperStyle]}>
          <View style={styles.storyBarsRow}>
            {listToRender.map((item, i) => (
              <View
                key={`story-bar-${item.postId ?? i}`}
                style={styles.storyBarBg}
              >
                <View
                  style={[
                    styles.storyBarFill,
                    { width: i <= currentIndex ? '100%' : '0%' },
                  ]}
                />
              </View>
            ))}
          </View>
          <View style={styles.headerInside}>
            <Pressable style={styles.closeButtonWrap} onPress={onTapClose}>
              <CrossIcon color={colors.background.white} size={dimensions[6]} />
            </Pressable>
          </View>
        </View>
        {listToRender[currentIndex]?.type === 'MATCH_MAKER' ? (
          <MatchMakerHeader />
        ) : (
          <BothVibeGradientHeader />
        )}
        <View style={styles.cardsView}>
          <View style={styles.carouselWrap}>
            <View
              style={[
                styles.insideWrapper,
                { width: SCREEN_WIDTH, height: '100%' },
              ]}
            >
              <TabView
                navigationState={{ index: currentIndex, routes }}
                renderTabBar={() => null}
                renderScene={({ route }) => {
                  const itemIndex = listToRender.findIndex(
                    (item, i) => `pov-${i}` === route.key
                  );
                  const item = listToRender[itemIndex];
                  return (
                    <View style={{ flex: 1 }}>
                      {item.type === 'MATCH_MAKER'
                        ? renderMatchMakerItem({ item })
                        : renderItem({ item })}
                    </View>
                  );
                }}
                onIndexChange={onIndexChange}
              />
              <View pointerEvents="box-none" style={styles.tapZonesRow}>
                <Pressable style={styles.tapZone} onPress={onPressPrev} />
                <Pressable style={styles.tapZone} onPress={onPressNext} />
              </View>
            </View>
          </View>
        </View>
        <Show
          when={showCompliment || showSendMessage || listToRender.length > 1}
        >
          <View style={styles.footerView}>
            <Pressable
              style={[
                styles.prevBtn,
                {
                  transform: [{ scaleX: -1 }],
                  opacity: currentIndex !== 0 ? 1 : 0,
                },
              ]}
              onPress={onPressPrev}
            >
              <ArrowIcon
                color={colors.background.tidalGreen}
                size={dimensions[4]}
              />
            </Pressable>
            <Show
              when={showCompliment}
              fallback={
                <Show when={showSendMessage}>
                  <PrimaryButton
                    borderWidth={0}
                    icon={<SendIcon color={colors.common.white} />}
                    iconPosition="right"
                    label="Send message"
                    size="md"
                    onPress={() => onTapSendReply?.(currentIndex)}
                  />
                </Show>
              }
            >
              <PrimaryButton
                borderWidth={0}
                label="Compliment"
                size="md"
                icon={
                  <FastImage
                    source={require('@images/common/Thunder3D.webp')}
                    style={styles.complimentIcon}
                  />
                }
                onPress={onPressCompliment}
              />
            </Show>
            <Pressable
              style={[
                styles.nextBtn,
                {
                  opacity: currentIndex < listToRender.length - 1 ? 1 : 0,
                },
              ]}
              onPress={onPressNext}
            >
              <ArrowIcon
                color={colors.background.tidalGreen}
                size={dimensions[4]}
              />
            </Pressable>
          </View>
        </Show>
      </View>
    );
  }
);

PovCards.displayName = 'PovCards';

export default PovCards;
const MatchMakerHeader = React.memo(() => {
  return (
    <View>
      <LinearGradient
        end={{ x: 1, y: 0.5 }}
        locations={[0, 0.05, 0.2505, 0.5023, 0.7533, 0.95, 1]}
        start={{ x: 0, y: 0.5 }}
        colors={[
          'rgba(255,255,255,0)',
          'rgba(245,245,245,0)',
          'rgba(229,229,229,0.0448)',
          'rgba(255,255,255,0.1024)',
          'rgba(229,229,229,0.0448)',
          'rgba(245,245,245,0)',
          'rgba(255,255,255,0)',
        ]}
      >
        <StyledText
          style={{ textAlign: 'center', color: colors.typography.typoWhite }}
          variant="b2-m"
        >
          FROM RIYA
        </StyledText>
      </LinearGradient>
      <FastImage
        source={require('@images/common/riya-beta.webp')}
        style={{
          width: 60,
          aspectRatio: 1,
          alignSelf: 'center',
          marginTop: dimensions[3],
        }}
      />
    </View>
  );
});

MatchMakerHeader.displayName = 'MatchMakerHeader';
