import { StyledText } from '@components';
import AnimatedLottieView from 'lottie-react-native';
import { View } from 'react-native';
import styles from './styles';

const LoadingFallback = () => {
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.text} variant="h1">
        Great! We{`'`}re analysing your meme taste...
      </StyledText>
      <View>
        <AnimatedLottieView
          autoPlay
          cacheComposition
          hardwareAccelerationAndroid
          source={require('@lottie/meme-preference-results/flying-doge-circle.json')}
          style={styles.lottie}
        />
      </View>
    </View>
  );
};

export default LoadingFallback;
