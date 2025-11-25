import AnimatedLottieView from 'lottie-react-native';
import { View } from 'react-native';
import { forwardRef } from 'react';
import styles from './styles';

const LoaderModal = forwardRef<AnimatedLottieView>((_, ref) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.backgroundWrapper} />
      <AnimatedLottieView
        ref={ref}

        cacheComposition
        loop
        source={require('@lottie/common/loader.json')}
        style={styles.lottie}
      />
    </View>
  );
});

export default LoaderModal;
