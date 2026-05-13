import * as Crypto from 'expo-crypto';
import * as Haptics from 'expo-haptics';

import { AiStepProgressInfo, POP_PAGES } from './AiPhotoPickerInstructions';
import { AnalyticsManager, EventEnum } from '@managers';
import { Animated, Image, Platform, Pressable, View } from 'react-native';
import {
  BackWithShaftIcon,
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  CrossIcon,
  ExitIcon,
  ForwardIcon,
  LockIcon,
  OutlinedText,
  RefreshIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import {
  EventResponse,
  ModuleWithEvents,
} from '../../../modules/ai-photo-picker/src/AiPhotoPickerModule';
import {
  GalleryMediaItem,
  useAiProfileFeatureStatus,
  useAiProfileVisibilityBits,
  useUserDetailsQuery,
  useUserMediaMutation,
  useWelcomeApiQuery,
} from '@hooks';
import { MetaInfoStorageKeys, StorageKeys, primitiveStorage } from '@storage';
import { PhotoData, Props } from './types';
import {
  ImageManipulator,
  SaveFormat,
  manipulateAsync,
} from 'expo-image-manipulator';
import { StackActions, useRoute } from '@react-navigation/native';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import AiPhotoPickerModule from '../../../modules/ai-photo-picker';
import AnimatedLottieView from 'lottie-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BackToPreviousModal2 } from '.';
import { CroppedData } from '@navigation/flows/Common/MediaPicker/Components/CropperComponent/types';
import { CropperComponent } from '@navigation/flows/Common/MediaPicker/Components/CropperComponent';
import FastImage from '@d11/react-native-fast-image';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { LoaderModal } from '@navigation/flows/PostOnboarding/screens/Home/components';
import { MediaBottomSheet } from '@navigation/flows/Common/MediaPicker/Components';
import { Modal } from 'react-native';
import { PIAccuracyFeedbackSheet } from '@navigation/flows/PostOnboarding/screens/MemePersonalityInsights/components';
import React from 'react';
import Toast from 'react-native-toast-message';
import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';
import { UserMedia } from '@types';
import ViewShot from 'react-native-view-shot';
import { uploadImageToS3 } from '@api';
import usePhotoQuery from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/hooks/useSelectedGalleryPhotos/usePhotosQuery';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type SelectedGalleryMediaItem = GalleryMediaItem & {
  croppedURI?: string;
  translateX?: number;
  translateY?: number;
  scale?: number;
};

// const WIDTH = gridSystem.nestedGrid.getWidthByColumns(6) - 20;
// const HEIGHT = ((gridSystem.nestedGrid.getWidthByColumns(6) - 20) * 4) / 3;
const noopFn = () => {};
const ORIGINAL_WIDTH = gridSystem.nestedGrid.getWidthByColumns(6) - 20;
const ORIGINAL_HEIGHT = (ORIGINAL_WIDTH * 4) / 3;
const SCALE = (ORIGINAL_HEIGHT - 42) / ORIGINAL_HEIGHT;
const WIDTH = ORIGINAL_WIDTH * SCALE;
const HEIGHT = ORIGINAL_HEIGHT * SCALE;

type RouteParams = {
  referenceImage: string;
  maxLimit: number;
  openMediaPicker: ({ isUpdate }: { isUpdate: boolean }) => void;
  isOnboarding?: boolean;
  onNoPhotoFound?: () => void;
  userPhotoType?: 'selfie' | 'gallery' | 'saved_photos';
  onSave?: (photos: string[]) => void;
};

