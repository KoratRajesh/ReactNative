import { ActivityIndicator, View } from 'react-native';
import { Image } from 'expo-image';

import { colors, dimensions } from '@foundation';

import {
  CrossIcon,
  Experimental_IconButton as ExperimentalIconButton,
  PlusIcon,
  Show,
} from '@components';

import { styles } from './styles';

import type {
  CrossButtonProps,
  PlusButtonProps,
  Props,
  RenderCardProps,
} from './types';
import { TransformedData } from '../../types';

const PLACEHOLDER_IMAGE =
  'https://res.cloudinary.com/schmooze/image/upload/v1687418646/app-assets/UserPlaceholder_nx0a90.png';

const PhotoRender = ({
  removePhoto,
  selectedPhotos,
  onPressPlusBotton,
}: Props) => {
  const formatData = () => {
    const selectedPhotosArray = Array.from(selectedPhotos);
    if (selectedPhotosArray.length < 4) {
      const transformedDataItem: TransformedData = {
        local: PLACEHOLDER_IMAGE,
        status: 'initial',
        cloudinary: PLACEHOLDER_IMAGE,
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
        key={photoData.local}
        photoData={photoData}
        removePhoto={removePhoto}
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
  removePhoto,
  onPressPlusBotton,
}: RenderCardProps) => {
  const deleteImage = () => removePhoto(photoData);

  return (
    <View style={[styles.card, styles.nonEmptyCard]}>
      <Image source={photoData.local} style={styles.image} />
      <Show when={photoData?.status === 'success'}>
        <CrossButton onPress={deleteImage} />
      </Show>
      <Show when={photoData?.status !== 'success'}>
        <PlusButton
          picState={photoData}
          onPressPlusBotton={onPressPlusBotton}
        />
      </Show>
    </View>
  );
};

const CrossButton = ({ onPress }: CrossButtonProps) => {
  return (
    <View style={styles.crossButton}>
      <ExperimentalIconButton
        icon={<CrossIcon size={dimensions[3]} />}
        wrapperStyles={{ height: dimensions[5] }}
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
          <ExperimentalIconButton
            icon={<PlusIcon size={dimensions[4]} />}
            onPress={onPressPlusBotton}
          />
        }
      >
        <ActivityIndicator color={colors.black} size={'large'} />
      </Show>
    </View>
  );
};
export default PhotoRender;
