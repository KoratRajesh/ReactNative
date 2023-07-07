import { Dimensions } from 'react-native';
import getImageFromGallery from './getImageFromGallery';
type Props = {
  mediaType: 'photo' | 'video' | 'any';
};

const getProfilePicFromGallery = async ({ mediaType = 'any' }: Props) => {
  const { height, width } = Dimensions.get('screen');
  const image = await getImageFromGallery({
    pickerOptions: {
      mediaType,
      showsSelectedCount: true,
      maxFiles: 4,
      minFiles: 1,
      multiple: true,
    },
    cropperOptions: {
      maxFiles: 4,
      minFiles: 1,
      multiple: true,
      compressImageQuality: 0.8,
      height,
      includeBase64: true,
      width,
      freeStyleCropEnabled: false,
    },
  });

  return image;
};

export default getProfilePicFromGallery;
