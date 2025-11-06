import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Pressable, View, StyleSheet, TouchableOpacity } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import * as Haptics from 'expo-haptics';
import { useSharedValue } from 'react-native-reanimated';

import { borderWidths, colors } from '@foundation';
import { UserMedia } from '@types';
import {
  useAiProfileFeatureStatus,
  useAppAssets,
  useFetchAvailableItems,
  useFetchInitData,
  useUserDetailsQuery,
} from '@hooks';
import { LinearGradient } from 'expo-linear-gradient';
import {
  PlusIcon,
  Show,
  SortableList,
  StyledText,
  TopNavIconButton,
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
import Svg, { Path } from 'react-native-svg';
import AnimatedLottieView from 'lottie-react-native';

const UserMediaGrid = ({
  selectedPhotos,
  onPressPlusBotton,
  updatePhoto,
  isLoading,
  onShuffleImages,
  presentUnclearPhotoSheet,
  onPressAddQuickly,
}: Props) => {
  const { aiProfileAssistantAvailable } = useAiProfileFeatureStatus();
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
  const genderMap = new Map([
    ['Male', photoPlaceholders?.male],
    ['Female', photoPlaceholders?.female],
    ['Non-Binary', photoPlaceholders?.nonBinary],
  ]);
  const sourceList: string[] = genderMap.get(gender ?? 'Male') ?? [];

  const dataToRender = useCallback(() => {
    const selectedPhotosArray = Array.from(selectedPhotos);
    //Ensure 6 cards
    while (selectedPhotosArray.length < 6) {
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

  const { data: availableItems } = useFetchAvailableItems({});
  const isAiProfileLifetime = useMemo(() => {
    const aiProfileAssistantCombo = availableItems?.combos?.find(
      (combo) => combo.groupType === 'AI_PROFILE_ASSISTANT'
    );
    return aiProfileAssistantCombo?.validityType === 'LIFETIME';
  }, [availableItems?.combos]);
  const profileVerified = userData?.verificationState === 'VERIFIED';

  const onAddQuicklyPressed = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Add Quickly',
      properties: {
        is_profile_verified: profileVerified,
        is_ai_for_profile_purchased: isAiProfileLifetime,
      },
    });
    onPressAddQuickly();
  };

  const renderCards = dataToRender().map((photo, index) => {
    const photoData = photo[1];
    return (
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
          photoData.uuid.includes('placeholder-') && aiProfileAssistantAvailable
        }
        onPressAddQuickly={onAddQuicklyPressed}
        onPressPlusBotton={onPressPlusBotton}
      />
    );
  });

  useEffect(() => {
    positions.value = Object.assign(
      {},
      ...finalSetOfImages.map((child, index) => ({ [child.uuid]: index }))
    );
  }, [finalSetOfImages, positions]);

  return (
    <View style={{ marginLeft: 10 }}>
      <SortableList
        cardAspectRatio={3 / 4}
        cardInRow={3}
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
  showAiMode,
  onPressAddQuickly,
  is_profile_verified,
  is_ai_for_profile_purchased,
}: // placeholderText,
RenderCardProps) => {
  const editImage = () => editPhoto(photoData);
  const status = photoData.status;
  const onPressPlus = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Add Photo',
      properties: {
        is_profile_verified,
        is_ai_for_profile_purchased,
      },
    });
    onPressPlusBotton();
  };
  const onClick = photoData.status === 'success' ? editImage : onPressPlus;
  return (
    <Pressable style={styles.cardWrap} onPress={onClick}>
      <Show when={showAiMode}>
        <Pressable style={styles.aiPickerWrap} onPress={onPressAddQuickly}>
          <LinearGradient
            colors={['#03253A', '#093B5D']}
            style={styles.gradientBg}
          />
          <StyledText style={styles.aiPickerTetx}>ADD QUICKLY</StyledText>
        </Pressable>
      </Show>
      <View
        style={[
          styles.cardBgWrap,
          {
            marginBottom: showAiMode ? 22 : 0,
            paddingBottom: showAiMode ? 2 : 0,
          },
        ]}
      >
        <View
          style={[
            styles.card,
            styles.nonEmptyCard,
            {
              borderWidth:
                status === 'initial' ? borderWidths.zero : borderWidths.normal,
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
        </View>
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
          stroke="white"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.2"
        />
      </Svg>
    </TouchableOpacity>
  );
};
const PlusButton = ({ onPressPlusBotton, picState }: PlusButtonProps) => {
  return (
    <View style={styles.plusButton}>
      <Show
        when={picState.status === 'loading'}
        fallback={
          <TopNavIconButton
            hideBorder
            withBackground
            colorScheme="blue"
            icon={<PlusIcon color={colors.common.white} size={12} />}
            size="sm"
            onPress={onPressPlusBotton}
          />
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

/*const EditButton = ({ onPress }: EditButtonProps) => {
  return (
    <View style={styles.crossButton}>
      <IconButton
        icon={<EditIcon size={dimensions[2]} />}
        size="sm"
        onPress={onPress}
      />
    </View>
  );
};*/

/*const PlusButton = ({ onPressPlusBotton, picState }: PlusButtonProps) => {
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
          cacheComposition
          source={require('@lottie/common/loader.json')}
          style={styles.loader}
        />
      </Show>
    </View>
  );
};*/

export default UserMediaGrid;
