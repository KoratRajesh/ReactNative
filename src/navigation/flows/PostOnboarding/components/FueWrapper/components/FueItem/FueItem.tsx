import AnimatedLottieView from 'lottie-react-native';
import { forwardRef } from 'react';
import { View } from 'react-native';

import styles from './styles';
import { Props } from './types';

const FueItem = forwardRef<AnimatedLottieView, Props>(
  ({ lottie, metaText, title }, lottieRef) => {
    return (
      <>
        <View style={styles.lottieWrapper}>
          <AnimatedLottieView
            ref={lottieRef}
            autoPlay
            cacheComposition
            hardwareAccelerationAndroid
            loop
            source={lottie}
            style={{ flex: 1 }}
          />
        </View>
        <View style={styles.metaTextWrapper}>
          {title}
          {metaText}
        </View>
      </>
    );
  }
);

export default FueItem;
