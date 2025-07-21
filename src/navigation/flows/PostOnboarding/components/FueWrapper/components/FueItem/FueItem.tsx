import { forwardRef, useState } from 'react';
import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

import styles from './styles';
import { Props } from './types';
import { Show } from '@components';

const FueItem = forwardRef<AnimatedLottieView, Props>(
  ({ lottie, metaText, title }, lottieRef) => {
    const [showLottie, setShowLottie] = useState(false);
    const onAnimationLoaded = () => {
      setShowLottie(true);
    };

    return (
      <>
        <View style={styles.lottieWrapper}>
          <Show when={!showLottie}>
            <View style={styles.loading}>
              <AnimatedLottieView
                autoPlay
                loop
                cacheComposition={false}
                source={require('@lottie/common/loader.json')}
                style={styles.loadLottie}
              />
            </View>
          </Show>
          <AnimatedLottieView
            ref={lottieRef}
            autoPlay
            loop
            cacheComposition={false}
            source={lottie}
            style={{ flex: 1, opacity: showLottie ? 1 : 0 }}
            onAnimationLoaded={onAnimationLoaded}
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
