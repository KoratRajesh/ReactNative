import AnimatedLottieView from 'lottie-react-native';
import { View } from 'react-native';
import styles from './styles';
import { forwardRef } from 'react';

const LoaderModal = forwardRef<AnimatedLottieView>((_, ref) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.backgroundWrapper} />
      <AnimatedLottieView
        ref={ref}
        loop
        cacheComposition={false}
        source={require('@lottie/common/loader.json')}
        style={styles.lottie}
      />
    </View>
  );
});

export default LoaderModal;
