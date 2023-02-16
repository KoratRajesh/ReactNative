import type { Image as GalleryImage } from 'react-native-image-crop-picker';

import { getImageFromGallery, Logger } from '@utils';

interface Args {
  aspectRatio?: number;
  onImageSelect: (image: GalleryImage) => Promise<void>;
}

const obtainPicFromGallery = async ({ aspectRatio, onImageSelect }: Args) => {
  const height = 600;

  try {
    const image = await getImageFromGallery({
      pickerOptions: { includeBase64: true },
      cropperOptions: {
        height,
        compressImageQuality: 0.8,
        freeStyleCropEnabled: !aspectRatio,
        includeBase64: true,
        width: height * (aspectRatio ?? 1),
      },
    });

    await onImageSelect(image);
  } catch (error) {
    Logger.error({ error });
  }
};

export default obtainPicFromGallery;
