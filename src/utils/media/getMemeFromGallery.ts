import ImageCropPicker from 'react-native-image-crop-picker';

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
      return {
        path: img.path,
        mime: img.mime,
      };
    })
  );

  return images;
};

export default getMemeFromGallery;
