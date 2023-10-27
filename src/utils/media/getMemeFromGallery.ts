import ImageCropPicker from 'react-native-image-crop-picker';
import * as FileSystem from 'expo-file-system';
import { Alert, Linking, PermissionsAndroid, Platform } from 'react-native';
import {
  getPermissionsAsync,
  requestPermissionsAsync,
} from 'expo-media-library';
import DeviceInfo from 'react-native-device-info';
type Props = {
  maxFiles?: number;
  canUploadVideo?: boolean;
};
const getMemeFromGallery = async ({
  maxFiles = 4,
  canUploadVideo = false,
}: Props) => {
  const osVersion = DeviceInfo.getSystemVersion();
  console.log(osVersion);
  let status = false;
  if (Platform.OS === 'android') {
    if (osVersion === '13') {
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
  const memes = await ImageCropPicker.openPicker({
    mediaType: canUploadVideo ? 'any' : 'photo',
    compressImageQuality: 0.8,
    includeBase64: true,
    multiple: true,
    maxFiles,
    minFiles: 1,
  });
  const images = await Promise.all(
    memes.map(async (img) => {
      const base64 = await FileSystem.readAsStringAsync(img.path, {
        encoding: 'base64',
      });
      return {
        path: img.path,
        mime: img.mime,
        data: base64,
      };
    })
  );

  return images;
};

export default getMemeFromGallery;
