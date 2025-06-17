import { ComplimentIcon, StyledText } from '@components';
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
      <View style={styles.infoTextWrap}>
        <StyledText style={styles.bodyText}>
          {` Tap to compliment their profile section you vibe with`}
        </StyledText>
        <View style={styles.compIcon}>
          <ComplimentIcon size={20} />
        </View>
      </View>
    </View>
  );
};

export default FreeComplimentSheet;
