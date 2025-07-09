import {
  BaseButton,
  BottomSheetProvider,
  BottomSheetRef,
  CrossIcon,
  Show,
} from '@components';
import { colors } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { ImpactFeedbackStyle, impactAsync } from 'expo-haptics';
import AnimatedLottieView from 'lottie-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { MemeShareSheet } from '../Home/screens/MemeSwipe/components';
import { RelateCard } from './components';
import styles from './styles';
import type { Props } from './types';

const RelateScreen = ({ navigation, route }: Props) => {
  const { memeInfo } = route.params;

  const shareSheetRef = useRef<BottomSheetRef>(null);
  const lottieRef = useRef<AnimatedLottieView>(null);
  const backgroundRef = useRef<AnimatedLottieView>(null);

  const scaaleRef = useRef(new Animated.Value(0.8));
  const opacityRef = useRef(new Animated.Value(0));

  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isWavesAvailable, setIsWavesAvailable] = useState(false);

  useEffect(() => {
    const backgroundTimeoutId = setTimeout(() => {
      backgroundRef.current?.play();
      impactAsync(ImpactFeedbackStyle.Medium);
    }, 500);
    const animateCardTimeoutId = setTimeout(() => {
      animateCard();
    }, 1400);
    const wavesTimeoutId = setTimeout(() => {
      setIsWavesAvailable(true);
      lottieRef.current?.play();
    }, 1750);
    return () => {
      clearTimeout(backgroundTimeoutId);
      clearTimeout(animateCardTimeoutId);
      clearTimeout(wavesTimeoutId);
    };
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

  const onPressShare = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.RelateScreen,
      eventName: 'Share sheet appeared',
      properties: { memeId: memeInfo.id },
    });
    setIsSheetOpen(true);
    impactAsync(ImpactFeedbackStyle.Medium);
    shareSheetRef.current?.present();
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      route.params.callbackFn();
    }, 1000);

    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.RelateScreen,
    //   eventName: 'Relate Screen appeared',
    //   properties: { memeId: memeInfo.id },
    // });
    return () => {
      clearTimeout(timeout);
    };
  }, [memeInfo.id, route.params]);
  const onPressClose = () => {
    // AnalyticsManager.logEvent({
    //   eventName: 'Close button',
    //   eventType: EventEnum.RelateScreen,
    //   properties: { memeId: memeInfo.id },
    // });
    navigation.goBack();
  };
  return (
    <BottomSheetProvider>
      <View style={{ flex: 1 }}>
        <AnimatedLottieView
          ref={backgroundRef}
          cacheComposition
          hardwareAccelerationAndroid
          loop={false}
          resizeMode="cover"
          source={require('@lottie/meme-swipe/Backgroundd.json')}
          style={styles.backgroundAnimation}
        />
        <AnimatedLottieView
          ref={lottieRef}
          autoPlay
          cacheComposition
          hardwareAccelerationAndroid
          resizeMode="cover"
          source={require('@lottie/meme-swipe/Wave.json')}
          style={[
            styles.waveLottie,
            { zIndex: 1, opacity: isWavesAvailable ? 0.4 : 0 },
          ]}
        />
        <Show when={isSheetOpen}>
          <Pressable
            style={{
              ...StyleSheet.absoluteFillObject,
              zIndex: 3,
              backgroundColor: colors.common.black,
              opacity: isSheetOpen ? 0.6 : 0,
            }}
            onPress={() => {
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
            icon={<CrossIcon color={colors.common.white} />}
            label="Close"
            size="md"
            onPress={onPressClose}
          />
        </Animated.View>
        <MemeShareSheet
          ref={shareSheetRef}
          data={{
            id: memeInfo.id,
            screen: 'relate',
            shareUrl: memeInfo.shareUrl,
            type: memeInfo.contentType,
            flow: 'post',
            shareThumbnailUrl: memeInfo.shareThumbnailUrl,
          }}
          onSubmit={() => navigation.goBack()}
          onDismiss={() => {
            setIsSheetOpen(false);
            shareSheetRef.current?.dismiss();
          }}
        />
      </View>
    </BottomSheetProvider>
  );
};

export default RelateScreen;
