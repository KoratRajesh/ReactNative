import {
  EditIcon,
  IconButton,
  PlusIcon,
  Show,
  SortableList,
  StyledText,
  TopNavIconButton,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import {
  useAppAssets,
  useFetchInitData,
  useUserDetailsQuery,
  useWelcomeApiQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import * as Haptics from 'expo-haptics';
import AnimatedLottieView from 'lottie-react-native';
import { useCallback, useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  ImageBackground,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { styles } from './styles';

// import { FlowName } from '@api/v1/auth/types';
import { Positions } from '@components/shared/SortableList/config';
import { areObjectsEqual, getAge } from '@utils';
import { LinearGradient } from 'expo-linear-gradient';
import MainPhotoTag from '../MainPhotoTag';
import type {
  EditButtonProps,
  PlusButtonProps,
  Props,
  RenderCardProps,
} from './types';

const PhotoRender = ({
  selectedPhotos,
  onPressPlusBotton,
  updatePhoto,
  isLoading,
  onShuffleImages,
  flow,
}: Props) => {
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
  const isAdUser = false;
  // userData?.flowName === FlowName.EXPLORE_MODE ||
  // userData?.flowName === FlowName.LOW_EFFORT;
  const genderMap = new Map([
    ['Male', photoPlaceholders?.male],
    ['Female', photoPlaceholders?.female],
    ['Non-Binary', photoPlaceholders?.nonBinary],
  ]);
  const sourceList: string[] = genderMap.get(userData?.gender ?? 'Male') ?? [];

  const dataToRender = useCallback(() => {
    const selectedPhotosArray = Array.from(selectedPhotos);
    //Ensure at least 4 cards (initial slots), and if count > 4 show 6 slots
    const targetCount = selectedPhotosArray.length < 4 ? 4 : 6;
    while (selectedPhotosArray.length < targetCount) {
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
  // Track UUID keys to detect actual card add/remove vs. just isLoading toggle
  const knownUuidKeysRef = useRef<string>(
    finalSetOfImages.map((i) => i.uuid).join(',')
  );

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

  // const onPressPlus = (hint: string) => {
  //   if (flow === 'onboarding') {
  //     if (!sendAddEventRef.current) {
  //       sendAddEventRef.current = true;
  //       AnalyticsManager.logEvent({
  //         eventType: EventEnum.OnboardingPhotos,
  //         eventName: 'Clicked + on any of the photos',
  //         properties: {
  //           hint,
  //         },
  //       });
  //     }
  //   }
  //   onPressPlusBotton();
  // };

  const renderCards = finalSetOfImages.map((photoData, index) => {
    const placeholder = sourceList[index % sourceList.length];
    return (
      <RenderCard
        key={photoData.uuid}
        id={photoData.uuid}
        index={index}
        isMainTagVisible={index === 0}
        photoData={photoData}
        placeholderText={placeholder}
        editPhoto={() => {
          updatePhoto(photoData);
        }}
        onPressPlusBotton={onPressPlusBotton}
      />
    );
  });
  useEffect(() => {
    const currentKeys = finalSetOfImages.map((i) => i.uuid).join(',');
    // Only reset positions when the actual set of cards changes (photo added/removed),
    // NOT when isLoading toggles — that was causing all cards to slide back to card 1
    // via withTiming in DraggableItem's useAnimatedReaction.
    if (currentKeys !== knownUuidKeysRef.current) {
      knownUuidKeysRef.current = currentKeys;
      positions.value = Object.assign(
        {},
        ...finalSetOfImages.map((child, index) => ({ [child.uuid]: index }))
      );
    }
  }, [finalSetOfImages, positions]);
  if (Array.from(selectedPhotos).length === 1 && isAdUser) {
    const age = getAge(userData?.dob || new Date());
    const name = userData?.firstName || '';
    const photoData = Array.from(selectedPhotos.values())[0];
    return (
      <View
        style={{
          borderRadius: borderRadii.lg,
          height: Platform.OS === 'ios' ? 400 : dimensions[90],
          marginHorizontal: dimensions[5],
          overflow: 'hidden',
          padding: borderWidths.thick,
          width: Dimensions.get('screen').width - dimensions[10],
        }}
      >
        <View
          style={{
            alignItems: 'center',
            backgroundColor: colors.common.white,
            borderRadius: borderRadii.lg,
            flex: 1,
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <ImageBackground
            resizeMode="cover"
            source={{ uri: Array.from(selectedPhotos.values())[0]?.local }}
            imageStyle={{
              borderRadius: borderRadii.lg,
            }}
            style={{
              height: '100%',
              width: '100%',
            }}
          >
            <View
              style={{
                top: 16,
                left: 16,
                position: 'absolute',
              }}
            >
              <MainPhotoTag />
            </View>
            <Show when={photoData.status === 'loading'}>
              <View
                style={[
                  styles.image,
                  styles.scrim,
                  { alignItems: 'center', justifyContent: 'center' },
                ]}
              >
                <ActivityIndicator />
              </View>
            </Show>
            <View
              style={{ position: 'absolute', right: 16, top: 16, zIndex: 1 }}
            >
              <Show when={photoData?.status === 'success'}>
                <EditButton
                  iconSize={dimensions[3]}
                  size={'md'}
                  onPress={() => {
                    updatePhoto(photoData);
                  }}
                />
              </Show>
            </View>
            <LinearGradient
              end={{ x: 0.5, y: 1 }}
              locations={[0.8264, 0.9227, 1]}
              start={{ x: 0.5, y: 0 }}
              style={{ flex: 1 }}
              colors={[
                'rgba(255, 255, 255, 0)',
                'rgba(51, 35, 35, 0.554492)',
                '#302F2F',
              ]}
            >
              <View
                style={{
                  position: 'absolute',
                  left: dimensions[4],
                  bottom: dimensions[4],
                }}
              >
                <StyledText
                  style={{ color: colors.typography.typoWhite }}
                  variant="h2"
                >
                  {name}, {age}
                </StyledText>
              </View>
            </LinearGradient>
          </ImageBackground>
        </View>
      </View>
    );
  }
  return (
    <>
      <View style={{ marginLeft: 0 }}>
        <SortableList
          gap={0}
          horizontalPadding={10}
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
}: // placeholderText,
RenderCardProps) => {
  const { data: welcomeData } = useWelcomeApiQuery();
  const { data: userData } = useUserDetailsQuery();
  const editImage = () => editPhoto(photoData);
  const status = photoData.status;
  const onPressPlus = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPhotos,
      eventName: 'Add Photo',
      properties: {
        source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
        onboarding_mode: userData?.flowName,
      },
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
        <EditButton iconSize={dimensions[3]} onPress={editImage} />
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

const EditButton = ({ onPress, size, iconSize }: EditButtonProps) => {
  return (
    <View style={styles.crossButton}>
      <IconButton
        size={size}
        icon={
          <EditIcon
            color={colors.common.white}
            size={iconSize || dimensions[2]}
          />
        }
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
          <TopNavIconButton
            hideBorder
            withBackground
            colorScheme="blue"
            icon={<PlusIcon color={colors.common.white} />}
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

export default PhotoRender;
