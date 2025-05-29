import { Pressable } from 'react-native';
import { useCallback, useMemo } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from '@d11/react-native-fast-image';
import Reanimated, {
  Easing,
  useAnimatedStyle,
  ZoomIn,
} from 'react-native-reanimated';

import { styles } from './styles';
import type { Props } from './types';
import { TrapezoidButton } from '@components';

const gradientColors = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.6)',
  'rgba(0, 0, 0, 0.8)',
  'rgba(0, 0, 0, 1)',
  'rgba(0, 0, 0, 1)',
];

const AnimatedGradient = Reanimated.createAnimatedComponent(LinearGradient);

const ActionModal = ({
  onClose,
  onSchmoozePress,
  onSnoozePress,
  onSupervibePress,
  isPendingMatchRec,
  opacity,
}: Props) => {
  const actionModalStyle = useAnimatedStyle(() => {
    return {
      display: opacity.value === 0 ? 'none' : 'flex',
      opacity: opacity.value,
    };
  }, []);
  const actionData = useMemo(() => {
    const pendingMatchRecButtons = [
      {
        key: 'Snooze',
        icon: require('@images/match-recommendation-screen/snooze.webp'),
        functionCall: onSnoozePress,
      },
      {
        key: 'Supervibe',
        icon: require('@images/match-recommendation-screen/super.webp'),
        functionCall: onSupervibePress,
      },
      {
        key: 'Schmooze',
        icon: require('@images/match-recommendation-screen/schmooze.webp'),
        functionCall: onSchmoozePress,
      },
    ];
    const schmoozedYouButtons = [
      {
        key: 'Snooze',
        icon: require('@images/common/snooze.webp'),
        functionCall: onSnoozePress,
      },
      {
        key: 'Schmooze',
        icon: require('@images/common/schmooze.webp'),
        functionCall: onSchmoozePress,
      },
    ];
    return isPendingMatchRec ? pendingMatchRecButtons : schmoozedYouButtons;
  }, [onSnoozePress, onSupervibePress, onSchmoozePress, isPendingMatchRec]);

  const onPressButton = useCallback(
    (fn: () => void) => {
      onClose();
      setTimeout(() => {
        fn();
      }, 0);
    },
    [onClose]
  );

  const renderedTrapeziodButtons = useMemo(() => {
    return actionData.map(({ key, icon, functionCall }) => (
      <TrapezoidButton
        key={key}
        colorScheme={key === 'Snooze' ? 'red' : 'green'}
        icon={<FastImage source={icon} style={{ width: 28, aspectRatio: 1 }} />}
        label={key.toUpperCase()}
        style={{ flex: 1 }}
        onPress={() => onPressButton(functionCall)}
      />
    ));
  }, [actionData, onPressButton]);

  const renderedPendingMatchRecButtons = useMemo(() => {
    return actionData.map(({ key, icon, functionCall }) => (
      <Pressable key={key} onPress={() => onPressButton(functionCall)}>
        <FastImage source={icon} style={styles.icon} />
      </Pressable>
    ));
  }, [actionData, onPressButton]);

  return (
    <AnimatedGradient
      colors={gradientColors}
      style={[styles.wrapper, actionModalStyle]}
    >
      <Reanimated.View
        entering={ZoomIn.duration(200).easing(Easing.inOut(Easing.ease))}
        style={styles.btnWrapper}
      >
        {isPendingMatchRec
          ? renderedPendingMatchRecButtons
          : renderedTrapeziodButtons}
      </Reanimated.View>
    </AnimatedGradient>
  );
};

export default ActionModal;
