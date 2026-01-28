import * as Crypto from 'expo-crypto';
import * as MediaLibrary from 'expo-media-library';

import { uploadImageToS3, uploadInstagramImageToCloudinary } from '@api';
import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
  LoadingModal,
  StyledText,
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
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Alert, Linking, Modal, Platform, Pressable, View } from 'react-native';
import {
  ClearPhotoSheet,
  InvalidPhotoModal,
  PhotoMenuSheet,
  UserMediaGrid,
} from './components';
import { AddPhotoRef, Props, SubmitProps } from './types';

import { Positions } from '@components/shared/SortableList/config';
import { navigate } from '@navigation/NavigationService';
import { UploadingOptionsModal } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/components';
import usePhotoQuery from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/hooks/useSelectedGalleryPhotos/usePhotosQuery';
import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';
import { InstagramPhotosScreen } from '@navigation/flows/Onboarding/screens';
import { ZoomableImage } from '@navigation/flows/PostOnboarding/screens/MediaPreviews/components/PhotoDump/PhotoDump';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { useQueryClient } from '@providers';
import { useNavigation } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image as PickerImage } from 'react-native-image-crop-picker';
import { useCameraPermission } from 'react-native-vision-camera';
import { styles } from './styles';

type NavProps = NativeStackScreenProps<PostOnboardingFlowStackParamList>;

type NavigationProp = NavProps['navigation'];

