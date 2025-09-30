import AnimatedLottieView from 'lottie-react-native';
import styles from './styles';

const MatchLoadingFallback = () => {
  return (
    <AnimatedLottieView
      autoPlay
      cacheComposition
      loop
      source={require('@lottie/match-recommendation/sy-match-loader.json')}
      style={styles.lottie}
    />
  );
};

export default MatchLoadingFallback;
