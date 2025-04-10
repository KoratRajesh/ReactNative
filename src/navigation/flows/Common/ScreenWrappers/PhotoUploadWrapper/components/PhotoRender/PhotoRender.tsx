import { useCallback, useEffect, useRef } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import AnimatedLottieView from 'lottie-react-native';
import * as Haptics from 'expo-haptics';
import { useSharedValue } from 'react-native-reanimated';
import { borderWidths, colors, dimensions } from '@foundation';
import { useAppAssets, useFetchInitData, useUserDetailsQuery } from '@hooks';
import {
  EditIcon,
  IconButton,
  PlusIcon,
  Show,
  SortableList,
  StyledText,
} from '@components';
import { AnalyticsManager, EventEnum } from '@managers';
import { styles } from './styles';

import type {
  EditButtonProps,
  PlusButtonProps,
  Props,
  RenderCardProps,
} from './types';
import { Positions } from '@components/shared/SortableList/config';
import { areObjectsEqual } from '@utils';
import MainPhotoTag from '../MainPhotoTag';
import PhotoPlaceHolder from '../PhotoPlaceHolder';

const PhotoRender = ({
  selectedPhotos,
  onPressPlusBotton,
  updatePhoto,
  isLoading,
  onShuffleImages,
  flow,
}: Props) => {
  const sendAddEventRef = useRef(false);
  const sendReorderEventRef = useRef(false);
  const { data: photoPlaceholders } = useFetchInitData({
    select: (data) => data.onboardingProfilePhotoGuide,
  });
  const { data: incognitoStatus } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });
  const { data: placeholder } = useAppAssets({
    select: (data) => data.other['user-placeholder'],
  });
  const { data: userData } = useUserDetailsQuery();
  const genderMap = new Map([
    ['Male', photoPlaceholders?.male],
    ['Female', photoPlaceholders?.female],
    ['Non-Binary', photoPlaceholders?.nonBinary],
  ]);
  const sourceList: string[] = genderMap.get(userData?.gender ?? 'Male') ?? [];

  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
  });
  const isGroupA = userId % 2 === 0;

  const dataToRender = useCallback(() => {
    const selectedPhotosArray = Array.from(selectedPhotos);
    let maxSlots = 0;
    if (isGroupA) {
      // Group A: 4 initial + 1 after all 4 are selected
      maxSlots = selectedPhotosArray.length >= 4 ? 5 : 4;
    } else {
      // Group B: 2 initial, unlock one-by-one up to 5 total
      maxSlots = Math.min(5, selectedPhotosArray.length + 1);
      maxSlots = Math.max(2, maxSlots);
    }
    if (selectedPhotosArray.length === 4) {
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
    //Ensure at least 4 cards (initial slots)
    while (selectedPhotosArray.length < maxSlots) {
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
  }, [isGroupA, placeholder, selectedPhotos]);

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
        if (flow === 'onboarding') {
          if (!sendReorderEventRef.current) {
            sendReorderEventRef.current = true;
            AnalyticsManager.logEvent({
              eventType: EventEnum.OnboardingPhotos,
              eventName: 'Drag to reorder',
            });
          }
        }
        onShuffleImages(newPositions, initialPositionRef.current);
        initialPositionRef.current = newPositions;
      }
    },
    [flow, onShuffleImages]
  );

  const onPressPlus = (hint: string) => {
    if (flow === 'onboarding') {
      if (!sendAddEventRef.current) {
        sendAddEventRef.current = true;
        AnalyticsManager.logEvent({
          eventType: EventEnum.OnboardingPhotos,
          eventName: 'Clicked + on any of the photos',
          properties: {
            hint,
          },
        });
      }
    }
    onPressPlusBotton();
  };

  const renderCards = dataToRender().map((photo, index) => {
    const photoData = photo[1];
    const placeholder = sourceList[index % sourceList.length];
    return (
      <RenderCard
        key={photoData.uuid}
        id={photoData.uuid}
        index={index}
        isGroupA={isGroupA}
        isMainTagVisible={index === 0}
        photoData={photoData}
        placeholderText={placeholder}
        editPhoto={() => {
          updatePhoto(photoData);
        }}
        onPressPlusBotton={() => onPressPlus(placeholder)}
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
  isGroupA,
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
        <PlusButton
          isGroupA={isGroupA}
          picState={photoData}
          onPressPlusBotton={onPressPlus}
        />
      </Show>
      <Show
        when={
          photoData?.status !== 'loading' &&
          photoData?.status !== 'success' &&
          isGroupA
        }
      >
        <PhotoPlaceHolder placeholderText={placeholderText} />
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

const PlusButton = ({
  onPressPlusBotton,
  picState,
  isGroupA,
}: PlusButtonProps) => {
  return (
    <View
      style={[
        styles.plusButton,
        isGroupA && {
          top: '40%',
        },
      ]}
    >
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

export default PhotoRender;
