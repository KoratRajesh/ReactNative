import { useEffect, useRef, useState } from 'react';
import AnimatedLottieView from 'lottie-react-native';
import { View, Animated, Pressable, StyleSheet } from 'react-native';
import { ImpactFeedbackStyle, impactAsync } from 'expo-haptics';
import {
  BaseButton,
  BottomSheetProvider,
  BottomSheetRef,
  CrossIcon,
  Show,
} from '@components';
import type { Props } from './types';
import { RelateCard } from './components';
import styles from './styles';
import { MemeShareSheet } from '../Home/screens/MemeSwipe/components';
import { colors } from '@foundation';

const RelateScreen = ({ navigation, route }: Props) => {
  const { memeInfo } = route.params;
  const shareSheetRef = useRef<BottomSheetRef>(null);
  const scaaleRef = useRef(new Animated.Value(0.8));
  const opacityRef = useRef(new Animated.Value(0));
  const [isWavesAvailable, setIsWavesAvailable] = useState(false);
  const lottieRef = useRef<AnimatedLottieView>(null);
  const backgroundRef = useRef<AnimatedLottieView>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      backgroundRef.current?.play();
    }, 500);
    setTimeout(() => {
      animateCard();
    }, 1400);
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
  const onPressShare = () => {
    setIsSheetOpen(true);
    impactAsync(ImpactFeedbackStyle.Medium);
    shareSheetRef.current?.present();
  };
  return (
    <View style={{ flex: 1 }}>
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
          { zIndex: 1, opacity: isWavesAvailable ? 0.5 : 0 },
        ]}
      />
      <Show when={isSheetOpen}>
        <Pressable
          style={{
            ...StyleSheet.absoluteFillObject,
            zIndex: 3,
            backgroundColor: colors.black,
            opacity: isSheetOpen ? 0.6 : 0,
          }}
          onPress={() => {
            console.log('tapped outside');
            setIsSheetOpen(false);
            shareSheetRef.current?.dismiss();
          }}
        />
      </Show>
      <View style={[styles.overlayView, { zIndex: 2 }]}>
        <Animated.View
          style={[
            styles.innerWrapper,
            {
              transform: [{ scale: scaaleRef.current }],
              opacity: opacityRef.current,
            },
          ]}
        >
          <RelateCard memeInfo={memeInfo} onSharePress={onPressShare} />
        </Animated.View>
      </View>
      <Animated.View
        style={[
          styles.buttonWrapper,
          { opacity: opacityRef.current, zIndex: 2 },
        ]}
      >
        <BaseButton
          icon={<CrossIcon color={colors.white} />}
          label="Close"
          size="md"
          onPress={() => navigation.goBack()}
        />
      </Animated.View>
      <MemeShareSheet
        ref={shareSheetRef}
        data={{
          id: memeInfo.id,
          screen: 'relate',
          shareUrl: memeInfo.shareUrl,
          type: memeInfo.contentType,
        }}
        onSubmit={() => navigation.goBack()}
        onDismiss={() => {
          setIsSheetOpen(false);
          shareSheetRef.current?.dismiss();
        }}
      />
    </View>
  );
};

const RelateScreenWithContext = ({ ...props }: Props) => {
  return (
    <BottomSheetProvider>
      {/* <MemeShareSheetProvider SheetComponent={MemeShareSheet}> */}
      <RelateScreen {...props} />
      {/* </MemeShareSheetProvider> */}
    </BottomSheetProvider>
  );
};
export default RelateScreenWithContext;
