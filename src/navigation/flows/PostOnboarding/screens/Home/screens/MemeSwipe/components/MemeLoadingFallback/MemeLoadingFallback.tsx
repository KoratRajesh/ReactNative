import AnimatedLottieView from 'lottie-react-native';

const MemeLoadingFallback = () => {
  return (
    <AnimatedLottieView
      autoPlay
      loop
      source={require('@lottie/meme-swipe/pullingFromMemeverse.json')}
      style={{
        flex: 1,
        aspectRatio: 0.8,
        bottom: 20,
        alignSelf: 'center',
      }}
    />
  );
};

export default MemeLoadingFallback;
