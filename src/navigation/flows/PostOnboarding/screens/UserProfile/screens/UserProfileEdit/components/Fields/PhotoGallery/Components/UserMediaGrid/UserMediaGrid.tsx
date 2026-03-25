import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
import {
  EditButtonProps,
  PlusButtonProps,
  Props,
  RenderCardProps,
} from './types';
import { PlusIcon, Show, SortableList } from '@components';
import { Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { borderWidths, colors } from '@foundation';
import {
  useAiProfileFeatureStatus,
  useAiProfileVisibilityBits,
  useAppAssets,
  useFetchInitData,
  useUserDetailsQuery,
} from '@hooks';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';
import { Positions } from '@components/shared/SortableList/config';
import { UserMedia } from '@types';
import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';
import { areObjectsEqual } from '@utils';
import { styles } from './styles';
import { runOnJS, useSharedValue } from 'react-native-reanimated';

const MAX_PHOTOS = 6;
const UserMediaGrid = ({
  selectedPhotos,
  onPressPlusBotton,
  updatePhoto,
  isLoading,
  onShuffleImages,
  presentUnclearPhotoSheet,
}: Props) => {
  const { aiProfileAssistantAvailable, isAiProfileLifetime } =
    useAiProfileFeatureStatus();
  const { data: photoPlaceholders } = useFetchInitData({
    select: (data) => data.onboardingProfilePhotoGuide,
  });
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      userMedia: data.userMedia,
      isProfileVerified: data.isProfileVerified,
      verificationState: data.verificationState,
    }),
  });
  const { data: placeholder } = useAppAssets({
    select: (data) => data.other['user-placeholder'],
  });
  const { data: gender } = useUserDetailsQuery({
    select: (data) => data.gender,
  });
  const sourceList: string[] = useMemo(() => {
    const genderMap = new Map([
      ['Male', photoPlaceholders?.male],
      ['Female', photoPlaceholders?.female],
      ['Non-Binary', photoPlaceholders?.nonBinary],
    ]);
    return genderMap.get(gender ?? 'Male') ?? [];
  }, [gender, photoPlaceholders]);

  const finalSetOfImages = useMemo(() => {
    const photosArray = Array.from(selectedPhotos.values());
    const result: TransformedData[] = [];
    for (let i = 0; i < MAX_PHOTOS; i++) {
      if (i < photosArray.length) {
        result.push(photosArray[i]);
      } else {
        result.push({
          local: '',
          status: 'initial',
          cloudinary: placeholder ?? '',
          uuid: `placeholder-${i}`,
        } as TransformedData);
      }
    }
    return result;
  }, [placeholder, selectedPhotos]);

  const positions = useSharedValue<Positions>(
    Object.assign(
      {},
      ...finalSetOfImages.map((child, index) => ({ [child.uuid]: index }))
    )
  );
  const initialPositionRef = useRef<Positions>(positions.value);

  const shuffleImages = useCallback(
    (newPositions: Positions) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      const photos = finalSetOfImages.filter(
        (img) => !img.uuid.includes('placeholder-')
      );
      const sortedPhotos = photos.slice().sort((a, b) => {
        return newPositions[a.uuid] - newPositions[b.uuid];
      });

      const normalizedPositions: Positions = {};
      sortedPhotos.forEach((photo, idx) => {
        normalizedPositions[photo.uuid] = idx;
      });

      const placeholders = finalSetOfImages.filter((img) =>
        img.uuid.includes('placeholder-')
      );
      placeholders.forEach((ph, idx) => {
        normalizedPositions[ph.uuid] = sortedPhotos.length + idx;
      });

      positions.value = normalizedPositions;

      const firstImageId = Object.keys(normalizedPositions).find(
        (key) => normalizedPositions[key] === 0
      ) as string;
      const firstImage = userData?.userMedia.find(
        (item) => item.userMediaId === parseInt(firstImageId)
      ) as UserMedia;

      if (!firstImage && sortedPhotos.length > 0) {
        positions.value = initialPositionRef.current;
        return;
      }

      if (
        firstImage?.humanFaceReviewState === 'NO_HUMAN_FACE' ||
        firstImage?.humanFaceReviewState === 'PARTIAL_HUMAN_FACE' ||
        firstImage?.humanFaceReviewState === 'REJECTED'
      ) {
        positions.value = initialPositionRef.current;
        presentUnclearPhotoSheet(firstImage?.photoUrl, 'non-human');
        return;
      }

      if (
        userData?.isProfileVerified &&
        (firstImage?.verificationState === 'REJECTED' ||
          firstImage?.verificationState === 'REJECTED__FACE_NOT_MATCH')
      ) {
        positions.value = initialPositionRef.current;
        presentUnclearPhotoSheet(firstImage?.photoUrl, 'verification');
        return;
      }

      const positionsRemainedSame = areObjectsEqual(
        normalizedPositions,
        initialPositionRef.current
      );

      if (!positionsRemainedSame) {
        onShuffleImages(normalizedPositions, initialPositionRef.current);
        initialPositionRef.current = normalizedPositions;
      }
    },
    [
      finalSetOfImages,
      onShuffleImages,
      positions,
      presentUnclearPhotoSheet,
      userData?.isProfileVerified,
      userData?.userMedia,
    ]
  );
  const profileVerified = userData?.verificationState === 'VERIFIED';

  const renderCards = useMemo(
    () =>
      finalSetOfImages.map((photoData, index) => (
        <RenderCard
          key={photoData.uuid}
          id={photoData.uuid}
          index={index}
          isLoading={isLoading}
          isMainTagVisible={index === 0}
          is_ai_for_profile_purchased={isAiProfileLifetime}
          is_profile_verified={profileVerified}
          photoData={photoData}
          placeholderText={sourceList[index % sourceList.length]}
          editPhoto={() => {
            updatePhoto(photoData);
          }}
          showAiMode={
            photoData.uuid.includes('placeholder-') &&
            aiProfileAssistantAvailable
          }
          onPressPlusBotton={onPressPlusBotton}
        />
      )),
    [
      aiProfileAssistantAvailable,
      finalSetOfImages,
      isAiProfileLifetime,
      isLoading,
      onPressPlusBotton,
      profileVerified,
      sourceList,
      updatePhoto,
    ]
  );

  // Synchronous sync to avoid layout jumps during render
  const currentKeys = finalSetOfImages.map((img) => img.uuid).join(',');
  const lastKeysRef = useRef(currentKeys);

  if (lastKeysRef.current !== currentKeys) {
    const newPositions = Object.assign(
      {},
      ...finalSetOfImages.map((child, index) => ({ [child.uuid]: index }))
    );
    // Use Object.assign to update the existing shared value object to avoid losing references
    positions.value = newPositions;
    initialPositionRef.current = newPositions;
    lastKeysRef.current = currentKeys;
  }

  useEffect(() => {
    lastKeysRef.current = finalSetOfImages.map((img) => img.uuid).join(',');
  }, [finalSetOfImages]);

  return (
    <SortableList
      cardAspectRatio={1}
      cardInRow={MAX_PHOTOS}
      gap={8}
      horizontalPadding={20}
      isEditingEnabled={!isLoading}
      positions={positions}
      onDragEnd={shuffleImages}
      onActivated={() =>
        runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Heavy)
      }
    >
      {renderCards}
    </SortableList>
  );
};

