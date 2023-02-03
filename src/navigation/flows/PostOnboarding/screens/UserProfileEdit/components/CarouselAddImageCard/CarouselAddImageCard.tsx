import CarouselAddCard from '../CarouselAddCard';

import { getImageFromGallery, Logger } from '@utils';

import { Props } from './types';

const CarouselAddImageCard = ({ imageAspectRatio, onImageSelect }: Props) => {
  const obtainPicFromGallery = async () => {
    const height = 600;

    try {
      const image = await getImageFromGallery({
        pickerOptions: { includeBase64: true },
        cropperOptions: {
          height,
          compressImageQuality: 0.8,
          freeStyleCropEnabled: !imageAspectRatio,
          includeBase64: true,
          width: height * (imageAspectRatio ?? 1),
        },
      });

      if (onImageSelect) {
        await onImageSelect(image);
      }
    } catch (error) {
      Logger.error({
        error: new Error('Failed to obtain profile pic', { cause: error }),
      });
    }
  };

  return <CarouselAddCard onPress={obtainPicFromGallery} />;
};

export default CarouselAddImageCard;
