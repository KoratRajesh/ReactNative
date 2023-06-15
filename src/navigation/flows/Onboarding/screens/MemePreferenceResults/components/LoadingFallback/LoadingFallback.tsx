import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

import { StyledText } from '@components';

import styles from './styles';

const LoadingFallback = () => {
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.text} variant="h1">
        Great! We’re analysing your meme taste...
      </StyledText>
      <AnimatedLottieView
        autoPlay
        loop
        source={require('@lottie/meme-preference-results/loading.json')}
        style={styles.lottie}
      />
    </View>
  );
};

export default LoadingFallback;
