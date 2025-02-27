import { View } from 'react-native';
import { StyledText } from '@components';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';

const LoadingFallback = () => {
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.text} variant="h1">
        Great! We{`'`}re analysing your meme taste...
      </StyledText>
      <View>
        <AnimatedLottieView
          autoPlay
          cacheComposition={false}
          source={require('@lottie/meme-preference-results/flying-doge-circle.json')}
          style={styles.lottie}
        />
      </View>
    </View>
  );
};

export default LoadingFallback;
