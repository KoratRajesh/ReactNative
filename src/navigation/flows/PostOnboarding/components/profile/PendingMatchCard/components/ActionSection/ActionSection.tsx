import { Pressable, View } from 'react-native';
import { useFetchAvailableItems } from '@hooks';
import FastImage from '@d11/react-native-fast-image';

import { CrossIcon, Show, StyledText, TrapezoidButton } from '@components';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const ActionSection = ({
  onSchmooze,
  onSnooze,
  onSuperVibe,
  onReportPress,
  onClosePress,
  variant,
  fromGuideModal,
  matchType,
  show2xBlocker = false,
  showClose = false,
}: Props) => {
  const { data: availableItems } = useFetchAvailableItems();
  const totalSupervibes = availableItems?.itemsAvailable?.superlike ?? 0;

  const isAMatchRec = variant == 'green' && matchType === 'pending';
  const borderColor =
    variant == 'green'
      ? colors.greenShades.matchRecCard
      : colors.divider.dividerBlueDiv;
  const modalStyles = {
    backgroundColor: fromGuideModal
      ? colors.common.transparent
      : colors.common.white,
    borderWidth: fromGuideModal ? 0 : 2,
    borderColor: fromGuideModal ? colors.common.transparent : borderColor,
  };
  return (
    <View style={[styles.wrapper, styles.buttonsWrapper, modalStyles]}>
      <View style={styles.buttonsRow}>
        <Show
          when={isAMatchRec}
          fallback={
            <TrapezoidButton
              colorScheme={showClose ? 'light-red' : 'red'}
              label={showClose ? 'CLOSE' : 'SNOOZE'}
              style={{ flex: 1 }}
              icon={
                showClose ? (
                  <CrossIcon
                    color={colors.semantics.cinnamonRed}
                    size={24}
                    strokeWidth={1.4}
                  />
                ) : (
                  <FastImage
                    source={require('@images/common/snooze.webp')}
                    style={{ width: 28, aspectRatio: 1 }}
                  />
                )
              }
              onPress={showClose ? onClosePress : onSnooze}
            />
          }
        >
          <Pressable
            style={styles.button}
            onPress={showClose ? onClosePress : onSnooze}
          >
            <FastImage
              style={{ width: 80, aspectRatio: 1 }}
              source={
                showClose
                  ? require('@images/match-recommendation-screen/close-circle.webp')
                  : require('@images/match-recommendation-screen/snooze.webp')
              }
            />
          </Pressable>
        </Show>

        <Show when={isAMatchRec}>
          <Pressable style={styles.button} onPress={onSuperVibe}>
            <FastImage
              source={require('@images/match-recommendation-screen/super.webp')}
              style={{ width: 92, aspectRatio: 1 }}
            />
            <Show when={totalSupervibes > 0}>
              <View style={styles.supervibeBalance}>
                <StyledText style={styles.balance} variant="b2-m">
                  {`${totalSupervibes} left`}
                </StyledText>
              </View>
            </Show>
          </Pressable>
        </Show>
        <Show
          when={isAMatchRec}
          fallback={
            <TrapezoidButton
              colorScheme="green"
              label="SCHMOOZE"
              style={{ flex: 1 }}
              icon={
                <FastImage
                  source={require('@images/common/SchmoozeNew.webp')}
                  style={{ width: 28, aspectRatio: 1 }}
                />
              }
              onPress={onSchmooze}
            />
          }
        >
          <Pressable style={styles.button} onPress={onSchmooze}>
            <FastImage
              source={require('@images/match-recommendation-screen/schmooze.webp')}
              style={{ width: 80, aspectRatio: 1 }}
            />
          </Pressable>
        </Show>
      </View>
      <Show when={!fromGuideModal && !show2xBlocker}>
        <Pressable
          style={{ alignSelf: 'center', paddingHorizontal: 12 }}
          onPress={() => {
            if (onReportPress) onReportPress();
          }}
        >
          <StyledText style={{ color: colors.typography.onyx }}>
            Report Profile
          </StyledText>
        </Pressable>
      </Show>
    </View>
  );
};

export default ActionSection;
