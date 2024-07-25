import { Pressable } from 'react-native';
import { useCallback, useMemo } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import Reanimated, {
  Easing,
  useAnimatedStyle,
  ZoomIn,
} from 'react-native-reanimated';

import { styles } from './styles';
import type { Props } from './types';

const gradientColors = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.5)',
  'rgba(0, 0, 0, 0.7)',
  'rgba(0, 0, 0, 0.9)',
  'rgba(0, 0, 0, 1)',
];

const AnimatedGradient = Reanimated.createAnimatedComponent(LinearGradient);

const ActionModal = ({
  onClose,
  onSchmoozePress,
  onSnoozePress,
  onSupervibePress,
  opacity,
}: Props) => {
  const actionModalStyle = useAnimatedStyle(() => {
    return {
      display: opacity.value === 0 ? 'none' : 'flex',
      opacity: opacity.value,
    };
  }, []);
  const actionData = useMemo(() => {
    return [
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
  }, [onSnoozePress, onSchmoozePress, onSupervibePress]);

  const onPressButton = useCallback(
    (fn: () => void) => {
      onClose();
      setTimeout(() => {
        fn();
      }, 0);
    },
    [onClose]
  );

  return (
    <AnimatedGradient
      colors={gradientColors}
      style={[styles.wrapper, actionModalStyle]}
    >
      <Reanimated.View
        entering={ZoomIn.duration(200).easing(Easing.inOut(Easing.ease))}
        style={styles.btnWrapper}
      >
        {actionData.map(({ key, icon, functionCall }) => (
          <Pressable key={key} onPress={() => onPressButton(functionCall)}>
            <FastImage
              source={icon}
              style={key === 'Supervibe' ? styles.superbiveIcon : styles.icon}
            />
          </Pressable>
        ))}
      </Reanimated.View>
    </AnimatedGradient>
  );
};

export default ActionModal;
