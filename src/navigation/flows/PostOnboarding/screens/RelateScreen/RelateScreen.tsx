import { useEffect, useRef, useState } from 'react';
import { BaseButton, Show } from '@components';
import AnimatedLottieView from 'lottie-react-native';
import type { Props } from './types';

import { View } from 'react-native';
import { RelateCard } from './components';
import styles from './styles';

const RelateScreen = ({ navigation, route }: Props) => {
  const { memeInfo } = route.params;
  const [isWavesAvailable, setIsWavesAvailable] = useState(false);
  const lottieRef = useRef<AnimatedLottieView>(null);
  const backgroundRef = useRef<AnimatedLottieView>(null);
  useEffect(() => {
    setTimeout(() => {
      backgroundRef.current?.play();
    }, 500);
  }, []);
  return (
    <View style={{ flex: 1, position: 'relative' }}>
      <AnimatedLottieView
        ref={backgroundRef}
        loop={false}
        resizeMode="cover"
        source={require('@lottie/meme-swipe/Backgroundd.json')}
        style={styles.backgroundAnimation}
        onAnimationFinish={() => {
          setTimeout(() => {
            setIsWavesAvailable(true);
            lottieRef.current?.play();
          }, 1150);
        }}
      />
      <Show when={isWavesAvailable}>
        <AnimatedLottieView
          ref={lottieRef}
          resizeMode="cover"
          source={require('@lottie/meme-swipe/Wave.json')}
          style={[styles.backgroundAnimation, { zIndex: 1, opacity: 0.8 }]}
        />
      </Show>
      <View style={styles.overlayView}>
        <View style={styles.innerWrapper}>
          <RelateCard memeInfo={memeInfo} />
        </View>
        <View style={{ paddingBottom: 64, alignItems: 'center' }}>
          <BaseButton
            label="Swipe memes"
            size="sm"
            onPress={() => navigation.goBack()}
          />
        </View>
      </View>
    </View>
  );
};

export default RelateScreen;
