import {
  Animated,
  Dimensions,
  Easing,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import type { Props } from './types';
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
import Carousel from 'react-native-reanimated-carousel';
import { ICarouselInstance } from 'react-native-reanimated-carousel';
import { useMemo, useRef, useState } from 'react';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BothVibeGradientHeader from '../BothVibeGradientHeader';
import { Blurhash } from 'react-native-blurhash';
import FastImage from '@d11/react-native-fast-image';
import { Image } from 'react-native';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import useVideoPlayQuery, {
  VideoPlayQueryData,
} from '@hooks/useVideoPlayQuery';
import AnimatedLottieView from 'lottie-react-native';
// import { ResizeMode, VideoRef } from 'react-native-video';
import { AnalyticsManager, EventEnum } from '@managers';

const BG_COLORS = ['#194649', '#13233B'];
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const PovCardsPreview = ({
  variant,
  povDetails,
  version,
  onSnapToItem,
  onClose,
  showComplimentSection,
  onTapCompliment,
  selectedIndex,
  showReplyButton = false,
  onTapReply,
}: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const imageWidth = Dimensions.get('screen').width;
  const [currentIndex, setCurrentIndex] = useState(selectedIndex);
  const ref = useRef<ICarouselInstance>(null);
  const queryClient = useQueryClient();
  const { data: isMuted } = useVideoPlayQuery({
    select: (data) => data.isMuted,
  });
  const [isPlaying, setIsPlaying] = useState(true);
  const [loading, setLoading] = useState(false);
  const playValueHolder = useMemo(() => new Animated.Value(0), []);
  const videoRef = useRef<any>(null); // VideoRef

  const listToRender = useMemo(() => {
    const modifiedList = [...povDetails];
    if (version == 0) {
      modifiedList.unshift(povDetails[0]);
    }
    return modifiedList.filter((item) => item.cardType === 'schmooze_predicts');
  }, [povDetails, version]);

  const logNavigationEvent = (forward: boolean) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.POV2Preview,
      eventName: 'navigation button',
      properties: {
        direction: forward ? 'forward' : 'backward',
      },
    });
  };

  const onPressPrev = () => {
    logNavigationEvent(false);
    ref.current?.scrollTo({ count: -1, animated: true });
  };

  const onPressNext = () => {
    logNavigationEvent(true);
    ref.current?.scrollTo({ count: 1, animated: true });
  };

  const onPressCompliment = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.POV2Preview,
      eventName: 'compliment CTA clicked',
      properties: {
        from: variant === 'green' ? 'PR' : 'SY',
      },
    });
    onTapCompliment(currentIndex);
  };

  const handleOnPress = () => {
    if (isPlaying) {
      pauseVideo();
    } else {
      playVideo();
    }
    setIsPlaying(!isPlaying);
  };
  const pauseVideo = async () => {
    if (videoRef.current) {
      Animated.timing(playValueHolder, {
        toValue: 1,
        duration: 100,
        easing: Easing.ease,
        useNativeDriver: false,
      }).start((res) => {
        if (res.finished) {
          videoRef.current?.pause();
        }
      });
    }
  };
  const playVideo = () => {
    Animated.timing(playValueHolder, {
      toValue: 0,
      duration: 100,
      easing: Easing.ease,
      useNativeDriver: false,
    }).start((res) => {
      if (res.finished) {
        videoRef.current?.resume();
      }
    });
  };

  const toggleMute = () => {
    queryClient.setQueryData(
      QueryKeyGenerator.MemeVideoPlay(),
      (prev: VideoPlayQueryData) => {
        return { ...prev, isMuted: !prev.isMuted };
      }
    );
  };

  //TODO: check video meme
  const renderItem = ({ item: povItem }) => {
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
              <Show
                when={!!povItem.contentBlurhash}
                fallback={
                  <Image
                    blurRadius={50}
                    resizeMode="cover"
                    source={{ uri: povItem.thumbnailUrl ?? '' }}
                    style={StyleSheet.absoluteFillObject}
                  />
                }
              >
                <Blurhash
                  blurhash={povItem.contentBlurhash}
                  style={StyleSheet.absoluteFillObject}
                />
              </Show>
              <Show
                when={povItem.contentType === 'video'}
                fallback={
                  <FastImage
                    resizeMode="contain"
                    source={{ uri: povItem.thumbnailUrl ?? '' }}
                    style={styles.povMeme}
                  />
                }
              >
                <Pressable style={styles.videoView} onPress={handleOnPress}>
                  {/* <VideoContent
                    ref={videoRef}
                    repeat
                    muted={isMuted}
                    resizeMode={ResizeMode.CONTAIN}
                    // shouldPlay={currentIndex === index} //TODO:
                    source={{ uri: povItem.contentUrl }}
                    onLoad={() => setLoading(false)}
                    onLoadStart={() => setLoading(true)}
                  /> */}
                  {null}

                  <AnimatedPressable
                    style={[styles.pressablePlay, { opacity: playValueHolder }]}
                    onPress={handleOnPress}
                  >
                    <FastImage
                      source={require('@images/UGCFlow/MemePreview.webp')}
                      style={{ flex: 1 }}
                    />
                  </AnimatedPressable>
                </Pressable>
              </Show>
            </View>
            {povItem.contentType === 'video' && isPlaying ? (
              <Pressable style={styles.muteIcon} onPress={toggleMute}>
                {isMuted ? (
                  <UnMuteIcon
                    color={colors.common.white}
                    fillColor={colors.common.white}
                    size={dimensions[5]}
                  />
                ) : (
                  <MuteIcon
                    color={colors.common.white}
                    fillColor={colors.common.white}
                    size={dimensions[5]}
                  />
                )}
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>
    );
  };

  const logSwipeEvent = (forward: boolean) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.POV2Preview,
      eventName: 'navigation Swipe',
      properties: {
        direction: forward ? 'forward' : 'backward',
      },
    });
  };

  const onIndexChange = (index: number) => {
    if (currentIndex !== index && currentIndex < index) {
      logSwipeEvent(true);
    }
    if (currentIndex !== index && currentIndex > index) {
      logSwipeEvent(false);
    }
    setCurrentIndex(index);
    if (onSnapToItem) onSnapToItem(index);
  };

  const onTapSendReply = () => {
    if (onTapReply) onTapReply(currentIndex);
    onClose();
  };

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={BG_COLORS}
        locations={[0, 1]}
        style={styles.screenBgGradient}
      />
      <View style={[styles.headerView, wrapperStyle]}>
        <View style={styles.headerInside}>
          <Pressable style={styles.closeButtonWrap} onPress={onClose}>
            <CrossIcon color={colors.background.white} size={dimensions[6]} />
          </Pressable>
          <Show when={listToRender.length > 1}>
            <StyledText style={styles.insightsCount} variant="b2-m">{`${
              currentIndex + 1
            }/${listToRender.length}`}</StyledText>
          </Show>
        </View>
      </View>
      <BothVibeGradientHeader />
      <View style={styles.cardsView}>
        <View style={styles.carouselWrap}>
          <Carousel
            ref={ref}
            pagingEnabled
            data={listToRender}
            defaultIndex={currentIndex}
            loop={false}
            renderItem={renderItem}
            style={styles.insideWrapper}
            testID={'test'}
            width={imageWidth}
            panGestureHandlerProps={{
              activeOffsetX:
                listToRender.length > 1 ? [-10, 10] : [-1000, 1000],
            }}
            onSnapToItem={onIndexChange}
          />
        </View>
      </View>
      <Show
        when={
          showComplimentSection || showReplyButton || listToRender.length > 1
        }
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
            when={showComplimentSection}
            fallback={
              <Show when={showReplyButton}>
                <PrimaryButton
                  borderWidth={0}
                  label=""
                  size="md"
                  customChild={
                    <View style={styles.sendMessage}>
                      <StyledText style={styles.sendMessageText}>
                        Send message
                      </StyledText>
                      <View style={styles.sendIcon}>
                        <SendIcon
                          color={colors.common.white}
                          fillColor={colors.common.transparent}
                          strokeWidth={2}
                        />
                      </View>
                    </View>
                  }
                  onPress={onTapSendReply}
                />
              </Show>
            }
          >
            <Pressable
              style={styles.complimentWrap}
              onPress={onPressCompliment}
            >
              <FastImage
                source={require('@images/common/Thunder3D.webp')}
                style={styles.complimentIcon}
              />
              <StyledText style={styles.complimentText}>Compliment</StyledText>
            </Pressable>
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
};

export default PovCardsPreview;
