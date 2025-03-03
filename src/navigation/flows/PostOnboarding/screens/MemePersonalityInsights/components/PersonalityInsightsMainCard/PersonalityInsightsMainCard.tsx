import { Animated, View } from 'react-native';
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
import { useRef, useState } from 'react';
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
}: Props) => {
  const addToProfileGuideSheetRef = useRef<BottomSheetRef>(null);
  const piAccuracyFeedbackSheetRef = useRef<BottomSheetRef>(null);

  const { data: user } = useUserDetailsQuery();
  // const titleOpacity = useRef(new Animated.Value(0)).current;
  // const titleTranslateY = useRef(new Animated.Value(20)).current;
  // const iconOpacity = useRef(new Animated.Value(0)).current;
  // const iconTranslateY = useRef(new Animated.Value(20)).current;
  // const infoOpacity = useRef(new Animated.Value(0)).current;
  // const infoTranslateY = useRef(new Animated.Value(20)).current;
  // const buttonsOpacity = useRef(new Animated.Value(0)).current;
  // const buttonsTranslateY = useRef(new Animated.Value(20)).current;

  // useEffect(() => {
  //   if (showAnimation) {
  //     const animateElement = (
  //       opacity: Animated.Value,
  //       translateY: Animated.Value,
  //       delay: number
  //     ) => {
  //       Animated.sequence([
  //         Animated.delay(delay),
  //         Animated.parallel([
  //           Animated.timing(opacity, {
  //             toValue: 1,
  //             duration: 500,
  //             useNativeDriver: true,
  //           }),
  //           Animated.timing(translateY, {
  //             toValue: 0,
  //             duration: 500,
  //             useNativeDriver: true,
  //           }),
  //         ]),
  //       ]).start();
  //     };

  //     animateElement(titleOpacity, titleTranslateY, 1000);
  //     animateElement(iconOpacity, iconTranslateY, 2000);
  //     animateElement(infoOpacity, infoTranslateY, 3000);
  //     animateElement(buttonsOpacity, buttonsTranslateY, 3000);
  //   }
  // }, [
  //   buttonsOpacity,
  //   buttonsTranslateY,
  //   iconOpacity,
  //   iconTranslateY,
  //   infoOpacity,
  //   infoTranslateY,
  //   showAnimation,
  //   titleOpacity,
  //   titleTranslateY,
  // ]);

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

  const [imageWidth, setImageWidth] = useState(100);
  const onImageLoad = (event) => {
    const { width, height } = event.nativeEvent;
    const calculatedWidth = (width / height) * 100;
    setImageWidth(calculatedWidth);
  };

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
        <View style={styles.insideWrap}>
          <View style={styles.headerTitleWrap}>
            <GradientText
              gradientColors={['#8DCFA3', '#E1F5A2']}
              style={styles.gradientText}
            >
              {forShareInsite
                ? `MY PERSONALITY INSIGHTS`
                : `YOUR PERSONALITY INSIGHTS`}
            </GradientText>
            <Show when={!hideShareButton}>
              <View style={styles.shareButton}>
                <ShareUpsideIcon
                  color={colors.typography.tDisabled}
                  size={dimensions[4]}
                />
              </View>
            </Show>
          </View>
          <View style={styles.topIcon}>
            <AnimatedLottieView
              ref={raysLottieRef}
              cacheComposition={false}
              loop={false}
              source={require('@assets/lottie/personality-insights/rays.json')}
              speed={1.5}
              style={styles.rayLottie}
            />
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
          </View>
          <HighlightedText
            backgroundColor={colors.common.black + convertBase100ToHex(80)}
            color={colors.background.tidalGreen}
            coloredWords={['bookstore']}
            normalColor={colors.common.white}
            text={`You can get lost among shelves of a where stories come alive. You can get lost among the shelves of a  where stories come alive. You can get lost among the shelves of a bookstore.`}
          />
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
            <StyledText style={styles.suggestionTextWrap}>
              <StyledText style={styles.bullet} variant="c1">
                ✦
              </StyledText>{' '}
              <StyledText style={styles.suggestionText} variant="b2-ri">
                Created by Schmooze, designed for you!
              </StyledText>
            </StyledText>
          </Show>
        </View>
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
