import { Alert, Linking, Platform } from 'react-native';
import {
  getPermissionsAsync,
  requestPermissionsAsync,
} from 'expo-media-library';

import { PermissionsAndroid } from 'react-native';
import getImageFromGallery from './getImageFromGallery';

const getProfilePicFromGallery = async ({
  fromChat = false,
}: {
  fromChat?: boolean;
}) => {
  let status = false;
  if (Platform.OS === 'android') {
    if (Platform.Version >= 33) {
      status = await PermissionsAndroid.check(
        'android.permission.READ_MEDIA_IMAGES'
      );
      if (!status) {
        const request = await PermissionsAndroid.request(
          'android.permission.READ_MEDIA_IMAGES'
        );
        status = request === 'granted';
      }
    } else {
      status = await PermissionsAndroid.check(
        'android.permission.READ_EXTERNAL_STORAGE'
      );
      if (!status) {
        const request = await PermissionsAndroid.request(
          'android.permission.READ_EXTERNAL_STORAGE'
        );
        status = request === 'granted';
      }
    }
  } else {
    const res = await getPermissionsAsync();
    status = res.granted;
    if (!status) {
      const response = await requestPermissionsAsync();
      status = response.granted;
    }
  }
  if (!status) {
    Alert.alert(
      'This feature requires gallery access',
      'In phone settings, tap Schmooze and turn on gallery access',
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
    return;
  }

  const image = await getImageFromGallery({
    pickerOptions: { mediaType: 'photo' },
    cropperOptions: fromChat
      ? {
          compressImageQuality: 1,
          freeStyleCropEnabled: false,
          ...(Platform.OS === 'ios' && {
            height: 800,
            width: 800,
          }),
        }
      : {
          compressImageQuality: 1,
          freeStyleCropEnabled: false,
          ...(Platform.OS === 'ios' && {
            height: 800,
            width: 600,
          }),
        },
  });
  return image;
};

export default getProfilePicFromGallery;
