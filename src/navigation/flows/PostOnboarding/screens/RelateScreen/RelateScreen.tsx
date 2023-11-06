import { useEffect, useRef, useState } from 'react';
import AnimatedLottieView from 'lottie-react-native';
import { View, Animated } from 'react-native';
import { BaseButton, BottomSheetProvider } from '@components';
import type { Props } from './types';
import { RelateCard } from './components';
import styles from './styles';
import { MemeShareSheetProvider } from '../Home/screens/MemeSwipe/providers';
import { MemeShareSheet } from '../Home/screens/MemeSwipe/components';

const RelateScreen = ({ navigation, route }: Props) => {
  const { memeInfo } = route.params;
  const scaaleRef = useRef(new Animated.Value(0.8));
  const opacityRef = useRef(new Animated.Value(0));
  const [isWavesAvailable, setIsWavesAvailable] = useState(false);
  const lottieRef = useRef<AnimatedLottieView>(null);
  const backgroundRef = useRef<AnimatedLottieView>(null);
  useEffect(() => {
    setTimeout(() => {
      backgroundRef.current?.play();
    }, 500);
    setTimeout(() => {
      animateCard();
    }, 1250);
    setTimeout(() => {
      setIsWavesAvailable(true);
      lottieRef.current?.play();
    }, 1750);
  }, []);
  const animateCard = () => {
    Animated.parallel(
      [
        Animated.timing(scaaleRef.current, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(opacityRef.current, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ],
      { stopTogether: true }
    ).start();
  };
  useEffect(() => {
    navigation.addListener('beforeRemove', (e) => {
      if (e.data.action.type === 'GO_BACK' || e.data.action.type === 'POP') {
        route.params.callbackFn();
      }
    });
  }, [navigation, route.params]);
  return (
    <BottomSheetProvider>
      <MemeShareSheetProvider SheetComponent={MemeShareSheet}>
        <View style={{ flex: 1, position: 'relative' }}>
          <AnimatedLottieView
            ref={backgroundRef}
            loop={false}
            resizeMode="cover"
            source={require('@lottie/meme-swipe/Backgroundd.json')}
            style={styles.backgroundAnimation}
          />
          <AnimatedLottieView
            ref={lottieRef}
            autoPlay
            resizeMode="cover"
            source={require('@lottie/meme-swipe/Wave.json')}
            style={[
              styles.backgroundAnimation,
              { zIndex: 1, opacity: isWavesAvailable ? 0.8 : 0 },
            ]}
          />
          <View style={styles.overlayView}>
            <Animated.View
              style={[
                styles.innerWrapper,
                {
                  transform: [{ scale: scaaleRef.current }],
                  opacity: opacityRef.current,
                },
              ]}
            >
              <RelateCard memeInfo={memeInfo} />
            </Animated.View>
          </View>
          <Animated.View
            style={[
              styles.buttonWrapper,
              { opacity: opacityRef.current, zIndex: 5 },
            ]}
          >
            <BaseButton
              label="Swipe memes"
              size="sm"
              onPress={() => navigation.goBack()}
            />
          </Animated.View>
        </View>
      </MemeShareSheetProvider>
    </BottomSheetProvider>
  );
};

export default RelateScreen;
