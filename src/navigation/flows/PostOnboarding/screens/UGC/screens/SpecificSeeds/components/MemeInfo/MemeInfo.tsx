import { Pressable, View } from 'react-native';
import type { Props } from './types';
import FastImage from 'react-native-fast-image';
import { AnimatedModal, Show, StyledText } from '@components';
import styles from './styles';
import { useState } from 'react';

const MemeInfo = ({ imageUri }: Props) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  return (
    <>
      <Pressable style={styles.wrapper} onPress={() => setIsModalVisible(true)}>
        <FastImage source={{ uri: imageUri }} style={styles.memeImage} />
        <View style={styles.textGroup}>
          <StyledText variant="h4">What is this meme about?</StyledText>
          <StyledText variant="b2-m">Select upto 3 categories</StyledText>
        </View>
      </Pressable>
      <Show when={isModalVisible}>
        <AnimatedModal
          uri={imageUri}
          onClose={() => setIsModalVisible(false)}
        />
      </Show>
    </>
  );
};

export default MemeInfo;
