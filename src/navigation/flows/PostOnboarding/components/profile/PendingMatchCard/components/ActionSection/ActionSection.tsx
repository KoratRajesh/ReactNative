import { Pressable, View } from 'react-native';

import FastImage from 'react-native-fast-image';

import { ForwardIcon, Show, TextButton } from '@components';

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
  return (
    <View style={styles.wrapper}>
      <View style={styles.buttonsWrapper}>
        <View style={styles.buttonsRow}>
          <Pressable style={styles.button} onPress={onSnooze}>
            <FastImage
              source={require('@images/match-recommendation-screen/snooze.webp')}
              style={{ width: variant == 'green' ? 80 : 100, aspectRatio: 1 }}
            />
          </Pressable>
          <Show when={variant == 'green'}>
            <Pressable style={styles.button} onPress={onSuperVibe}>
              <FastImage
                source={require('@images/match-recommendation-screen/super.webp')}
                style={{ width: 92, aspectRatio: 1 }}
              />
            </Pressable>
          </Show>
          <Pressable style={styles.button} onPress={onSchmooze}>
            <FastImage
              source={require('@images/match-recommendation-screen/schmooze.webp')}
              style={{ width: variant == 'green' ? 80 : 100, aspectRatio: 1 }}
            />
          </Pressable>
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
