import { Pressable, View } from 'react-native';
import { useCallback } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from '@d11/react-native-fast-image';
import Reanimated, {
  Easing,
  useAnimatedStyle,
  ZoomIn,
} from 'react-native-reanimated';

import { styles } from './styles';
import type { Props } from './types';
import { CrossIcon, Show, StyledText } from '@components';
import { AnalyticsManager, EventEnum } from '@managers';
import { colors } from '@foundation';
import { useFetchAvailableItems, useFetchInitData } from '@hooks';

const gradientColors = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.6)',
  'rgba(0, 0, 0, 0.8)',
  'rgba(0, 0, 0, 1)',
  'rgba(0, 0, 0, 1)',
] as const;

const borderColors = ['#A0AC7C', '#768253', '#4A542A'] as const;
const bgColors = [
  'rgba(256, 256, 256, 0)',
  'rgba(256, 256, 256, 0)',
  'rgba(256, 256, 256, 0.5)',
  'rgba(256, 256, 256, 1)',
] as const;
const pendingGradient = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.7)',
  'rgba(0, 0, 0, 0.85)',
  'rgba(0, 0, 0, 1)',
] as const;

const AnimatedGradient = Reanimated.createAnimatedComponent(LinearGradient);

const ActionModal = ({
  onClose,
  onSchmoozePress,
  onSnoozePress,
  onSupervibePress,
  onComplimentPress,
  onClosePress,
  isPendingMatchRec,
  // showAICompliment = false,
  opacity,
  showClose = false,
}: Props) => {
  const { data: configData } = useFetchInitData({});
  const matchreactionFabVariant = configData?.matchreactionFabVariant ?? 'A';
  const showNormal = matchreactionFabVariant === 'A';

  const { data: availableItems } = useFetchAvailableItems();
  const totalCompliments = availableItems?.itemsAvailable?.compliment ?? 0;
  const totalSupervibes = availableItems?.itemsAvailable?.superlike ?? 0;

  const actionModalStyle = useAnimatedStyle(() => {
    return {
      display: opacity.value === 0 ? 'none' : 'flex',
      opacity: opacity.value,
    };
  }, []);

  const onPressButton = useCallback((fn: () => void) => {
    // onClose();
    setTimeout(() => {
      fn();
    }, 0);
  }, []);

  const callEvent = (section: string, properties: Record<string, unknown>) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ProfileRec,
      eventName: 'quick action',
      properties: {
        type: isPendingMatchRec ? 'pending' : 'schmooze',
        section,
        ab_exp: 'quick_action_button',
        ab_exp_var: matchreactionFabVariant,
        ...properties,
      },
    });
  };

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
            <Pressable
              key={showClose ? 'Close' : 'Snooze'}
              style={styles.syButton}
              onPress={() => {
                callEvent(showClose ? 'Close' : 'Snooze', {});
                const handler =
                  showClose && onClosePress ? onClosePress : onSnoozePress;
                onPressButton(handler);
              }}
            >
              <FastImage
                resizeMode="contain"
                style={styles.syButtonIcon}
                source={
                  showClose
                    ? require('@images/match-recommendation-screen/close-circle-button.webp')
                    : require('@images/match-recommendation-screen/snooze-button.webp')
                }
              />
            </Pressable>
            <Pressable
              key={'Schmooze'}
              style={styles.syButton}
              onPress={() => {
                callEvent('Schmooze', {});
                onPressButton(onSchmoozePress);
              }}
            >
              <FastImage
                resizeMode="contain"
                source={require('@images/match-recommendation-screen/schmooze-button.webp')}
                style={styles.syButtonIcon}
              />
            </Pressable>
          </Reanimated.View>
        </AnimatedGradient>
      }
    >
      <View style={styles.pendingWrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose}>
          <AnimatedGradient
            colors={pendingGradient}
            locations={[0, 0.4, 0.6, 0.7, 1]}
            style={[actionModalStyle, styles.backgroundWrapper]}
          />
        </Pressable>
        <Reanimated.View
          entering={ZoomIn.duration(200).easing(Easing.inOut(Easing.ease))}
          style={styles.matchRecWrap}
        >
          <Pressable style={styles.crossButton} onPress={onClose}>
            <CrossIcon color={colors.background.tidalGreen} size={16} />
          </Pressable>
          <StyledText style={styles.likeThisProfileText}>
            LIKE THIS PROFILE?
          </StyledText>
          {showNormal ? (
            <>
              <Pressable
                style={styles.useFreeAiWrap}
                onPress={() => {
                  callEvent('Ai Compliment', {
                    has_balance: totalCompliments > 0,
                  });
                  onPressButton(onComplimentPress);
                }}
              >
                <LinearGradient
                  colors={['#A0AC7C', '#768253', '#4A542A']}
                  style={styles.bgOverlay}
                />
                <View style={styles.useFreeAiView}>
                  <LinearGradient
                    colors={['#0A5257', '#073641']}
                    style={styles.bgOverlay}
                  />

                  <FastImage
                    resizeMode="contain"
                    source={require('@images/common/Thunder3D.webp')}
                    style={[styles.complimentIcon, { height: 24 }]}
                  />
                  <StyledText style={styles.useFreeAiText}>
                    Use FREE AI Compliment
                  </StyledText>
                </View>
              </Pressable>
              <View style={styles.pendingMatchRecWrap}>
                <View style={styles.matchRecButtonsRow}>
                  <Pressable
                    style={styles.button}
                    onPress={() => {
                      callEvent(showClose ? 'Close' : 'Snooze', {});
                      const handler =
                        showClose && onClosePress
                          ? onClosePress
                          : onSnoozePress;
                      onPressButton(handler);
                    }}
                  >
                    <FastImage
                      resizeMode="contain"
                      style={styles.buttonIcon}
                      source={
                        showClose
                          ? require('@images/match-recommendation-screen/close-circle.webp')
                          : require('@images/match-recommendation-screen/snooze.webp')
                      }
                    />
                  </Pressable>
                  <Pressable
                    style={styles.button}
                    onPress={() => {
                      callEvent('Supervibe', {
                        has_balance: totalSupervibes > 0,
                      });
                      onPressButton(onSupervibePress);
                    }}
                  >
                    <FastImage
                      resizeMode="contain"
                      source={require('@images/match-recommendation-screen/super.webp')}
                      style={[styles.buttonIcon, { width: 98 }]}
                    />
                    <Show when={totalSupervibes > 0}>
                      <View
                        style={[
                          styles.supervibeBalance,
                          { borderColor: colors.common.black },
                        ]}
                      >
                        <StyledText style={styles.balance} variant="b2-m">
                          {`${totalSupervibes} left`}
                        </StyledText>
                      </View>
                    </Show>
                  </Pressable>
                  <Pressable
                    style={styles.button}
                    onPress={() => {
                      callEvent('Schmooze', {});
                      onPressButton(onSchmoozePress);
                    }}
                  >
                    <FastImage
                      resizeMode="contain"
                      source={require('@images/match-recommendation-screen/schmooze.webp')}
                      style={styles.buttonIcon}
                    />
                  </Pressable>
                </View>
              </View>
            </>
          ) : (
            <>
              <View style={styles.compSuperWrap}>
                <View style={styles.makeImpressWrap}>
                  <LinearGradient
                    colors={['#03253A', '#093B5D']}
                    style={styles.bgGradient}
                  />
                  <StyledText
                    variant="b2-m"
                    style={{
                      color: colors.background.tidalGreen,
                      textAlign: 'center',
                    }}
                  >
                    3x{' '}
                    <StyledText
                      style={{ color: colors.typography.typoSecondary }}
                      variant="b2-m"
                    >
                      your chance of matching!
                    </StyledText>
                  </StyledText>
                  <View style={styles.buttonsRow}>
                    <Pressable
                      key={'Compliment'}
                      style={styles.actionButton}
                      onPress={() => {
                        callEvent('Compliment', {
                          has_balance: totalCompliments > 0,
                        });
                        onPressButton(onComplimentPress);
                      }}
                    >
                      <LinearGradient
                        colors={borderColors}
                        style={styles.borderGradient}
                      />
                      <View style={styles.buttonWrap}>
                        <LinearGradient
                          colors={bgColors}
                          style={styles.optionBgGradient}
                        />
                        <FastImage
                          source={require('@images/match-recommendation-screen/compliment.webp')}
                          style={styles.icon}
                        />
                        <StyledText style={styles.buttonTitle} variant="b2-m">
                          {'Compliment'}
                        </StyledText>
                      </View>
                    </Pressable>
                    <Pressable
                      key={'Supervibe'}
                      style={styles.actionButton}
                      onPress={() => {
                        callEvent('Supervibe', {
                          has_balance: totalSupervibes > 0,
                        });
                        onPressButton(onSupervibePress);
                      }}
                    >
                      <LinearGradient
                        colors={borderColors}
                        style={styles.borderGradient}
                      />
                      <View style={styles.buttonWrap}>
                        <LinearGradient
                          colors={bgColors}
                          style={styles.optionBgGradient}
                        />
                        <FastImage
                          source={require('@images/match-recommendation-screen/supre-vibed.webp')}
                          style={styles.icon}
                        />
                        <StyledText style={styles.buttonTitle} variant="b2-m">
                          {'Supervibe'}
                        </StyledText>
                      </View>
                    </Pressable>
                  </View>
                </View>
              </View>
              <View style={styles.pendingMatchRecWrap}>
                <View style={styles.matchRecButtonsRow}>
                  <Pressable
                    style={styles.pillButton}
                    onPress={() => {
                      callEvent(showClose ? 'Close' : 'Snooze', {});
                      const handler =
                        showClose && onClosePress
                          ? onClosePress
                          : onSnoozePress;
                      onPressButton(handler);
                    }}
                  >
                    <FastImage
                      resizeMode="contain"
                      style={styles.pillButtonIcon}
                      source={
                        showClose
                          ? require('@images/match-recommendation-screen/close-pill.webp')
                          : require('@images/match-recommendation-screen/snooze-pill.webp')
                      }
                    />
                  </Pressable>
                  <Pressable
                    style={styles.pillButton}
                    onPress={() => {
                      callEvent('Schmooze', {});
                      onPressButton(onSchmoozePress);
                    }}
                  >
                    <FastImage
                      resizeMode="contain"
                      source={require('@images/match-recommendation-screen/schmooze-pill.webp')}
                      style={styles.pillButtonIcon}
                    />
                  </Pressable>
                </View>
              </View>
            </>
          )}
        </Reanimated.View>
      </View>
    </Show>
  );
};

export default ActionModal;
