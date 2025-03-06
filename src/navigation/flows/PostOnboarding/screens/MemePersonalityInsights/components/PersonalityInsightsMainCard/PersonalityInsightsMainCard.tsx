import { Animated, Pressable, View } from 'react-native';
import styles from './styles';
import {
  BottomSheet,
  BottomSheetRef,
  GradientText,
  HighlightedText,
  OutlinedText,
  ShareUpsideIcon,
  Show,
  StyledText,
} from '@components';
import ItsMeOrNotButton from '../ItsMeOrNotButtons';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Props } from './types';
import { useEffect, useRef, useState } from 'react';
import AnimatedLottieView from 'lottie-react-native';
import AddToProfileGuideSheet from '../AddToProfileGuideSheet';
import PIAccuracyFeedbackSheet from '../PIAccuracyFeedbackSheet';
import { useUserDetailsQuery } from '@hooks';
import Toast from 'react-native-toast-message';
// import AddToMyProfileButtons from '../AddToMyProfileButtons';
// import ShareFeedbackButtons from '../ShareFeedbackButtons';

const gradientColors = ['#475A4E', '#2F3B41'];
const PersonalityInsightsMainCard = ({
  hideShareButton = false,
  forShareInsite,
}: // showAnimation = false,
Props) => {
  const addToProfileGuideSheetRef = useRef<BottomSheetRef>(null);
  const piAccuracyFeedbackSheetRef = useRef<BottomSheetRef>(null);
  const { data: user } = useUserDetailsQuery();
  const raysLottieRef = useRef<AnimatedLottieView>(null);
  const onTapClose = () => {
    addToProfileGuideSheetRef.current?.dismiss();
  };
  // const onTapShareFeedback = () => {
  //   piAccuracyFeedbackSheetRef.current?.present();
  // };
  const onSubmitFeedback = () => {
    piAccuracyFeedbackSheetRef.current?.dismiss();
    Toast.show({
      type: 'success',
      text1: `Feedback submitted! Thanks for helping us understand.`,
    });
  };
  const onTapNotMe = () => {
    piAccuracyFeedbackSheetRef.current?.present();
  };
  const onTapThatsMe = () => {
    startRotation();
  };
  // const onTapInfo = () => {
  //   addToProfileGuideSheetRef.current?.present();
  // };
  // const onTapAddToProfile = () => {};

  const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);

  //Rotate animation
  const rotation = useRef(new Animated.Value(0)).current;

  const startRotation = () => {
    raysLottieRef.current?.play();
    Animated.sequence([
      Animated.timing(rotation, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(rotation, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const rotateInterpolate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '45deg'],
  });

  const [imageWidth, setImageWidth] = useState(0);
  const onImageLoad = (event) => {
    const { width, height } = event.nativeEvent;
    const calculatedWidth = (width / height) * 100;
    setImageWidth(calculatedWidth);
  };

  const runAnimation = (
    animatedValues: Animated.Value[],
    toValue: number,
    duration: number
  ) => {
    return animatedValues.map((value) =>
      Animated.timing(value, {
        toValue,
        duration,
        useNativeDriver: true,
      })
    );
  };

  const opacityTitle = useRef(new Animated.Value(0)).current;
  const translateInfo = useRef(new Animated.Value(-50)).current;
  const opacityInfo = useRef(new Animated.Value(0)).current;
  const translateButtons = useRef(new Animated.Value(-50)).current;
  const opacityButtons = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const timeout = setTimeout(() => {
      Animated.parallel([
        ...runAnimation([translateInfo, translateButtons], 0, 500),
        ...runAnimation([opacityTitle, opacityInfo, opacityButtons], 1, 500),
      ]).start();
    }, 2000);
    return () => {
      clearTimeout(timeout);
    };
  }, [
    opacityButtons,
    opacityInfo,
    opacityTitle,
    translateButtons,
    translateInfo,
  ]);

  return (
    <View style={forShareInsite ? styles.shareWrapper : styles.wrapper}>
      <LinearGradient
        colors={gradientColors}
        style={forShareInsite ? styles.shareCard : styles.card}
      >
        <FastImage
          source={require('@images/meme-personality-insights/p2.webp')}
          style={styles.bgImage}
        />
        <Animated.View
          style={{
            opacity: opacityTitle,
            zIndex: 1,
          }}
        >
          <View style={styles.headerTitleWrap}>
            <GradientText
              gradientColors={['#E1F5A2', '#8DCFA3']}
              style={styles.gradientText}
            >
              {forShareInsite
                ? `MY PERSONALITY INSIGHTS`
                : `YOUR PERSONALITY INSIGHTS`}
            </GradientText>
            <Show when={!hideShareButton}>
              <Pressable style={styles.shareButton}>
                <ShareUpsideIcon
                  color={colors.typography.tDisabled}
                  size={dimensions[3.5]}
                />
              </Pressable>
            </Show>
          </View>
        </Animated.View>
        <Animated.View
          style={{
            transform: [{ translateY: translateInfo }],
            opacity: opacityInfo,
            zIndex: 1,
          }}
        >
          <AnimatedLottieView
            ref={raysLottieRef}
            cacheComposition={false}
            loop={false}
            source={require('@assets/lottie/personality-insights/rays.json')}
            speed={1.5}
            style={[
              styles.rayLottie,
              { top: dimensions[10], left: dimensions[5] },
            ]}
          />
          <View style={styles.infoWrap}>
            <AnimatedFastImage
              resizeMode="contain"
              source={require('@images/meme-personality-insights/g3.webp')}
              style={[
                styles.graphics,
                {
                  width: imageWidth,
                  transform: [{ rotate: rotateInterpolate }],
                },
              ]}
              onLoad={onImageLoad}
            />
            <HighlightedText
              backgroundColor={colors.common.black + convertBase100ToHex(80)}
              color={colors.background.tidalGreen}
              coloredWords={['bookstore']}
              normalColor={colors.common.white}
              text={`You can get lost among shelves of a where stories come alive. You can get lost among the shelves of a  where stories come alive. You can get lost among the shelves of a bookstore.`}
            />
          </View>
        </Animated.View>
        <Show
          when={!forShareInsite}
          fallback={
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Show when={!!user?.userMedia}>
                <FastImage
                  resizeMode="cover"
                  source={{ uri: user?.userMedia?.[0]?.photoUrl ?? '' }}
                  style={{
                    height: 28,
                    width: 28,
                    borderRadius: borderRadii.full,
                  }}
                />
              </Show>
              <View>
                <StyledText
                  style={{ color: colors.common.white }}
                  variant="b2-m"
                >
                  {user?.firstName}
                </StyledText>
                <StyledText
                  style={{ color: colors.typography.tDisabled }}
                  variant="c2-m"
                >
                  Curated by Schmooze based on your meme swipes
                </StyledText>
              </View>
            </View>
          }
        >
          <Animated.View
            style={{
              opacity: opacityTitle,
              zIndex: 1,
            }}
          >
            <StyledText style={styles.suggestionTextWrap}>
              <StyledText style={styles.bullet} variant="c1">
                ✦
              </StyledText>{' '}
              <StyledText style={styles.suggestionText} variant="b2-ri">
                Created by Schmooze, designed for you!
              </StyledText>
            </StyledText>
          </Animated.View>
        </Show>
      </LinearGradient>
      <Show
        when={!forShareInsite}
        fallback={
          <View
            style={{
              paddingHorizontal: 16,
              paddingVertical: 8,
              gap: 4,
              flexDirection: 'row',
              justifyContent: 'flex-end',
            }}
          >
            <FastImage
              resizeMode="contain"
              source={require('@images/meme-personality-insights/flying_doge.webp')}
              style={{ height: 20, width: 20 }}
            />
            <OutlinedText variant="b2-m">SCHMOOZE </OutlinedText>
          </View>
        }
      >
        <View style={styles.buttonContainer}>
          <Animated.View
            style={{
              transform: [{ translateY: translateButtons }],
              opacity: opacityButtons,
              zIndex: 0,
            }}
          >
            {/* <ShareFeedbackButtons onTapShareFeedback={onTapShareFeedback} /> */}
            <ItsMeOrNotButton
              onTapNotMe={onTapNotMe}
              onTapThatsMe={onTapThatsMe}
            />
            {/* <AddToMyProfileButtons
            isAdded={false}
            onTapAddToProfile={onTapAddToProfile}
            onTapInfo={onTapInfo}
          /> */}
          </Animated.View>
        </View>
      </Show>
      <BottomSheet ref={addToProfileGuideSheetRef}>
        <AddToProfileGuideSheet onTapClose={onTapClose} />
      </BottomSheet>
      <BottomSheet ref={piAccuracyFeedbackSheetRef}>
        <PIAccuracyFeedbackSheet
          isLoading={false}
          onSubmit={onSubmitFeedback}
        />
      </BottomSheet>
    </View>
  );
};

export default PersonalityInsightsMainCard;
