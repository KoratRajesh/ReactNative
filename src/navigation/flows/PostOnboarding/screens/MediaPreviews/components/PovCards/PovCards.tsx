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
  Show,
  StyledText,
  UnMuteIcon,
} from '@components';
import Carousel from 'react-native-reanimated-carousel';
import { ICarouselInstance } from 'react-native-reanimated-carousel';
import { useMemo, useRef, useState } from 'react';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Blurhash } from 'react-native-blurhash';
import FastImage from 'react-native-fast-image';
import { Image } from 'react-native';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import useVideoPlayQuery, {
  VideoPlayQueryData,
} from '@hooks/useVideoPlayQuery';
import AnimatedLottieView from 'lottie-react-native';
import { ResizeMode, Video } from 'expo-av';
import { VideoContent } from '@components';
import convertToProxy from 'react-native-video-cache';
import { AnalyticsManager, EventEnum } from '@managers';
import { BothVibeGradientHeader } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields/HumorMatch/components';

const BG_COLORS = ['#194649', '#13233B'];
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const PovCards = ({
  povDetails = [],
  index,
  showCompliment,
  onTapClose,
  onTapCompliment,
}: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const imageWidth = Dimensions.get('screen').width;
  const [currentIndex, setCurrentIndex] = useState(index);
  const ref = useRef<ICarouselInstance>(null);
  const queryClient = useQueryClient();
  const { data: isMuted } = useVideoPlayQuery({
    select: (data) => data.isMuted,
  });
  const [isPlaying, setIsPlaying] = useState(true);
  const [loading, setLoading] = useState(false);
  const playValueHolder = useMemo(() => new Animated.Value(0), []);
  const videoRef = useRef<Video>(null);

  const listToRender = useMemo(() => {
    const modifiedList = [...povDetails];
    //TODO:
    // if (version == 0) {
    //   modifiedList.unshift(povDetails[0]);
    // }
    return modifiedList.filter((item) => item.cardType === 'schmooze_predicts');
  }, [povDetails]);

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
        // from: variant === 'green' ? 'PR' : 'SY', //TODO:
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
          videoRef.current?.pauseAsync();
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
        videoRef.current?.playAsync();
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
                  loop
                  cacheComposition={false}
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
                  <VideoContent
                    ref={videoRef}
                    isLooping
                    isMuted={isMuted}
                    resizeMode={ResizeMode.CONTAIN}
                    // shouldPlay={currentIndex === index} //TODO:
                    source={{ uri: convertToProxy(povItem.contentUrl) }}
                    onLoad={() => setLoading(false)}
                    onLoadStart={() => setLoading(true)}
                  />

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
    // if (onSnapToItem) onSnapToItem(index);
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
          <Pressable style={styles.closeButtonWrap} onPress={onTapClose}>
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
      <Show when={showCompliment || listToRender.length > 1}>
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
          <Show when={showCompliment}>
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
};

export default PovCards;
