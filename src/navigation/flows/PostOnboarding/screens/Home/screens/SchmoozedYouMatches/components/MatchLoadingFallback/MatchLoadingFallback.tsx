import AnimatedLottieView from 'lottie-react-native';
import styles from './styles';

const MatchLoadingFallback = () => {
  return (
    <AnimatedLottieView
      autoPlay
      loop
      cacheComposition={false}
      source={require('@lottie/match-recommendation/sy-match-loader.json')}
      style={styles.lottie}
    />
  );
};

export default MatchLoadingFallback;
