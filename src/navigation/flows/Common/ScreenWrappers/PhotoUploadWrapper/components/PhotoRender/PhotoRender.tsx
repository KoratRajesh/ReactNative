import { ActivityIndicator, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { colors, dimensions } from '@foundation';

import { EditIcon, IconButton, PlusIcon, Show, StyledText } from '@components';

import { styles } from './styles';

import type {
  EditButtonProps,
  PlusButtonProps,
  Props,
  RenderCardProps,
} from './types';
import { TransformedData } from '../../types';
import { useAppAssets, useUserDetailsQuery } from '@hooks';

const PhotoRender = ({
  selectedPhotos,
  onPressPlusBotton,
  updatePhoto,
}: Props) => {
  console.log('PhotoRender', selectedPhotos);
  const { data: incognitoStatus } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });
  const { data: placeholderImage } = useAppAssets({
    select: (data) => data.other['user-placeholder'],
  });

  const formatData = () => {
    const selectedPhotosArray = Array.from(selectedPhotos);
    if (selectedPhotosArray.length < 5) {
      const transformedDataItem: TransformedData = {
        local: placeholderImage ?? '',
        status: 'initial',
        cloudinary: placeholderImage ?? '',
        uuid: '',
      };
      const addImageItem = [placeholderImage ?? '', transformedDataItem] as [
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

  return (
    <>
      <View style={styles.photoPickerCards}>{renderCards}</View>
      <Show when={!!incognitoStatus}>
        <View style={styles.incognitoView}>
          <FastImage
            source={require('@images/incognito/incognito.webp')}
            style={styles.incognitoTitle}
          />
          <StyledText
            style={{ flex: 1, color: colors.typography.onyx }}
            variant="b2-m"
          >
            Only visible to people you like or match with
          </StyledText>
        </View>
      </Show>
    </>
  );
};

const RenderCard = ({
  photoData,
  onPressPlusBotton,
  editPhoto,
}: RenderCardProps) => {
  const editImage = () => editPhoto(photoData);
  const onClick =
    photoData.status === 'success' ? editImage : onPressPlusBotton;

  return (
    <Pressable style={[styles.card, styles.nonEmptyCard]} onPress={onClick}>
      <FastImage
        resizeMode="cover"
        source={{ uri: photoData?.local ?? '' }}
        style={styles.image}
      />
      <Show when={photoData?.status === 'success'}>
        <EditButton onPress={editImage} />
      </Show>
      <Show when={photoData?.status !== 'success'}>
        <PlusButton
          picState={photoData}
          onPressPlusBotton={onPressPlusBotton}
        />
      </Show>
    </Pressable>
  );
};

const EditButton = ({ onPress }: EditButtonProps) => {
  return (
    <View style={styles.crossButton}>
      <IconButton
        icon={<EditIcon size={dimensions[2]} />}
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
            size="md"
            onPress={onPressPlusBotton}
          />
        }
      >
        <ActivityIndicator color={colors.common.white} size={'large'} />
      </Show>
    </View>
  );
};
export default PhotoRender;
