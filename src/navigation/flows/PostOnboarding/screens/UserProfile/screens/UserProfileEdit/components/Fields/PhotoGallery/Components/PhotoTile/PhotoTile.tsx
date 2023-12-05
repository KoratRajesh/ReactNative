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
import { TransformedData } from '@navigation/flows/Onboarding/screens/PhotoUpload/types';
import { AnalyticsManager, EventEnum } from '@managers';
import AnimatedLottieView from 'lottie-react-native';

const PLACEHOLDER_IMAGE =
  'https://res.cloudinary.com/schmooze/image/upload/v1687418646/app-assets/UserPlaceholder_nx0a90.png';

const PhotoTile = ({
  selectedPhotos,
  onPressPlusBotton,
  updatePhoto,
  isLoading,
}: Props) => {
  const formatData = () => {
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
  };
  const renderCards = formatData().map((photo) => {
    const photoData = photo[1];
    return (
      <RenderCard
        key={photoData.uuid}
        isLoading={isLoading}
        photoData={photoData}
        editPhoto={() => {
          updatePhoto(photoData);
        }}
        onPressPlusBotton={onPressPlusBotton}
      />
    );
  });
  if (formatData().length % 2) {
    renderCards.push(<View key="empty-tile" style={styles.card} />);
  }

  return <View style={styles.photoPickerCards}>{renderCards}</View>;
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
