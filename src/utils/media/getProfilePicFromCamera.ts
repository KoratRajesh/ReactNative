import { Dimensions } from 'react-native';
import getImageFromCamera from './getImageFromCamera';
const getProfilePicFromCamera = async () => {
  const { height } = Dimensions.get('screen');
  const image = await getImageFromCamera({
    pickerOptions: { includeBase64: true, height, width: height * 0.75 },
  });
  return image;
};

export default getProfilePicFromCamera;
