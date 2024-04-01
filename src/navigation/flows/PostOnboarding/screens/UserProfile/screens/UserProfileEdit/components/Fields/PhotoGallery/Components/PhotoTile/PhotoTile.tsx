import { Pressable, View, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';

import { dimensions } from '@foundation';

import { EditIcon, IconButton, PlusIcon, Show } from '@components';

import { styles } from './styles';

import type {
  EditButtonProps,
  PlusButtonProps,
  Props,
  RenderCardProps,
} from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import AnimatedLottieView from 'lottie-react-native';
import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';
import SortableList from '../Chrome/SortableList';
import { useSharedValue } from 'react-native-reanimated';
import { Positions } from '../Chrome/Config';
import { useCallback, useEffect, useRef } from 'react';
import { areObjectsEqual } from '@utils';

const PLACEHOLDER_IMAGE =
  'https://vormir.schmooze.tech/app-assets/other/user-placeholder.png';

const PhotoTile = ({
  selectedPhotos,
  onPressPlusBotton,
  updatePhoto,
  isLoading,
  onShuffleImages,
}: Props) => {
  const dataToRender = useCallback(() => {
    const selectedPhotosArray = Array.from(selectedPhotos);
    if (selectedPhotosArray.length < 5) {
      const transformedDataItem: TransformedData = {
        local: PLACEHOLDER_IMAGE,
        status: 'initial',
        cloudinary: PLACEHOLDER_IMAGE,
        uuid: '',
      };
      const addImageItem = [PLACEHOLDER_IMAGE, transformedDataItem] as [
        string,
        TransformedData
      ];
      selectedPhotosArray.push(addImageItem);
    }
    return selectedPhotosArray;
  }, [selectedPhotos]);

  const finalSetOfImages = dataToRender().map((photo) => photo[1]);
  const positions = useSharedValue<Positions>(
    Object.assign(
      {},
      ...finalSetOfImages.map((child, index) => ({ [child.uuid]: index }))
    )
  );
  const initialPositionRef = useRef<Positions>(positions.value);

  const shuffleImages = (newPositions: Positions) => {
    const positionsRemainedSame = areObjectsEqual(
      newPositions,
      initialPositionRef.current
    );
    if (!positionsRemainedSame) {
      onShuffleImages(newPositions);
      initialPositionRef.current = newPositions;
    }
  };

  const renderCards = dataToRender().map((photo) => {
    const photoData = photo[1];
    return (
      <RenderCard
        key={photoData.uuid}
        id={photoData.uuid}
        isLoading={isLoading}
        photoData={photoData}
        editPhoto={() => {
          updatePhoto(photoData);
        }}
        onPressPlusBotton={onPressPlusBotton}
      />
    );
  });

  useEffect(() => {
    console.log('positions');
    if (!isLoading) {
      positions.value = Object.assign(
        {},
        ...finalSetOfImages.map((child, index) => ({ [child.uuid]: index }))
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finalSetOfImages]);

  return (
    <View>
      <SortableList
        isEditingEnabled={!isLoading}
        positions={positions}
        onDragEnd={shuffleImages}
      >
        {renderCards}
      </SortableList>
    </View>
  );
};

const RenderCard = ({
  photoData,
  onPressPlusBotton,
  editPhoto,
  isLoading,
}: RenderCardProps) => {
  const editImage = () => editPhoto(photoData);

  const onPressPlus = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Add Photo',
    });
    onPressPlusBotton();
  };
  const onClick = photoData.status === 'success' ? editImage : onPressPlus;

  return (
    <Pressable style={styles.card} onPress={onClick}>
      <FastImage
        resizeMode="cover"
        source={{ uri: PLACEHOLDER_IMAGE }}
        style={[styles.image, { ...StyleSheet.absoluteFillObject }]}
      />
      <FastImage
        resizeMode="cover"
        style={styles.image}
        source={{
          uri: isLoading
            ? PLACEHOLDER_IMAGE
            : photoData.local ?? photoData.cloudinary,
          cache: 'immutable',
        }}
      />
      <Show when={photoData.status === 'loading'}>
        <View style={[styles.image, styles.scrim]} />
      </Show>
      <Show when={photoData?.status === 'success'}>
        <EditButton onPress={editImage} />
      </Show>
      <Show when={photoData?.status !== 'success'}>
        <PlusButton picState={photoData} onPressPlusBotton={onPressPlus} />
      </Show>
    </Pressable>
  );
};

const EditButton = ({ onPress }: EditButtonProps) => {
  return (
    <View style={styles.crossButton}>
      <IconButton
        icon={<EditIcon size={dimensions[3]} />}
        size="sm"
        onPress={onPress}
      />
    </View>
  );
};

const PlusButton = ({ onPressPlusBotton, picState }: PlusButtonProps) => {
  return (
    <View style={styles.plusButton}>
      <Show
        when={picState.status === 'loading'}
        fallback={
          <IconButton
            icon={<PlusIcon size={dimensions[4]} />}
            onPress={onPressPlusBotton}
          />
        }
      >
        <AnimatedLottieView
          autoPlay
          loop
          source={require('@lottie/common/loader.json')}
          style={styles.loader}
        />
      </Show>
    </View>
  );
};
export default PhotoTile;
