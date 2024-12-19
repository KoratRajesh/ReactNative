import { useCallback, useEffect, useRef } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import AnimatedLottieView from 'lottie-react-native';
import * as Haptics from 'expo-haptics';
import { useSharedValue } from 'react-native-reanimated';
import { borderWidths, colors, dimensions, gradients } from '@foundation';
import { useAppAssets, useUserDetailsQuery } from '@hooks';
import {
  EditIcon,
  IconButton,
  PlusIcon,
  Show,
  SortableList,
  StyledText,
  TipsIcon,
} from '@components';
import { AnalyticsManager, EventEnum } from '@managers';
import { styles } from './styles';

import type {
  EditButtonProps,
  PlaceholderProps,
  PlusButtonProps,
  Props,
  RenderCardProps,
} from './types';
import { Positions } from '@components/shared/SortableList/config';
import { areObjectsEqual } from '@utils';
import { Gender } from '@types';

const getTitles = (gender: Gender, count: number): string[] => {
  const menList = [
    'Your best smile',
    'Things you love doing',
    'Candid moments',
    'Your favorite outfit',
    'You being silly',
  ];
  const womenList = [
    'Your best smile',
    'Things you love doing',
    'You in ethnic wear',
    'Favorite mirror selfie',
    'You being silly',
  ];
  const sourceList = gender === 'Male' ? menList : womenList;
  const result: string[] = [];

  for (let i = 0; i < count; i++) {
    result.push(sourceList[i % sourceList.length]);
  }
  return result;
};

const PhotoRender = ({
  selectedPhotos,
  onPressPlusBotton,
  updatePhoto,
  isLoading,
  onShuffleImages,
}: Props) => {
  const { data: incognitoStatus } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });
  const { data: placeholder } = useAppAssets({
    select: (data) => data.other['user-placeholder'],
  });

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      gender: data.gender,
    }),
  });

  const dataToRender = useCallback(() => {
    const selectedPhotosArray = Array.from(selectedPhotos);
    if (selectedPhotosArray.length === 4) {
      selectedPhotosArray.push([
        placeholder ?? '',
        {
          local: '',
          status: 'initial',
          cloudinary: placeholder ?? '',
          uuid: 'extra-placeholder',
        },
      ]);
    }
    //Ensure at least 4 cards (initial slots)
    while (selectedPhotosArray.length < 4) {
      selectedPhotosArray.push([
        placeholder ?? '',
        {
          local: '',
          status: 'initial',
          cloudinary: placeholder ?? '',
          uuid: `placeholder-${selectedPhotosArray.length}`,
        },
      ]);
    }
    return selectedPhotosArray;
  }, [placeholder, selectedPhotos]);

  const finalSetOfImages = dataToRender().map((photo) => photo[1]);
  const positions = useSharedValue<Positions>(
    Object.assign(
      {},
      ...finalSetOfImages.map((child, index) => ({ [child.uuid]: index }))
    )
  );
  const initialPositionRef = useRef<Positions>(positions.value);

  const shuffleImages = useCallback(
    (newPositions: Positions) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const positionsRemainedSame = areObjectsEqual(
        newPositions,
        initialPositionRef.current
      );
      if (!positionsRemainedSame) {
        onShuffleImages(newPositions, initialPositionRef.current);
        initialPositionRef.current = newPositions;
      }
    },
    [onShuffleImages]
  );

  const list = getTitles(userData?.gender ?? 'Male', 5);
  const renderCards = dataToRender().map((photo, index) => {
    const photoData = photo[1];
    return (
      <RenderCard
        key={photoData.uuid}
        id={photoData.uuid}
        index={index}
        isMainTagVisible={index === 0}
        photoData={photoData}
        placeholderText={list[index]}
        editPhoto={() => {
          updatePhoto(photoData);
        }}
        onPressPlusBotton={onPressPlusBotton}
      />
    );
  });

  useEffect(() => {
    if (!isLoading) {
      positions.value = Object.assign(
        {},
        ...finalSetOfImages.map((child, index) => ({ [child.uuid]: index }))
      );
    }
  }, [finalSetOfImages, isLoading, positions]);

  return (
    <>
      <View style={{ marginLeft: 7 }}>
        <SortableList
          isEditingEnabled={!isLoading}
          positions={positions}
          onDragEnd={shuffleImages}
          onActivated={() =>
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
          }
        >
          {renderCards}
        </SortableList>
      </View>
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
  index,
  isMainTagVisible,
  placeholderText,
}: RenderCardProps) => {
  const editImage = () => editPhoto(photoData);
  const status = photoData.status;
  const onPressPlus = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Add Photo',
    });
    onPressPlusBotton();
  };
  const onClick = photoData.status === 'success' ? editImage : onPressPlus;
  return (
    <Pressable
      style={[
        styles.card,
        styles.nonEmptyCard,
        {
          borderWidth:
            status === 'initial' ? borderWidths.normal : borderWidths.zero,
        },
      ]}
      onPress={onClick}
    >
      <FastImage
        resizeMode="cover"
        source={{ uri: photoData?.local ?? '' }}
        style={[styles.image, { ...StyleSheet.absoluteFillObject }]}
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
      <Show
        when={
          photoData?.status !== 'loading' && photoData?.status !== 'success'
        }
      >
        <PlaceholderInfo placeholderText={placeholderText} />
      </Show>
      <Show
        when={index === 0 && photoData.status === 'success' && isMainTagVisible}
      >
        <View style={styles.mainTag}>
          <MainPhotoTag />
        </View>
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
            onPress={onPressPlusBotton}
          />
        }
      >
        <AnimatedLottieView
          autoPlay
          loop
          cacheComposition={false}
          source={require('@lottie/common/loader.json')}
          style={styles.loader}
        />
      </Show>
    </View>
  );
};

const PlaceholderInfo = ({ placeholderText }: PlaceholderProps) => {
  return (
    <View style={styles.placeholderWrap}>
      <View style={styles.placeholderInsideWrap}>
        <TipsIcon
          color={colors.typography.blueDisabled}
          gradientColors={gradients.primaryWhite}
          size={12}
        />
        <StyledText style={styles.placeholderText} variant="c1-m">
          {placeholderText}
        </StyledText>
      </View>
    </View>
  );
};

const MainPhotoTag = () => {
  return (
    <View style={styles.mainPhotoWrapper}>
      <StyledText style={styles.mainPhotoText} variant="c2-m">
        Main photo
      </StyledText>
    </View>
  );
};

export default PhotoRender;
