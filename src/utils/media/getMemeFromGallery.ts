import ImageCropPicker from 'react-native-image-crop-picker';
import * as FileSystem from 'expo-file-system';
import { AnalyticsManager, EventEnum } from '@managers';
type Props = {
  maxFiles?: number;
};
const getMemeFromGallery = async ({ maxFiles = 4 }: Props) => {
  AnalyticsManager.logEvent({
    eventType: EventEnum.UGCPopUp,
    eventName: 'Uploda a meme',
  });
  const memes = await ImageCropPicker.openPicker({
    mediaType: 'any',
    compressImageQuality: 1,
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
