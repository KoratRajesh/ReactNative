import { Animated, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';
import styles from './styles';
import { useEffect, useRef } from 'react';
import { Props } from './types';
import AnimatedLottieView from 'lottie-react-native';

const duration = 3000;
const FreeComplimentsCard = ({ isFirstCard }: Props) => {
  const progressAnim = useRef(new Animated.Value(100)).current;
  const lottieRef = useRef<AnimatedLottieView>(null);

  useEffect(() => {
    if (isFirstCard) {
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false,
      }).start();
      lottieRef.current?.play();
    }
    return () => progressAnim.stopAnimation();
  }, [isFirstCard, progressAnim]);

  return (
    <View style={styles.mainWrapper}>
      <View style={styles.wrapper}>
        <FastImage
          source={require('@images/meme-swipe-screen/free-compliment-card-bg.webp')}
          style={styles.bgImage}
        />
        <View style={styles.progressContainer}>
          <Animated.View
            style={[
              styles.progressBar,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
        <View style={styles.normalContentWrapper}>
          <AnimatedLottieView
            ref={lottieRef}
            cacheComposition={false}
            loop={false}
            source={require('@lottie/meme-swipe/free-complimets.json')}
            style={styles.lottie}
          />
          <View style={styles.infoWrap}>
            <View>
              <StyledText style={styles.memeOfficerText} variant={'h2'}>
                1 free{' '}
                <StyledText style={styles.youCanBecome} variant={'h2'}>
                  compliment added.
                </StyledText>{' '}
              </StyledText>
            </View>
            <StyledText style={styles.infoText} variant="b-ultra">
              Use it to impress your crush before 11:59 PM ⏳
            </StyledText>
          </View>
        </View>
        <StyledText style={styles.swipeMeme}>
          Swipe memes to see profiles
        </StyledText>
      </View>
    </View>
  );
};

export default FreeComplimentsCard;
