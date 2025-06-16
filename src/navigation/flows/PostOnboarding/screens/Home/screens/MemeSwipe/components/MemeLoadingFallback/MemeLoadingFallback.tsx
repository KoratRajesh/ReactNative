import AnimatedLottieView from 'lottie-react-native';
import styles from './styles';

const MemeLoadingFallback = () => {
  return (
    <AnimatedLottieView
      autoPlay
      loop
      cacheComposition={false}
      source={require('@lottie/meme-swipe/pullingFromMemeverse.json')}
      style={styles.lottie}
    />
  );
};

export default MemeLoadingFallback;
