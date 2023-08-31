import ImagePicker, { Options } from 'react-native-image-crop-picker';

interface Args {
  pickerOptions?: Omit<
    Options & { mediaType: 'photo' | 'video' | 'any' },
    'cropping'
  >;
  cropperOptions?: Omit<Options & { mediaType: 'photo' }, 'mediaType' | 'path'>;
}

const getImageFromGallery = async ({
  pickerOptions,
  cropperOptions,
}: Args = {}) => {
  const uncroppedImage = await ImagePicker.openPicker({
    mediaType: 'photo',
    compressImageQuality: 0.8,
    includeBase64: true,
    ...pickerOptions,
  });

  const croppedImage = await ImagePicker.openCropper({
    cropping: true,
    freeStyleCropEnabled: true,
    mediaType: 'photo',
    path: uncroppedImage.path,
    ...cropperOptions,
  });

  return croppedImage;
};

export default getImageFromGallery;
