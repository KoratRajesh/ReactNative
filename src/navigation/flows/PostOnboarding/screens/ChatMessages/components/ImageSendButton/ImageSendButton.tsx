import { Alert, Keyboard, Linking, Pressable } from 'react-native';
import { BottomSheet, BottomSheetRef } from '@components';
import { useCallback, useRef } from 'react';

import type { CompositeNavigationProp } from '@react-navigation/native';
import FastImage from '@d11/react-native-fast-image';
import type { InternalChatMessagesScreenStackParamList } from '../../types';
import { Logger } from '@utils';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import type { Props } from './types';
import { UploadingOptionsModal } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/components';
import styles from './styles';
import { useCameraPermission } from 'react-native-vision-camera';
import { useNavigation } from '@react-navigation/native';

type NavigationProp = CompositeNavigationProp<
  NativeStackNavigationProp<InternalChatMessagesScreenStackParamList>,
  NativeStackNavigationProp<PostOnboardingFlowStackParamList>
>;

interface UpdatedProps extends Props {
  onSend: (
    localImagePath: string | string[],
    caption?: string,
    isViewOnce?: boolean
  ) => void;
}

const ImageSendButton = ({
  onSend,
  onPress,
  onSelectPhotos,
  multiplePhotosEnabled,
  viewOnceEnabled,
  withCaption,
}: UpdatedProps) => {
  const navigation = useNavigation<NavigationProp>();
  const sendImageFromGallery = useCallback(() => {
    onPress?.();
    Keyboard.dismiss();
    optionsBottomSheetRef.current?.present();
    /*navigation.navigate('MediaPicker', {
      maxLimit: 1,
      freestyleCrop: true,
      isOnboarding: false,
      onSelectPhotos: async (photos: string[]) => {
        if (!photos?.length) return;
        setTimeout(() => {
          onSend(photos[0]);
        }, 1000);
      },
    });*/
  }, [onPress]);

  // const { data: configData } = useFetchInitData({});
  const optionsBottomSheetRef = useRef<BottomSheetRef>(null);
  const { hasPermission, requestPermission } = useCameraPermission();
  const openCameraPicker: () => void = useCallback(async () => {
    navigation.navigate('CameraCapture', {
      compress: 0.9,
      withCaption: withCaption,
      viewOncePhotoEnabled: viewOnceEnabled,
      callback: (photo: string, caption?: string, isViewOnce?: boolean) => {
        setTimeout(() => {
          onSend(photo, caption, isViewOnce);
        }, 500);
      },
    });
  }, [navigation, onSend, viewOnceEnabled, withCaption]);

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

  const galleryPress = useCallback(async () => {
    optionsBottomSheetRef.current?.dismiss();
    // if (configData?.isCustomMediaPickerEnabled) {
    navigation.navigate('MediaPicker', {
      maxLimit: multiplePhotosEnabled ? 10 : 1,
      freestyleCrop: true,
      isOnboarding: false,
      showMultipleSelection: multiplePhotosEnabled,
      viewOncePhotoEnabled: viewOnceEnabled,
      withCaption: withCaption,
      onSelectPhotos: async (
        photos: string[],
        caption?: string,
        isViewOnce?: boolean
      ) => {
        onSelectPhotos?.();
        if (photos.length > 0) {
          setTimeout(() => {
            onSend(photos, caption, isViewOnce);
          }, 1000);
        }
      },
    });
    /*} else {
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
    }*/
  }, [
    withCaption,
    navigation,
    multiplePhotosEnabled,
    viewOnceEnabled,
    onSelectPhotos,
    onSend,
  ]);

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
          showAiPhotoOption={false}
          onCameraPress={cameraPress}
          onGalleryPress={galleryPress}
        />
      </BottomSheet>
    </>
  );
};

export default ImageSendButton;
