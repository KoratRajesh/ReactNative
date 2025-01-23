import { Animated, View } from 'react-native';
import styles from './styles';
import {
  GradientText,
  HighlightedText,
  ShareIcon,
  Show,
  StyledText,
} from '@components';
import ItsMeOrNotButton from '../ItsMeOrNotButtons';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Props } from './types';
import { useRef } from 'react';
import AnimatedLottieView from 'lottie-react-native';

const gradientColors = ['#475A4E', '#2F3B41'];
const PersonalityInsightsMainCard = ({ hideShareButton = false }: Props) => {
  const loaderLottieRef = useRef<AnimatedLottieView>(null);
  const onTapNotMe = () => {};
  const onTapThatsMe = () => {
    startRotation();
  };

  const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);

  //Rotate animation
  const rotation = useRef(new Animated.Value(0)).current;

  const startRotation = () => {
    loaderLottieRef.current?.play();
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

  return (
    <View style={styles.wrapper}>
      <LinearGradient colors={gradientColors} style={styles.card}>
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
              YOUR PERSONALITY INSIGHTS
            </GradientText>
            <Show when={!hideShareButton}>
              <View style={styles.shareButton}>
                <ShareIcon color={colors.common.white} size={dimensions[3]} />
              </View>
            </Show>
          </View>
          <View style={styles.topIcon}>
            <AnimatedLottieView
              ref={loaderLottieRef}
              cacheComposition={false}
              loop={false}
              source={require('@assets/lottie/personality-insights/rays.json')}
              speed={1.5}
              style={styles.tapLottie}
            />
            <AnimatedFastImage
              resizeMode="contain"
              source={require('@images/meme-personality-insights/g3.webp')}
              style={[
                styles.graphics,
                { transform: [{ rotate: rotateInterpolate }] },
              ]}
            />
          </View>
          <HighlightedText
            backgroundColor={colors.common.black + convertBase100ToHex(80)}
            color={colors.background.tidalGreen}
            coloredWords={['bookstore']}
            normalColor={colors.common.white}
            text={`You can get lost among shelves of a where stories come alive. You can get lost among the shelves of a  where stories come alive. You can get lost among the shelves of a bookstore.`}
          />
          <StyledText style={styles.suggestionTextWrap}>
            <StyledText style={styles.bullet} variant="c1">
              ✦
            </StyledText>{' '}
            <StyledText style={styles.suggestionText} variant="b2-i">
              Created by Schmooze, designed for you!
            </StyledText>
          </StyledText>
        </View>
      </LinearGradient>
      <View style={styles.buttonContainer}>
        <ItsMeOrNotButton onTapNotMe={onTapNotMe} onTapThatsMe={onTapThatsMe} />
      </View>
    </View>
  );
};

export default PersonalityInsightsMainCard;
