import { Dimensions } from 'react-native';
import getImageFromGallery from './getImageFromGallery';
type Props = {
  mediaType: 'photo' | 'video' | 'any';
};
const getProfilePicFromGallery = async ({ mediaType }: Props) => {
  const { height, width } = Dimensions.get('screen');
  const image = await getImageFromGallery({
    pickerOptions: {
      maxFiles: 4,
      mediaType,
      minFiles: 1,
      multiple: true,
      showsSelectedCount: true,
    },
    cropperOptions: {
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
