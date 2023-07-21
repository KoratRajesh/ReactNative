import { View } from 'react-native';

import { Image } from 'expo-image';

import { ForwardIcon, TextButton, TrapezoidButton } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const ActionSection = ({ onSchmooze, onSnooze }: Props) => {
  return (
    <View style={styles.wrapper}>
      {/* TODO: Add "send a note" section */}

      <View style={styles.buttonsWrapper}>
        <View style={styles.buttonsRow}>
          <View style={styles.button}>
            <TrapezoidButton
              colorScheme="red"
              label="SNOOZE"
              icon={
                <Image
                  source={require('@images/common/snooze.webp')}
                  style={styles.buttonIcon}
                />
              }
              onPress={onSnooze}
            />
          </View>
          <View style={styles.button}>
            <TrapezoidButton
              colorScheme="green"
              label="SCHMOOZE"
              icon={
                <Image
                  source={require('@images/common/schmooze.webp')}
                  style={styles.buttonIcon}
                />
              }
              onPress={onSchmooze}
            />
          </View>
        </View>

        <View>
          {/* TODO: Add press handler */}
          <TextButton
            colorScheme="red"
            icon={<ForwardIcon size={dimensions[3]} />}
            label="Report profile"
          />
        </View>
      </View>
    </View>
  );
};

export default ActionSection;
