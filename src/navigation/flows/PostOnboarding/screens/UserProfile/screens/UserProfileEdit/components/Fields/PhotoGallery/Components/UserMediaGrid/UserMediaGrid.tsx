import { useCallback, useEffect, useRef } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import AnimatedLottieView from 'lottie-react-native';
import * as Haptics from 'expo-haptics';
import { useSharedValue } from 'react-native-reanimated';

import { borderWidths, dimensions } from '@foundation';
import { UserMedia } from '@types';
import {
  useAppAssets,
  useFetchInitData,
  useImageHeaders,
  useUserDetailsQuery,
} from '@hooks';

import {
  EditIcon,
  IconButton,
  PlusIcon,
  Show,
  SortableList,
} from '@components';
import { AnalyticsManager, EventEnum } from '@managers';

import { areObjectsEqual } from '@utils';

import { styles } from './styles';

import type {
  EditButtonProps,
  PlusButtonProps,
  Props,
  RenderCardProps,
} from './types';
import { Positions } from '@components/shared/SortableList/config';
import {
  MainPhotoTag,
  // PhotoPlaceHolder,
} from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/components';

const UserMediaGrid = ({
  selectedPhotos,
  onPressPlusBotton,
  updatePhoto,
  isLoading,
  onShuffleImages,
  presentUnclearPhotoSheet,
}: Props) => {
  const { data: photoPlaceholders } = useFetchInitData({
    select: (data) => data.onboardingProfilePhotoGuide,
  });
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      userMedia: data.userMedia,
      isProfileVerified: data.isProfileVerified,
    }),
  });
  const { data: placeholder } = useAppAssets({
    select: (data) => data.other['user-placeholder'],
  });
  const { data: gender } = useUserDetailsQuery({
    select: (data) => data.gender,
  });
  const genderMap = new Map([
    ['Male', photoPlaceholders?.male],
    ['Female', photoPlaceholders?.female],
    ['Non-Binary', photoPlaceholders?.nonBinary],
  ]);
  const sourceList: string[] = genderMap.get(gender ?? 'Male') ?? [];

  const dataToRender = useCallback(() => {
    const selectedPhotosArray = Array.from(selectedPhotos);
    //Ensure 5 cards
    while (selectedPhotosArray.length < 5) {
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
      const firstImageId = Object.keys(newPositions).find(
        (key) => newPositions[key] === 0
      ) as string;
      const firstImage = userData?.userMedia.find(
        (item) => item.userMediaId === parseInt(firstImageId)
      ) as UserMedia;
      if (!firstImage) {
        positions.value = initialPositionRef.current;
        return;
      }
      if (
        firstImage?.humanFaceReviewState === 'NO_HUMAN_FACE' ||
        firstImage?.humanFaceReviewState === 'PARTIAL_HUMAN_FACE' ||
        firstImage?.humanFaceReviewState === 'REJECTED'
      ) {
        positions.value = initialPositionRef.current;
        presentUnclearPhotoSheet(firstImage.photoUrl, 'non-human');
        return;
      }

      if (
        userData?.isProfileVerified &&
        (firstImage?.verificationState === 'REJECTED' ||
          firstImage?.verificationState === 'REJECTED__FACE_NOT_MATCH')
      ) {
        positions.value = initialPositionRef.current;
        presentUnclearPhotoSheet(firstImage.photoUrl, 'verification');
        return;
      }

      const positionsRemainedSame = areObjectsEqual(
        newPositions,
        initialPositionRef.current
      );
      if (!positionsRemainedSame) {
        onShuffleImages(newPositions, initialPositionRef.current);
        initialPositionRef.current = newPositions;
      }
    },
    [
      onShuffleImages,
      positions,
      presentUnclearPhotoSheet,
      userData?.isProfileVerified,
      userData?.userMedia,
    ]
  );

  const renderCards = dataToRender().map((photo, index) => {
    const photoData = photo[1];
    return (
      <RenderCard
        key={photoData.uuid}
        id={photoData.uuid}
        index={index}
        isLoading={isLoading}
        isMainTagVisible={index === 0}
        photoData={photoData}
        placeholderText={sourceList[index % sourceList.length]}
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
    <View style={{ marginLeft: 10 }}>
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
  );
};

const RenderCard = ({
  photoData,
  onPressPlusBotton,
  editPhoto,
  isLoading,
  index,
  isMainTagVisible,
}: // placeholderText,
RenderCardProps) => {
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
  const headers = useImageHeaders();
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
        style={[styles.image, { ...StyleSheet.absoluteFillObject }]}
        source={{
          uri: photoData.local ?? photoData.cloudinary,
          cache: 'web',
          headers,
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
      {/* <Show
        when={
          photoData?.status !== 'loading' && photoData?.status !== 'success'
        }
      >
        <PhotoPlaceHolder placeholderText={placeholderText} />
      </Show> */}
      <Show when={index === 0 && !isLoading && isMainTagVisible}>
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
export default UserMediaGrid;
