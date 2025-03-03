import { useState } from 'react';
import { View, Image, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import { AnimatedModal, Show } from '@components';
import { styles } from './styles';
import { Props } from './types';

const UploadedTopMeme = ({ imageUrl }: Props) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const onPress = () => {
    setIsModalVisible(true);
  };

  return (
    <Pressable onPress={onPress}>
      <View style={styles.memeContainer}>
        <Image
          blurRadius={75}
          resizeMode="cover"
          source={{ uri: imageUrl }}
          style={[styles.topMeme, { position: 'absolute' }]}
        />
        <FastImage
          resizeMode="contain"
          source={{ uri: imageUrl }}
          style={styles.topMeme}
        />
      </View>
      <Show when={isModalVisible}>
        <AnimatedModal
          showBlur
          statusBarTranslucent
          uri={imageUrl}
          onClose={() => setIsModalVisible(false)}
        />
      </Show>
    </Pressable>
  );
};

export default UploadedTopMeme;
