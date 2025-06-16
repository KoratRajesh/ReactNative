import { Dimensions } from 'react-native';
import getImageFromCamera from './getImageFromCamera';
const getProfilePicFromCamera = async () => {
  const { height } = Dimensions.get('screen');
  const image = await getImageFromCamera({
    pickerOptions: {
      height,
      width: height * 0.75,
      compressImageQuality: 0.5,
    },
  });
  return image;
};

export default getProfilePicFromCamera;
