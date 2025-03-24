import ImageCropPicker, { ImageOrVideo } from 'react-native-image-crop-picker';

import { Alert, Linking, PermissionsAndroid, Platform } from 'react-native';
import {
  getPermissionsAsync,
  requestPermissionsAsync,
} from 'expo-media-library';
import { useFetchUgcProfile } from '@hooks';
type Props = {
  maxFiles?: number;
  canUploadVideo?: boolean;
  multiSelection: boolean;
  onLargeVideoSelected: () => void;
};

const MAX_VIDEO_MB = 10;
const MAX_VIDEO_SECONDS = 45;
const useUploadMemesFromGallery = () => {
  const { data: memeOfficerData } = useFetchUgcProfile({});
  const getMemeFromGallery = async ({
    maxFiles = 4,
    canUploadVideo = false,
    multiSelection,
    onLargeVideoSelected,
  }: Props) => {
    const isUploadingFirstTime =
      memeOfficerData?.ugcUser.state === 'NO_UGC_MEME_UPLOADED';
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
    const memes = await ImageCropPicker.openPicker({
      mediaType: canUploadVideo ? 'any' : 'photo',
      compressImageQuality: 0.8,
      forceJpg: true,
      multiple: multiSelection,
      maxFiles: isUploadingFirstTime ? 1 : maxFiles,
      minFiles: 1,
      cropping: !canUploadVideo,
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
    });
    const memesToMap = Array.isArray(memes) ? memes : [memes];
    const images = await Promise.all(
      memesToMap.map(async (img: ImageOrVideo) => {
        // console.log('=====> ' + JSON.stringify(img));
        if (img.mime.startsWith('video/')) {
          if (
            img.size > MAX_VIDEO_MB * 1024 * 1024 ||
            ('duration' in img &&
              img.duration &&
              img.duration > MAX_VIDEO_SECONDS * 1000)
          ) {
            onLargeVideoSelected();
            return null;
          }
        }
        return { path: img.path, mime: img.mime };
      })
    );
    const validImages = images?.filter((img) => img !== null) ?? [];
    return validImages;
  };
  return { getMemeFromGallery };
};

export default useUploadMemesFromGallery;
