import { Dimensions, Image, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { ScrollView } from 'react-native-gesture-handler';

import { CardContent } from './components';
import { FloatingButton, ScrollIndicator } from '@components';

import { useScrollPercent } from '@hooks';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { useRef, useState } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

// import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const PendingMatchCard = ({
  isOnTop = false,
  data,
  variant,
  onAction,
}: Props) => {
  const [scrollStarted, setScrollStarted] = useState(false);
  console.log(scrollStarted);
  const [showRive, setShowRive] = useState(false);

  const [showBlockingView, setShowBlockingView] = useState(false);
  const onTouchStart = () => {
    // TODO: remove this if check
    if (!primitiveStorage.getBoolean(MetaInfoStorageKeys.UfoLaunched)) {
      setScrollStarted(true);
      scrollRef.current?.scrollTo({
        animated: true,
        y: ((Dimensions.get('screen').width - 40) * 4) / 3,
      });
      setShowRive(true);
      setShowBlockingView(true);

      primitiveStorage.set(MetaInfoStorageKeys.UfoLaunched, true);
    }
  };

  const floatingButtonOpacity = useSharedValue(1);
  const floatingButtonStyle = useAnimatedStyle(() => {
    return {
      display: floatingButtonOpacity.value === 0 ? 'none' : 'flex',
      opacity: floatingButtonOpacity.value,
    };
  });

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

  const wrapperStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateY: withTiming(isOnTop ? 0 : dimensions[10]) },
        { scale: withTiming(isOnTop ? 1 : 0.9) },
      ],
    };
  });

  const scrollRef = useRef<ScrollView>(null);

  return (
    <Animated.View
      style={[
        styles.wrapper,
        // isOnTop ? styles.shadowWrapper : null,
        wrapperStyle,
      ]}
    >
      <ScrollView
        ref={scrollRef}
        bounces={false}
        scrollEnabled={!showBlockingView}
        scrollEventThrottle={8}
        showsVerticalScrollIndicator={false}
        onScroll={updateScrollPercent}
        onTouchStart={onTouchStart}
      >
        <CardContent
          data={data}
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

      <Animated.View style={[styles.floatingButton, floatingButtonStyle]}>
        <FloatingButton
          icon={
            <Image
              source={require('@images/common/schmooze.webp')}
              style={styles.floatingButtonIcon}
            />
          }
          onPress={() => schmoozeMatch(true)}
        />
      </Animated.View>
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
    </Animated.View>
  );
};

export default PendingMatchCard;
