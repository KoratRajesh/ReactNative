import ImageCropPicker from 'react-native-image-crop-picker';
import * as FileSystem from 'expo-file-system';
type Props = {
  maxFiles?: number;
  canUploadVideo?: boolean;
};
const getMemeFromGallery = async ({
  maxFiles = 4,
  canUploadVideo = false,
}: Props) => {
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
