import {
  forwardRef,
  ReactNode,
  useEffect,
  useImperativeHandle,
  useReducer,
} from 'react';
import { View } from 'react-native';
import { Image as CropPickerImage } from 'react-native-image-crop-picker';
import Constants from 'expo-constants';

import { Carousel, Show } from '@components';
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

const MAX_IMAGES_COUNT: number =
  Constants.expoConfig?.extra?.userPhotoDumpMaxCount;

const TOP_PADDING_FOR_CROSS = dimensions[2];
const TILE_ASPECT_RATIO = 200 / (200 + TOP_PADDING_FOR_CROSS);

const PhotoDumpField = forwardRef<FieldRef>((_, ref) => {
  const [{ images: imageMap }, dispatch] = useReducer(galleryImagesReducer, {
    images: new Map<string, GalleryImage>(),
  });

  const hasData = imageMap.size > 0;
  const photoCountLabel = `Added ${imageMap.size} of ${MAX_IMAGES_COUNT} photos`;

  const { data } = useUserDetailsQuery({
    select: (userData) => userData.gallery ?? [],
    notifyOnChangeProps: ['data'],
  });
  useEffect(() => {
    if (data) {
      dispatch({ action: 'INITIALIZE_WITH_REMOTE', urlList: data });
    }
  }, [data]);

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
        label: 'Failed to save photo dump. Please try again later.',
        type: 'warning',
      });
    },
  });
  const updateOnServer = (imageDataMap: Map<string, GalleryImage>) => {
    const imageList = convertGalleryMapToArray(imageDataMap);
    mutate({ gallery: imageList });
  };

  const saveImageAndUpload = async (image: CropPickerImage) => {
    try {
      dispatch({
        action: 'ADD_NEW_IMAGE',
        localFileUrl: image.path,
      });

      const imageUrl = await uploadImageToCloudinary({
        type: 'USER_PIC',
        base64: `data:${
          image.mime.startsWith('image') ? 'image/png' : 'video/mp4'
        };base64,${image.data}`,
        filePath: image.path,
      });

      dispatch({
        action: 'UPDATE_REMOTE_URL',
        localFileUrl: image.path,
        remoteUrl: imageUrl?.url ?? '',
        callback: updateOnServer,
      });
    } catch (error) {
      Logger.error({ error });
    }
  };

  const selectImageAndUpload = () => {
    obtainPicFromGallery({ aspectRatio: 1, onImageSelect: saveImageAndUpload });
  };
  useImperativeHandle(ref, () => ({ onAddField: selectImageAndUpload }));

  const renderedImages: ReactNode[] = [];
  imageMap.forEach((imageData, mapKey) => {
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

    renderedImages.push(
      <View key={imageKey} style={styles.tile}>
        <CarouselImageCard
          resizeMode="contain"
          url={remoteUrl}
          onRemove={deleteImage}
          {...(localFileUrl.length > 0
            ? { localImageUrl: localFileUrl }
            : null)}
        />
      </View>
    );
  });

  const renderedAddImageTile =
    imageMap.size < MAX_IMAGES_COUNT ? (
      <View style={styles.tile}>
        <CarouselAddCard onPress={selectImageAndUpload} />
      </View>
    ) : null;

  return (
    <Show when={hasData}>
      <View style={styles.wrapper}>
        <View style={styles.contentWrapper}>
          <SectionHeader heading="My photo dump" subHeading={photoCountLabel} />
          <Carousel
            hasBullets
            isNested
            aspectRatio={TILE_ASPECT_RATIO}
            columnsPerTile={4}
            widthDeviation={2 * borderWidths.normal}
          >
            {renderedImages}
            {renderedAddImageTile}
          </Carousel>
        </View>
      </View>
    </Show>
  );
});

export default PhotoDumpField;
