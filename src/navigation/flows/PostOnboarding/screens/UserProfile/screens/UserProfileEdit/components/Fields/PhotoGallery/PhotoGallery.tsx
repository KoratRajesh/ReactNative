import * as Crypto from 'expo-crypto';
import * as MediaLibrary from 'expo-media-library';
import { uploadImageToS3, uploadInstagramImageToCloudinary } from '@api';
import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
  LoadingModal,
  PlusIcon,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import {
  InstagramMediaItem,
  useAiProfileFeatureStatus,
  useFetchInitData,
  useInitDataMutation,
  useInstagramTokenQuery,
  useUserDetailsQuery,
  useUserMediaMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  MetaInfoStorageKeys,
  StorageKeys,
  asyncStorage,
  primitiveStorage,
} from '@storage';
import { InitData, UserMedia, UserProfile } from '@types';
import {
  Logger,
  QueryKeyGenerator,
  debounce,
  getProfilePicFromGallery,
} from '@utils';
import {
  forwardRef,
  ReactNode,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  Linking,
  Modal,
  Platform,
  Pressable,
  View,
} from 'react-native';
import {
  CaptionView,
  ClearPhotoSheet,
  InvalidPhotoModal,
  PhotoMenuSheet,
  UserMediaGrid,
} from './Components';
import { AddPhotoRef, Props, SubmitProps } from './types';
import { Positions } from '@components/shared/SortableList/config';
import { navigate } from '@navigation/NavigationService';
import {
  MainPhotoTag,
  UploadingOptionsModal,
} from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/components';
import usePhotoQuery from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/hooks/useSelectedGalleryPhotos/usePhotosQuery';
import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';
import { InstagramPhotosScreen } from '@navigation/flows/Onboarding/screens';
import { ZoomableImage } from '@navigation/flows/PostOnboarding/screens/MediaPreviews/components/PhotoDump/PhotoDump';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { useQueryClient } from '@providers';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image as PickerImage } from 'react-native-image-crop-picker';
import { useCameraPermission } from 'react-native-vision-camera';
import { styles } from './styles';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';

type NavProps = NativeStackScreenProps<PostOnboardingFlowStackParamList>;
type NavigationProp = NavProps['navigation'];

const MAX_PHOTOS = 6;
const { width: screenWidth } = Dimensions.get('window');
const ITEM_WIDTH = 203;
const ITEM_GAP = 17;

