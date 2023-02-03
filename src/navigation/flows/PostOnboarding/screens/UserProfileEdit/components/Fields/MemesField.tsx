import { ReactNode, useReducer } from 'react';
import Constants from 'expo-constants';
import { Image as CropPickerImage } from 'react-native-image-crop-picker';

import { Carousel, Stack } from '@components';
import CarouselAddImageCard from '../CarouselAddImageCard';
import CarouselImageCard from '../CarouselImageCard';
import SectionHeader from '../SectionHeader';

import { uploadImageToCloudinary } from '@api';
import { Logger } from '@utils';
import { GalleryImage, galleryImagesReducer } from '../../utils';

import { borderWidths, dimensions } from '@foundation';

const MAX_IMAGES_COUNT: number = Constants.expoConfig?.extra?.userMemesMaxCount;

const INITIAL_MEMES_DATA = {
  images: new Map<string, GalleryImage>(),
};

const TOP_PADDING_FOR_CROSS = dimensions[2];
const HEADER_CAROUSEL_GAP = dimensions[4] - TOP_PADDING_FOR_CROSS;
const IMAGE_ASPECT_RATIO = 193 / 220;

const CAROUSEL_STYLE = { paddingTop: TOP_PADDING_FOR_CROSS };

const MemesField = () => {
  // TODO: Integrate with backend.
  const [memesData, dispatch] = useReducer(
    galleryImagesReducer,
    INITIAL_MEMES_DATA
  );

  const saveImageAndUpload = async (image: CropPickerImage) => {
    try {
      dispatch({
        action: 'ADD_NEW_IMAGE',
        localFileUrl: image.path,
      });

      const imageUrl = await uploadImageToCloudinary({
        type: 'USER_PIC',
        base64: `data:${image.mime};base64,${image.data}`,
      });

      dispatch({
        action: 'UPDATE_REMOTE_URL',
        localFileUrl: image.path,
        remoteUrl: imageUrl,
      });

      // TODO: Save image on backend.
    } catch (error) {
      Logger.error({ error });
    }
  };

  const renderedMemes: ReactNode[] = [];
  memesData.images.forEach((imageData, mapKey) => {
    const imageKey = mapKey;
    const remoteUrl = 'remoteUrl' in imageData ? imageData.remoteUrl : '';
    const localFileUrl =
      'localFileUrl' in imageData ? imageData.localFileUrl : '';

    const deleteImage = () => {
      dispatch({
        localFileUrl,
        remoteUrl,
        action: 'REMOVE',
      });
    };

    renderedMemes.push(
      <CarouselImageCard
        key={imageKey}
        localImageUrl={localFileUrl}
        url={remoteUrl}
        onRemove={deleteImage}
      />
    );
  });

  const renderedAddImageTile =
    memesData.images.size < MAX_IMAGES_COUNT ? (
      <CarouselAddImageCard onImageSelect={saveImageAndUpload} />
    ) : null;

  const photoCountLabel = `Added ${memesData.images.size} of ${MAX_IMAGES_COUNT} memes`;

  return (
    <Stack gap={HEADER_CAROUSEL_GAP}>
      <SectionHeader heading="My life in memes" subHeading={photoCountLabel} />
      <Carousel
        hasBullets
        isNested
        aspectRatio={IMAGE_ASPECT_RATIO}
        columnsPerTile={4}
        widthDeviation={2 * borderWidths.normal}
        wrapperStyle={CAROUSEL_STYLE}
      >
        {renderedMemes}
        {renderedAddImageTile}
      </Carousel>
    </Stack>
  );
};

export default MemesField;
