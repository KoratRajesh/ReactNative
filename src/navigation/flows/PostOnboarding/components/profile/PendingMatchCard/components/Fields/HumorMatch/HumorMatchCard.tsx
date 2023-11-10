import {
  Animated,
  Dimensions,
  Easing,
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import RotatingImages from './RotatingImages/RotatingImages';
import {
  DynamicCarousel,
  FullScreenIcon,
  IconButton,
  MuteIcon,
  OutlinedText,
  Show,
  StyledText,
  UnMuteIcon,
  VideoContent,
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
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ICarouselInstance } from 'react-native-reanimated-carousel';
import ImageListModal from '../../../../ImageListModal/ImageListModal';
import { AnalyticsManager, EventEnum } from '@managers';

import AnimatedLottieView from 'lottie-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'react-native';
import ComplimentSection from '../../ComplimentSection';
import { ResizeMode } from 'expo-av';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import { ScrollPercentValueContext } from '../../../providers';
const povDetails = [
  'https://res.cloudinary.com/schmooze/video/upload/v1688131703/app-assets/syd_video_tlo3li.mp4',
  'https://res.cloudinary.com/schmooze/video/upload/v1695378255/app-assets/outreach_eng_video_2_kbotzh.mp4',
  'https://res.cloudinary.com/schmooze/image/upload/v1699532008/user-profile-pics/csd0bqy918r9jxy8ijhb.jpg',
];
const HumorMatchCard = ({
  variant,
  humorScore,
  matchName,
  matchProfilePhoto,
  // povDetails,
  matchID,
  setShowRive,
  showRive,
  povAnimationComplete,
  onSnapToItem,
  screen,
}: Props) => {
  const cardScrollPercent = useContext(ScrollPercentValueContext);
  console.log({ cardScrollPercent });
  const videoOutOfRange = cardScrollPercent < 3 || cardScrollPercent > 40;
  const { data: isMuted } = useVideoPlayQuery({
    select: (data) => data.isMuted,
  });
  const { data: selfPhoto } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const opacityValue = useMemo(() => new Animated.Value(0.6), []);

  const onAnimationStart = useCallback(() => {
    Animated.timing(opacityValue, {
      toValue: 0,
      duration: 1000,
      easing: Easing.ease,
      useNativeDriver: false,
    }).start();
  }, [opacityValue]);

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
  const extraBorderStyles: ViewStyle = {
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  };
  const topBorderStyles = {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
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
  const queryClient = useQueryClient();
  const [showVideo, setShowVideo] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showContent, setShowContent] = useState(true);
  const [cardHeight, setCardHeight] = useState(0);
  const snapToItem = (index: number) => {
    setCurrentIndex(index);
    if (onSnapToItem) onSnapToItem(index);
  };

  //TODO add recycling key
  const updatePlaybackProgress = useCallback(() => {
    setTimeout(() => {
      // hideVideo();
      setShowVideo(false);
      // onContentAnimationStart();
      setShowContent(true);
      setShowTapLottie(true);
    }, 5500);

    setTimeout(() => {
      setShowRive(false);
    }, 5400);

    setTimeout(() => {
      onAnimationStart();
    }, 3000);
    setTimeout(() => {
      if (povAnimationComplete) povAnimationComplete();
    }, 6000);
  }, [onAnimationStart, povAnimationComplete, setShowRive]);
  useEffect(() => {
    if (screen && screen == 'chat') {
      setShowContent(true);
    } else if (config && !config.ufoLaunched) {
      setShowContent(false);
    }
  }, [config, screen]);
  const opacityAnimation = useRef(new Animated.Value(0)).current;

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

  useEffect(() => {
    if (showRive) {
      setShowVideo(true);
      updatePlaybackProgress();
    }
  }, [showRive, updatePlaybackProgress]);
  const showModal = (index: number) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Expand X-Factor',
      properties: {
        otherUserId: matchID,
        index: index + 1,
        screen: variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
      },
    });
    openModal(index - 1);
  };
  const cardHeightSetter = useCallback(
    (e: LayoutChangeEvent) => setCardHeight(e.nativeEvent.layout.height),
    []
  );

  return (
    <View onLayout={cardHeightSetter}>
      <DynamicCarousel
        ref={ref}
        loop
        data={['1', ...povDetails.map((p) => p)]}
        imageHeight={imageHeight}
        imageWidth={imageWidth}
        renderItem={({ index, item }) => {
          if (index != 0) {
            const isVideo = item.endsWith('.mp4');
            return (
              <>
                <Pressable
                  style={{ flex: 1 }}
                  onPress={() => toggleMute(isVideo)}
                >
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
                        onPress={() => showModal(index)}
                      />
                    </View>
                    <Image
                      blurRadius={75}
                      resizeMode="cover"
                      source={{
                        uri: povDetails[index - 1].replace('.mp4', '.webp'),
                      }}
                      style={[
                        {
                          ...StyleSheet.absoluteFillObject,
                        },
                        topBorderStyles,
                      ]}
                    />
                    <Show
                      when={isVideo}
                      fallback={
                        <FastImage
                          resizeMode="contain"
                          source={{ uri: povDetails[index - 1] }}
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
                          source={{ uri: povDetails[index - 1] }}
                          style={styles.povMeme}
                          shouldPlay={
                            currentIndex === index &&
                            !isModalOpen &&
                            !videoOutOfRange
                          }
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
                  <LinearGradient
                    colors={['#102E42', '#000000']}
                    style={[
                      styles.upperDodgeContainer,
                      variant == 'blue' ? extraBorderStyles : null,
                    ]}
                  >
                    <StyledText
                      numberOfLines={2}
                      style={styles.dodgeText}
                      variant="b2-m"
                    >
                      {`${isModalOpen} ${currentIndex} of ${index}`}
                    </StyledText>
                  </LinearGradient>
                </Pressable>
                <FastImage
                  source={require('@images/common/PredictionTooltip.webp')}
                  style={styles.predictionTooltip}
                />
              </>
            );
          } else {
            return (
              <>
                <LinearGradient
                  colors={backgroundImage}
                  style={[
                    { flex: 1 },
                    topBorderStyles,
                    variant == 'blue' ? extraBorderStyles : null,
                  ]}
                >
                  <LinearGradient
                    locations={[0, 0.0556, 0.0845]}
                    colors={[
                      'rgba(0, 0, 0, 0.414)',
                      'rgba(0, 0, 0, 0.078)',
                      'rgba(0, 0, 0, 0)',
                    ]}
                    style={{
                      ...StyleSheet.absoluteFillObject,
                      borderRadius: 12,
                    }}
                  />
                  <FastImage
                    source={require('@images/match-recommendation-screen/doddlecard.webp')}
                    style={{
                      width: imageWidth,
                      height: imageHeight - 69,
                      position: 'absolute',
                      opacity: 0.6,
                    }}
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
                      variant == 'blue' ? extraBorderStyles : null,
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
                  <ImageListModal
                    imageList={povDetails.map((p) => p)}
                    isVisible={isModalOpen}
                    title={''}
                    visibleTileIndex={initialVisibleIndex}
                    onClose={closeModal}
                  />
                  {showTapLottie ? (
                    <AnimatedLottieView
                      autoPlay
                      source={require('@assets/lottie/match-recommendation/pov-tap.json')}
                      style={{
                        position: 'absolute',
                        right: dimensions[2],
                        alignSelf: 'center',
                        top: imageHeight / 2 - 30,
                        height: 100,
                        width: 100,
                      }}
                    />
                  ) : null}
                </LinearGradient>

                <Show fallback={<View />} when={showVideo}>
                  <View
                    style={[
                      styles.background,
                      {
                        borderRadius: 12,
                        overflow: 'hidden',
                      },
                    ]}
                  >
                    <AnimatedLottieView
                      autoPlay={showRive}
                      loop={false}
                      style={[styles.background, { borderRadius: 12 }]}
                      source={
                        variant === 'blue'
                          ? require('@lottie/match-recommendation/pov-intro-blue.json')
                          : require('@lottie/match-recommendation/pov-intro.json')
                      }
                    />
                  </View>
                </Show>
              </>
            );
          }
        }}
        onSnapToItem={snapToItem}
        onScrollStart={() => {
          setShowTapLottie(false);
        }}
      />
      <Show when={variant == 'green'}>
        <ComplimentSection
          borderRadius={12}
          section="POV_MEMES"
          variant={variant}
        />
      </Show>
    </View>
  );
};

export default HumorMatchCard;
