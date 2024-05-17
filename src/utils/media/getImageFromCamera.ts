import ImagePicker, { Options } from 'react-native-image-crop-picker';

interface Args {
  pickerOptions?: Omit<
    Options & { mediaType: 'photo' },
    'mediaType' | 'cropping'
  >;
}

const getImageFromCamera = async ({ pickerOptions }: Args = {}) => {
  const croppedImage = await ImagePicker.openCamera({
    mediaType: 'photo',
    compressImageQuality: 0.8,
    forceJpg: true,
    useFrontCamera: true,
    ...pickerOptions,
  });

  return croppedImage;
};

export default getImageFromCamera;
