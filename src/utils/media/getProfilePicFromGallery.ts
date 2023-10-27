import { Alert, Dimensions, Linking, Platform } from 'react-native';
import getImageFromGallery from './getImageFromGallery';
import { PermissionsAndroid } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import {
  getPermissionsAsync,
  requestPermissionsAsync,
} from 'expo-media-library';
const getProfilePicFromGallery = async () => {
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
  const { height } = Dimensions.get('screen');
  const image = await getImageFromGallery({
    pickerOptions: { mediaType: 'photo' },
    cropperOptions: {
      compressImageQuality: 0.8,
      height,
      includeBase64: true,
      width: height * 0.75,
      freeStyleCropEnabled: false,
    },
  });

  return image;
};

export default getProfilePicFromGallery;
