import { CrossIcon, Divider, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useMemo } from 'react';
import { Image, Pressable, View } from 'react-native';
import Reanimated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { styles } from './styles';
import { Props } from './types';

const pendingGradient = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.1)',
  'rgba(0, 0, 0, 0.2)',
  'rgba(0, 0, 0, 0.3)',
];

const AnimatedGradient = Reanimated.createAnimatedComponent(LinearGradient);
const AnimatedFastImage = Reanimated.createAnimatedComponent(Image);

const ShortcutProfileQuickAction = ({
  onSchmoozePress,
  onSupervibePress,
  onAIComplimentPress,
  isModalVisible,
  onOpenModal,
  onCloseModal,
}: Props) => {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(1);
  const isVisible = useSharedValue(false);

  const actionData = useMemo(
    () => [
      {
        key: 'Schmooze',
        icon: require('@assets/images/match-recommendation-screen/schmooze-blue.webp'),
        fn: onSchmoozePress,
      },
      {
        key: 'AI Compliment',
        icon: require('@assets/images/match-recommendation-screen/ai-compliment-blue.webp'),
        fn: onAIComplimentPress,
      },
      {
        key: 'Supervibe',
        icon: require('@assets/images/match-recommendation-screen/supervibe-blue.webp'),
        fn: onSupervibePress,
      },
    ],
    [onAIComplimentPress, onSchmoozePress, onSupervibePress]
  );

  const showActionModal = useCallback(() => {
    if (isVisible.value) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    isVisible.value = true;
    opacity.value = withTiming(1, {
      duration: 280,
      easing: Easing.out(Easing.cubic),
    });
    scale.value = withTiming(1, {
      duration: 280,
      easing: Easing.out(Easing.back(1.3)),
    });
  }, [isVisible, opacity, scale]);

  const hideActionModal = useCallback(() => {
    if (!isVisible.value) return;

    // Set invisible immediately to disable pointer events
    isVisible.value = false;

    opacity.value = withTiming(0, {
      duration: 220,
      easing: Easing.in(Easing.cubic),
    });

    scale.value = withTiming(1, {
      duration: 220,
      easing: Easing.in(Easing.cubic),
    });
    setTimeout(onCloseModal, 240);
  }, [isVisible, onCloseModal, opacity, scale]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    pointerEvents: isVisible.value ? 'auto' : 'none',
  }));

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
    pointerEvents: isVisible.value ? 'auto' : 'none',
  }));

  const iconOpacity = useAnimatedStyle(() => ({
    opacity: 1 - opacity.value,
  }));

  const crossOpacity = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const onPressFloatingAction = useCallback(() => {
    if (isVisible.value) {
      hideActionModal();
      onCloseModal?.();
    } else {
      showActionModal();
      onOpenModal?.();
    }
  }, [
    hideActionModal,
    isVisible.value,
    onCloseModal,
    onOpenModal,
    showActionModal,
  ]);

  const onPressButton = useCallback(
    (fn: () => void) => {
      hideActionModal();
      setTimeout(fn, 300);
    },
    [hideActionModal]
  );

  useEffect(() => {
    if (!isModalVisible) {
      hideActionModal();
    }
  }, [hideActionModal, isModalVisible]);

  return (
    <View style={styles.wrapper}>
      <AnimatedGradient
        colors={pendingGradient}
        locations={[0, 0.5, 0.74, 0.88, 1]}
        style={[styles.backgroundWrapper, overlayStyle]}
      >
        <Pressable style={styles.backgroundWrapper} onPress={hideActionModal} />
      </AnimatedGradient>
      <Reanimated.View style={[styles.actionsWrap, modalStyle]}>
        {actionData.map(({ key, icon, fn }, index) => (
          <View key={key}>
            <Pressable
              style={({ pressed }) => [
                styles.buttonWrap,
                {
                  opacity: pressed ? 0.7 : 1,
                  paddingBottom: index < actionData.length - 1 ? 12 : undefined,
                },
              ]}
              onPress={() => onPressButton(fn)}
            >
              <FastImage source={icon} style={styles.icon} />
              <StyledText variant="b2-m">{key}</StyledText>
            </Pressable>
            {index < actionData.length - 1 && (
              <Divider color={colors.divider.dividerWhiteDiv} />
            )}
          </View>
        ))}
      </Reanimated.View>

      {/* Floating Button */}
      <Pressable style={styles.floatingButton} onPress={onPressFloatingAction}>
        <LinearGradient
          colors={['#03253A', '#093B5D']}
          style={styles.backgroundWrapper}
        />
        <AnimatedFastImage
          source={require('@images/match-recommendation-screen/supre-vibed.webp')}
          style={[styles.floatingIcon, iconOpacity]}
        />
        <Reanimated.View style={[styles.crossButton, crossOpacity]}>
          <CrossIcon color={colors.common.white} size={24} strokeWidth={1.4} />
        </Reanimated.View>
      </Pressable>
    </View>
  );
};

export default React.memo(ShortcutProfileQuickAction);
