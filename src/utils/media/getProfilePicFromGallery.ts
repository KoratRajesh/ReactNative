import { Dimensions } from 'react-native';
import getImageFromGallery from './getImageFromGallery';
const getProfilePicFromGallery = async () => {
  const { height } = Dimensions.get('screen');
  const image = await getImageFromGallery({
    pickerOptions: { includeBase64: true },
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
