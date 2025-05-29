import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';
import { View } from 'react-native';
import styles from './styles';
import { useRef } from 'react';

const EmptyPersonalityInsightsView = () => {
  const lottieRef = useRef<AnimatedLottieView>(null);
  return (
    <View style={styles.wrapper}>
      <View style={styles.emptyDataWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/meme-personality-insights/pi_title.webp')}
          style={styles.titleImage}
        />
        <View style={styles.piLottieWrap}>
          <AnimatedLottieView
            ref={lottieRef}
            autoPlay
            loop
            cacheComposition={false}
            source={require('@assets/lottie/personality-insights/pi_with_bg.json')}
            speed={1.5}
            style={styles.piLottie}
          />
        </View>
        <StyledText style={styles.title} variant="b1">
          To get better schmooze insights, swipe memes consciously
        </StyledText>
      </View>
    </View>
  );
};

export default EmptyPersonalityInsightsView;