const RenderCard = ({
  photoData,
  onPressPlusBotton,
  editPhoto,
  // isLoading,
  // index,
  // isMainTagVisible,
  // showAiMode,
  // onPressAddQuickly,
  is_profile_verified,
  is_ai_for_profile_purchased,
}: RenderCardProps) => {
  const { data: userData } = useUserDetailsQuery();
  const {
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible,
  } = useAiProfileVisibilityBits();
  const editImage = () => editPhoto(photoData);
  const status = photoData.status;
  const onPressPlus = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Add Photo',
      properties: {
        is_profile_verified,
        is_ai_for_profile_purchased,
        onboarding_mode: userData?.flowName,
        is_ai_for_profile_visible: isAiForProfileVisible,
        is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
        is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
        photos:
          userData?.userMedia?.filter(
            (m) => m.humanFaceReviewState !== 'PLACEHOLDER'
          ).length ?? 0,
      },
    });
    onPressPlusBotton();
  };
  const onClick = status === 'success' ? editImage : onPressPlus;
  return (
    <Pressable style={styles.cardWrap} onPress={onClick}>
      <View
        style={[
          styles.card,
          {
            borderWidth:
              status === 'success' ? borderWidths.zero : borderWidths.normal,
          },
        ]}
      >
        <FastImage
          resizeMode="cover"
          style={[styles.image, { ...StyleSheet.absoluteFillObject }]}
          source={{
            uri: photoData.local ?? photoData.cloudinary,
            cache: 'web',
          }}
        />
        <Show when={status === 'success'}>
          <EditButton onPress={editImage} />
        </Show>
        <Show when={status !== 'success'}>
          <PlusButton picState={photoData} />
        </Show>
      </View>
    </Pressable>
  );
};

const EditButton = ({ onPress }: EditButtonProps) => {
  return (
    <TouchableOpacity style={styles.newEditButton} onPress={onPress}>
      <Svg fill="none" height="8" viewBox="0 0 8 8" width="8">
        <Path
          d="M5.61685 1.17653C5.7044 1.08898 5.80833 1.01954 5.92272 0.972158C6.0371 0.924777 6.1597 0.900391 6.28351 0.900391C6.40733 0.900391 6.52992 0.924777 6.64431 0.972158C6.7587 1.01954 6.86263 1.08898 6.95018 1.17653C7.03773 1.26408 7.10718 1.36801 7.15456 1.4824C7.20194 1.59679 7.22632 1.71939 7.22632 1.8432C7.22632 1.96701 7.20194 2.08961 7.15456 2.204C7.10718 2.31838 7.03773 2.42232 6.95018 2.50986L3.03353 6.42652L1.2002 6.92652L1.70019 5.09318L5.61685 1.17653Z"
          stroke={colors.primary.blueShadesBlue_3}
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.2"
        />
      </Svg>
    </TouchableOpacity>
  );
};
const PlusButton = ({ picState }: PlusButtonProps) => {
  return (
    <View style={styles.plusButton}>
      <Show
        when={picState.status === 'loading'}
        fallback={
          <View
            style={{
              padding: 2,
              backgroundColor: colors.primary.yaleBlue,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PlusIcon color={colors.common.white} size={8} />
          </View>
        }
      >
        <AnimatedLottieView
          autoPlay
          cacheComposition
          loop
          source={require('@lottie/common/loader.json')}
          style={styles.loader}
        />
      </Show>
    </View>
  );
};

export default UserMediaGrid;
