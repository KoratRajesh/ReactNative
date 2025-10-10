import { Keyboard, Pressable } from 'react-native';
import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import FastImage from '@d11/react-native-fast-image';
import type { Props } from './types';
import styles from './styles';
import type { InternalChatMessagesScreenStackParamList } from '../../types';
import type { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';

type NavigationProp = CompositeNavigationProp<
  NativeStackNavigationProp<InternalChatMessagesScreenStackParamList>,
  NativeStackNavigationProp<PostOnboardingFlowStackParamList>
>;

const ImageSendButton = ({ onSend }: Props) => {
  const navigation = useNavigation<NavigationProp>();

  const sendImageFromGallery = useCallback(() => {
    Keyboard.dismiss();

    navigation.navigate('MediaPicker', {
      maxLimit: 1,
      freestyleCrop: true,
      isOnboarding: false,
      onSelectPhotos: (photos: string[]) => {
        console.log('Selected photos:', photos);
        if (photos.length > 0) {
          onSend(photos[0]);
        }
      },
    });
  }, [navigation, onSend]);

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
