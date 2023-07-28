import { View } from 'react-native';
import Reanimated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { ScrollView } from 'react-native-gesture-handler';

import { CardContent } from './components';
import { FloatingButton, ScrollIndicator, Show } from '@components';

import {
  useFetchInitData,
  useInitDataMutation,
  useScrollPercent,
} from '@hooks';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { LinearGradient } from 'expo-linear-gradient';
import { ActionModal } from './components';
import { Image } from 'expo-image';
import CountBadge from '@navigation/flows/PostOnboarding/screens/Home/screens/SchmoozedYouMatches/components/CountBadge/CountBadge';
import { ScrollToComponent, ViewOffsets } from './components/CardContent/types';

const PendingMatchCard = ({
  data,
  variant,
  onAction,
  openUgcSheet,
  navigateToRizz,
}: Props) => {
  const [showRive, setShowRive] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [timer, setTimer] = useState(0);
  const [showRizz, setShowRizz] = useState(false);

  const [offsets, setOffsets] = useState<{ [key: string]: ViewOffsets }>({});
  const setOffsetsState = (
    component: ScrollToComponent,
    event: ViewOffsets
  ) => {
    const temp = { ...offsets };
    setOffsets({ ...temp, [component]: event });
  };
  console.log('showRizz', showRizz);

  const { mutateAsync } = useInitDataMutation();
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const [showBlockingView, setShowBlockingView] = useState(false);
  const onTouchStart = async () => {
    // TODO: remove this if check
    if (config && !config.ufoLaunched) {
      scrollToComponent('humorMatchCard');
      setShowRive(true);
      setShowBlockingView(true);
      await mutateAsync({ ufoLaunched: true });
    }
  };

  const floatingButtonOpacity = useSharedValue(1);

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
  const snoozeMatch = async () => {
    onAction('snooze');
  };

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

  const gradientColors =
    variant === 'blue'
      ? ['#CDE7F9', '#9FD2F4']
      : [colors.transparent, colors.transparent];

  const floatingButtonStyle = useAnimatedStyle(() => {
    return {
      display: floatingButtonOpacity.value === 0 ? 'none' : 'flex',
      opacity: floatingButtonOpacity.value,
    };
  });
  const scrollToComponent = useCallback(
    (component: ScrollToComponent) => {
      if (offsets[component]) {
        const { y } = offsets[component];
        scrollRef.current?.scrollTo({
          animated: true,
          y,
        });
      }
    },
    [offsets]
  );

  useEffect(() => {
    // TODO: remove this if check
  }, []);

  return (
    <Reanimated.View style={styles.wrapper}>
      <LinearGradient colors={gradientColors}>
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
          <Show when={variant === 'blue'}>
            <CountBadge count={4 ?? 0} />
          </Show>

          <CardContent
            data={data}
            openUgcSheet={openUgcSheet}
            schmoozeMatch={schmoozeMatch}
            scrollToComponent={scrollToComponent}
            setOffsetsState={setOffsetsState}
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
        {/* <Fab
          floatingButtonOpacity={floatingButtonOpacity}
          isModalVisible={isModalVisible}
          showRizz={showRizz}
          onModalPress={() => setIsModalVisible(true)}
        /> */}
        <Reanimated.View style={[styles.floatingButton, floatingButtonStyle]}>
          <FloatingButton
            icon={
              <Image
                source={require('@images/common/schmooze.webp')}
                style={styles.floatingButtonIcon}
              />
            }
            onPress={navigateToRizz}
          />
        </Reanimated.View>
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
      </LinearGradient>
    </Reanimated.View>
  );
};

export default PendingMatchCard;
