import {
  forwardRef,
  ReactNode,
  useEffect,
  useImperativeHandle,
  useReducer,
} from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';
import { Image as CropPickerImage } from 'react-native-image-crop-picker';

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

import type { FieldRef } from '../types';
import { AnalyticsManager, EventEnum } from '@managers';

const MAX_IMAGES_COUNT: number = Constants.expoConfig?.extra?.userMemesMaxCount;

const INITIAL_MEMES_DATA = {
  images: new Map<string, GalleryImage>(),
};

const TOP_PADDING_FOR_CROSS = dimensions[2];
const IMAGE_ASPECT_RATIO = 193 / (220 + TOP_PADDING_FOR_CROSS);

const MemesField = forwardRef<FieldRef>((_, ref) => {
  const [{ images: memesMap }, dispatch] = useReducer(
    galleryImagesReducer,
    INITIAL_MEMES_DATA
  );

  const hasData = memesMap.size > 0;
  const photoCountLabel = `Added ${memesMap.size} of ${MAX_IMAGES_COUNT} memes`;

  const { data } = useUserDetailsQuery({
    select: (userData) => userData.memes ?? [],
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
      <View key={imageKey} style={styles.tile}>
        <CarouselImageCard
          url={remoteUrl}
          onRemove={deleteImage}
          {...(localFileUrl.length > 0
            ? { localImageUrl: localFileUrl }
            : null)}
        />
      </View>
    );
  });

  const selectImageAndUpload = () => {
    obtainPicFromGallery({ onImageSelect: saveImageAndUpload });
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Edit Memes Button',
    });
  };
  useImperativeHandle(ref, () => ({ onAddField: selectImageAndUpload }));

  const renderedAddImageTile =
    memesMap.size < MAX_IMAGES_COUNT ? (
      <View style={styles.tile}>
        <CarouselAddCard onPress={selectImageAndUpload} />
      </View>
    ) : null;

  return (
    <Show when={hasData}>
      <View style={styles.wrapper}>
        <View style={styles.contentWrapper}>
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
          >
            {renderedAddImageTile}
            {renderedMemes}
          </Carousel>
        </View>
      </View>
    </Show>
  );
});

export default MemesField;
