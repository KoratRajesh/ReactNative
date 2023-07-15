import { Dimensions } from 'react-native';
import getImageFromGallery from './getImageFromGallery';
const getProfilePicFromGallery = async () => {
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
