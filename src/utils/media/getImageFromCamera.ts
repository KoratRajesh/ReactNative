import ImagePicker, { Options } from 'react-native-image-crop-picker';

interface Args {
  pickerOptions?: Omit<
    Options & { mediaType: 'photo' },
    'mediaType' | 'cropping'
  >;
  cropperOptions?: Omit<Options & { mediaType: 'photo' }, 'mediaType' | 'path'>;
}

const getImageFromCamera = async ({
  pickerOptions,
  cropperOptions,
}: Args = {}) => {
  const uncroppedImage = await ImagePicker.openCamera({
    mediaType: 'photo',
    compressImageQuality: 1,
    ...pickerOptions,
  });

  const croppedImage = await ImagePicker.openCamera({
    cropping: true,
    freeStyleCropEnabled: true,
    mediaType: 'photo',
    path: uncroppedImage.path,
    ...cropperOptions,
  });

  return croppedImage;
};

export default getImageFromCamera;
