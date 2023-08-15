import { Pressable, View } from 'react-native';

import { Image } from 'expo-image';

import { ForwardIcon, TextButton } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const ActionSection = ({ onSchmooze, onSnooze, onSuperVibe }: Props) => {
  return (
    <View style={styles.wrapper}>
      {/* TODO: Add "send a note" section */}

      <View style={styles.buttonsWrapper}>
        <View style={styles.buttonsRow}>
          <Pressable style={styles.button} onPress={onSnooze}>
            <Image
              source={require('@images/match-recommendation-screen/snooze.webp')}
              style={{ width: 80, aspectRatio: 1, flex: 0.3 }}
            />
          </Pressable>
          <Pressable style={styles.button} onPress={onSuperVibe}>
            <Image
              source={require('@images/match-recommendation-screen/super.webp')}
              style={{ width: 92, aspectRatio: 1, flex: 0.6 }}
            />
          </Pressable>
          <Pressable style={styles.button} onPress={onSchmooze}>
            <Image
              // src/assets/images/user-profile/SuperlikeCircle.webp
              source={require('@images/match-recommendation-screen/schmooze.webp')}
              style={{ width: 80, aspectRatio: 1, flex: 0.3 }}
            />
          </Pressable>
        </View>
        <View style={{ alignSelf: 'center' }}>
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
