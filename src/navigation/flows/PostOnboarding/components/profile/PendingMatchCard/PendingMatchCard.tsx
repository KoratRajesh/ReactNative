import { Animated, Dimensions, Image, Pressable, View } from 'react-native';
import Reanimated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { ScrollView } from 'react-native-gesture-handler';

import { CardContent } from './components';
import { CrossIcon, ScrollIndicator, Show, StyledText } from '@components';

import {
  useFetchInitData,
  useInitDataMutation,
  useScrollPercent,
} from '@hooks';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { useEffect, useRef, useState } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { LinearGradient } from 'expo-linear-gradient';
import { ActionModal } from './components';

const icons = [
  require('@images/match-recommendation-screen/thunder.webp'),
  require('@images/match-recommendation-screen/Superlike.webp'),
];

const PendingMatchCard = ({
  isOnTop = false,
  data,
  variant,
  onAction,
  openUgcSheet,
}: Props) => {
  const [showRive, setShowRive] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [timer, setTimer] = useState(0);
  const [showRizz, setShowRizz] = useState(false);
  const carouselRef = useRef<ICarouselInstance>(null);

  const { mutateAsync } = useInitDataMutation();
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const AnimatedPressable = Reanimated.createAnimatedComponent(Pressable);
  const AnimatedText = Reanimated.createAnimatedComponent(StyledText);

  const [showBlockingView, setShowBlockingView] = useState(false);
  const onTouchStart = async () => {
    // TODO: remove this if check
    if (config && !config.ufoLaunched) {
      scrollRef.current?.scrollTo({
        animated: true,
        y: ((Dimensions.get('screen').width - 40) * 4) / 3,
      });
      setShowRive(true);
      setShowBlockingView(true);

      await mutateAsync({ ufoLaunched: true });
    }
  };

  const floatingButtonOpacity = useSharedValue(1);
  const widthValue = useSharedValue(60); // Initial width set to 60
  const translationX = useSharedValue(100);
  const duration = 200;
  const floatingButtonStyle = useAnimatedStyle(() => {
    return {
      display: floatingButtonOpacity.value === 0 ? 'none' : 'flex',
      opacity: floatingButtonOpacity.value,
      width: widthValue.value,
    };
  }, []);

  const { scrollPercent, updateScrollPercent } = useScrollPercent({
    onUpdate: (percent) => {
      const isVisible = percent < 85;
      floatingButtonOpacity.value = withTiming(isVisible ? 1 : 0, {
        duration: 100,
      });
    },
  });
  const schmoozeMatch = (floatingButton = false) => {
    if (floatingButton) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Schmooze Button Top',
        properties: { otherUserId: data.otherUserProfile.userId },
      });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Schmooze Button',
        properties: { otherUserId: data.otherUserProfile.userId },
      });
    }
    onAction('schmooze');
  };
  const snoozeMatch = () => onAction('snooze');

  const textStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translationX.value }, { scale: withTiming(1) }],
    };
  });

  const wrapperStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateY: withTiming(isOnTop ? 0 : dimensions[10]) },
        { scale: withTiming(isOnTop ? 1 : 0.9) },
      ],
    };
  });

  const scrollRef = useRef<ScrollView>(null);
  useEffect(() => {
    const interval = setInterval(() => {
      if (isModalVisible) {
        console.log('modal visible');
        return;
      }
      if (Date.now() - timer > 5000) {
        setShowRizz(true);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [isModalVisible, timer]);

  useEffect(() => {
    widthValue.value = withTiming(showRizz ? 150 : 60, { duration });
    translationX.value = withTiming(showRizz ? 0 : 100, { duration });
  }, [showRizz, translationX, widthValue]);

  return (
    <Reanimated.View style={[styles.wrapper, wrapperStyle]}>
      <ScrollView
        ref={scrollRef}
        bounces={false}
        scrollEnabled={!showBlockingView}
        scrollEventThrottle={8}
        showsVerticalScrollIndicator={false}
        onMomentumScrollBegin={() => setShowRizz(false)}
        onMomentumScrollEnd={(event) => setTimer(event.timeStamp)}
        onScroll={updateScrollPercent}
        onTouchStart={onTouchStart}
      >
        <CardContent
          data={data}
          openUgcSheet={openUgcSheet}
          schmoozeMatch={schmoozeMatch}
          setShowRive={setShowRive}
          showRive={showRive}
          snoozeMatch={snoozeMatch}
          variant={variant}
          povAnimationComplete={() => {
            setShowBlockingView(false);
          }}
        />
      </ScrollView>
      <View style={styles.scrollIndicatorWrapper}>
        <ScrollIndicator scrollPercentProgress={scrollPercent} />
      </View>

      <AnimatedPressable
        style={[styles.floatingButton, floatingButtonStyle, { aspectRatio: 1 }]}
        onPress={() => setIsModalVisible(true)}
      >
        <LinearGradient
          colors={['#0D476E', '#042337']}
          style={styles.linearGradient}
        >
          <Show
            fallback={<CrossIcon color={colors.white} size={dimensions[8]} />}
            when={!isModalVisible}
          >
            <Show
              when={!showRizz}
              fallback={
                <Animated.View
                  style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}
                >
                  <Image
                    source={require('@images/match-recommendation-screen/thunder.webp')}
                    style={{ height: dimensions[8], width: dimensions[8] }}
                  />
                  <AnimatedText
                    variant="b1-m"
                    style={[
                      {
                        color: colors.white,
                        overflow: 'hidden',
                        justifyContent: 'flex-start',
                      },
                      textStyle,
                    ]}
                  >
                    Tap to rizz
                  </AnimatedText>
                </Animated.View>
              }
            >
              <Carousel
                ref={carouselRef}
                autoPlay
                loop
                vertical
                data={icons}
                height={dimensions[8]}
                scrollAnimationDuration={1000}
                renderItem={({ item }) => {
                  return (
                    <Image source={item} style={styles.floatingButtonIcon} />
                  );
                }}
              />
            </Show>
          </Show>
        </LinearGradient>
      </AnimatedPressable>
      {showBlockingView ? (
        <View
          style={{
            position: 'absolute',
            height: '100%',
            width: '100%',
            backgroundColor: colors.transparent,
          }}
        />
      ) : null}
      <ActionModal
        isModalVisible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
      />
    </Reanimated.View>
  );
};

export default PendingMatchCard;
