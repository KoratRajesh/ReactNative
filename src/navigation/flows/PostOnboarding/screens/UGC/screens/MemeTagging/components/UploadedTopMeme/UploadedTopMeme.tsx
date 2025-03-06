import { useState } from 'react';
import { View, Image, Pressable, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import { AnimatedModal, Show } from '@components';
import { styles } from './styles';
import { Props } from './types';
import { Blurhash } from 'react-native-blurhash';

const UploadedTopMeme = ({ imageUrl, contentBlurhash }: Props) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const onPress = () => {
    setIsModalVisible(true);
  };

  return (
    <Pressable onPress={onPress}>
      <View style={styles.memeContainer}>
        <Show
          when={!!contentBlurhash}
          fallback={
            <Blurhash
              blurhash={contentBlurhash ?? ''}
              style={StyleSheet.absoluteFillObject}
            />
          }
        >
          <Image
            blurRadius={75}
            resizeMode="cover"
            source={{ uri: imageUrl }}
            style={styles.tileCover}
          />
        </Show>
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
