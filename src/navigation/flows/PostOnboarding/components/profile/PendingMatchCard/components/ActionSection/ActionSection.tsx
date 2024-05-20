import { Pressable, View } from 'react-native';

import FastImage from 'react-native-fast-image';

import { Show, StyledText, TrapezoidButton } from '@components';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';
const ActionSection = ({
  onSchmooze,
  onSnooze,
  onSuperVibe,
  onReportPress,
  variant,
  fromGuideModal,
}: Props) => {
  const isAMatchRec = variant == 'green';
  const borderColor =
    variant == 'green'
      ? colors._newColors.greenShades.matchRecCard
      : colors._newColors.divider.dividerBlueDiv;
  const modalStyles = {
    backgroundColor: fromGuideModal
      ? colors._newColors.common.transparent
      : colors._newColors.common.white,
    borderWidth: fromGuideModal ? 0 : 2,
    borderColor: fromGuideModal
      ? colors._newColors.common.transparent
      : borderColor,
  };
  return (
    <View style={[styles.wrapper, styles.buttonsWrapper, modalStyles]}>
      <View style={styles.buttonsRow}>
        <Show
          when={isAMatchRec}
          fallback={
            <TrapezoidButton
              colorScheme="red"
              label="SNOOZE"
              style={{ flex: 1 }}
              icon={
                <FastImage
                  source={require('@images/common/snooze.webp')}
                  style={{ width: 28, aspectRatio: 1 }}
                />
              }
              onPress={onSnooze}
            />
          }
        >
          <Pressable style={styles.button} onPress={onSnooze}>
            <FastImage
              source={require('@images/match-recommendation-screen/snooze.webp')}
              style={{ width: 80, aspectRatio: 1 }}
            />
          </Pressable>
        </Show>

        <Show when={isAMatchRec}>
          <Pressable style={styles.button} onPress={onSuperVibe}>
            <FastImage
              source={require('@images/match-recommendation-screen/super.webp')}
              style={{ width: 92, aspectRatio: 1 }}
            />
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
      <Show when={!fromGuideModal}>
        <Pressable
          style={{ alignSelf: 'center', paddingHorizontal: 12 }}
          onPress={() => {
            if (onReportPress) onReportPress();
          }}
        >
          <StyledText style={{ color: colors._newColors.typography.onyx }}>
            Report Profile
          </StyledText>
        </Pressable>
      </Show>
    </View>
  );
};

export default ActionSection;
