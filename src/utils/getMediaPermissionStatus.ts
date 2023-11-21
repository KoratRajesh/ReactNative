import {
  getPermissionsAsync,
  requestPermissionsAsync,
} from 'expo-media-library';
import { PermissionsAndroid, Platform } from 'react-native';

const getMediaPermissionStatus = async () => {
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
  return status;
};

export default getMediaPermissionStatus;
