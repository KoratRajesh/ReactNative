import { forwardRef } from 'react';
import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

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
            loop
            cacheComposition={false}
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
