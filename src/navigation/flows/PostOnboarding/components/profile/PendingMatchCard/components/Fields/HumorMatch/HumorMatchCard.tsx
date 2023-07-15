import {
  Animated,
  Dimensions,
  Easing,
  ImageBackground,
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
import { Image } from 'expo-image';
import { styles } from './styles';
import { colors, dimensions } from '@foundation';
import type { Props } from './types';
import {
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

import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

import AnimatedLottieView from 'lottie-react-native';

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
}: Props) => {
  const { data: selfPhoto } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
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
      ? require('@images/match-recommendation-screen/bluecard.webp')
      : require('@images/match-recommendation-screen/Greencard.webp');
  const bottomSource =
    variant === 'blue'
      ? require('@images/match-recommendation-screen/bluebottom.webp')
      : require('@images/match-recommendation-screen/Vector.webp');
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
      properties: { otherUserId: matchID, index: index + 1 },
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

  useEffect(() => {
    console.log(data, 'videoPlay');

    if (videoRef.current && !!data) {
      setTimeout(() => {
        videoRef.current?.playAsync();
      }, 2000);
    }
  }, [data]);

  useEffect(() => {
    if (!primitiveStorage.getBoolean(MetaInfoStorageKeys.UfoLaunched)) {
      setShowContent(false);
    }
  }, []);

  useEffect(() => {
    if (showRive) {
      setShowVideo(true);
    }
  }, [showRive]);
  // const [showComponents, setShowComponents] = useState(false);

  // useEffect(() => {
  //   if (primitiveStorage.getBoolean(MetaInfoStorageKeys.UfoLaunched)) {

  //   }
  // },[]);

  // const status = await Video.

  // useEffect(() => {
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [showRive]);
  let started = 1;
  const updatePlaybackProgress = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      const progressValue =
        (status.positionMillis / (status.durationMillis ?? 1)) * 100;

      if (progressValue > 1 && started == 1) {
        started = 0;
        console.log('progressValue', progressValue);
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
            properties: { otherUserId: matchID, index: index + 1 },
          });
          openModal(index - 1);
        };

        if (index != 0) {
          return (
            <View style={styles.povContainer}>
              <View style={styles.upperDodgeContainer}>
                <StyledText style={styles.dodgeText} variant="h4">
                  {povDetails[index - 1].prompt}
                </StyledText>
              </View>
              <Pressable style={styles.previousButton} onPress={onPressPrev} />
              <Pressable
                style={styles.nextButton}
                onPress={() => onPressNext(index)}
              />
              <View style={styles.fullScreenIcon}>
                <IconButton
                  colorScheme="white"
                  size="sm"
                  icon={
                    <FullScreenIcon color={colors.black} size={dimensions[4]} />
                  }
                  onPress={showModal}
                />
              </View>
              <Image
                contentFit="contain"
                source={povDetails[index - 1].contentUrl}
                style={styles.povMeme}
              />
            </View>
          );
        } else {
          return (
            <ImageBackground
              imageStyle={styles.backgroundImageContainer}
              resizeMode="cover"
              source={backgroundImage}
              style={styles.backgroundContainer}
            >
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
              <ImageBackground
                imageStyle={styles.vectorImageContainer}
                source={bottomSource}
                style={[
                  styles.vectorContainer,
                  { opacity: showContent ? 1 : 0 },
                ]}
              >
                <View style={styles.lowerDodgeContainer}>
                  <Image
                    source={require('@images/match-recommendation-screen/Dodge.webp')}
                    style={styles.dodgeImage}
                  />
                  <StyledText style={styles.dodgeText} variant="h4">
                    {`Swipe to see how you vibe with\n${matchName}`}
                  </StyledText>
                </View>
              </ImageBackground>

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
                  onLoad={() => {
                    console.log('onLoad');
                    // Animated.timing(playValueHolder, {
                    //   toValue: 1,
                    //   duration: 400,
                    //   easing: Easing.ease,
                    //   useNativeDriver: false,
                    // }).start();
                  }}
                  // }
                />

                {/* <Rive
                  ref={riveRef}
                  alignment={Alignment.Center}
                  fit={Fit.Cover}
                  style={styles.background}
                  url={animationUrl}
                  onPlay={() => {
                    setTimeout(() => {
                      setShowRive(false);
                      onContentAnimationStart();
                    }, 4000);

                    setTimeout(() => {
                      onAnimationStart();
                    }, 3000);
                    setTimeout(() => {
                      if (povAnimationComplete) povAnimationComplete();
                    }, 7000);
                  }}
                  onStateChanged={(machine, state) => {
                    console.log(machine, state);
                  }}
                /> */}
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
            </ImageBackground>
          );
        }
      }}
      onScrollStart={() => {
        setShowTapLottie(false);
      }}
    />
  );
};

export default HumorMatchCard;
