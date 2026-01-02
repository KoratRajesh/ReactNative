import { Pressable, View } from 'react-native';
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
import { CrossIcon, Show, StyledText, TrapezoidButton } from '@components';
import { colors } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';

const gradientColors = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.6)',
  'rgba(0, 0, 0, 0.8)',
  'rgba(0, 0, 0, 1)',
  'rgba(0, 0, 0, 1)',
];

const borderColors = ['#A0AC7C', '#768253', '#4A542A'];
const bgColors = [
  'rgba(256, 256, 256, 0)',
  'rgba(256, 256, 256, 0)',
  'rgba(256, 256, 256, 0.5)',
  'rgba(256, 256, 256, 1)',
];
const pendingGradient = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.6)',
  'rgba(0, 0, 0, 0.88)',
  'rgba(0, 0, 0, 1)',
];

const AnimatedGradient = Reanimated.createAnimatedComponent(LinearGradient);

const ActionModal = ({
  onClose,
  onSchmoozePress,
  onSnoozePress,
  onSupervibePress,
  onComplimentPress,
  onClosePress,
  isPendingMatchRec,
  showAICompliment = false,
  opacity,
  showClose = false,
}: Props) => {
  const actionModalStyle = useAnimatedStyle(() => {
    return {
      display: opacity.value === 0 ? 'none' : 'flex',
      opacity: opacity.value,
    };
  }, []);
  const actionData = useMemo(() => {
    const pendingAIMatchRecButtons = [
      {
        key: 'AI Compliment',
        icon: require('@images/match-recommendation-screen/ai-bot-compliment.webp'),
        functionCall: onComplimentPress,
      },
      {
        key: 'Supervibe',
        icon: require('@images/match-recommendation-screen/supre-vibed.webp'),
        functionCall: onSupervibePress,
      },
    ];
    const pendingMatchRecButtons = [
      {
        key: 'Compliment',
        icon: require('@images/match-recommendation-screen/compliment.webp'),
        functionCall: onComplimentPress,
      },
      {
        key: 'Supervibe',
        icon: require('@images/match-recommendation-screen/supre-vibed.webp'),
        functionCall: onSupervibePress,
      },
    ];
    const schmoozedYouButtons = [
      {
        key: showClose ? 'Close' : 'Snooze',
        icon: require('@images/common/snooze.webp'),
        functionCall: showClose ? onClosePress : onSnoozePress,
      },
      {
        key: 'Schmooze',
        icon: require('@images/common/schmooze.webp'),
        functionCall: onSchmoozePress,
      },
    ];
    return isPendingMatchRec
      ? showAICompliment
        ? pendingAIMatchRecButtons
        : pendingMatchRecButtons
      : schmoozedYouButtons;
  }, [
    showClose,
    showAICompliment,
    onClosePress,
    onComplimentPress,
    onSupervibePress,
    onSnoozePress,
    onSchmoozePress,
    isPendingMatchRec,
  ]);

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
        label={key.toUpperCase()}
        style={{ flex: 1 }}
        colorScheme={
          key === 'Snooze' ? 'red' : key === 'Close' ? 'light-red' : 'green'
        }
        icon={
          key === 'Close' ? (
            <CrossIcon
              color={colors.semantics.cinnamonRed}
              size={24}
              strokeWidth={1.4}
            />
          ) : (
            <FastImage source={icon} style={{ width: 28, aspectRatio: 1 }} />
          )
        }
        onPress={() => (functionCall ? onPressButton(functionCall) : undefined)}
      />
    ));
  }, [actionData, onPressButton]);

  const callEvent = (section: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ProfileRec,
      eventName: 'quick action',
      properties: {
        section,
      },
    });
  };

  const renderedPendingMatchRecButtons = useMemo(() => {
    return actionData.map(({ key, icon, functionCall }) => (
      <Pressable
        key={key}
        onPress={() => {
          callEvent(key);
          onPressButton(functionCall);
        }}
      >
        <LinearGradient colors={borderColors} style={styles.borderGradient} />
        <View style={styles.buttonWrap}>
          <LinearGradient colors={bgColors} style={styles.optionBgGradient} />
          <FastImage source={icon} style={styles.icon} />
          <StyledText style={styles.buttonTitle} variant="b2-m">
            {key}
          </StyledText>
        </View>
      </Pressable>
    ));
  }, [actionData, onPressButton]);

  return (
    <Show
      when={isPendingMatchRec}
      fallback={
        <AnimatedGradient
          colors={gradientColors}
          style={[styles.wrapper, actionModalStyle]}
        >
          <Reanimated.View
            entering={ZoomIn.duration(200).easing(Easing.inOut(Easing.ease))}
            style={styles.btnWrapper}
          >
            {renderedTrapeziodButtons}
          </Reanimated.View>
        </AnimatedGradient>
      }
    >
      <View style={styles.pendingWrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose}>
          <AnimatedGradient
            colors={pendingGradient}
            locations={[0, 0.5, 0.74, 0.88, 1]}
            style={[actionModalStyle, styles.backgroundWrapper]}
          />
        </Pressable>
        <Reanimated.View
          entering={ZoomIn.duration(200).easing(Easing.inOut(Easing.ease))}
          style={styles.pendingMatchRecWrap}
        >
          <View style={styles.compSuperWrap}>
            <View style={styles.makeImpressWrap}>
              <LinearGradient
                colors={['#093B5D', '#03253A']}
                style={styles.bgGradient}
              />
              <StyledText
                variant="b2-m"
                style={{
                  color: colors.divider.dividerDark,
                  textAlign: 'center',
                }}
              >
                Make an impression with
              </StyledText>
              <View style={styles.buttonsRow}>
                {renderedPendingMatchRecButtons}
              </View>
            </View>
            <StyledText
              variant="c1-m"
              style={{
                color: colors.primary.blueShadesBlue_3,
                textAlign: 'center',
              }}
            >
              3x{' '}
              <StyledText
                style={{ color: colors.typography.onyx }}
                variant="c1-m"
              >
                your chance of getting a match!
              </StyledText>
            </StyledText>
          </View>
          <Pressable style={styles.floatingButton} onPress={onClose}>
            <View style={styles.menuIcon}>
              <CrossIcon color={colors.primary.yaleBlue} size={24} />
            </View>
          </Pressable>
        </Reanimated.View>
      </View>
    </Show>
  );
};

export default ActionModal;
