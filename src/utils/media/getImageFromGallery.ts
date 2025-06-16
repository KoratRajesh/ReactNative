import {
  getPermissionsAsync,
  requestPermissionsAsync,
} from 'expo-media-library';
import { Alert, Linking, PermissionsAndroid, Platform } from 'react-native';
import ImagePicker, { Options } from 'react-native-image-crop-picker';

interface Args {
  pickerOptions?: Omit<
    Options & { mediaType: 'photo' | 'video' | 'any' },
    'cropping'
  >;
  cropperOptions?: Omit<Options & { mediaType: 'photo' }, 'mediaType' | 'path'>;
}

const getImageFromGallery = async ({
  pickerOptions,
  cropperOptions,
}: Args = {}) => {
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
  const uncroppedImage = await ImagePicker.openPicker({
    mediaType: 'photo',
    compressImageQuality: 0.95,

    forceJpg: true,
    smartAlbums: [
      'UserLibrary',
      'PhotoStream',
      'Panoramas',
      'Bursts',
      'CloudShared',
      'Screenshots',
      'Favorites',
      'RecentlyAdded',
    ],
    ...pickerOptions,
  });

  const croppedImage = await ImagePicker.openCropper({
    cropping: true,
    freeStyleCropEnabled: true,

    mediaType: 'photo',
    path: uncroppedImage.path,
    ...(Platform.OS === 'ios' && {
      height: 1000,
      width: 1000,
    }),
    ...cropperOptions,
  });

  return croppedImage;
};

export default getImageFromGallery;