const AIPhotoPicker = ({ navigation }: Props) => {
  const pickingPhotoBackModalRef = useRef<BottomModalRef>(null);
  const backToPreviousModalRef = useRef<BottomModalRef>(null);
  const [selectedItems, setSelectedItems] = useState<
    SelectedGalleryMediaItem[]
  >([]);
  const [selectedItem, setSelectedItem] = useState<
    SelectedGalleryMediaItem | undefined
  >();
  //eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [placeholderItem, setPlaceholderItem] = useState<
    | {
        uri?: string;
        height?: number;
        width?: number;
      }
    | undefined
  >();
  const [loading, setLoading] = useState(false);

  const loaderRef = useRef<AnimatedLottieView>(null);
  // const previouslySavedImages = useRef<PhotoData[]>([]);
  // const navigation = useNavigation();
  const onCropped = useCallback(
    (cropped: CroppedData) => {
      if (selectedItem) {
        setSelectedItems((prev) => {
          return prev.map((item) =>
            item.id === selectedItem.id
              ? {
                  ...item,
                  croppedURI: cropped.croppedUri || '',
                  scale: cropped.scale,
                  translateX: cropped.translateX,
                  translateY: cropped.translateY,
                }
              : item
          );
        });
        console.log('>>cropped image for item:', selectedItem.id, cropped);
      }
    },
    [selectedItem]
  );

  // Refs
  const changeReferencePhotoModalRef = useRef<BottomModalRef>(null);
  const viewShotRef = useRef<ViewShot>(null!);
  const translationXRef = useRef<number>(0);
  const translationYRef = useRef<number>(0);
  const scaleRef = useRef(1);
  // const oldAppState = useRef(AppState.currentState);
  const { data: userInfo } = useUserDetailsQuery({
    select: (data) => ({
      poseChallengeLog: data.poseChallengeLog,
      verificationState: data.verificationState,
    }),
  });
  const isVerifiedUser = useMemo(() => {
    return !!(
      userInfo?.poseChallengeLog?.url?.length &&
      userInfo?.verificationState === 'VERIFIED'
    );
  }, [userInfo?.poseChallengeLog?.url, userInfo?.verificationState]);

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      userMedia: data.userMedia,
      poseChallengeLog: data.poseChallengeLog,
      verificationState: data.verificationState,
      flowName: data.flowName,
    }),
  });
  const { data: welcomeData } = useWelcomeApiQuery();
  const route = useRoute();
  const {
    referenceImage = '',
    openMediaPicker,
    isOnboarding = false,
    onNoPhotoFound,
    userPhotoType = 'gallery',
    onSave,
  } = route.params as RouteParams;
  let { maxLimit } = route.params as RouteParams;
  if (primitiveStorage.getBoolean(MetaInfoStorageKeys.UpdateImageData)) {
    maxLimit = 1;
  }

  const { isAiProfileLifetime } = useAiProfileFeatureStatus();
  const useProgressAnimation = (
    firstEventReceived: boolean,
    isOnboarding: boolean
  ) => {
    const progressValue = useRef(new Animated.Value(0)).current;
    const [viewType, setViewType] = useState<'first' | 'final'>('first');

    useEffect(() => {
      Animated.timing(progressValue, {
        toValue: 90,
        duration: 5000 * 2,
        useNativeDriver: false,
      }).start();
    }, [progressValue]);

    useEffect(() => {
      if (!firstEventReceived) return;

      progressValue.stopAnimation();
      Animated.timing(progressValue, {
        toValue: 100,
        duration: 1000,
        useNativeDriver: false,
      }).start(async () => {
        primitiveStorage.set(MetaInfoStorageKeys.UsedAiPhotoPicker, true);
        setViewType('final');
        if (isOnboarding) {
          return;
        }
        const userViewedAiPhotoPickerSelectPhotoScreen =
          await AsyncStorage.getItem(
            StorageKeys.UserViewedAiPhotoPickerSelectPhotoScreen
          );
        if (!userViewedAiPhotoPickerSelectPhotoScreen) {
          // This will be handled by the parent component
          return true; // Signal to show nudge
        }
        return false;
      });
    }, [firstEventReceived, progressValue, isOnboarding]);

    return { progressValue, viewType };
  };
  const updateSelectedItemPosition = useCallback(() => {
    if (selectedItem) {
      setSelectedItems((prev) =>
        prev.map((item) =>
          item.id === selectedItem.id
            ? {
                ...item,
                scale: scaleRef.current,
                translateX: translationXRef.current,
                translateY: translationYRef.current,
              }
            : item
        )
      );
    }
  }, [selectedItem]);

  const handleChangeReferencePress = useCallback(() => {
    changeReferencePhotoModalRef.current?.present();
  }, []);

  const showLimitToast = useCallback(() => {
    Toast.show({
      type: 'limitToast',
      position: 'bottom',
      autoHide: true,
      visibilityTime: 2000,
      props: {
        text: `You can select maximum ${maxLimit} photos`,
      },
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  }, [maxLimit]);
  const handleItemSelection = useCallback(
    (item: GalleryMediaItem) => {
      // console.log(item.photoTimestamp, 'photo timestamp');
      // Alert.alert(
      //   'Score:' + item.score,
      //   '\nPhoto Time:\n' +
      //     new Date(Number(item.photoTimestamp)).toLocaleString(),
      //   [],
      //   {
      //     cancelable: true,
      //   }
      // );
      // return;
      const isItemSelected = selectedItems.some((i) => i.id === item.id);
      const isNewItemWhenHavingSelection =
        selectedItem && selectedItem.id !== item.id && isItemSelected;

      if (isNewItemWhenHavingSelection) {
        updateSelectedItemPosition();
        const existingItem = selectedItems.find((i) => i.id === item.id);
        if (existingItem) {
          setSelectedItem(existingItem);
        }
      } else if (isItemSelected) {
        const filteredList = selectedItems.filter((a) => a.id !== item.id);
        setSelectedItems(filteredList);
        setSelectedItem(
          filteredList.length > 0
            ? filteredList[filteredList.length - 1]
            : undefined
        );
      } else {
        if (selectedItems.length >= maxLimit) {
          showLimitToast();
          return;
        }
        const newItem = item as SelectedGalleryMediaItem;
        setSelectedItems((prev) => [...prev, newItem]);
        setSelectedItem(newItem);
        // if (Platform.OS === 'android') {
        //   AiPhotoPickerModule.getImageSharpness(item.uri)
        //     .then((score) => {
        //       setSharpnessScore(score);
        //       setSharpnessModalVisible(true);
        //     })
        //     .catch((error) => {
        //       console.log(error);
        //     });
        // }
      }
    },
    [
      selectedItems,
      selectedItem,
      maxLimit,
      updateSelectedItemPosition,
      showLimitToast,
    ]
  );

  const logEvent = useCallback(
    (
      eventType: EventEnum,
      eventName: string,
      properties?: Record<string, unknown>
    ) => {
      AnalyticsManager.logEvent({
        eventType: eventType,
        eventName: eventName,
        properties: {
          is_profile_verified: userInfo?.verificationState === 'VERIFIED',
          ...(properties ?? {}),
        },
      });
    },
    [userInfo?.verificationState]
  );

  const { mutateAsync } = useUserMediaMutation({});

  const usePhotoProcessing = (referenceImage: string) => {
    const [processedPhotos, setProcessedPhotos] = useState<PhotoData[]>([]);
    const [firstEventReceived, setFirstEventReceived] = useState(false);
    const [showLoadingFooter, setShowLoadingFooter] = useState(false);
    const getPhotosLoading = useRef(false);
    const [isProcessFinished, setIsProcessFinished] = useState(false);
    const [totalProcessed, setTotalProcessed] = useState(0);
    const [totalImages, setTotalImages] = useState(0);
    const [processingTimeMs, setProcessingTimeMs] = useState(0);
    const startTimeRef = useRef(0);
    const previouslySavedImages = useRef<PhotoData[]>([]);

    useEffect(() => {
      const subscriptions: Array<{ remove?: () => void }> = [];

      try {
        const moduleWithEvents = AiPhotoPickerModule as ModuleWithEvents;

        if (moduleWithEvents.addListener) {
          const convertPath =
            Platform.OS === 'ios'
              ? (path: string) => {
                  if (path.startsWith('ph://')) {
                    const hash = path.replace('ph://', '').split('/')[0];
                    return `assets-library://asset/asset.jpg?id=${hash}&ext=jpg`;
                  }
                  return path;
                }
              : (path: string) => path;

          const progressSub = moduleWithEvents.addListener(
            'FaceComparisonProgress',
            (data: EventResponse) => {
              const latestTotalProcessed = data.totalProcessed ?? 0;
              const latestTotalImages = data.totalImages ?? 0;
              setTotalProcessed(latestTotalProcessed);
              setTotalImages(latestTotalImages);
              try {
                primitiveStorage.set(
                  MetaInfoStorageKeys.AiPickerProgressStats,
                  JSON.stringify({
                    photos_processed: latestTotalProcessed,
                    photos_fetched: latestTotalImages,
                  })
                );
              } catch {
                // ignore storage errors
              }

              const results = data?.data?.results;
              if (!Array.isArray(results) || results.length === 0) return;

              // Merge new results with existing, deduplicating by path
              const prev = previouslySavedImages.current;
              if (prev.length === 0) {
                previouslySavedImages.current = results;
              } else {
                const existingPaths = new Set(
                  prev.map((item) => item.matchedImagePath)
                );
                const uniqueNew = results.filter(
                  (item) => !existingPaths.has(item.matchedImagePath)
                );
                if (uniqueNew.length === 0) return; // nothing new — skip re-render
                previouslySavedImages.current = [...prev, ...uniqueNew];
              }

              // Convert paths and update state
              const converted = previouslySavedImages.current.map((item) => ({
                ...item,
                matchedImagePath: convertPath(item.matchedImagePath),
              }));

              setProcessedPhotos(converted);
              if (!firstEventReceived && converted.length > 0) {
                setFirstEventReceived(true);
              }
            }
          );

          subscriptions.push(progressSub);
        }
      } catch (error) {
        console.log('Event listeners not available:', error);
      }

      return () => {
        subscriptions.forEach((sub) => {
          try {
            sub?.remove?.();
          } catch (e) {
            console.log('Error removing subscription:', e);
          }
        });
      };
    }, [firstEventReceived]);

    useEffect(() => {
      const getPhotos = async () => {
        if (!referenceImage || getPhotosLoading.current) {
          return;
        }
        setShowLoadingFooter(true);
        getPhotosLoading.current = true;
        startTimeRef.current = Date.now();
        try {
          const res = await AiPhotoPickerModule.getPhotos(referenceImage);
          console.log('res:', res);
          if (res.data && res.data.length === 0) {
            allowToBack.current = true;
            navigation.goBack();
            if (onNoPhotoFound) onNoPhotoFound();
          }
          // const endTime = Date.now();
          // console.log('getPhotos time:', endTime - startTime);
          // if (Array.isArray(res?.data)) {
          //   if (Platform.OS === 'ios') {
          //     res.data = res.data.map((item) => {
          //       if (item.matchedImagePath.startsWith('ph://')) {
          //         const hash = item.matchedImagePath
          //           .replace('ph://', '')
          //           .split('/')[0];
          //         const ext = 'jpg';
          //         const changedUri = `assets-library://asset/asset.${ext}?id=${hash}&ext=${ext}`;
          //         return { ...item, matchedImagePath: changedUri };
          //       }
          //       return item;
          //     });
          //   }

          //   // setProcessedPhotos(res.data || []);
          // }
        } catch (error) {
          console.error(error);
        } finally {
          setProcessingTimeMs(Date.now() - startTimeRef.current);
          setIsProcessFinished(true);
          getPhotosLoading.current = false;
          if (!firstEventReceived) {
            setFirstEventReceived(true);
          }
          setShowLoadingFooter(false);
        }
      };
      getPhotos();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [referenceImage]);

    return {
      totalProcessed,
      totalImages,
      isProcessFinished,
      processedPhotos,
      firstEventReceived,
      showLoadingFooter,
      processingTimeMs,
    };
  };

  useEffect(() => {
    if (selectedItem && !selectedItem?.width) {
      manipulateAsync(selectedItem?.uri || '', [], {
        format: SaveFormat.JPEG,
      }).then((res) => {
        setSelectedItem({
          ...selectedItem,
          width: res.width,
          height: res.height,
        });
        setSelectedItems((prev) =>
          prev.map((item) =>
            item.id === selectedItem.id
              ? { ...item, width: res.width, height: res.height }
              : item
          )
        );
      });
    }
  }, [selectedItem]);

  const expireCacheAndGoToRoot = useCallback(async () => {
    allowToBack.current = true;
    await AsyncStorage.removeItem(StorageKeys.CachedReferenceImagePath);
    if (
      userData?.poseChallengeLog.url &&
      userData?.poseChallengeLog.url.length > 0 &&
      userData?.verificationState === 'VERIFIED'
    ) {
      navigation.replace('AiPhotoPickerInstructions', {
        maxLimit,
        openMediaPicker,
      });
    } else {
      navigation.dispatch(StackActions.pop(POP_PAGES - 2));
    }
    AiPhotoPickerModule.expirePhotoPickerCache();
  }, [
    maxLimit,
    navigation,
    openMediaPicker,
    userData?.poseChallengeLog.url,
    userData?.verificationState,
  ]);

  const {
    processedPhotos,
    firstEventReceived,
    showLoadingFooter,
    isProcessFinished,
    totalProcessed,
    processingTimeMs,
  } = usePhotoProcessing(referenceImage);
  const { progressValue, viewType } = useProgressAnimation(
    firstEventReceived,
    isOnboarding
  );
  const { bottom, top } = useSafeAreaInsets();

  console.log('show loading footer:', showLoadingFooter);

  const calledPhotosResultEventRef = useRef(false);
  const callPhotosResultEvent = useCallback(
    (isFinished: boolean) => {
      if (!calledPhotosResultEventRef.current) {
        calledPhotosResultEventRef.current = true;
        AnalyticsManager.logEvent({
          eventType: EventEnum.PickingYourPhotos,
          eventName: 'Result',
          properties: {
            is_profile_verified: userInfo?.verificationState === 'VERIFIED',
            is_processing_finished: isFinished,
            photos_processed: totalProcessed,
            photos_fetched: processedPhotos.length,
            processing_time_in_ms: processingTimeMs,
          },
        });
      }
    },
    [
      processedPhotos.length,
      processingTimeMs,
      totalProcessed,
      userInfo?.verificationState,
    ]
  );
  useEffect(() => {
    if (isProcessFinished) {
      callPhotosResultEvent(true);
    }
  }, [callPhotosResultEvent, isProcessFinished]);

  const wrapperStyle = useMemo(
    () => ({
      paddingBottom: Math.max(dimensions[10], bottom),
      paddingTop: Math.max(top, dimensions[14]),
    }),
    [bottom, top]
  );

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const allowToBack = useRef(false);
  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      if (allowToBack.current) {
        callPhotosResultEvent(isProcessFinished);
        return;
      }
      if (!allowToBack.current) {
        e.preventDefault();

        if (viewType === 'first') {
          logEvent(EventEnum.PickingYourPhotos, 'Back');
          pickingPhotoBackModalRef.current?.present();
        } else {
          backToPreviousModalRef.current?.present();
        }
      }
    });
    return listener;
  }, [
    callPhotosResultEvent,
    isProcessFinished,
    logEvent,
    navigation,
    viewType,
  ]);

  const pockingHandleGoBack = useCallback(() => {
    if (viewType === 'first') {
      logEvent(EventEnum.PickingYourPhotos, 'Back');
      pickingPhotoBackModalRef.current?.present();
    } else {
      backToPreviousModalRef.current?.present();
    }
  }, [logEvent, viewType]);

  const handleGoBack = useCallback(() => {
    backToPreviousModalRef.current?.present();
  }, []);

  const memoChild = useMemo(
    () => (
      <View style={{ width: '100%', alignItems: 'center' }}>
        <CropperComponent
          key={selectedItem?.id || 'no-item'} // Force re-render when switching images
          gridColor={colors.common.white}
          height={HEIGHT}
          initialScale={!selectedItem ? 1 : selectedItem.scale ?? 1}
          initialX={selectedItem ? selectedItem.translateX ?? 0 : 0}
          initialY={selectedItem ? selectedItem.translateY ?? 0 : 0}
          maxScale={10000}
          scaleRef={scaleRef}
          translationXRef={translationXRef}
          translationYRef={translationYRef}
          viewShotRef={viewShotRef}
          width={WIDTH}
          image={{
            height: selectedItem
              ? selectedItem.height
              : placeholderItem?.height ?? 1,
            width: selectedItem
              ? selectedItem.width
              : placeholderItem?.width ?? 1,
            uri: selectedItem ? selectedItem.uri : placeholderItem?.uri ?? '',
          }}
          onCropped={(data) => {
            onCropped(data);
          }}
        />
        <StyledText
          variant="b2-m"
          style={{
            textAlign: 'center',
            height: 42,
            paddingTop: 12,
            color: colors.typography.tDisabled,
          }}
        >
          Zoom in or out to adjust photo
        </StyledText>
      </View>
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      placeholderItem?.height,
      placeholderItem?.width,
      placeholderItem?.uri,
      selectedItem?.id,
      selectedItem?.uri,
      selectedItem?.width,
      selectedItem?.height,
      selectedItem?.scale,
      selectedItem?.translateX,
      selectedItem?.translateY,
    ]
  );

  const { addMultiplePhotos, getSelectedPhotosArray, updatePhoto } =
    usePhotoQuery({
      initialData: userData?.userMedia ?? [],
    });
  const {
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible,
  } = useAiProfileVisibilityBits();
  const handleSavePress = useCallback(async () => {
    if (selectedItems.length === 0) return;
    allowToBack.current = true;
    loaderRef.current?.play();
    setLoading(true);
    const updateImageData = primitiveStorage.getString(
      MetaInfoStorageKeys.UpdateImageData
    );

    const urls = selectedItems
      .map((item) => item.croppedURI || item.uri)
      .filter(Boolean);

    const convertedUrls = await Promise.all(
      urls.map(async (url) => {
        if (url.toLowerCase().endsWith('.heic')) {
          const res = await manipulateAsync(url, [], {
            format: SaveFormat.JPEG,
          });
          return res.uri;
        }
        return url;
      })
    );
    if (convertedUrls.length === 0) {
      setLoading(false);
      return;
    }
    if (onSave) {
      primitiveStorage.set(
        MetaInfoStorageKeys.AiPickerSessionStats,
        JSON.stringify({
          sample_photo_method: userPhotoType,
          photos_processed: totalProcessed,
          photos_fetched: processedPhotos.length,
          processing_time_in_ms: processingTimeMs,
          is_processing_finished: isProcessFinished,
        })
      );
      onSave(convertedUrls);
      setLoading(false);
      if (isVerifiedUser) {
        navigation.goBack();
      } else {
        navigation.dispatch(StackActions.pop(2));
      }
      return;
    }
    setLoading(false);
    navigation.navigate('PhotoCaption', {
      flow: 'ai_photo_picker',
      showEmpty: false,
      isUpdate: !!updateImageData,
      photos: convertedUrls.map((uri) => ({
        uri,
        caption: '',
        uuid: Crypto.randomUUID(),
      })),
      onSave: async (
        captionedPhotos: {
          uri: string;
          caption: string;
          uuid: string;
        }[]
      ) => {
        setLoading(true);
        const finalPhotos = captionedPhotos.map((p) => p.uri);
        if (updateImageData) {
          updatePhoto({
            local: finalPhotos[0],
            status: 'loading',
            cloudinary: finalPhotos[0],
            uuid: updateImageData,
          });
        }
        AnalyticsManager.logEvent({
          eventType: isOnboarding
            ? EventEnum.OnboardingPictures
            : EventEnum.EditProfilePictures,
          eventName: 'Save Button',
          properties: {
            add_photo_method: 'ai_photo_picker',
            pics_selected: captionedPhotos.length,
            is_profile_verified: userInfo?.verificationState === 'VERIFIED',
            is_ai_for_profile_used: true,
            is_ai_for_profile_purchased: isAiProfileLifetime,
            photos_fetched: processedPhotos.length,
            source:
              welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
            onboarding_mode: userData?.flowName,
            is_ai_for_profile_visible: isAiForProfileVisible,
            is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
            is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
          },
        });

        const requests = captionedPhotos.map((item) =>
          uploadImageToS3({
            filePath: item.uri,
            type: 'USER_PIC',
          })
        );

        if (updateImageData) {
          const results = await Promise.all(requests);
          updatePhoto({
            local: results[0]?.url ?? finalPhotos[0],
            status: 'success',
            cloudinary: results[0]?.url,
            uuid: updateImageData,
            caption: captionedPhotos[0].caption,
          });
          const imagesArray = getSelectedPhotosArray();
          const updateImageMap = imagesArray.map((item) => {
            const id =
              item.id === null
                ? 0
                : item.id?.toString() === updateImageData
                ? 0
                : item.id ?? 0;

            return {
              mediaType: 'gallery',
              photoUrl: item.cloudinary,
              userMediaId: id,
              publicId: item.publicId,
              externalId: item.externalId,
              caption: item.caption,
              externalSource: item.externalSource,
            };
          }) as UserMedia[];
          await mutateAsync({
            userMedia: updateImageMap,
            isOnboarding: false,
          });
        } else {
          const results = await Promise.all(requests);
          const data = results.map(
            (item, index) =>
              ({
                local: item?.url,
                status: 'success',
                cloudinary: item?.url,
                uuid: captionedPhotos[index].uuid,
                caption: captionedPhotos[index].caption,
              } as TransformedData)
          );
          addMultiplePhotos(data);
          const imagesArray = getSelectedPhotosArray();

          if (imagesArray.length > 0) {
            const imageMap = imagesArray.map((image) => {
              return {
                mediaType: 'gallery',
                photoUrl: image.cloudinary,
                userMediaId: image.id ?? 0,
                publicId: image.publicId ?? '',
                externalId: image.externalId,
                externalSource: image.externalSource,
                caption: image.caption,
              };
            }) as UserMedia[];
            await mutateAsync({
              userMedia: imageMap,
              isOnboarding: false,
            });
          }
        }

        setLoading(false);
        if (isVerifiedUser) {
          navigation.goBack();
        } else {
          navigation.dispatch(StackActions.pop(2));
        }
      },
    });
  }, [
    selectedItems,
    onSave,
    navigation,
    userPhotoType,
    totalProcessed,
    processedPhotos.length,
    processingTimeMs,
    isProcessFinished,
    isVerifiedUser,
    isOnboarding,
    userInfo?.verificationState,
    isAiProfileLifetime,
    welcomeData?.onboardingFlowInit,
    userData?.flowName,
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible,
    updatePhoto,
    getSelectedPhotosArray,
    mutateAsync,
    addMultiplePhotos,
  ]);

  const piAccuracyFeedbackSheetRef = useRef<BottomSheetRef>(null);
  const onPressHaveFeedback = () => {
    backToPreviousModalRef.current?.dismiss();
    setTimeout(() => {
      piAccuracyFeedbackSheetRef.current?.present();
    }, 300);
  };

  const onSubmitFeedback = useCallback((feedback: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIPhotoPickerFeedback,
      eventName: 'Send Feedback',
      properties: { feedback },
    });
    piAccuracyFeedbackSheetRef.current?.dismiss();
    Toast.show({
      type: 'successToast',
      text1: 'Submitted!',
      text2: 'Thanks for your feedback',
    });
  }, []);

  const callScreenAppearedEvent = useRef(false);
  useEffect(() => {
    if (!callScreenAppearedEvent.current) {
      callScreenAppearedEvent.current = true;
      AnalyticsManager.logEvent({
        eventType: EventEnum.PickingYourPhotos,
        eventName: 'Appeared',
        properties: {
          option: userPhotoType,
          is_profile_verified: userInfo?.verificationState === 'VERIFIED',
        },
      });
    }
  }, [userInfo?.verificationState, userPhotoType]);
  const screenOpenTimeRef = useRef(Date.now());
  console.log('>>here');
  useEffect(() => {
    const openTime = screenOpenTimeRef.current;
    return () => {
      const aiPickerProgressStats: Record<string, unknown> | null = (() => {
        try {
          const raw = primitiveStorage.getString(
            MetaInfoStorageKeys.AiPickerProgressStats
          );
          return raw ? JSON.parse(raw) : null;
        } catch {
          return null;
        }
      })();
      const aiPickerSessionStats: Record<string, unknown> | null = (() => {
        try {
          const raw = primitiveStorage.getString(
            MetaInfoStorageKeys.AiPickerSessionStats
          );
          return raw ? JSON.parse(raw) : null;
        } catch {
          return null;
        }
      })();
      AnalyticsManager.logEvent({
        eventType: EventEnum.PickingYourPhotos,
        eventName: 'Drop-off',
        properties: {
          flow: 'ai_photo_picker',
          is_profile_verified:
            userInfo?.verificationState === 'VERIFIED' ? 'yes' : 'no',
          photos_processed: aiPickerProgressStats?.photos_processed ?? null,
          photos_fetched: aiPickerProgressStats?.photos_fetched ?? null,
          processing_time_in_ms: Date.now() - openTime,
          is_processing_finished:
            aiPickerSessionStats?.is_processing_finished != null
              ? aiPickerSessionStats.is_processing_finished
                ? 'yes'
                : 'no'
              : null,
        },
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [mappedPhotos, setMappedPhotos] = useState<GalleryMediaItem[]>([]);
  useEffect(() => {
    const resolveUris = async () => {
      const resolved = await Promise.all(
        processedPhotos.map(async (item) => {
          let uri = item.matchedImagePath;
          if (
            Platform.OS === 'ios' &&
            (uri.startsWith('ph://') || uri.startsWith('assets-library://'))
          ) {
            try {
              const imageRef = await ImageManipulator.manipulate(
                uri
              ).renderAsync();
              const result = await imageRef.saveAsync({
                format: SaveFormat.JPEG,
              });
              uri = result.uri;
            } catch {
              // keep original URI if conversion fails
            }
          }
          return {
            ...item,
            id: item.matchedImagePath,
            uri,
            height: 0,
            width: 0,
            fileName: item.matchedImagePath,
            score: item.score,
            photoTimestamp: item.photoTimestamp,
          };
        })
      );
      setMappedPhotos(resolved);
    };
    resolveUris();
  }, [processedPhotos]);

  return (
    <>
      <View style={{ flex: 1, backgroundColor: colors.background.arcticBlue }}>
        <View
          style={{
            paddingHorizontal: dimensions[5],
            flexDirection: 'row',
            alignItems: 'center',
            position: 'absolute',
            gap: dimensions[3],
            paddingTop: Math.max(top, dimensions[12]),
          }}
        >
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[4]} />}
            onPress={pockingHandleGoBack}
          />
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <OutlinedText variant="h2">{'Picking your photos'}</OutlinedText>
            <AiStepProgressInfo completePercent={100} title="3/3" />
          </View>
        </View>
        <BottomSheetProvider>
          {viewType === 'first' ? (
            <LoadingView
              progressValue={progressValue}
              referenceImage={referenceImage}
            />
          ) : (
            <GestureHandlerRootView
              style={{
                flex: 1,
              }}
            >
              <View style={[styles.wrapper, wrapperStyle]}>
                <>
                  <View style={styles.header}>
                    <Pressable
                      style={styles.closeButton}
                      onPress={handleGoBack}
                    >
                      <CrossIcon
                        color={colors.common.white}
                        size={dimensions[5]}
                      />
                    </Pressable>
                    <StyledText
                      variant="h3"
                      style={{
                        color: colors.monoVariants.chillGrey_3,
                      }}
                    >
                      Choose photos
                    </StyledText>

                    <Pressable
                      style={{
                        right: 20,
                        position: 'absolute',
                        flexDirection: 'row',
                        gap: dimensions[1],
                        alignItems: 'center',
                      }}
                      onPress={handleSavePress}
                    >
                      <StyledText
                        style={{
                          color:
                            selectedItems.length > 0
                              ? colors.background.tidalGreen
                              : colors.typography.onyx,
                        }}
                      >
                        Save
                      </StyledText>
                      <ForwardIcon
                        size={12}
                        color={
                          selectedItems.length > 0
                            ? colors.background.tidalGreen
                            : colors.typography.onyx
                        }
                      />
                    </Pressable>
                  </View>
                  <View
                    style={{
                      flex: 1,
                      // justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    {memoChild}
                  </View>
                  <MediaBottomSheet
                    isAIPhotopicker
                    currentSelectedItem={selectedItem}
                    data={mappedPhotos}
                    fetchMoreItems={noopFn}
                    handleSavePress={noopFn}
                    isFetchingNextPage={showLoadingFooter}
                    maxLimit={maxLimit}
                    preSelectedPhotos={!!selectedItems?.length}
                    selectedItems={selectedItems}
                    setAlbum={noopFn}
                    onChangeReferencePress={handleChangeReferencePress}
                    onSelectItem={handleItemSelection}
                  />
                </>
              </View>
              <BottomModal ref={changeReferencePhotoModalRef}>
                <BackToPreviousModal2
                  primaryCtaLabel="Reselect sample photo"
                  tertiaryCtaLabel="No, go back"
                  tertiaryCtaLabelColor={colors.primary.yaleBlue}
                  title="Are you sure you want to reselect sample photo?"
                  primaryCtaIcon={
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: borderRadii.sm,
                        backgroundColor: colors.monoVariants.chillGrey_1,
                        marginRight: dimensions[2],
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <FastImage
                        source={{
                          uri:
                            referenceImage?.startsWith('file://') ||
                            referenceImage?.startsWith('assets-library://') ||
                            referenceImage?.startsWith('ph://')
                              ? referenceImage
                              : 'file://' + referenceImage,
                        }}
                        style={{
                          width: dimensions[5],
                          height: dimensions[5],
                          borderRadius: borderRadii.md,
                        }}
                      />
                      <View
                        style={{
                          transform: [{ rotate: '90deg' }],
                          position: 'absolute',
                          bottom: 2,
                          padding: dimensions[0.5],
                          backgroundColor: colors.background.white,
                          borderRadius: borderRadii.md,
                        }}
                      >
                        <RefreshIcon
                          color={colors.primary.yaleBlue}
                          size={dimensions[2]}
                        />
                      </View>
                    </View>
                  }
                  tertiaryCtaIcon={
                    <View style={{ marginRight: dimensions[2] }}>
                      <BackWithShaftIcon size={dimensions[3]} />
                    </View>
                  }
                  onPrimaryCtaPress={expireCacheAndGoToRoot}
                  onTertiaryCtaPress={() =>
                    changeReferencePhotoModalRef.current?.dismiss()
                  }
                />
              </BottomModal>
              <BottomModal ref={backToPreviousModalRef}>
                <BackToPreviousModal2
                  primaryCtaLabel="Reselect sample photo"
                  secondaryCtaColor={colors.semantics.cinnamonRed}
                  secondaryCtaLabel="Close AI selector"
                  tertiaryCtaLabel="Have feedback?"
                  tertiaryCtaLabelColor={colors.primary.yaleBlue}
                  title="Are you sure you want to leave this page?"
                  primaryCtaIcon={
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: borderRadii.sm,
                        backgroundColor: colors.monoVariants.chillGrey_1,
                        marginRight: dimensions[2],
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Image
                        source={{ uri: referenceImage }}
                        style={{
                          width: dimensions[5],
                          height: dimensions[5],
                          borderRadius: borderRadii.md,
                        }}
                      />
                      <View
                        style={{
                          position: 'absolute',
                          transform: [{ rotate: '90deg' }],
                          bottom: -1 * dimensions[0.5],
                          zIndex: 1,
                          backgroundColor: colors.background.white,
                          borderRadius: borderRadii.md,
                          padding: dimensions[0.5],
                        }}
                      >
                        <RefreshIcon
                          color={colors.primary.yaleBlue}
                          size={dimensions[3]}
                        />
                      </View>
                    </View>
                  }
                  secondaryCtaIcon={
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: borderRadii.sm,
                        backgroundColor: colors.monoVariants.chillGrey_1,
                        marginRight: dimensions[2],
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ExitIcon />
                    </View>
                  }
                  onPrimaryCtaPress={() => {
                    logEvent(
                      EventEnum.SelectFromGallery,
                      'Back - Option Selected',
                      { option: 'reselect_sample_photo' }
                    );
                    expireCacheAndGoToRoot();
                  }}
                  onSecondaryCtaPress={() => {
                    logEvent(
                      EventEnum.SelectFromGallery,
                      'Back - Option Selected',
                      { option: 'exit_ai_picker' }
                    );
                    allowToBack.current = true;
                    isVerifiedUser
                      ? navigation.goBack()
                      : navigation.dispatch(StackActions.pop(2));
                  }}
                  onTertiaryCtaPress={() => {
                    logEvent(
                      EventEnum.SelectFromGallery,
                      'Back - Option Selected',
                      { option: 'give_feedback' }
                    );
                    onPressHaveFeedback();
                  }}
                />
              </BottomModal>
              <BottomSheet ref={piAccuracyFeedbackSheetRef}>
                <PIAccuracyFeedbackSheet
                  baseButtonLabel="Send feedback"
                  isLoading={false}
                  placeholder="Help us improve"
                  showSubtitle={false}
                  title="Share your feedback on AI photo selector"
                  titleVariant={'h4'}
                  onSubmit={onSubmitFeedback}
                />
              </BottomSheet>
              <Modal transparent visible={loading}>
                <LoaderModal ref={loaderRef} />
              </Modal>
            </GestureHandlerRootView>
          )}
        </BottomSheetProvider>
      </View>
      <BottomModal ref={pickingPhotoBackModalRef}>
        <BackToPreviousModal2
          isTertiaryCtaWithBorder
          primaryCtaLabel="Pick photos manually"
          secondaryCtaLabel="Reselect sample photo"
          tertiaryCtaLabel="Exit AI selector"
          title="Are you sure you want to leave this page?"
          primaryCtaIcon={
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: borderRadii.sm,
                backgroundColor: colors.monoVariants.chillGrey_1,
                marginRight: dimensions[2],
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image
                source={require('@images/common/gallery.webp')}
                style={{ width: dimensions[5], height: dimensions[5] }}
              />
            </View>
          }
          secondaryCtaIcon={
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: borderRadii.sm,
                backgroundColor: colors.monoVariants.chillGrey_1,
                marginRight: dimensions[2],
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image
                source={{ uri: referenceImage }}
                style={{
                  width: dimensions[5],
                  height: dimensions[5],
                  borderRadius: borderRadii.md,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  transform: [{ rotate: '90deg' }],
                  bottom: -1 * dimensions[0.5],
                  zIndex: 1,
                  backgroundColor: colors.background.white,
                  borderRadius: borderRadii.md,
                  padding: dimensions[0.5],
                }}
              >
                <RefreshIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[3]}
                />
              </View>
            </View>
          }
          tertiaryCtaIcon={
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: borderRadii.sm,
                backgroundColor: colors.monoVariants.chillGrey_1,
                marginRight: dimensions[2],
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ExitIcon />
            </View>
          }
          onPrimaryCtaPress={() => {
            logEvent(EventEnum.PickingYourPhotos, 'Back - Option Selected', {
              option: 'pick_photo_manually',
            });
            allowToBack.current = true;
            handleBackPress();
            setTimeout(() => {
              openMediaPicker({ isUpdate: false });
            }, 500);
          }}
          onSecondaryCtaPress={() => {
            logEvent(EventEnum.PickingYourPhotos, 'Back - Option Selected', {
              option: 'reselect_sample_photo',
            });
            expireCacheAndGoToRoot();
          }}
          onTertiaryCtaPress={() => {
            logEvent(EventEnum.PickingYourPhotos, 'Back - Option Selected', {
              option: 'exit_ai_picker',
            });
            allowToBack.current = true;
            navigation.dispatch(StackActions.pop(2));
          }}
        />
      </BottomModal>
    </>
  );
};

const LoadingView = React.memo(
  ({
    referenceImage,
    progressValue,
  }: {
    referenceImage: string;
    progressValue: Animated.Value;
  }) => (
    <View style={styles.loadingContainer}>
      <StyledText style={styles.loadingText} variant="b-ultra">
        Hang on! Schmooze AI is working on picking your photos
      </StyledText>
      <View style={styles.loadingSpacer} />
      <View style={styles.loadingImagesContainer}>
        <FastImage
          style={styles.referenceImage}
          source={{
            uri:
              referenceImage.startsWith('file://') ||
              referenceImage.startsWith('assets-library://') ||
              referenceImage.startsWith('ph://')
                ? referenceImage
                : 'file://' + referenceImage,
          }}
        />
        <FastImage
          resizeMode="cover"
          source={require('@assets/images/aiphotopicker/relation.webp')}
          style={styles.relationImage}
        />
        <View style={styles.loadingAnimationContainer}>
          <AnimatedLottieView
            autoPlay
            loop
            source={require('@lottie/ai-photo-picker/ai-picking-photo.json')}
            style={{ width: '100%', height: '100%' }}
          />
        </View>
      </View>
      <View style={styles.progressBarContainer}>
        <Animated.View
          style={[
            styles.progressBar,
            {
              width: progressValue.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
      <View style={styles.privacyContainer}>
        <LockIcon
          color={colors.primary.blueShadesBlue_4}
          size={12}
          strokeWidth={2}
        />
        <StyledText style={styles.privacyText} variant="b2-m">
          Your photos stay secure on your device
        </StyledText>
      </View>
    </View>
  )
);
const styles = {
  container: {
    flex: 1,
    backgroundColor: colors.background.arcticBlue,
  },
  closeButton: {
    backgroundColor: colors.common.black,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    padding: dimensions[1.5],
    transform: [{ scaleX: -1 }] as const,
  },
  header: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: dimensions[4],
    marginBottom: dimensions[3],
    paddingHorizontal: dimensions[4],
  },
  headerTop: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
  },
  wrapper: {
    backgroundColor: colors.common.black,
    flex: 1,
  },
  headerLeft: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    marginLeft: dimensions[2],
  },
  progressContainer: {
    width: dimensions[17],
    height: dimensions[17],
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  progressRing: {
    width: dimensions[8],
    height: dimensions[8],
    position: 'absolute' as const,
    transform: [{ rotate: '260deg' }],
  },
  progressText: {
    textAlign: 'center' as const,
    color: colors.primary.yaleBlue,
  },
  referencePhotoButton: {
    width: dimensions[10],
    height: dimensions[10],
    borderRadius: borderRadii.lg,
    backgroundColor: colors.background.white,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginRight: dimensions[4],
  },
  referencePhotoImage: {
    width: dimensions[7.5],
    height: dimensions[7.5],
    borderRadius: borderRadii.md,
  },
  refreshIconContainer: {
    position: 'absolute' as const,
    bottom: 0,
    padding: dimensions[0.5],
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.md,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  loadingText: {
    marginHorizontal: dimensions[5],
    textAlign: 'center' as const,
  },
  loadingSpacer: {
    height: dimensions[10],
  },
  loadingImagesContainer: {
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    flexDirection: 'row' as const,
  },
  referenceImage: {
    width: 157.5,
    height: 157.5,
    borderRadius: borderRadii.sm,
    borderWidth: 1,
    borderColor: colors.divider.dividerBlueDiv,
  } as const,
  relationImage: {
    height: 140,
    width: 19,
  },
  loadingAnimationContainer: {
    width: 157.5,
    height: 157.5,
    borderRadius: borderRadii.sm,
    borderWidth: 1,
    borderColor: colors.divider.dividerBlueDiv,
    overflow: 'hidden' as const,
  },
  progressBarContainer: {
    marginHorizontal: dimensions[4],
    height: 6,
    width: '85%' as const,
    borderRadius: borderRadii.md,
    backgroundColor: colors.divider.dividerBlueDiv,
    marginTop: dimensions[10],
  },
  progressBar: {
    height: '100%' as const,
    borderRadius: borderRadii.md,
    backgroundColor: colors.primary.yaleBlue,
  },
  privacyContainer: {
    gap: dimensions[2],
    left: dimensions[5],
    right: dimensions[5],
    alignItems: 'center' as const,
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.sm,
    flexDirection: 'row' as const,
    position: 'absolute' as const,
    padding: dimensions[2],
    bottom: dimensions[10],
  },
  privacyIcon: {
    aspectRatio: 1,
    width: dimensions[3],
  },
  privacyText: {
    color: colors.typography.onyx,
  },
  nudgeOverlay: {
    position: 'absolute' as const,
    left: 0,
    right: 0,
    backgroundColor: colors.background.lightBlack,
    top: 0,
    bottom: 0,
  },
  nudgeContainer: {
    padding: dimensions[4],
    backgroundColor: colors.greenShades.gShadesGreen_10,
    position: 'absolute' as const,
    left: dimensions[4],
    right: dimensions[4],
    top: dimensions[30],
    borderRadius: borderRadii.md,
  },
  nudgeTip: {
    position: 'absolute' as const,
    top: dimensions[3] * -1,
    right: dimensions[3],
  },
};

export default AIPhotoPicker;