const MAX_PHOTOS = 6;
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
      // name: data.fullFirstName,
      // userMedia: data.userMedia,
      // userId: data.userId,
      // humanFaceReviewState: data.humanFaceReviewState,
      // gender: data.gender,
      // dob: data.dob,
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
  const unclearPhotoRef = useRef<BottomModalRef>(null);
  const [unclearPhotoUri, setUnclearPhotoUri] = useState('');
  const client = useQueryClient();
  const [operation, setOperation] = useState<'ADD' | 'UPDATE'>('ADD');
  const [isVerificationFlow, setIsVerificationFlow] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<TransformedData>();
  const [isVisible, setIsVisible] = useState(false);

  const [previewVisible, setPreviewVisible] = useState(false);

  const {
    data: photoData,
    addMultiplePhotos,
    addPhoto,
    removePhoto,
    updatePhoto,
    getSelectedPhotosArray,
  } = usePhotoQuery({ initialData: userMedia });

  // const selectedPhotos = useMemo(() => {
  //   if (!photoData) return new Map<string, TransformedData>();
  //   return photoData.selectedPhotos;
  // }, [photoData]);
  const selectedPhotos = photoData?.selectedPhotos || new Map();
  console.log('selectedPhotos', selectedPhotos);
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
      // setSelectedPhotos(userMedia);
      client.removeQueries(QueryKeyGenerator.PhotoGallery(), {
        exact: true,
      });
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
        // uuid = firstPhoto?.uuid ?? '';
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
      updatePhoto,
    ]
  );

  const updatePhotoFromPicker = useCallback(
    async (image: string) => {
      let uuid = selectedPhoto?.uuid ?? '';
      if (isVerificationFlow) {
        const firstPhoto = getSelectedPhotosArray()[0];
        // uuid = firstPhoto?.uuid ?? '';
        uuid = firstPhoto.uuid ?? '';
      }
      updatePhoto({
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
          local: image,
          status: 'success',
          cloudinary: data.url,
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
          callback: async (image: string) => {
            const uuid = Crypto.randomUUID();
            addPhoto(
              {
                local: image,
                status: 'loading',
                cloudinary: '',
                uuid,
              },
              isVerificationFlow
            );
            const item = await uploadImageToS3({
              filePath: image,
              type: 'USER_PIC',
            });

            const data = {
              local: item?.url,
              status: 'success',
              cloudinary: item?.url,
              uuid,
            } as TransformedData;

            addPhoto(data, isVerificationFlow);

            setTimeout(() => {
              onSubmit({ isUpdate: false });
            }, 1000);
          },
        });
      }
    },
    [addPhoto, isVerificationFlow, navigation, onSubmit, updatePhotoFromPicker]
  );

  const openMediaPicker = useCallback(
    async ({ isUpdate }) => {
      if (isUpdate) {
        navigation.navigate('MediaPicker', {
          isOnboarding: false,
          maxLimit: 1,
          onSelectPhotos: async (photos: string[]) => {
            setIsLoading(true);
            const image = photos[0];
            await updatePhotoFromPicker(image);
            setIsLoading(false);
          },
        });
      } else {
        navigation.navigate('MediaPicker', {
          isOnboarding: false,
          maxLimit: MAX_PHOTOS - userMedia.length,
          onSelectPhotos: async (photos: string[]) => {
            setIsLoading(true);
            const idMap: Map<string, string> = new Map();
            addMultiplePhotos(
              photos.map((item) => {
                const uuid = Crypto.randomUUID();
                idMap.set(item, uuid);
                return {
                  local: item,
                  status: 'loading',
                  cloudinary: '',
                  uuid,
                };
              }),
              isVerificationFlow
            );
            const requests = photos.map((item) => {
              return uploadImageToS3({
                filePath: item,
                type: 'USER_PIC',
              });
            });

            const results = await Promise.all(requests);
            const data = results.map((item) => {
              const uuid = idMap.get(item?.filePath ?? '') ?? '';
              return {
                local: item?.url,
                status: 'success',
                cloudinary: item?.url,
                uuid,
              } as TransformedData;
            });

            addMultiplePhotos(data, isVerificationFlow);

            setTimeout(() => {
              onSubmit({ isUpdate: false });
            }, 1000);
          },
        });
      }
    },
    [
      addMultiplePhotos,
      isVerificationFlow,
      navigation,
      onSubmit,
      updatePhotoFromPicker,
      userMedia.length,
    ]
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
              maxLimit: 6 - (selectedPhotos.size ?? 0),
            });
          } else {
            navigate('ScanPhotos', {
              referenceImage: cachedReferencePhoto,
              maxLimit: 6 - (selectedPhotos.size ?? 0),
              openMediaPicker: openMediaPicker,
              isOnboarding: false,
              userPhotoType: 'saved_photos',
            });
          }
        } else {
          navigate('AiPhotoPickerInstructions', {
            maxLimit: 6 - userMedia.length,
            openMediaPicker: openMediaPicker,
            showSuccess,
          });
        }
      } else {
        navigate('AiPhotoPickerInstructions', {
          maxLimit: 6 - userMedia.length,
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
    },
    [getSelectedPhotosArray]
  );
  const onPressAddQuickly = () => {
    onAiPhotoPress('nudge');
  };

  const onPressEditButton = (data) => {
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
    setTimeout(() => {
      const isFirstPhoto = photos[0]?.id === data?.id;
      setShowRemove(!isFirstPhoto);
      menuSheetRef.current?.present();
    }, 0);
  };

  const updatePhotoCTA = () => {
    menuSheetRef.current?.dismiss();
    setOperation('UPDATE');
    optionsBottomSheetRef.current?.present();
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
      const updatedUserMediaIds: Set<string> = new Set();

      const updatedUserMedia: UserMedia[] = [];
      for (const key in newPositions) {
        const newIndex = newPositions[key];
        const photo = userMedia.find(
          (item) => item.userMediaId === parseInt(key)
        );
        if (photo && !updatedUserMediaIds.has(photo.userMediaId.toString())) {
          updatedUserMedia[newIndex] = photo;
        }
        updatedUserMediaIds.add(key);
      }
      const res = await mutateAsync({
        userMedia: updatedUserMedia,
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
          onPressAddQuickly={onPressAddQuickly}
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
        <LoadingModal text="Verification in progress" />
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
