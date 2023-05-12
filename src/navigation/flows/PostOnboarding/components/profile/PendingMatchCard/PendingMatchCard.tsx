import { Image, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { ScrollView } from 'react-native-gesture-handler';

import { ActionSection, CardContent } from './components';
import { FloatingButton, ScrollIndicator } from '@components';

import { useScrollPercent } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const PendingMatchCard = ({ isOnTop = false, data, onAction }: Props) => {
  const floatingButtonOpacity = useSharedValue(1);
  const floatingButtonStyle = useAnimatedStyle(() => {
    return {
      display: floatingButtonOpacity.value === 0 ? 'none' : 'flex',
      opacity: floatingButtonOpacity.value,
    };
  });

  const { scrollPercent, updateScrollPercent } = useScrollPercent({
    onUpdate: (percent) => {
      const isVisible = percent < 90;
      floatingButtonOpacity.value = withTiming(isVisible ? 1 : 0, {
        duration: 100,
      });
    },
  });
  const schmoozeMatch = () => onAction('schmooze');
  const snoozeMatch = () => onAction('snooze');

  const wrapperStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateY: withTiming(isOnTop ? 0 : dimensions[10]) },
        { scale: withTiming(isOnTop ? 1 : 0.9) },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.wrapper,
        isOnTop ? styles.shadowWrapper : null,
        wrapperStyle,
      ]}
    >
      <ScrollView
        bounces={false}
        contentContainerStyle={styles.imageWrapper}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={styles.list}
        onScroll={updateScrollPercent}
      >
        <CardContent data={data} />
        <ActionSection onSchmooze={schmoozeMatch} onSnooze={snoozeMatch} />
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
          onPress={schmoozeMatch}
        />
      </Animated.View>
    </Animated.View>
  );
};

export default PendingMatchCard;
