import { Pressable, View } from 'react-native';

import FastImage from 'react-native-fast-image';

import { ForwardIcon, Show, TextButton, TrapezoidButton } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const ActionSection = ({
  onSchmooze,
  onSnooze,
  onSuperVibe,
  onReportPress,
  variant,
}: Props) => {
  const isAMatchRec = variant == 'green';
  return (
    <View style={styles.wrapper}>
      <View style={styles.buttonsWrapper}>
        <View style={styles.buttonsRow}>
          <Show
            when={isAMatchRec}
            fallback={
              <TrapezoidButton
                colorScheme="red"
                label="Snooze"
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
                label="Schmooze"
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
        <View style={{ alignSelf: 'center' }}>
          <TextButton
            colorScheme="black"
            icon={<ForwardIcon size={dimensions[3]} />}
            label="Report profile"
            onPress={() => {
              if (onReportPress) {
                onReportPress();
              }
            }}
          />
        </View>
      </View>
    </View>
  );
};

export default ActionSection;
