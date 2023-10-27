import { Keyboard, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import { getImageFromGallery, Logger } from '@utils';

import styles from './styles';

import type { Props } from './types';

const ImageSendButton = ({ onSend }: Props) => {
  const sendImageFromGallery = async () => {
    Keyboard.dismiss();

    try {
      const image = await getImageFromGallery({
        cropperOptions: { includeBase64: true },
      });
      if (!image) return;
      const localPath = image.path;
      onSend(localPath);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to pick image from gallery', { cause: error }),
      });
    }
  };

  return (
    <Pressable onPress={sendImageFromGallery}>
      <FastImage
        source={require('@images/common/image-icon.webp')}
        style={styles.icon}
      />
    </Pressable>
  );
};

export default ImageSendButton;
