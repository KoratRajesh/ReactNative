import { forwardRef, ReactNode, useImperativeHandle, useReducer } from 'react';
import Constants from 'expo-constants';
import { Image as CropPickerImage } from 'react-native-image-crop-picker';

import { Carousel, Divider, Show, Stack } from '@components';
import CarouselAddCard from '../../CarouselAddCard';
import CarouselImageCard from '../../CarouselImageCard';
import SectionHeader from '../../SectionHeader';

import { useToast } from '@providers';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import { uploadImageToCloudinary } from '@api';
import { Logger } from '@utils';
import {
  convertGalleryMapToArray,
  GalleryImage,
  galleryImagesReducer,
  obtainPicFromGallery,
} from '../../../utils';

import styles from './styles';
import { borderWidths, dimensions } from '@foundation';

import { FieldRef } from '../types';

const MAX_IMAGES_COUNT: number = Constants.expoConfig?.extra?.userMemesMaxCount;

const INITIAL_MEMES_DATA = {
  images: new Map<string, GalleryImage>(),
};

const TOP_PADDING_FOR_CROSS = dimensions[2];
const HEADER_CAROUSEL_GAP = dimensions[4] - TOP_PADDING_FOR_CROSS;
const IMAGE_ASPECT_RATIO = 193 / 220;

const CAROUSEL_STYLE = { paddingTop: TOP_PADDING_FOR_CROSS };

const MemesField = forwardRef<FieldRef>((_, ref) => {
  const [{ images: memesMap }, dispatch] = useReducer(
    galleryImagesReducer,
    INITIAL_MEMES_DATA
  );

  const hasData = memesMap.size > 0;
  const photoCountLabel = `Added ${memesMap.size} of ${MAX_IMAGES_COUNT} memes`;

  useUserDetailsQuery({
    select: (userData) => userData.memes ?? [],
    notifyOnChangeProps: ['data'],
    onSuccess: (imageList) => {
      dispatch({ action: 'INITIALIZE_WITH_REMOTE', urlList: imageList });
    },
  });

  const showToast = useToast();
  const { mutate } = useUserDetailsMutation({
    onError: (_, __, oldData) => {
      if (oldData?.memes) {
        dispatch({
          action: 'RE_INITIALIZE_WITH_REMOTE',
          urlList: oldData?.memes,
        });
      }

      showToast({
        label: 'Failed to save uploaded memes. Please try again later.',
        type: 'warning',
      });
    },
  });
  const updateOnServer = (imageDataMap: Map<string, GalleryImage>) => {
    const imageList = convertGalleryMapToArray(imageDataMap);
    mutate({ memes: imageList });
  };

  const saveImageAndUpload = async (image: CropPickerImage) => {
    try {
      dispatch({
        action: 'ADD_NEW_IMAGE',
        localFileUrl: image.path,
      });

      const imageUrl = await uploadImageToCloudinary({
        type: 'USER_MEME',
        base64: `data:${image.mime};base64,${image.data}`,
      });

      dispatch({
        action: 'UPDATE_REMOTE_URL',
        localFileUrl: image.path,
        remoteUrl: imageUrl,
        callback: updateOnServer,
      });
    } catch (error) {
      Logger.error({ error });
    }
  };

  const renderedMemes: ReactNode[] = [];
  memesMap.forEach((imageData, mapKey) => {
    const imageKey = mapKey;
    const remoteUrl = 'remoteUrl' in imageData ? imageData.remoteUrl : '';
    const localFileUrl =
      'localFileUrl' in imageData ? imageData.localFileUrl : '';

    const deleteImage = () => {
      dispatch({
        localFileUrl,
        remoteUrl,
        action: 'REMOVE',
        callback: updateOnServer,
      });
    };

    renderedMemes.push(
      <CarouselImageCard
        key={imageKey}
        url={remoteUrl}
        onRemove={deleteImage}
        {...(localFileUrl.length > 0 ? { localImageUrl: localFileUrl } : null)}
      />
    );
  });

  const selectImageAndUpload = () => {
    obtainPicFromGallery({ onImageSelect: saveImageAndUpload });
  };
  useImperativeHandle(ref, () => ({ onAddField: selectImageAndUpload }));

  const renderedAddImageTile =
    memesMap.size < MAX_IMAGES_COUNT ? (
      <CarouselAddCard onPress={selectImageAndUpload} />
    ) : null;

  return (
    <Show when={hasData}>
      <Stack gap={dimensions[7]} style={styles.wrapper}>
        <Divider />

        <Stack gap={HEADER_CAROUSEL_GAP}>
          <SectionHeader
            heading="My life in memes"
            subHeading={photoCountLabel}
          />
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
      </Stack>
    </Show>
  );
});

export default MemesField;
