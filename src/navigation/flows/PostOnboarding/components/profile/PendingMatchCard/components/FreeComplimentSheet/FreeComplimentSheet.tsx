import { StyledText } from '@components';
import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import styles from './styles';

const FreeComplimentSheet = () => {
  return (
    <View style={styles.wrapper}>
      <StyledText variant="h3">1 free compliment added today</StyledText>
      <AnimatedLottieView
        autoPlay
        cacheComposition={false}
        source={require('@assets/lottie/meme-swipe/use-free-compliment.json')}
        style={styles.lottie}
      />
      <StyledText style={styles.bodyText}>
        Tap compliment icon️ in their profile section you vibe with
      </StyledText>
    </View>
  );
};

export default FreeComplimentSheet;
