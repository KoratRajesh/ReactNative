import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { AnimatedModal, Show, StyledText } from '@components';

import type { Props } from './types';
import styles from './styles';
import { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { CategorySeedNavigationProp } from '../../types';

const MemeInfo = ({ imageUri }: Props) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const navigation = useNavigation<CategorySeedNavigationProp>();

  useEffect(() => {
    navigation.addListener('beforeRemove', (e) => {
      if (e.data.action.type === 'GO_BACK' || e.data.action.type === 'POP') {
        setIsModalVisible(false);
      }
    });
  }, [navigation]);
  return (
    <>
      <Pressable style={styles.wrapper} onPress={() => setIsModalVisible(true)}>
        <FastImage source={{ uri: imageUri }} style={styles.memeImage} />
        <View style={styles.textGroup}>
          <StyledText variant="h4">What is this meme about?</StyledText>
          <StyledText variant="b2-m">Select 1 or 2 categories</StyledText>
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
