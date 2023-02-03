import { ReactNode, useReducer } from 'react';
import { Image as CropPickerImage } from 'react-native-image-crop-picker';
import Constants from 'expo-constants';

import { Carousel, Stack } from '@components';
import CarouselAddImageCard from '../CarouselAddImageCard';
import CarouselImageCard from '../CarouselImageCard';
import SectionHeader from '../SectionHeader';

import { uploadImageToCloudinary } from '@api';
import { Logger } from '@utils';
import { GalleryImage, galleryImagesReducer } from '../../utils';

import { borderWidths, dimensions } from '@foundation';

const MAX_IMAGES_COUNT: number =
  Constants.expoConfig?.extra?.userPhotoDumpMaxCount;

const INITIAL_GALLERY_DATA = {
  images: new Map<string, GalleryImage>(),
};

const TOP_PADDING_FOR_CROSS = dimensions[2];
const HEADER_CAROUSEL_GAP = dimensions[4] - TOP_PADDING_FOR_CROSS;

const CAROUSEL_STYLE = { paddingTop: TOP_PADDING_FOR_CROSS };

const PhotoDumpField = () => {
  // TODO: Integrate with backend.
  const [galleryData, dispatch] = useReducer(
    galleryImagesReducer,
    INITIAL_GALLERY_DATA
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

  const renderedImages: ReactNode[] = [];
  galleryData.images.forEach((imageData, mapKey) => {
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

    renderedImages.push(
      <CarouselImageCard
        key={imageKey}
        localImageUrl={localFileUrl}
        resizeMode="cover"
        url={remoteUrl}
        onRemove={deleteImage}
      />
    );
  });

  const photoCountLabel = `Added ${galleryData.images.size} of ${MAX_IMAGES_COUNT} photos`;
  const renderedAddImageTile =
    galleryData.images.size < MAX_IMAGES_COUNT ? (
      <CarouselAddImageCard
        imageAspectRatio={1}
        onImageSelect={saveImageAndUpload}
      />
    ) : null;

  return (
    <Stack gap={HEADER_CAROUSEL_GAP}>
      <SectionHeader heading="My photo dump" subHeading={photoCountLabel} />
      <Carousel
        hasBullets
        isNested
        columnsPerTile={4}
        widthDeviation={2 * borderWidths.normal}
        wrapperStyle={CAROUSEL_STYLE}
      >
        {renderedImages}
        {renderedAddImageTile}
      </Carousel>
    </Stack>
  );
};

export default PhotoDumpField;
