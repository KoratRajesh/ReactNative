import * as Crypto from 'expo-crypto';
import * as MediaLibrary from 'expo-media-library';

import { AddPhotoRef, Props, SubmitProps } from './types';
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
import { AnalyticsManager, EventEnum } from '@managers';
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
  CaptionView,
  ClearPhotoSheet,
  InvalidPhotoModal,
  PhotoMenuSheet,
  UserMediaGrid,
} from './components';
import {
  CompositeNavigationProp,
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native';
import { InitData, UserMedia, UserProfile } from '@types';
import {
  InstagramMediaItem,
  useAiProfileFeatureStatus,
  useAiProfileVisibilityBits,
  useFetchInitData,
  useInitDataMutation,
  useInstagramTokenQuery,
  useUserDetailsQuery,
  useUserMediaMutation,
} from '@hooks';
import {
  Logger,
  QueryKeyGenerator,
  debounce,
  getProfilePicFromGallery,
} from '@utils';
import {
  MainPhotoTag,
  UploadingOptionsModal,
} from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/components';
import {
  MetaInfoStorageKeys,
  StorageKeys,
  asyncStorage,
  primitiveStorage,
} from '@storage';
import {
  PhotoPendingAction,
  UserProfileScreenStackParamList,
} from '../../../../../types';
import {
  ReactNode,
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { uploadImageToS3, uploadInstagramImageToCloudinary } from '@api';
import { SaveFormat, manipulateAsync } from 'expo-image-manipulator';

import FastImage from '@d11/react-native-fast-image';
import { InstagramPhotosScreen } from '@navigation/flows/Onboarding/screens';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Image as PickerImage } from 'react-native-image-crop-picker';
import { Positions } from '@components/shared/SortableList/config';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import type { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';
import { ZoomableImage } from '@navigation/flows/PostOnboarding/screens/MediaPreviews/components/PhotoDump/PhotoDump';
import { colors } from '@foundation';
import { navigate } from '@navigation/NavigationService';
import { styles } from './styles';
import { useCameraPermission } from 'react-native-vision-camera';
import usePhotoQuery from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/hooks/useSelectedGalleryPhotos/usePhotosQuery';
import { useQueryClient } from '@providers';

type NavigationProp = CompositeNavigationProp<
  NativeStackNavigationProp<PostOnboardingFlowStackParamList>,
  NativeStackNavigationProp<UserProfileScreenStackParamList>
>;

const MAX_PHOTOS = 6;
const { width: screenWidth } = Dimensions.get('window');
const ITEM_WIDTH = 203;
const ITEM_GAP = 17;

const PhotoGallery = forwardRef<AddPhotoRef, Props>((props: Props, ref) => {
  const hideHeader = props.hideHeader ?? false;
  const isProfileCompletionFlow = props.flow === 'profile-completion';
  const navigation = useNavigation<NavigationProp>();
  const { mutateAsync } = useUserMediaMutation({});
  const pendingActionHandledRef = useRef<PhotoPendingAction | null>(null);

  const isFromForceVerification = props.isFromForceVerification ?? false;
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
  const [shouldAddPhotoAfterLoad, setShouldAddPhotoAfterLoad] = useState(false);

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
      showBadPhotoBlocker: data.showBadPhotoBlocker,
      profileCompletionPercentage: data.profileCompletionPercentage,
    }),
  });
  const getCachedReferencePhoto = async () => {
    const cachedReferencePhoto =
      (await asyncStorage.getItem(StorageKeys.CachedReferenceImagePath)) || '';
    return cachedReferencePhoto;
  };

  const { hasPermission, requestPermission } = useCameraPermission();

  const isRejectedFlow = useMemo(() => {
    return (
      userData?.showBadPhotoBlocker ||
      ['REJECTED', 'NO_HUMAN_FACE', 'PARTIAL_HUMAN_FACE'].includes(
        userMedia[0]?.humanFaceReviewState
      )
    );
  }, [userData?.showBadPhotoBlocker, userMedia]);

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
    flow: 'gallery' | 'camera' | 'ai_photo_picker';
  } | null>(null);

  const onCardPress = useCallback((index: number) => {
    const targetIndex = index >= MAX_PHOTOS ? MAX_PHOTOS - 1 : index;
    flatListRef.current?.scrollToIndex({
      index: targetIndex,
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
    async ({ isUpdate }: { isUpdate: boolean }) => {
      navigation.navigate('CameraCapture', {
        compress: 0.9,
        callback: (image: string) => {
          pendingPhotosRef.current = {
            photos: [image],
            isUpdate,
            flow: 'camera',
          };
        },
      });
    },
    [navigation]
  );

  const openMediaPicker = useCallback(
    async ({ isUpdate }: { isUpdate: boolean }) => {
      navigation.navigate('MediaPicker', {
        isOnboarding: false,
        maxLimit: isUpdate ? 1 : MAX_PHOTOS - userMedia.length,
        onSelectPhotos: async (photos: string[]) => {
          //store photos for navigation after MediaPicker closes
          pendingPhotosRef.current = {
            photos,
            isUpdate,
            flow: 'gallery',
          };
        },
      });
    },
    [navigation, userMedia.length]
  );

  const handleOnSaveUpdate = useCallback(
    async (
      updatedPhotos: {
        uri: string;
        caption: string;
        uuid: string;
        userMediaId?: number;
      }[],
      options?: { openAddImage?: boolean },
      flow?: 'gallery' | 'camera' | 'ai_photo_picker',
      pendingSelectedPhoto?: { uuid: string; id?: number; caption?: string }
    ) => {
      if (!isProfileCompletionFlow) {
        navigation.navigate('ProfileCompletion', {
          field: 'photos',
          pendingAction: {
            isUpdate: true,
            photos: updatedPhotos,
            options,
            flow,
            selectedPhoto: pendingSelectedPhoto || selectedPhoto,
          },
        });
        return;
      }
      setIsLoading(true);
      const image = updatedPhotos[0].uri;
      const caption = updatedPhotos[0].caption;
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfilePictures,
        eventName: 'Caption Saved',
        properties: {
          flow,
          is_ai_for_profile_purchased: isAiProfileLifetime,
          is_profile_verified: userData?.verificationState === 'VERIFIED',
          onboarding_mode: userData?.onboardingMode,
          state: captionState === 'ADD' ? 'add' : 'edit',
        },
      });

      // If we have a pending selected photo, we need to temporarily set it or pass it to updatePhotoFromPicker
      const effectiveSelectedPhoto = pendingSelectedPhoto || selectedPhoto;

      try {
        let uuid = effectiveSelectedPhoto?.uuid ?? '';
        if (isVerificationFlow) {
          const firstPhoto = getSelectedPhotosArray()[0];
          uuid = firstPhoto.uuid ?? '';
        }
        updatePhoto({
          caption: caption ?? effectiveSelectedPhoto?.caption,
          local: image,
          status: 'loading',
          uuid,
        });

        const data = await uploadImageToS3({
          type: 'USER_PIC',
          filePath: image,
        });
        if (!data) return;

        updatePhoto({
          caption: caption ?? effectiveSelectedPhoto?.caption,
          cloudinary: data.url,
          local: image,
          status: 'success',
          uuid: effectiveSelectedPhoto ? effectiveSelectedPhoto.uuid : '',
        });
        await onSubmit({
          isUpdate: true,
          originalID: effectiveSelectedPhoto?.id,
        });
      } finally {
        setIsLoading(false);
        if (options?.openAddImage) {
          setShouldAddPhotoAfterLoad(true);
        }
      }
    },
    [
      captionState,
      isAiProfileLifetime,
      isProfileCompletionFlow,
      navigation,
      userData?.onboardingMode,
      userData?.verificationState,
      selectedPhoto,
      isVerificationFlow,
      getSelectedPhotosArray,
      updatePhoto,
      onSubmit,
    ]
  );
  const {
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible,
  } = useAiProfileVisibilityBits();
  const handleOnSaveAdd = useCallback(
    async (
      updatedPhotos: {
        uri: string;
        caption: string;
        userMediaId?: number;
        uuid: string;
      }[],
      options?: { openAddImage?: boolean },
      flow?: 'gallery' | 'camera' | 'ai_photo_picker'
    ) => {
      if (!isProfileCompletionFlow) {
        navigation.navigate('ProfileCompletion', {
          field: 'photos',
          pendingAction: {
            isUpdate: false,
            photos: updatedPhotos,
            options,
            flow,
          },
        });
        return;
      }

      setIsLoading(true);
      try {
        const existingPhotos = userMedia.map((photo) => ({
          uri: photo.photoUrl || '',
          caption: photo.caption || '',
          userMediaId: photo.userMediaId,
          uuid: `${photo.userMediaId}`,
        }));

        const existingPhotoIds = new Set(
          existingPhotos.map((p) => p.userMediaId)
        );
        const updatedExistingPhotos = updatedPhotos.filter(
          (p) => p.userMediaId && existingPhotoIds.has(p.userMediaId)
        );
        const newPhotos = updatedPhotos.filter(
          (p) => !p.userMediaId || !existingPhotoIds.has(p.userMediaId)
        );

        const photosArray = getSelectedPhotosArray();
        const originalOrder = photosArray.map((p) => p.id);
        const newOrder = updatedExistingPhotos.map((p) => p.userMediaId);
        const hasOrderChanged =
          originalOrder.length !== newOrder.length ||
          !originalOrder.every((id, index) => id === newOrder[index]);

        let hasCaptionChanges = false;
        for (const updatedPhoto of updatedExistingPhotos) {
          if (!updatedPhoto.userMediaId) continue;
          const photoToUpdate = photosArray.find(
            (p) => p.id === updatedPhoto.userMediaId
          );
          if (
            photoToUpdate &&
            (photoToUpdate.caption || '').trim() !==
              (updatedPhoto.caption || '').trim()
          ) {
            hasCaptionChanges = true;
            break;
          }
        }

        if (newPhotos.length === 0 && !hasCaptionChanges && !hasOrderChanged) {
          return;
        }

        AnalyticsManager.logEvent({
          eventType: EventEnum.EditProfilePictures,
          eventName: 'Caption Saved',
          properties: {
            flow,
            is_ai_for_profile_purchased: isAiProfileLifetime,
            is_profile_verified: userData?.verificationState === 'VERIFIED',
            onboarding_mode: userData?.onboardingMode,
            state: captionState === 'ADD' ? 'add' : 'edit',
          },
        });

        if (hasOrderChanged) {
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

        if (hasCaptionChanges && !hasOrderChanged) {
          for (const updatedPhoto of updatedExistingPhotos) {
            if (!updatedPhoto.userMediaId) continue;
            const photoToUpdate = photosArray.find(
              (p) => p.id === updatedPhoto.userMediaId
            );
            if (
              photoToUpdate &&
              (photoToUpdate.caption || '').trim() !==
                (updatedPhoto.caption || '').trim()
            ) {
              updatePhoto({
                ...photoToUpdate,
                caption: updatedPhoto.caption,
              });
            }
          }
        }

        if (newPhotos.length > 0) {
          for (const photo of newPhotos) {
            const item = await uploadImageToS3({
              filePath: photo.uri,
              type: 'USER_PIC',
            });
            const uuid = photo.uuid || Crypto.randomUUID();
            const data = {
              local: item?.url || photo.uri,
              status: 'success',
              cloudinary: item?.url,
              uuid,
              caption: photo.caption,
            } as TransformedData;
            addPhoto(data, isVerificationFlow);
          }
          await onSubmit({ isUpdate: false });
          const aiPickerStats = (() => {
            try {
              const raw = primitiveStorage.getString(
                MetaInfoStorageKeys.AiPickerSessionStats
              );
              return raw ? JSON.parse(raw) : null;
            } catch {
              return null;
            }
          })();
          if (!flow) {
            flow = __flow.current;
          }
          console.log('>>flow', flow);
          AnalyticsManager.logEvent({
            eventType: EventEnum.EditProfilePictures,
            eventName: 'Photo Saved',
            properties: {
              is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
              is_ai_for_profile_visible: isAiForProfileVisible,
              is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
              is_ai_for_profile_purchased: isAiProfileLifetime,
              is_profile_verified: userData?.verificationState === 'VERIFIED',
              add_photo_method: flow,
              is_ai_photo_picker_used: flow === 'ai_photo_picker',
              sample_photo_method: aiPickerStats?.sample_photo_method ?? null,
              photos_processed: aiPickerStats?.photos_processed ?? null,
              photos_fetched: aiPickerStats?.photos_fetched ?? null,
              processing_time_in_ms:
                aiPickerStats?.processing_time_in_ms ?? null,
              is_processing_finished:
                aiPickerStats?.is_processing_finished != null
                  ? aiPickerStats.is_processing_finished
                    ? 'yes'
                    : 'no'
                  : null,
            },
          });
        } else if (hasCaptionChanges || hasOrderChanged) {
          await onSubmit({ isUpdate: false });
        }
      } finally {
        setIsLoading(false);
        if (options?.openAddImage) {
          setShouldAddPhotoAfterLoad(true);
        }
      }
    },
    [
      isProfileCompletionFlow,
      navigation,
      userMedia,
      getSelectedPhotosArray,
      isAiProfileLifetime,
      isAiForProfileVisible,
      isAiTagOnPhotosVisible,
      isAiTagOnPromptVisible,

      userData?.verificationState,
      userData?.onboardingMode,
      captionState,
      replaceAllPhotos,
      updatePhoto,
      isVerificationFlow,
      addPhoto,
      onSubmit,
    ]
  );

  const navigateToPhotoCaption = useCallback(
    (
      photos: string[],
      isUpdate: boolean,
      flow: 'gallery' | 'camera' | 'ai_photo_picker'
    ) => {
      if (isUpdate) {
        if (isRejectedFlow || isFromForceVerification) {
          const performUpdate = async () => {
            setIsLoading(true);
            try {
              await updatePhotoFromPicker(photos[0], '');
            } finally {
              setIsLoading(false);
            }
          };
          performUpdate();
          return;
        }
        navigation.navigate('PhotoCaption', {
          isUpdate: true,
          flow,
          photos: photos.map((uri) => ({
            uri,
            caption: selectedPhoto?.caption ?? '',
            uuid: selectedPhoto?.uuid ?? Crypto.randomUUID(),
            userMediaId: selectedPhoto?.id,
          })),
          selectedIndex: 0,
          onSave: (updatedPhotos, options) =>
            handleOnSaveUpdate(updatedPhotos, options, flow),
        });
      } else {
        if (isRejectedFlow || isFromForceVerification) {
          const performAdd = async () => {
            setIsLoading(true);
            try {
              for (const uri of photos) {
                const item = await uploadImageToS3({
                  filePath: uri,
                  type: 'USER_PIC',
                });
                if (!item) continue;
                const uuid = Crypto.randomUUID();
                const data = {
                  local: item.url || uri,
                  status: 'success',
                  cloudinary: item.url,
                  uuid,
                  caption: '',
                } as TransformedData;
                addPhoto(data, isVerificationFlow);
              }
              await onSubmit({ isUpdate: false });
            } finally {
              setIsLoading(false);
            }
          };
          performAdd();
          return;
        }
        // Get existing photos for new photo flow
        const existingPhotos = userMedia.map((photo) => ({
          uri: photo.photoUrl || '',
          caption: photo.caption || '',
          userMediaId: photo.userMediaId,
          uuid: `${photo.userMediaId}`,
        }));

        navigation.navigate('PhotoCaption', {
          isUpdate: false,
          flow,
          photos: [
            ...existingPhotos,
            ...photos.map((uri) => ({
              uri,
              caption: '',
              uuid: Crypto.randomUUID(),
            })), // New photos at the end
          ],
          selectedIndex: existingPhotos.length,
          onSave: (updatedPhotos, options) =>
            handleOnSaveAdd(updatedPhotos, options, flow),
        });
      }
    },
    [
      isRejectedFlow,
      isFromForceVerification,
      navigation,
      updatePhotoFromPicker,
      selectedPhoto?.caption,
      selectedPhoto?.uuid,
      selectedPhoto?.id,
      handleOnSaveUpdate,
      userMedia,
      handleOnSaveAdd,
      onSubmit,
      addPhoto,
      isVerificationFlow,
    ]
  );

  useEffect(() => {
    if (
      props.pendingAction &&
      pendingActionHandledRef.current !== props.pendingAction
    ) {
      pendingActionHandledRef.current = props.pendingAction;
      const {
        isUpdate,
        photos,
        options,
        flow,
        selectedPhoto: pendingSelectedPhoto,
      } = props.pendingAction;
      if (isUpdate) {
        handleOnSaveUpdate(photos, options, flow, pendingSelectedPhoto);
      } else {
        handleOnSaveAdd(photos, options, flow);
      }
    }
  }, [props.pendingAction, handleOnSaveUpdate, handleOnSaveAdd]);

  const triggerUpload = useCallback(
    async (profilePic: PickerImage) => {
      navigateToPhotoCaption(
        [profilePic.path],
        operation === 'UPDATE' ? true : false,
        'gallery'
      );
    },
    [navigateToPhotoCaption, operation]
  );

  const navigateToAiFlow = useCallback(
    async (showSuccess: boolean, onSave?: (photos: string[]) => void) => {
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
              onSave,
            });
          } else {
            navigate('ScanPhotos', {
              referenceImage: cachedReferencePhoto,
              maxLimit: MAX_PHOTOS - (selectedPhotos.size ?? 0),
              openMediaPicker: openMediaPicker,
              isOnboarding: false,
              userPhotoType: 'saved_photos',
              onSave,
            });
          }
        } else {
          navigate('AiPhotoPickerInstructions', {
            maxLimit: MAX_PHOTOS - userMedia.length,
            openMediaPicker: openMediaPicker,
            showSuccess,
            onSave,
          });
        }
      } else {
        navigate('AiPhotoPickerInstructions', {
          maxLimit: MAX_PHOTOS - userMedia.length,
          openMediaPicker: openMediaPicker,
          showSuccess,
          onSave,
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

  const onSelectAiPhotos = useCallback(
    (photos: string[]) => {
      pendingPhotosRef.current = {
        photos,
        isUpdate: operation === 'UPDATE',
        flow: 'ai_photo_picker',
      };
    },
    [operation]
  );

  const onSuccessAIPlans = useCallback(
    (type: string, label: string, didBuyAnything?: boolean) => {
      if (didBuyAnything && type === 'AI_PROFILE_ASSISTANT') {
        setTimeout(() => {
          navigateToAiFlow(true, onSelectAiPhotos);
        }, 500);
      }
    },
    [navigateToAiFlow, onSelectAiPhotos]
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
          is_ai_for_profile_visible: isAiForProfileVisible,
          is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
          is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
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
        navigateToAiFlow(false, onSelectAiPhotos);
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
      isAiForProfileVisible,
      isAiTagOnPromptVisible,
      isAiTagOnPhotosVisible,
      operation,
      selectedPhoto?.uuid,
      navigateToAiFlow,
      onSelectAiPhotos,
      navigation,
      onSuccessAIPlans,
    ]
  );

  const galleryPress = useCallback(async () => {
    __flow.current = 'gallery';
    if (isLoading) return;
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Gallery Button',
      properties: {
        is_ai_for_profile_purchased: isAiProfileLifetime,
        is_profile_verified: userData?.verificationState === 'VERIFIED',
        onboarding_mode: userData?.onboardingMode,
        is_ai_for_profile_visible: isAiForProfileVisible,
        is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
        is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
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
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible,
    configData?.isCustomMediaPickerEnabled,
    openMediaPicker,
    operation,
    triggerUpload,
  ]);

  const cameraPress: () => void = async () => {
    __flow.current = 'camera';
    if (isLoading) return;
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Camera Button',
      properties: {
        is_ai_for_profile_purchased: isAiProfileLifetime,
        is_profile_verified: userData?.verificationState === 'VERIFIED',
        onboarding_mode: userData?.onboardingMode,
        is_ai_for_profile_visible: isAiForProfileVisible,
        is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
        is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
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

  // const route = useRoute();
  const onPressPlusButton = useCallback(
    (flow: 'normal' | 'verification', ctaType = 'normal') => {
      // if (route.name !== 'ProfileCompletion') {
      //   navigation.navigate('ProfileCompletion', { field: 'photos' });
      //   return;
      // }

      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfilePictures,
        eventName: 'Add Photo',
        properties: {
          is_profile_verified: userData?.verificationState === 'VERIFIED',
          is_ai_for_profile_purchased: isAiProfileLifetime,
          onboarding_mode: userData?.onboardingMode,
          is_ai_for_profile_visible: isAiForProfileVisible,
          is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
          is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
          photos: userMedia.filter(
            (m) => m.humanFaceReviewState !== 'PLACEHOLDER'
          ).length,
          cta_type: ctaType,
        },
      });
      optionsBottomSheetRef.current?.present();
      if (flow === 'verification') {
        setIsVerificationFlow(true);
        const photos = getSelectedPhotosArray();
        if (photos.length > MAX_PHOTOS - 1) {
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
    [
      getSelectedPhotosArray,
      isAiForProfileVisible,
      isAiProfileLifetime,
      isAiTagOnPhotosVisible,
      isAiTagOnPromptVisible,
      onCardPress,
      userData?.onboardingMode,
      userData?.verificationState,
      userMedia,
    ]
  );

  useEffect(() => {
    if (!isLoading && shouldAddPhotoAfterLoad) {
      setShouldAddPhotoAfterLoad(false);
      // Small delay to ensure the modal dismissal and re-renders are complete
      setTimeout(() => {
        onPressPlusButton('normal');
      }, 300);
    }
  }, [isLoading, shouldAddPhotoAfterLoad, onPressPlusButton]);

  const onPressEditButton = useCallback(
    (data) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfilePictures,
        eventName: 'Change Button',
        properties: {
          onboarding_mode: userData?.onboardingMode,
          profile_completion_percentage: userData?.profileCompletionPercentage,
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
    [
      userData?.onboardingMode,
      userData?.profileCompletionPercentage,
      getSelectedPhotosArray,
      onCardPress,
    ]
  );

  const updatePhotoCTA = () => {
    menuSheetRef.current?.dismiss();
    setOperation('UPDATE');
    optionsBottomSheetRef.current?.present();
  };

  const captionCTA = useCallback(
    (photo?: TransformedData, state?: string) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfilePictures,
        eventName:
          (state ?? captionState) === 'ADD' ? 'Add Caption' : 'Edit Caption',
        properties: {
          is_ai_for_profile_purchased: isAiProfileLifetime,
          is_profile_verified: userData?.verificationState === 'VERIFIED',
          onboarding_mode: userData?.onboardingMode,
          // is_ai_for_profile_used (yes / no)
        },
      });

      menuSheetRef.current?.dismiss();

      const photosArray = Array.from(selectedPhotos.values());
      const allPhotos = photosArray.map((p) => ({
        uri: p.local ?? p.cloudinary ?? '',
        caption: p.caption ?? '',
        userMediaId: p.id,
        uuid: p.uuid,
      }));

      const selectedPhotoIndex = photosArray.findIndex(
        (p) => p.uuid === (photo?.uuid ?? selectedPhoto?.uuid)
      );

      navigation.navigate('PhotoCaption', {
        isUpdate: false,
        flow: 'gallery',
        photos: allPhotos,
        selectedIndex: selectedPhotoIndex >= 0 ? selectedPhotoIndex : 0,
        onSave: async (
          updatedPhotos: {
            uri: string;
            caption: string;
            userMediaId?: number;
            uuid: string;
          }[],
          options?: { openAddImage?: boolean }
        ) => {
          console.log('---> onSave : captionCTA, options:', options);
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
            if (
              photoToUpdate &&
              (photoToUpdate.caption || '').trim() !==
                (updatedPhoto.caption || '').trim()
            ) {
              hasCaptionChanges = true;
              break;
            }
          }
          if (!hasCaptionChanges && !hasOrderChanged) {
            if (options?.openAddImage) {
              setShouldAddPhotoAfterLoad(true);
            }
            return;
          }
          AnalyticsManager.logEvent({
            eventType: EventEnum.EditProfilePictures,
            eventName: 'Caption Saved',
            properties: {
              is_ai_for_profile_purchased: isAiProfileLifetime,
              is_profile_verified: userData?.verificationState === 'VERIFIED',
              onboarding_mode: userData?.onboardingMode,
              state: captionState === 'ADD' ? 'add' : 'edit',
              flow: 'gallery',
            },
          });

          setIsLoading(true);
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
                (photoToUpdate.caption || '').trim() !==
                  (updatedPhoto.caption || '').trim()
              ) {
                updatePhoto({
                  ...photoToUpdate,
                  caption: updatedPhoto.caption,
                });
              }
            }
          }
          try {
            await onSubmit({ isUpdate: true, originalID: selectedPhoto?.id });
          } finally {
            if (options?.openAddImage) {
              setShouldAddPhotoAfterLoad(true);
            }
          }
        },
      });
    },
    [
      captionState,
      getSelectedPhotosArray,
      isAiProfileLifetime,
      navigation,
      onSubmit,
      replaceAllPhotos,
      selectedPhoto?.id,
      selectedPhoto?.uuid,
      selectedPhotos,
      updatePhoto,
      userData?.onboardingMode,
      userData?.verificationState,
    ]
  );

  const onPressCaptionView = useCallback(
    (data: TransformedData) => {
      setSelectedPhoto(data);
      setOperation('UPDATE');
      captionCTA(data, data.caption ? 'UPDATE' : 'ADD');
    },
    [captionCTA]
  );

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

  const finalSequence = useMemo(() => {
    const photosArray = Array.from(selectedPhotos.values());
    const result: {
      type: 'photo' | 'placeholder';
      data?: TransformedData;
      index: number;
    }[] = [];
    for (let i = 0; i < MAX_PHOTOS; i++) {
      if (i < photosArray.length) {
        result.push({ type: 'photo', data: photosArray[i], index: i });
      } else {
        result.push({ type: 'placeholder', index: i });
      }
    }
    return result;
  }, [selectedPhotos]);

  const renderedCards: ReactNode[] = useMemo(
    () =>
      finalSequence.map((item) => {
        if (item.type === 'photo' && item.data) {
          const photoData = item.data;
          return (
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
              {isRejectedFlow || isFromForceVerification ? null : (
                <CaptionView
                  caption={photoData.caption}
                  onPress={() => onPressCaptionView(photoData)}
                />
              )}
              <Show when={item.index === 0 && !isLoading}>
                <View style={styles.mainTag}>
                  <MainPhotoTag />
                </View>
              </Show>
            </Pressable>
          );
        } else {
          const index = item.index;
          return (
            <Pressable
              key={`placeholder-${index}`}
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
              {aiProfileAssistantAvailable &&
              !isRejectedFlow &&
              !isFromForceVerification ? (
                <CaptionView isEmpty onPress={() => onAiPhotoPress('nudge')} />
              ) : null}
            </Pressable>
          );
        }
      }),
    [
      isFromForceVerification,
      aiProfileAssistantAvailable,
      onAiPhotoPress,
      finalSequence,
      isLoading,
      onPressCaptionView,
      onPressEditButton,
      onPressPlusButton,
      isRejectedFlow,
    ]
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

  //navigate to PhotoCaption when MediaPicker or Camera returns with photos
  useFocusEffect(
    useCallback(() => {
      if (pendingPhotosRef.current) {
        const { photos, isUpdate, flow } = pendingPhotosRef.current;
        pendingPhotosRef.current = null;

        setTimeout(async () => {
          const convertedPhotos = await Promise.all(
            photos.map(async (photo) => {
              if (photo.includes('assets-library://')) {
                const result = await manipulateAsync(photo, [], {
                  format: SaveFormat.JPEG,
                });
                return result.uri;
              }
              return photo;
            })
          );
          navigateToPhotoCaption(convertedPhotos, isUpdate, flow);
        }, 300);
      }
    }, [navigateToPhotoCaption])
  );

  const hasCaption = (selectedPhoto?.caption ?? '').length > 0;
  const totalItemHeight = 437 + (hasCaption ? 71 : 0);
  const showAIOption =
    !isRejectedFlow &&
    !isFromForceVerification &&
    aiProfileAssistantAvailable &&
    userMedia.length > 0;
  const __flow = useRef<'gallery' | 'camera' | 'ai_photo_picker' | ''>('');
  return (
    <View>
      <View style={styles.contentWrapper}>
        {!hideHeader ? (
          <View style={styles.titleHeaderWrapper}>
            <StyledText style={styles.heading} variant="h3">
              Add your photos
            </StyledText>
            <StyledText style={styles.subHeading} variant="b2-m">
              Hold and drag to reorder the photos
            </StyledText>
          </View>
        ) : null}
        <UserMediaGrid
          isLoading={isLoading || isRearranging}
          presentUnclearPhotoSheet={presentUnclearPhotoSheet}
          selectedPhotos={selectedPhotos}
          updatePhoto={onPressEditButton}
          onShuffleImages={debouncedShuffle}
          onPressPlusBotton={() => {
            if (Platform.OS == 'android') {
              onPressPlusButton('normal', 'mini');
              optionsBottomSheetRef.current?.present();
            } else {
              onPressPlusButton('normal', 'mini');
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
          showAiPhotoOption={showAIOption}
          onCameraPress={cameraPress}
          onGalleryPress={galleryPress}
          onAiPhotoPress={() => {
            __flow.current = 'ai_photo_picker';
            onAiPhotoPress('bs');
          }}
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
        <LoadingModal text={'Processing...'} />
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
          <View style={{ height: totalItemHeight }}>
            <Show when={hasCaption}>
              <View style={styles.captionView}>
                <StyledText style={styles.captionText} variant="b2-m">
                  {selectedPhoto?.caption ?? ''}
                </StyledText>
              </View>
            </Show>
            <ZoomableImage
              style={[styles.previewImage, { marginTop: hasCaption ? -28 : 0 }]}
              uri={selectedPhoto?.local ?? selectedPhoto?.cloudinary ?? ''}
            />
          </View>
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
