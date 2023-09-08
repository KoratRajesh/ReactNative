import {
  Animated,
  Dimensions,
  Easing,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import RotatingImages from './RotatingImages/RotatingImages';
import {
  DynamicCarousel,
  FullScreenIcon,
  IconButton,
  OutlinedText,
  Show,
  StyledText,
} from '@components';
import FastImage from 'react-native-fast-image';
import { styles } from './styles';
import { colors, dimensions } from '@foundation';
import type { Props } from './types';
import {
  useFetchInitData,
  useModalDisclosure,
  useUserDetailsQuery,
  useVideoPlayQuery,
} from '@hooks';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ICarouselInstance } from 'react-native-reanimated-carousel';
import ImageListModal from '../../../../ImageListModal/ImageListModal';
import { AnalyticsManager, EventEnum } from '@managers';

import { useAssets } from 'expo-asset';
import { AVPlaybackStatus, ResizeMode, Video } from 'expo-av';

import AnimatedLottieView from 'lottie-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'react-native';

const HumorMatchCard = ({
  variant,
  humorScore,
  matchName,
  matchProfilePhoto,
  povDetails,
  matchID,
  setShowRive,
  showRive,
  povAnimationComplete,
  onSnapToItem,
  screen,
}: Props) => {
  const { data: selfPhoto } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const opacityValue = useMemo(() => new Animated.Value(0.6), []);

  const onAnimationStart = () => {
    Animated.timing(opacityValue, {
      toValue: 0,
      duration: 1000,
      easing: Easing.ease,
      useNativeDriver: false,
    }).start();
  };

  const AnimatedView = Animated.createAnimatedComponent(View);

  const backgroundImage =
    variant === 'blue'
      ? ['#5396C6', '#2B6D82', '#0B2A39']
      : ['#68AA7A', '#97C37E', '#A3C686'];
  const bottomSource =
    variant === 'blue' ? ['#205669', '#205669'] : ['#81A97C', '#5A775F'];
  const compatibilityTextStyles = {
    color: variant === 'blue' ? colors.white : colors.black,
  };
  const imageWidth = Dimensions.get('screen').width - dimensions[10];
  const imageHeight = (imageWidth * 4) / 3;

  const { isModalOpen, initialVisibleIndex, closeModal, openModal } =
    useModalDisclosure();

  const ref = useRef<ICarouselInstance>(null);

  const onPressNext = (index: number) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Tap on X-Factor',
      properties: {
        otherUserId: matchID,
        index: index + 1,
        screen: variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
      },
    });
    ref.current?.scrollTo({ count: 1, animated: true });
    setTimeout(() => {
      setShowTapLottie(false);
    }, 200);
  };
  const onPressPrev = () => {
    ref.current?.scrollTo({ count: -1, animated: true });
    setTimeout(() => {
      setShowTapLottie(false);
    }, 200);
  };

  const [showTapLottie, setShowTapLottie] = useState(false);

  const videoRef = useRef<Video>(null);

  const [showVideo, setShowVideo] = useState(false);

  const [showContent, setShowContent] = useState(true);

  const { data } = useVideoPlayQuery();
  //TODO add recycling key
  useEffect(() => {
    if (videoRef.current && !!data) {
      setTimeout(() => {
        videoRef.current?.playAsync();
      }, 2000);
    }
  }, [data]);

  useEffect(() => {
    if (screen && screen == 'chat') {
      setShowContent(true);
    }
  }, [screen]);

  useEffect(() => {
    if (config && !config.ufoLaunched) {
      setShowContent(false);
    }
  }, [config]);

  useEffect(() => {
    if (showRive) {
      setShowVideo(true);
    }
  }, [showRive]);

  let started = 1;
  const updatePlaybackProgress = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      const progressValue =
        (status.positionMillis / (status.durationMillis ?? 1)) * 100;

      if (progressValue > 1 && started == 1) {
        started = 0;
        setTimeout(() => {
          // hideVideo();
          setShowVideo(false);
          // onContentAnimationStart();
          setShowContent(true);
          setShowTapLottie(true);
        }, 5000);

        setTimeout(() => {
          setShowRive(false);
        }, 5400);

        setTimeout(() => {
          onAnimationStart();
        }, 3000);
        setTimeout(() => {
          if (povAnimationComplete) povAnimationComplete();
        }, 6000);
      }
    }
  };

  const [videoAssets] = useAssets([
    variant === 'blue'
      ? require('@assets/videos/ufo-blue.mp4')
      : require('@assets/videos/ufo.mp4'),
  ]);

  return (
    <DynamicCarousel
      ref={ref}
      loop
      data={['1', ...povDetails.map((p) => p.prompt)]}
      imageHeight={imageHeight}
      imageWidth={imageWidth}
      renderItem={({ index }) => {
        const showModal = () => {
          AnalyticsManager.logEvent({
            eventType: EventEnum.MatchRecCard,
            eventName: 'Expand X-Factor',
            properties: {
              otherUserId: matchID,
              index: index + 1,
              screen:
                variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
            },
          });
          openModal(index - 1);
        };
        if (index != 0) {
          return (
            <>
              <View style={{ flex: 1 }}>
                <LinearGradient
                  locations={[0, 0.0556, 0.0845]}
                  style={{ ...StyleSheet.absoluteFillObject, borderRadius: 12 }}
                  colors={[
                    'rgba(0, 0, 0, 0.414)',
                    'rgba(0, 0, 0, 0.078)',
                    'rgba(0, 0, 0, 0)',
                  ]}
                />
                <View style={styles.povContainer}>
                  <Pressable
                    style={styles.previousButton}
                    onPress={onPressPrev}
                  />
                  <Pressable
                    style={styles.nextButton}
                    onPress={() => onPressNext(index)}
                  />
                  <View style={styles.fullScreenIcon}>
                    <IconButton
                      colorScheme="white"
                      size="sm"
                      icon={
                        <FullScreenIcon
                          color={colors.black}
                          size={dimensions[4]}
                        />
                      }
                      onPress={showModal}
                    />
                  </View>
                  <Image
                    blurRadius={75}
                    resizeMode="cover"
                    source={{ uri: povDetails[index - 1].contentUrl }}
                    style={{
                      ...StyleSheet.absoluteFillObject,
                      borderTopLeftRadius: 12,
                      borderTopRightRadius: 12,
                    }}
                  />
                  <FastImage
                    resizeMode="contain"
                    source={{ uri: povDetails[index - 1].contentUrl }}
                    style={styles.povMeme}
                  />
                </View>
                <LinearGradient
                  colors={['#102E42', '#000000']}
                  style={styles.upperDodgeContainer}
                >
                  <StyledText
                    numberOfLines={2}
                    style={styles.dodgeText}
                    variant="b2-m"
                  >
                    {povDetails[index - 1].prompt}
                  </StyledText>
                </LinearGradient>
              </View>
              <FastImage
                source={require('@images/common/PredictionTooltip.webp')}
                style={{
                  height: 25,
                  width: 120,
                  position: 'absolute',
                  bottom: 57,
                  left: 16,
                }}
              />
            </>
          );
        } else {
          return (
            <>
              <LinearGradient
                colors={backgroundImage}
                style={{ flex: 1, borderRadius: 12 }}
              >
                <LinearGradient
                  locations={[0, 0.0556, 0.0845]}
                  style={{ ...StyleSheet.absoluteFillObject, borderRadius: 12 }}
                  colors={[
                    'rgba(0, 0, 0, 0.414)',
                    'rgba(0, 0, 0, 0.078)',
                    'rgba(0, 0, 0, 0)',
                  ]}
                />
                {!showContent ? (
                  <AnimatedView
                    style={{
                      borderRadius: 12,
                      backgroundColor: colors.black,
                      opacity: opacityValue,
                      ...StyleSheet.absoluteFillObject,
                    }}
                  />
                ) : null}
                <View style={styles.container}>
                  <View
                    style={[
                      styles.imageContainer,
                      { opacity: showContent ? 1 : 0 },
                    ]}
                  >
                    <RotatingImages
                      matchPhoto={matchProfilePhoto}
                      selfPhoto={selfPhoto?.[0]?.photoUrl ?? ''}
                      variant={variant}
                    />
                  </View>

                  <Pressable
                    style={styles.previousButton}
                    onPress={onPressPrev}
                  />
                  <Pressable
                    style={styles.nextButton}
                    onPress={() => onPressNext(index)}
                  />

                  <View
                    style={[
                      styles.compatibilityContainer,
                      { opacity: !showContent ? 0 : 1 },
                    ]}
                  >
                    <StyledText style={compatibilityTextStyles} variant="h4">
                      Compatibility Score
                    </StyledText>
                    <OutlinedText variant="h2">{`${humorScore}%`}</OutlinedText>
                  </View>
                </View>
                <LinearGradient
                  colors={bottomSource}
                  style={[
                    styles.lowerDodgeContainer,
                    { opacity: showContent ? 1 : 0 },
                  ]}
                >
                  <FastImage
                    source={require('@images/match-recommendation-screen/starssdodge.webp')}
                    style={styles.dodgeImage}
                  />
                  <StyledText style={styles.dodgeText} variant="h4">
                    {`Swipe to see how you vibe with ${matchName}`}
                  </StyledText>
                </LinearGradient>
                {/* </ImageBackground> */}

                <Show fallback={<View />} when={!!videoAssets && showVideo}>
                  <Video
                    key={'video'}
                    ref={videoRef}
                    progressUpdateIntervalMillis={16}
                    resizeMode={ResizeMode.COVER}
                    shouldPlay={showRive}
                    style={[styles.background, { borderRadius: 12 }]}
                    source={
                      videoAssets
                        ? videoAssets[0]
                        : {
                            uri: 'https://res.cloudinary.com/schmooze/video/upload/v1689413478/New_Artboard_-_Timeline_1_2_weva80.mp4',
                          }
                    }
                    onPlaybackStatusUpdate={updatePlaybackProgress}
                  />
                </Show>

                <ImageListModal
                  imageList={povDetails.map((p) => p.contentUrl)}
                  isVisible={isModalOpen}
                  title={''}
                  visibleTileIndex={initialVisibleIndex}
                  onClose={closeModal}
                />
                {showTapLottie ? (
                  <AnimatedLottieView
                    autoPlay
                    source={require('@assets/lottie/common/tap.json')}
                    style={{
                      position: 'absolute',
                      right: dimensions[3],
                      alignSelf: 'center',
                      top: imageHeight / 2 - 20,
                      height: 80,
                      width: 80,
                    }}
                  />
                ) : null}
              </LinearGradient>

              <FastImage
                source={require('@images/match-recommendation-screen/doddlecard.webp')}
                style={{
                  width: imageWidth,
                  height: imageHeight - 69,
                  position: 'absolute',
                  opacity: 0.1,
                }}
              />
            </>
          );
        }
      }}
      onSnapToItem={onSnapToItem}
      onScrollStart={() => {
        setShowTapLottie(false);
      }}
    />
  );
};

export default HumorMatchCard;
