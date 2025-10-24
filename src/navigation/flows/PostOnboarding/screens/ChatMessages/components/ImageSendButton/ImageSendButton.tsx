import { Alert, Keyboard, Linking, Pressable } from 'react-native';
import { getProfilePicFromGallery, Logger } from '@utils';

import FastImage from '@d11/react-native-fast-image';
import type { Props } from './types';
import styles from './styles';
import { BottomSheet, BottomSheetRef } from '@components';
import { UploadingOptionsModal } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/components';
import { useCallback, useRef } from 'react';
import { useFetchInitData } from '@hooks';
import { useCameraPermission } from 'react-native-vision-camera';
import { useNavigation } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';

type NavProps = NativeStackScreenProps<PostOnboardingFlowStackParamList>;
type NavigationProp = NavProps['navigation'];

const ImageSendButton = ({ onSend }: Props) => {
  const sendImageFromGallery = async () => {
    Keyboard.dismiss();
    optionsBottomSheetRef.current?.present();
    /*try {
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
    }*/
  };
  const { data: configData } = useFetchInitData({});
  const optionsBottomSheetRef = useRef<BottomSheetRef>(null);
  const navigation = useNavigation<NavigationProp>();
  const { hasPermission, requestPermission } = useCameraPermission();
  const openCameraPicker: () => void = useCallback(async () => {
    navigation.navigate('CameraCapture', {
      compress: 0.6,
      callback: (photo: string) => {
        setTimeout(() => {
          onSend(photo);
        }, 500);
      },
    });
  }, [navigation, onSend]);

  const cameraPress = useCallback(async () => {
    if (hasPermission) {
      try {
        optionsBottomSheetRef.current?.dismiss();
        openCameraPicker();
      } catch (error) {
        Logger.error({
          error: new Error('Failed to obtain profile pic'),
        });
      }
    } else {
      const status = await requestPermission();
      if (!status) {
        Alert.alert(
          'This feature requires camera access',
          'In phone settings, tap Schmooze and turn on camera',
          [
            {
              text: 'Not now',
            },
            {
              text: 'Open Settings',
              onPress: () => {
                Linking.openSettings();
              },
            },
          ]
        );
      } else {
        try {
          openCameraPicker();
          optionsBottomSheetRef.current?.dismiss();
        } catch (error) {
          Logger.error({
            error: new Error('Failed to obtain profile pic'),
          });
        }
      }
    }
  }, [hasPermission, openCameraPicker, requestPermission]);

  const openMediaPicker = useCallback(async () => {
    navigation.navigate('MediaPicker', {
      isOnboarding: false,
      maxLimit: 1,
      onSelectPhotos: async (photos: string[]) => {
        if (photos.length > 0) {
          setTimeout(() => {
            onSend(photos[0]);
          }, 350);
        }
      },
    });
  }, [navigation, onSend]);

  const galleryPress = useCallback(async () => {
    optionsBottomSheetRef.current?.dismiss();
    if (configData?.isCustomMediaPickerEnabled) {
      openMediaPicker();
    } else {
      try {
        const profilePic = await getProfilePicFromGallery({ fromChat: true });
        if (!profilePic) return;
        setTimeout(() => {
          onSend(profilePic.path);
        }, 350);
      } catch (e) {
        Logger.error({
          error: new Error('Failed to pick image from gallery'),
        });
      }
    }
  }, [configData?.isCustomMediaPickerEnabled, onSend, openMediaPicker]);

  return (
    <>
      <Pressable onPress={sendImageFromGallery}>
        <FastImage
          source={require('@images/common/image-icon.webp')}
          style={styles.icon}
        />
      </Pressable>
      <BottomSheet ref={optionsBottomSheetRef}>
        <UploadingOptionsModal
          onCameraPress={cameraPress}
          onGalleryPress={galleryPress}
        />
      </BottomSheet>
    </>
  );
};

export default ImageSendButton;
