import { Keyboard, Platform, Pressable } from 'react-native';
import { Logger, getImageFromGallery } from '@utils';

import FastImage from '@d11/react-native-fast-image';
import type { Props } from './types';
import styles from './styles';

const ImageSendButton = ({ onSend }: Props) => {
  const sendImageFromGallery = async () => {
    Keyboard.dismiss();

    try {
      const image = await getImageFromGallery({
        cropperOptions: {
          ...(Platform.OS === 'ios' && {
            height: 800,
            width: 800,
          }),
        },
      });
      if (!image) return;
      const localPath = image.path;
      onSend(localPath);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to pick image from gallery'),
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