const PhotoGallery = forwardRef<AddPhotoRef, Props>((props: Props, ref) => {
  const navigation = useNavigation<NavigationProp>();
  const { mutateAsync } = useUserMediaMutation({});

  const { mutateAsync: initMutation } = useInitDataMutation({});

  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const { aiProfileAssistantAvailable, isAiProfileLifetime } =
    useAiProfileFeatureStatus();

  useInstagramTokenQuery({});
  const [isLoading, setIsLoading] = useState(false);
  const [isRearranging, setIsRearranging] = useState(false);
  const [unclearPhotoFlow, setUnclearPhotoFlow] = useState<
    'non-human' | 'verification'
  >('non-human');
  const [invalidPhotoModalVisible, setInvalidPhotoModalVisible] =
    useState(false);

  const { data: userMedia = [] } = useUserDetailsQuery({
    select: (data) =>
      data.userMedia.filter(
        (media) => media.humanFaceReviewState !== 'PLACEHOLDER'
      ),
    notifyOnChangeProps: ['data'],
  });

  const { data: configData } = useFetchInitData();
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      poseChallengeLog: data.poseChallengeLog,
      verificationState: data.verificationState,
      onboardingMode: data.flowName,
    }),
  });
  const getCachedReferencePhoto = async () => {
    const cachedReferencePhoto =
      (await asyncStorage.getItem(StorageKeys.CachedReferenceImagePath)) || '';
    return cachedReferencePhoto;
  };

  const { hasPermission, requestPermission } = useCameraPermission();

  const optionsBottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const [showRemove, setShowRemove] = useState(true);
  const [captionState, setCaptionState] = useState<'ADD' | 'UPDATE' | 'NONE'>(
    'NONE'
  );
  const unclearPhotoRef = useRef<BottomModalRef>(null);
  const [unclearPhotoUri, setUnclearPhotoUri] = useState('');
  const client = useQueryClient();
  const [operation, setOperation] = useState<'ADD' | 'UPDATE'>('ADD');
  const [isVerificationFlow, setIsVerificationFlow] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<TransformedData>();
  const [isVisible, setIsVisible] = useState(false);

  const [previewVisible, setPreviewVisible] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  // store temporarily for navigation to caption screen
  const pendingPhotosRef = useRef<{
    photos: string[];
    isUpdate: boolean;
  } | null>(null);

  const onCardPress = useCallback((index: number) => {
    flatListRef.current?.scrollToIndex({
      index,
      animated: true,
      viewPosition: 0.5,
    });
  }, []);

  const {
    data: photoData,
    addMultiplePhotos,
    addPhoto,
    removePhoto,
    updatePhoto,
    getSelectedPhotosArray,
    replaceAllPhotos,
  } = usePhotoQuery({ initialData: userMedia });

  const selectedPhotos = useMemo(
    () => photoData?.selectedPhotos || new Map(),
    [photoData?.selectedPhotos]
  );
  const postUpdateTask = useCallback(
    async (res) => {
      const humanFaceReviewState = res.data.human_face_review_state;
      setTimeout(() => {
        if (
          humanFaceReviewState === 'NO_HUMAN_FACE' ||
          humanFaceReviewState === 'PARTIAL_HUMAN_FACE' ||
          humanFaceReviewState === 'REJECTED'
        ) {
          client.setQueryData(
            QueryKeyGenerator.InitData(),
            (initData: InitData) => {
              return {
                ...initData,
                isIncognitoEnabled: res.data.is_incognito_enabled,
              };
            }
          );
          client.setQueryData(
            QueryKeyGenerator.SelfUser(),
            (profile: UserProfile) => {
              return {
                ...profile,
                showBadPhotoBlocker: true,
              };
            }
          );
        }
      }, 500);
      client.invalidateQueries({ queryKey: QueryKeyGenerator.PhotoGallery() });
      setIsVerificationFlow(false);
    },
    [client]
  );

  const loadingText = useMemo(() => {
    if (isRearranging) {
      return 'Reordering your photos';
    }
    if (isVerificationFlow) {
      return 'Verification in process..';
    }
    return 'Uploading...';
  }, [isRearranging, isVerificationFlow]);

  const onSubmit = useCallback(
    async ({ isUpdate, originalID }: SubmitProps) => {
      const imagesArray = getSelectedPhotosArray();
      if (imagesArray.length === 0) {
        return;
      }
      const imageMap = imagesArray.map((item) => {
        return {
          mediaType: 'gallery',
          photoUrl: item.cloudinary,
          userMediaId: item.id != null ? item.id : 0,
          publicId: item.publicId,
          externalId: item.externalId,
          externalSource: item.externalSource,
          caption: item.caption || null,
        };
      }) as UserMedia[];
      const updateImageMap = imagesArray.map((item) => {
        const id =
          item.id === null ? 0 : item.id === originalID ? 0 : item.id ?? 0;

        return {
          mediaType: 'gallery',
          photoUrl: item.cloudinary,
          userMediaId: id,
          publicId: item.publicId,
          externalId: item.externalId,
          externalSource: item.externalSource,
          caption: item.caption || null,
        };
      }) as UserMedia[];
      setIsLoading(true);
      const userMedia = isUpdate ? updateImageMap : imageMap;
      const res = await mutateAsync({ userMedia, isOnboarding: false });
      setIsLoading(false);
      await postUpdateTask(res);
    },
    [getSelectedPhotosArray, mutateAsync, postUpdateTask]
  );

  const uploadImageAndUpdate = useCallback(
    async (image: PickerImage) => {
      let uuid = selectedPhoto?.uuid ?? '';
      if (isVerificationFlow) {
        const firstPhoto = getSelectedPhotosArray()[0];
        uuid = firstPhoto.uuid ?? '';
      }
      updatePhoto({
        local: image.path,
        status: 'loading',
        uuid,
      });

      // Upload image to cloudinary.
      try {
        const data = await uploadImageToS3({
          type: 'USER_PIC',
          filePath: image.path,
        });
        if (!data) {
          return;
        }
        updatePhoto({
          local: image.path,
          status: 'success',
          cloudinary: data.url,
          uuid,
          caption: selectedPhoto?.caption,
        });
        onSubmit({ isUpdate: true, originalID: selectedPhoto?.id });
      } catch (error) {
        addPhoto(
          {
            local: '',
            status: 'failure',
            uuid,
          },
          isVerificationFlow
        );
      }
    },
    [
      addPhoto,
      getSelectedPhotosArray,
      isVerificationFlow,
      onSubmit,
      selectedPhoto?.id,
      selectedPhoto?.uuid,
      selectedPhoto?.caption,
      updatePhoto,
    ]
  );

  const updatePhotoFromPicker = useCallback(
    async (image: string, caption?: string) => {
      let uuid = selectedPhoto?.uuid ?? '';
      if (isVerificationFlow) {
        const firstPhoto = getSelectedPhotosArray()[0];
        uuid = firstPhoto.uuid ?? '';
      }
      updatePhoto({
        caption: caption ?? selectedPhoto?.caption,
        local: image,
        status: 'loading',
        uuid,
      });
      // Upload image to cloudinary.
      try {
        const data = await uploadImageToS3({
          type: 'USER_PIC',
          filePath: image,
        });
        if (!data) {
          return;
        }
        updatePhoto({
          caption: caption ?? selectedPhoto?.caption,
          cloudinary: data.url,
          local: image,
          status: 'success',
          uuid: selectedPhoto ? selectedPhoto.uuid : '',
        });
        onSubmit({ isUpdate: true, originalID: selectedPhoto?.id });
      } catch (error) {
        addPhoto(
          {
            local: '',
            status: 'failure',
            uuid: selectedPhoto ? selectedPhoto.uuid : '',
          },
          isVerificationFlow
        );
      }
    },
    [
      addPhoto,
      getSelectedPhotosArray,
      isVerificationFlow,
      onSubmit,
      selectedPhoto,
      updatePhoto,
    ]
  );

  const openCameraPicker = useCallback(
    async ({ isUpdate }) => {
      if (isUpdate) {
        navigation.navigate('CameraCapture', {
          callback: await updatePhotoFromPicker,
        });
      } else {
        navigation.navigate('CameraCapture', {
          callback: (image: string) => {
            navigation.navigate('PhotoCaption', {
              flow: 'camera',
              photos: [
                ...userMedia.map((photo) => ({
                  uri: photo.photoUrl || '',
                  caption: photo.caption || '',
                  userMediaId: photo.userMediaId,
                  uuid: photo.userMediaId.toString(), // Use userMediaId as uuid for existing photos
                })),
                { uri: image, caption: '', uuid: Crypto.randomUUID() }, // New photo gets random uuid
              ],
              selectedIndex: userMedia.length,
              onSave: async (
                updatedPhotos: {
                  uri: string;
                  caption: string;
                  userMediaId?: number;
                  uuid: string;
                }[]
              ) => {
                setIsLoading(true);

                // Separate existing photos from new photos
                const existingPhotoIds = new Set(
                  userMedia.map((p) => p.userMediaId)
                );
                const updatedExistingPhotos = updatedPhotos.filter(
                  (p) => p.userMediaId && existingPhotoIds.has(p.userMediaId)
                );
                const newPhotos = updatedPhotos.filter(
                  (p) => !p.userMediaId || !existingPhotoIds.has(p.userMediaId)
                );

                // Check if order has changed
                const photosArray = getSelectedPhotosArray();
                const originalOrder = photosArray.map((p) => p.id);
                const newOrder = updatedExistingPhotos.map(
                  (p) => p.userMediaId
                );
                const hasOrderChanged =
                  originalOrder.length !== newOrder.length ||
                  !originalOrder.every((id, index) => id === newOrder[index]);

                // Check if any captions have changed
                let hasCaptionChanges = false;
                for (const updatedPhoto of updatedExistingPhotos) {
                  const photoToUpdate = photosArray.find(
                    (p) => p.id === updatedPhoto.userMediaId
                  );
                  if (
                    photoToUpdate &&
                    photoToUpdate.caption !== updatedPhoto.caption
                  ) {
                    hasCaptionChanges = true;
                    break;
                  }
                }

                // Handle reordering if order changed
                if (hasOrderChanged) {
                  // Update local state
                  const reorderedPhotosMap = new Map<string, TransformedData>();
                  updatedExistingPhotos.forEach((up) => {
                    const key = up.uuid;
                    reorderedPhotosMap.set(key, {
                      cloudinary: up.uri,
                      local: up.uri,
                      status: 'success',
                      uuid: key,
                      id: up.userMediaId as number,
                      caption: up.caption,
                    });
                  });
                  replaceAllPhotos(reorderedPhotosMap);
                } else if (hasCaptionChanges) {
                  // Handle caption updates (no reordering)
                  for (const updatedPhoto of updatedExistingPhotos) {
                    const photoToUpdate = photosArray.find(
                      (p) => p.id === updatedPhoto.userMediaId
                    );
                    if (
                      photoToUpdate &&
                      photoToUpdate.caption !== updatedPhoto.caption
                    ) {
                      updatePhoto({
                        ...photoToUpdate,
                        caption: updatedPhoto.caption,
                      });
                    }
                  }
                }

                // Check if there's a new photo to upload
                if (newPhotos.length > 0) {
                  // The new captured image is the one without userMediaId
                  const item = await uploadImageToS3({
                    filePath: newPhotos[0].uri,
                    type: 'USER_PIC',
                  });
                  const uuid = Crypto.randomUUID();
                  const data = {
                    local: item?.url || newPhotos[0].uri,
                    status: 'success',
                    cloudinary: item?.url,
                    uuid,
                    caption: newPhotos[0].caption,
                  } as TransformedData;
                  addPhoto(data, isVerificationFlow);
                  setTimeout(() => {
                    onSubmit({ isUpdate: false });
                  }, 1000);
                } else if (hasCaptionChanges || hasOrderChanged) {
                  setTimeout(() => {
                    onSubmit({ isUpdate: false });
                  }, 500);
                }

                setIsLoading(false);
              },
            });
          },
        });
      }
    },
    [
      addPhoto,
      getSelectedPhotosArray,
      isVerificationFlow,
      navigation,
      onSubmit,
      setIsLoading,
      updatePhoto,
      updatePhotoFromPicker,
      userMedia,
      replaceAllPhotos,
    ]
  );

  const openMediaPicker = useCallback(
    async ({ isUpdate }) => {
      if (isUpdate) {
        navigation.navigate('MediaPicker', {
          isOnboarding: false,
          maxLimit: 1,
          onSelectPhotos: async (photos: string[]) => {
            //store photos for navigation after MediaPicker closes
            pendingPhotosRef.current = { photos, isUpdate: true };
          },
        });
      } else {
        navigation.navigate('MediaPicker', {
          isOnboarding: false,
          maxLimit: MAX_PHOTOS - userMedia.length,
          onSelectPhotos: async (photos: string[]) => {
            //store photos for navigation after MediaPicker closes
            pendingPhotosRef.current = { photos, isUpdate: false };
          },
        });
      }
    },
    [navigation, userMedia.length]
  );

  const saveImageUriAndUpload = useCallback(
    async (image: PickerImage) => {
      const uuid = Crypto.randomUUID();
      addPhoto(
        {
          local: image.path,
          status: 'loading',
          uuid,
        },
        isVerificationFlow
      );
      // Upload image to cloudinary.
      try {
        const data = await uploadImageToS3({
          type: 'USER_PIC',
          filePath: image.path,
        });

        if (!data) return;
        addPhoto(
          {
            local: image.path,
            status: 'success',
            cloudinary: data.url,
            uuid,
            caption: 'Just enjoying this moment and letting it be simple', //TODO: remove this
          },
          isVerificationFlow
        );
        onSubmit({ isUpdate: false });
      } catch (error) {
        addPhoto({ local: '', status: 'failure', uuid }, isVerificationFlow);
      }
    },
    [addPhoto, isVerificationFlow, onSubmit]
  );

  const triggerUpload = useCallback(
    async (profilePic: PickerImage) => {
      if (operation === 'ADD') {
        await saveImageUriAndUpload(profilePic);
      } else {
        await uploadImageAndUpdate(profilePic);
      }
    },
    [operation, saveImageUriAndUpload, uploadImageAndUpdate]
  );

  const navigateToAiFlow = useCallback(
    async (showSuccess: boolean) => {
      if (
        userData?.poseChallengeLog.url &&
        userData?.poseChallengeLog.url.length > 0 &&
        userData?.verificationState === 'VERIFIED'
      ) {
        const cachedReferencePhoto = await getCachedReferencePhoto();
        if (cachedReferencePhoto.length > 0) {
          const { status, accessPrivileges } =
            await MediaLibrary.getPermissionsAsync(false, ['photo']);
          if (status !== 'granted' || accessPrivileges !== 'all') {
            navigate('FullGalleryAccess', {
              referenceImage: cachedReferencePhoto,
              openMediaPicker,
              isOnboarding: false,
              maxLimit: MAX_PHOTOS - (selectedPhotos.size ?? 0),
            });
          } else {
            navigate('ScanPhotos', {
              referenceImage: cachedReferencePhoto,
              maxLimit: MAX_PHOTOS - (selectedPhotos.size ?? 0),
              openMediaPicker: openMediaPicker,
              isOnboarding: false,
              userPhotoType: 'saved_photos',
            });
          }
        } else {
          navigate('AiPhotoPickerInstructions', {
            maxLimit: MAX_PHOTOS - userMedia.length,
            openMediaPicker: openMediaPicker,
            showSuccess,
          });
        }
      } else {
        navigate('AiPhotoPickerInstructions', {
          maxLimit: MAX_PHOTOS - userMedia.length,
          openMediaPicker: openMediaPicker,
          showSuccess,
        });
      }
    },
    [
      openMediaPicker,
      selectedPhotos.size,
      userData?.poseChallengeLog.url,
      userData?.verificationState,
      userMedia.length,
    ]
  );

  const onSuccessAIPlans = useCallback(
    (type: string, label: string, didBuyAnything?: boolean) => {
      if (didBuyAnything && type === 'AI_PROFILE_ASSISTANT') {
        setTimeout(() => {
          navigateToAiFlow(true);
        }, 500);
      }
    },
    [navigateToAiFlow]
  );

  const onAiPhotoPress = useCallback(
    async (from: 'nudge' | 'bs') => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfilePictures,
        eventName: 'AI Photo Selector',
        properties: {
          is_ai_for_profile_purchased: isAiProfileLifetime,
          is_profile_verified: userData?.verificationState === 'VERIFIED',
          onboarding_mode: userData?.onboardingMode,
        },
      });
      if (operation === 'UPDATE' && selectedPhoto?.uuid) {
        primitiveStorage.set(
          MetaInfoStorageKeys.UpdateImageData,
          selectedPhoto?.uuid
        );
      } else {
        primitiveStorage.delete(MetaInfoStorageKeys.UpdateImageData);
      }
      optionsBottomSheetRef.current?.dismiss();
      if (isAiProfileLifetime) {
        navigateToAiFlow(false);
      } else {
        navigation.navigate('Monetization', {
          screen: 'AIPlansScreen',
          params: {
            groupType: 'AI_PROFILE_ASSISTANT',
            isSwipeable: false,
            source: from === 'bs' ? 'Photo Selection BS' : 'Edit profile',
            onSuccess: onSuccessAIPlans,
          },
        });
      }
    },
    [
      isAiProfileLifetime,
      userData?.verificationState,
      userData?.onboardingMode,
      operation,
      selectedPhoto?.uuid,
      navigateToAiFlow,
      navigation,
      onSuccessAIPlans,
    ]
  );

  const galleryPress = useCallback(async () => {
    if (isLoading) return;
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Gallery Button',
      properties: {
        is_ai_for_profile_purchased: isAiProfileLifetime,
        is_profile_verified: userData?.verificationState === 'VERIFIED',
        onboarding_mode: userData?.onboardingMode,
      },
    });
    if (configData?.isCustomMediaPickerEnabled) {
      openMediaPicker({ isUpdate: operation === 'UPDATE' ? true : false });
    } else {
      try {
        const profilePic = await getProfilePicFromGallery({});
        if (!profilePic) {
          return;
        }
        optionsBottomSheetRef.current?.dismiss();

        await triggerUpload(profilePic);
      } catch (error) {
        Logger.error({
          error: new Error('Failed to obtain profile pic'),
        });
      }
    }
    optionsBottomSheetRef.current?.dismiss();
  }, [
    isLoading,
    isAiProfileLifetime,
    userData?.verificationState,
    userData?.onboardingMode,
    configData?.isCustomMediaPickerEnabled,
    openMediaPicker,
    operation,
    triggerUpload,
  ]);

  const cameraPress: () => void = async () => {
    if (isLoading) return;
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Camera Button',
      properties: {
        is_ai_for_profile_purchased: isAiProfileLifetime,
        is_profile_verified: userData?.verificationState === 'VERIFIED',
        onboarding_mode: userData?.onboardingMode,
      },
    });
    if (hasPermission) {
      try {
        openCameraPicker({ isUpdate: operation === 'UPDATE' });
        optionsBottomSheetRef.current?.dismiss();
      } catch (error) {
        Logger.error({
          error: new Error('Failed to obtain profile pic'),
        });
      }
    } else {
      const status = await requestPermission();
      if (!status) {
        Alert.alert(
          'This feature requires camera access',
          'In phone settings, tap Schmooze and turn on camera',
          [
            {
              text: 'Not now',
            },
            {
              text: 'Open Settings',
              onPress: () => {
                Linking.openSettings();
              },
            },
          ]
        );
      } else {
        try {
          openCameraPicker({ isUpdate: operation === 'UPDATE' });
          optionsBottomSheetRef.current?.dismiss();
        } catch (error) {
          Logger.error({
            error: new Error('Failed to obtain profile pic'),
          });
        }
      }
    }
  };

  useImperativeHandle(ref, () => ({
    onAddPhotos: (flow: 'normal' | 'verification') => onPressPlusButton(flow),
  }));
  const addInstagramPhotos = async (list: InstagramMediaItem[]) => {
    const idMap = {} as Map<string, string>;
    addMultiplePhotos(
      list.map((item) => {
        const uuid = Crypto.randomUUID();
        idMap[item.id] = uuid;
        return {
          local: item.media_url,
          status: 'loading',
          cloudinary: item.media_url,
          externalId: item.id,
          externalSource: 'INSTAGRAM',
          uuid,
        };
      }),
      isVerificationFlow
    );
    const requests = list.map((item) => {
      return uploadInstagramImageToCloudinary({
        item,
      });
    });

    const results = await Promise.all(requests);
    const data = results.map((item) => {
      return {
        local: item?.url,
        status: 'success',
        cloudinary: item?.url,
        externalId: item?.item.id,
        externalSource: 'INSTAGRAM',
        publicId: item?.publicId,
        uuid: idMap[item?.item.id ?? ''],
      } as TransformedData;
    });

    addMultiplePhotos(data, isVerificationFlow);

    setTimeout(() => {
      onSubmit({ isUpdate: false });
    }, 1000);
  };

  const onPressPlusButton = useCallback(
    (flow: 'normal' | 'verification') => {
      optionsBottomSheetRef.current?.present();
      if (flow === 'verification') {
        setIsVerificationFlow(true);
        const photos = getSelectedPhotosArray();
        if (photos.length > 4) {
          setOperation('UPDATE');
        } else {
          setOperation('ADD');
        }
      } else {
        setOperation('ADD');
      }
      // Scroll to the last photo index
      const photos = getSelectedPhotosArray();
      if (photos.length > 0) {
        const lastIndex = photos.length;
        onCardPress(lastIndex);
      }
    },
    [getSelectedPhotosArray, onCardPress]
  );

  const onPressEditButton = useCallback(
    (data) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfilePictures,
        eventName: 'Change Button',
        properties: {
          onboarding_mode: userData?.onboardingMode,
        },
      });
      setSelectedPhoto(data);
      setOperation('UPDATE');
      const photos = getSelectedPhotosArray();

      // Find the index of the clicked photo and scroll to it
      const photoIndex = photos.findIndex((photo) => photo.uuid === data.uuid);
      if (photoIndex !== -1) {
        onCardPress(photoIndex);
      }

      setTimeout(() => {
        const isFirstPhoto = photos[0]?.id === data?.id;
        setShowRemove(!isFirstPhoto);
        setCaptionState((data?.caption ?? '').length > 0 ? 'UPDATE' : 'ADD');
        menuSheetRef.current?.present();
      }, 0);
    },
    [getSelectedPhotosArray, userData?.onboardingMode, onCardPress]
  );

  const updatePhotoCTA = () => {
    menuSheetRef.current?.dismiss();
    setOperation('UPDATE');
    optionsBottomSheetRef.current?.present();
  };

  const captionCTA = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Edit Caption',
      properties: {
        is_ai_for_profile_purchased: isAiProfileLifetime,
        is_profile_verified: userData?.verificationState === 'VERIFIED',
        onboarding_mode: userData?.onboardingMode,
        // is_ai_for_profile_used (yes / no)"
      },
    });

    menuSheetRef.current?.dismiss();

    // Get all photos with their internal IDs for tracking
    const photosArray = Array.from(selectedPhotos.values());
    const allPhotos = photosArray.map((photo) => ({
      uri: photo.local ?? photo.cloudinary ?? '',
      caption: photo.caption ?? '',
      userMediaId: photo.id,
      uuid: photo.uuid,
    }));

    const selectedPhotoIndex = photosArray.findIndex(
      (photo) => photo.uuid === selectedPhoto?.uuid
    );

    navigation.navigate('PhotoCaption', {
      flow: 'gallery',
      photos: allPhotos,
      selectedIndex: selectedPhotoIndex >= 0 ? selectedPhotoIndex : 0,
      onSave: async (
        updatedPhotos: {
          uri: string;
          caption: string;
          userMediaId?: number;
          uuid: string;
        }[]
      ) => {
        setIsLoading(true);

        const currentPhotos = getSelectedPhotosArray();
        const originalOrder = currentPhotos.map((p) => p.id);
        const newOrder = updatedPhotos
          .map((p) => p.userMediaId)
          .filter((id): id is number => id !== undefined);

        const hasOrderChanged =
          originalOrder.length !== newOrder.length ||
          !originalOrder.every((id, index) => id === newOrder[index]);

        let hasCaptionChanges = false;
        for (const updatedPhoto of updatedPhotos) {
          if (!updatedPhoto.userMediaId) continue;
          const photoToUpdate = currentPhotos.find(
            (p) => p.id === updatedPhoto.userMediaId
          );
          if (photoToUpdate && photoToUpdate.caption !== updatedPhoto.caption) {
            hasCaptionChanges = true;
            break;
          }
        }

        if (hasOrderChanged) {
          const reorderedPhotosMap = new Map<string, TransformedData>();
          updatedPhotos.forEach((up) => {
            if (!up.uuid) return;
            reorderedPhotosMap.set(up.uuid, {
              cloudinary: up.uri,
              local: up.uri,
              status: 'success',
              uuid: up.uuid,
              id: up.userMediaId as number,
              caption: up.caption,
            });
          });
          replaceAllPhotos(reorderedPhotosMap);
        } else if (hasCaptionChanges) {
          for (const updatedPhoto of updatedPhotos) {
            if (!updatedPhoto.userMediaId) continue;
            const photoToUpdate = currentPhotos.find(
              (p) => p.id === updatedPhoto.userMediaId
            );
            if (
              photoToUpdate &&
              photoToUpdate.caption !== updatedPhoto.caption
            ) {
              updatePhoto({
                ...photoToUpdate,
                caption: updatedPhoto.caption,
              });
            }
          }
        }

        if (hasCaptionChanges || hasOrderChanged) {
          setTimeout(() => {
            onSubmit({ isUpdate: true, originalID: selectedPhoto?.id });
          }, 100);
        } else {
          setIsLoading(false);
        }
      },
    });
  };

  const previewCTA = () => {
    menuSheetRef.current?.dismiss();
    setPreviewVisible(true);
  };

  const removePhotoCTA = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Remove Button',
      properties: {
        onboarding_mode: userData?.onboardingMode,
      },
    });
    removePhoto(selectedPhoto?.uuid ?? '');
    menuSheetRef.current?.dismiss();
    setTimeout(() => {
      onSubmit({ isUpdate: false });
    }, 1000);
  };

  const presentUnclearPhotoSheet = useCallback(
    (uri: string, flow: 'verification' | 'non-human') => {
      setUnclearPhotoUri(uri);
      setUnclearPhotoFlow(flow);
      unclearPhotoRef.current?.present();
    },
    []
  );
  const dismissUnclearPhotoSheet = useCallback(() => {
    unclearPhotoRef.current?.dismiss();
  }, []);

  const shuffleImages = useCallback(
    async (newPositions: Positions) => {
      setIsRearranging(true);
      if (!userAppConfig?.hasRearrangedPhotos) {
        initMutation({ hasRearrangedPhotos: true });
      }
      const updatedUserMedia = Object.keys(newPositions)
        .filter((key) => !key.includes('placeholder-'))
        .sort((a, b) => newPositions[a] - newPositions[b])
        .map((key) =>
          userMedia.find((item) => item.userMediaId === parseInt(key))
        )
        .filter((item): item is UserMedia => !!item);

      const res = await mutateAsync({
        userMedia: updatedUserMedia.map((item) => ({
          ...item,
          caption: item.caption || null,
        })),
        isOnboarding: false,
      });
      setIsRearranging(false);
      postUpdateTask(res);
    },
    [
      initMutation,
      mutateAsync,
      postUpdateTask,
      userAppConfig?.hasRearrangedPhotos,
      userMedia,
    ]
  );

  const debouncedShuffle = debounce('rearrange-media', shuffleImages, 1500);

  const renderedTiles = useMemo(
    () =>
      Array.from(selectedPhotos.values()).map((photoData, index) => (
        <Pressable
          key={photoData.uuid}
          style={styles.carouselCardWrapper}
          onPress={() => onPressEditButton(photoData)}
        >
          <FastImage
            resizeMode="cover"
            style={styles.imageWrap}
            source={{
              uri: photoData.local ?? photoData.cloudinary,
              cache: 'web',
            }}
          />
          <CaptionView
            caption={photoData.caption}
            onPress={() => onPressEditButton(photoData)}
          />
          <Show when={index === 0 && !isLoading}>
            <View style={styles.mainTag}>
              <MainPhotoTag />
            </View>
          </Show>
        </Pressable>
      )),
    [isLoading, onPressEditButton, selectedPhotos]
  );

  const emptyCardsCount = Math.max(0, MAX_PHOTOS - selectedPhotos.size);
  const emptyCards = useMemo(
    () =>
      Array.from({ length: emptyCardsCount }, (_, index) => {
        return (
          <Pressable
            key={`empty-card-${index}`}
            style={styles.carouselAddCardWrapper}
            onPress={() => onPressPlusButton('normal')}
          >
            <TopNavIconButton
              hideBorder
              withBackground
              colorScheme="blue"
              icon={<PlusIcon color={colors.common.white} size={12} />}
              size="sm"
              onPress={() => onPressPlusButton('normal')}
            />
            {aiProfileAssistantAvailable ? (
              <CaptionView isEmpty onPress={() => onAiPhotoPress('nudge')} />
            ) : null}
          </Pressable>
        );
      }),
    [
      aiProfileAssistantAvailable,
      emptyCardsCount,
      onAiPhotoPress,
      onPressPlusButton,
    ]
  );

  const renderedCards: ReactNode[] = useMemo(
    () => [...renderedTiles, ...emptyCards],
    [emptyCards, renderedTiles]
  );

  const snapOffsets = useMemo(() => {
    return (renderedCards ?? []).map((_, index) => {
      const centerOffset =
        index * (ITEM_WIDTH + ITEM_GAP) + 20 - (screenWidth - ITEM_WIDTH) / 2;
      return Math.max(0, centerOffset);
    });
  }, [renderedCards]);

  const renderPhotoCards = ({ item: index }) => {
    return (
      <View style={index === MAX_PHOTOS - 1 ? { marginRight: 8 } : null}>
        {renderedCards[index]}
      </View>
    );
  };

  //navigate to PhotoCaption when MediaPicker returns with photos
  useFocusEffect(
    useCallback(() => {
      if (pendingPhotosRef.current) {
        const { photos, isUpdate } = pendingPhotosRef.current;
        pendingPhotosRef.current = null;

        //setTimeout to ensure navigation happens after screen is fully focused
        setTimeout(() => {
          if (isUpdate) {
            navigation.navigate('PhotoCaption', {
              flow: 'gallery',
              photos: photos.map((uri) => ({
                uri,
                caption: selectedPhoto?.caption ?? '',
                uuid: selectedPhoto?.uuid ?? Crypto.randomUUID(),
                userMediaId: selectedPhoto?.id,
              })),
              selectedIndex: 0,
              onSave: async (
                updatedPhotos: {
                  uri: string;
                  caption: string;
                  uuid: string;
                  userMediaId?: number;
                }[]
              ) => {
                setIsLoading(true);
                const image = updatedPhotos[0].uri;
                const caption = updatedPhotos[0].caption;
                await updatePhotoFromPicker(image, caption);
                setIsLoading(false);
              },
            });
          } else {
            // Get existing photos for new photo flow
            const existingPhotos = userMedia.map((photo) => ({
              uri: photo.photoUrl || '',
              caption: photo.caption || '',
              userMediaId: photo.userMediaId,
              uuid: photo.userMediaId.toString(),
            }));

            navigation.navigate('PhotoCaption', {
              flow: 'gallery',
              photos: [
                ...existingPhotos,
                ...photos.map((uri) => ({
                  uri,
                  caption: '',
                  uuid: Crypto.randomUUID(),
                })), // New photos at the end
              ],
              selectedIndex: existingPhotos.length,
              onSave: async (
                updatedPhotos: {
                  uri: string;
                  caption: string;
                  userMediaId?: number;
                  uuid: string;
                }[]
              ) => {
                setIsLoading(true);

                // Separate existing photos from new photos
                const existingPhotoIds = new Set(
                  existingPhotos.map((p) => p.userMediaId)
                );
                const updatedExistingPhotos = updatedPhotos.filter(
                  (p) => p.userMediaId && existingPhotoIds.has(p.userMediaId)
                );
                const newPhotos = updatedPhotos.filter(
                  (p) => !p.userMediaId || !existingPhotoIds.has(p.userMediaId)
                );

                // Check if order has changed
                const photosArray = getSelectedPhotosArray();
                const originalOrder = photosArray.map((p) => p.id);
                const newOrder = updatedExistingPhotos.map(
                  (p) => p.userMediaId
                );
                const hasOrderChanged =
                  originalOrder.length !== newOrder.length ||
                  !originalOrder.every((id, index) => id === newOrder[index]);

                // Check if any captions have changed
                let hasCaptionChanges = false;
                for (const updatedPhoto of updatedExistingPhotos) {
                  if (!updatedPhoto.userMediaId) continue;
                  const photoToUpdate = photosArray.find(
                    (p) => p.id === updatedPhoto.userMediaId
                  );
                  if (
                    photoToUpdate &&
                    photoToUpdate.caption !== updatedPhoto.caption
                  ) {
                    hasCaptionChanges = true;
                    break;
                  }
                }

                // Handle reordering if order changed
                if (hasOrderChanged) {
                  // Update local state with reordered photos
                  const reorderedPhotosMap = new Map<string, TransformedData>();
                  updatedExistingPhotos.forEach((up) => {
                    const key = up.uuid;
                    reorderedPhotosMap.set(key, {
                      cloudinary: up.uri,
                      local: up.uri,
                      status: 'success',
                      uuid: key,
                      id: up.userMediaId as number,
                      caption: up.caption,
                    });
                  });
                  replaceAllPhotos(reorderedPhotosMap);
                }

                // Handle caption updates if captions changed (and order didn't change)
                if (hasCaptionChanges && !hasOrderChanged) {
                  for (const updatedPhoto of updatedExistingPhotos) {
                    if (!updatedPhoto.userMediaId) continue;

                    const photoToUpdate = photosArray.find(
                      (p) => p.id === updatedPhoto.userMediaId
                    );
                    if (
                      photoToUpdate &&
                      photoToUpdate.caption !== updatedPhoto.caption
                    ) {
                      updatePhoto({
                        ...photoToUpdate,
                        caption: updatedPhoto.caption,
                      });
                    }
                  }
                }

                // Check if there are new photos to upload
                if (newPhotos.length > 0) {
                  const idMap: Map<string, string> = new Map();
                  addMultiplePhotos(
                    newPhotos.map((item) => {
                      const uuid = Crypto.randomUUID();
                      idMap.set(item.uri, uuid);
                      return {
                        local: item.uri,
                        status: 'loading',
                        cloudinary: '',
                        uuid,
                      };
                    }),
                    isVerificationFlow
                  );

                  // Upload only new photos to S3
                  const requests = newPhotos.map((item) => {
                    return uploadImageToS3({
                      filePath: item.uri,
                      type: 'USER_PIC',
                    });
                  });

                  const results = await Promise.all(requests);
                  const data = results.map((item, index) => {
                    const uri = newPhotos[index].uri;
                    const uuid = idMap.get(item?.filePath ?? uri) ?? '';
                    return {
                      local: item?.url || uri,
                      status: 'success',
                      cloudinary: item?.url,
                      uuid,
                      caption: newPhotos[index].caption,
                    } as TransformedData;
                  });

                  addMultiplePhotos(data, isVerificationFlow);

                  setTimeout(() => {
                    onSubmit({ isUpdate: false });
                  }, 1000);
                } else if (hasCaptionChanges) {
                  // No new photos, but captions were updated
                  // Call API to update captions only
                  setTimeout(() => {
                    onSubmit({ isUpdate: false });
                  }, 500);
                }

                setIsLoading(false);
              },
            });
          }
        }, 100);
      }
    }, [
      navigation,
      selectedPhoto?.caption,
      selectedPhoto?.id,
      selectedPhoto?.uuid,
      updatePhotoFromPicker,
      userMedia,
      getSelectedPhotosArray,
      replaceAllPhotos,
      updatePhoto,
      addMultiplePhotos,
      isVerificationFlow,
      onSubmit,
    ])
  );

  return (
    <View>
      <View style={styles.contentWrapper}>
        <View style={styles.titleHeaderWrapper}>
          <StyledText style={styles.heading} variant="h3">
            Add your photos
          </StyledText>
          <StyledText style={styles.subHeading} variant="b2-m">
            Hold and drag to reorder the photos
          </StyledText>
        </View>
        <UserMediaGrid
          isLoading={isLoading || isRearranging}
          presentUnclearPhotoSheet={presentUnclearPhotoSheet}
          selectedPhotos={selectedPhotos}
          updatePhoto={onPressEditButton}
          onShuffleImages={debouncedShuffle}
          onPressPlusBotton={() => {
            if (Platform.OS == 'android') {
              onPressPlusButton('normal');
              optionsBottomSheetRef.current?.present();
            } else {
              onPressPlusButton('normal');
            }
          }}
        />
        <FlatList
          ref={flatListRef}
          horizontal
          contentContainerStyle={styles.listContent}
          data={renderedCards?.map((_, index) => index) ?? []}
          decelerationRate="fast"
          renderItem={renderPhotoCards}
          showsHorizontalScrollIndicator={false}
          snapToAlignment="center"
          snapToOffsets={snapOffsets}
          getItemLayout={(data, index) => ({
            index,
            length: ITEM_WIDTH + ITEM_GAP,
            offset: (ITEM_WIDTH + ITEM_GAP) * index,
          })}
        />
      </View>
      <BottomSheet ref={optionsBottomSheetRef}>
        <UploadingOptionsModal
          showAiPhotoOption={
            aiProfileAssistantAvailable && userMedia.length > 0 ? true : false
          }
          onAiPhotoPress={() => onAiPhotoPress('bs')}
          onCameraPress={cameraPress}
          onGalleryPress={galleryPress}
        />
      </BottomSheet>
      <BottomModal ref={menuSheetRef}>
        <PhotoMenuSheet
          captionCTA={captionCTA}
          captionState={captionState}
          previewCTA={previewCTA}
          removeCTA={removePhotoCTA}
          showRemove={showRemove}
          updateCTA={updatePhotoCTA}
        />
      </BottomModal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading || isRearranging}
      >
        <LoadingModal text={loadingText} />
      </Modal>
      <Modal
        transparent
        animationType="fade"
        visible={invalidPhotoModalVisible}
      >
        <InvalidPhotoModal
          photoUri={selectedPhoto?.local as string}
          onClose={() => setInvalidPhotoModalVisible(false)}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={previewVisible}
      >
        <View style={styles.previewWrap}>
          <Pressable
            style={styles.blackBg}
            onPress={() => setPreviewVisible(false)}
          />
          <ZoomableImage
            style={styles.previewImage}
            uri={selectedPhoto?.local ?? selectedPhoto?.cloudinary ?? ''}
          />
        </View>
      </Modal>
      <Modal visible={isVisible}>
        <InstagramPhotosScreen
          isOnboarding={false}
          maxLimit={MAX_PHOTOS - userMedia.length}
          onClose={() => {
            setIsVisible(false);
          }}
          onPressSelect={(items) => {
            addInstagramPhotos(items);
            setIsVisible(false);
            optionsBottomSheetRef.current?.dismiss();
          }}
        />
      </Modal>
      <BottomModal
        ref={unclearPhotoRef}
        onDismiss={() => {
          setUnclearPhotoUri('');
          setUnclearPhotoFlow('non-human');
        }}
      >
        <ClearPhotoSheet
          dismissUnclearPhotoSheet={dismissUnclearPhotoSheet}
          flow={unclearPhotoFlow}
          unclearPhotoUri={unclearPhotoUri}
        />
      </BottomModal>
    </View>
  );
});

export default PhotoGallery;
