import * as Crypto from 'expo-crypto';

import { uploadImageToS3, uploadInstagramImageToCloudinary } from '@api';
import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  PlusIcon,
  PrimaryButton,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  InstagramMediaItem,
  useFetchInitData,
  useOnboardingStepsCompletion,
  useUserDetailsMutation,
  useUserDetailsQuery,
  useUserMediaMutation,
  useWelcomeApiQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  PhotoApprovalModal,
  ProfileProgressBar,
} from '@navigation/flows/Onboarding/components';
import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import { InitData, UserMedia, UserProfile } from '@types';
import {
  Logger,
  QueryKeyGenerator,
  debounce,
  getAge,
  getProfilePicFromGallery,
} from '@utils';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Linking, Modal, Pressable, View } from 'react-native';
import {
  MenuSheetContent,
  PhotoAssistantModal,
  PhotoRender,
} from './components';

import FastImage from '@d11/react-native-fast-image';
// import { IncognitoOnModal } from '@navigation/flows/PostOnboarding/components';
import { LinearGradient } from 'expo-linear-gradient';
import { PhotoAssistantModalV2 } from './components/PhotoAssistantModal';
// import { FlowName } from '@api/v1/auth/types';
import { Positions } from '@components/shared/SortableList/config';
import { styles } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/styles';
import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';
import { useProfileProgress } from '@navigation/flows/Onboarding/hooks';
import { InstagramPhotosScreen } from '@navigation/flows/Onboarding/screens';
import { useQueryClient } from '@providers';
import crashlytics from '@react-native-firebase/crashlytics';
import { useIsFocused } from '@react-navigation/native';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { useCameraPermission } from 'react-native-vision-camera';
import UploadingOptionsModal from './components/UploadingOptionsModal';
import usePhotoQuery from './hooks/useSelectedGalleryPhotos/usePhotosQuery';
import type { Props } from './types';

const MAX_PHOTOS = 6;

const PhotoUploadScreen = ({
  incognitoStatus,
  navigateToMediaPicker,
  navigateToNextScreen,
  navigateToRejectedPhotoUpload,
  navigateToCameraCapture,
  showPicker,
  flow,
}: Props) => {
  const queryClient = useQueryClient();

  const { top, bottom } = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const { mutateAsync, isLoading, isPaused } = useUserMediaMutation({});
  const { mutateAsync: userMutation } = useUserDetailsMutation({
    onSuccess: () => {
      setSuccessStatus('photos');
    },
  });
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const [isRearranging, setIsRearranging] = useState(false);
  const { setSuccessStatus, getFailedKeysWithValues, storeStepStatusLocally } =
    useOnboardingStepsCompletion();
  const { data: configData } = useFetchInitData({});

  // const { data: availableItems } = useFetchAvailableItems({});

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      name: data.fullFirstName,
      userMedia: data.userMedia,
      userId: data.userId,
      humanFaceReviewState: data.humanFaceReviewState,
      gender: data.gender,
      dob: data.dob,
      poseChallengeLog: data.poseChallengeLog,
      verificationState: data.verificationState,
      flowName: data.flowName,
    }),
  });
  const { data: welcomeData } = useWelcomeApiQuery();
  const isAdUser = false;
  // userData?.flowName === FlowName.EXPLORE_MODE ||
  //   userData?.flowName === FlowName.LOW_EFFORT;
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPhotos,
      eventName: 'opened',
      properties: {
        source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
        onboarding_mode: userData?.flowName,
      },
    });
  }, [userData?.flowName, welcomeData?.onboardingFlowInit]);

  useEffect(() => {
    if (isPaused) {
      Toast.show({
        type: 'customToast',
        autoHide: false,
        props: {
          imageSource: require('@images/common/no-internet.webp'),
        },
        text1: 'Please check your internet connection!',
      });
    } else {
      Toast.hide();
    }
  }, [isPaused]);

  const optionsBottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const firstTimeRef = useRef<boolean>(true);
  const firstPlusClickRef = useRef<boolean>(true);
  const photoAssistantModalRef = useRef<BottomModalRef>(null);
  const photoAssistantV2ModalRef = useRef<BottomModalRef>(null);

  const [operation, setOperation] = useState<'ADD' | 'UPDATE'>('ADD');
  const [selectedPhoto, setSelectedPhoto] = useState<TransformedData>();
  const [isApprovalModalVisible, setIsApprovalModalVisible] = useState(false);

  const {
    addMultiplePhotos,
    addPhoto,
    data: photosData,
    removePhoto,
    removeAllPhotos,
    getStatusArray,
    updatePhoto,
    getSelectedPhotosArray,
    replaceAllPhotos,
  } = usePhotoQuery({ initialData: userData?.userMedia ?? [] });
  const isImageUploadLoading = getStatusArray().includes('loading');
  const marchForward = useCallback(() => {
    setIsApprovalModalVisible(false);
    navigateToNextScreen();
  }, [navigateToNextScreen]);

  const selectedPhotos = useMemo(() => {
    if (!photosData) return new Map<string, TransformedData>();
    return photosData.selectedPhotos;
  }, [photosData]);

  const [isInstagramScreenVisible, setIsInstagramScreenVisible] =
    useState(false);
  // const [isIncognitoModalVisible, setIsIncognitoModalVisible] = useState(false);

  const uploadImageAndUpdate = useCallback(
    async (imagepath: string) => {
      updatePhoto({
        local: imagepath,
        status: 'loading',
        uuid: selectedPhoto?.uuid ?? '',
      });
      try {
        const data = await uploadImageToS3({
          type: 'USER_PIC',
          filePath: imagepath,
        });
        if (!data) {
          return;
        }
        AnalyticsManager.logEvent({
          eventType: EventEnum.OnboardingPictures,
          eventName: 'Pictures Uploaded - S3',
          properties: {
            url: data.url,
            source:
              welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
            onboarding_mode: userData?.flowName,
          },
        });
        updatePhoto({
          local: imagepath,
          status: 'success',
          cloudinary: data.url,
          uuid: selectedPhoto?.uuid ?? '',
        });
      } catch (error) {
        addPhoto({
          local: '',
          status: 'failure',
          uuid: selectedPhoto?.uuid ?? '',
        });
        crashlytics().recordError(error);
      }
    },
    [
      addPhoto,
      selectedPhoto?.uuid,
      updatePhoto,
      userData?.flowName,
      welcomeData?.onboardingFlowInit,
    ]
  );

  const saveImageUriAndUpload = useCallback(
    async (imagepath: string) => {
      const uuid = Crypto.randomUUID();
      addPhoto({
        local: imagepath,
        status: 'loading',
        uuid,
      });
      try {
        const data = await uploadImageToS3({
          type: 'USER_PIC',
          // base64: '',
          filePath: imagepath,
        });
        if (!data) {
          return;
        }
        AnalyticsManager.logEvent({
          eventType: EventEnum.OnboardingPictures,
          eventName: 'Pictures Uploaded - S3',
          properties: {
            imageUrl: data.url,
            source:
              welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
            onboarding_mode: userData?.flowName,
          },
        });
        addPhoto({
          local: imagepath,
          status: 'success',
          cloudinary: data.url,
          uuid,
        });
        if (flow === 'onboarding') {
          AnalyticsManager.logEvent({
            eventType: EventEnum.OnboardingPhotos,
            eventName: 'Uploaded photo',
            properties: {
              from: 'gallery',
              source:
                welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
              onboarding_mode: userData?.flowName,
            },
          });
        }
      } catch (error) {
        crashlytics().recordError(error);
        addPhoto({ local: '', status: 'failure', uuid });
      }
    },
    [addPhoto, flow, userData?.flowName, welcomeData?.onboardingFlowInit]
  );

  const firebaseListener = useCallback(
    (
      doc: FirebaseFirestoreTypes.DocumentSnapshot<FirebaseFirestoreTypes.DocumentData>
    ) => {
      const data = doc.data();
      if (!data) return;
      const humanFaceReviewState = data['human_face_review_state'];
      if (
        humanFaceReviewState === 'APPROVED' &&
        humanFaceReviewState != userData?.humanFaceReviewState
      ) {
        queryClient.setQueryData(
          QueryKeyGenerator.SelfUser(),
          (prev: UserProfile) => {
            return {
              ...prev,
              humanFaceReviewState: 'APPROVED',
            };
          }
        );
        setIsApprovalModalVisible(true);
      }
    },
    [queryClient, userData?.humanFaceReviewState]
  );

  useEffect(() => {
    const snapshot = firestore()
      .collection('user-profiles')
      .doc(`${userData?.userId ?? 0}`);
    const unsubscribe = snapshot.onSnapshot(firebaseListener);
    return unsubscribe;
  }, [firebaseListener, userData?.userId]);

  const updatePhotoFromPicker = useCallback(
    async (image: string) => {
      updatePhoto({
        local: image,
        status: 'loading',
        uuid: selectedPhoto?.uuid ?? '',
      });
      // Upload image to s3.
      try {
        const data = await uploadImageToS3({
          type: 'USER_PIC',

          filePath: image,
        });

        if (!data) {
          return;
        }
        AnalyticsManager.logEvent({
          eventType: EventEnum.OnboardingPictures,
          eventName: 'Pictures Uploaded - S3',
          properties: {
            url: data.url,
            source:
              welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
            onboarding_mode: userData?.flowName,
          },
        });
        updatePhoto({
          local: image,
          status: 'success',
          cloudinary: data.url,
          uuid: selectedPhoto?.uuid ?? '',
        });
      } catch (error) {
        addPhoto({
          local: '',
          status: 'failure',
          uuid: selectedPhoto?.uuid ?? '',
        });
        crashlytics().recordError(error);
      }
    },
    [
      addPhoto,
      selectedPhoto?.uuid,
      updatePhoto,
      userData?.flowName,
      welcomeData?.onboardingFlowInit,
    ]
  );
  const openCameraPicker: ({ isUpdate }) => void = useCallback(
    async ({ isUpdate }) => {
      if (isUpdate) {
        navigateToCameraCapture(updatePhotoFromPicker);
      } else {
        const uuid = Crypto.randomUUID();
        navigateToCameraCapture(async (photo: string) => {
          // addMultiplePhotos()
          addPhoto({
            local: photo,
            status: 'loading',
            cloudinary: '',

            uuid,
          });
          const item = await uploadImageToS3({
            filePath: photo,
            type: 'USER_PIC',
          });

          const data = {
            local: item?.url,
            status: 'success',
            cloudinary: item?.url,

            uuid,
          } as TransformedData;

          addPhoto(data);
          if (flow === 'onboarding') {
            AnalyticsManager.logEvent({
              eventType: EventEnum.OnboardingPhotos,
              eventName: 'Uploaded photo',
              properties: {
                from: 'camera',
                source:
                  welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
                onboarding_mode: userData?.flowName,
              },
            });
          }
        });
      }
    },
    [
      addPhoto,
      flow,
      navigateToCameraCapture,
      updatePhotoFromPicker,
      userData?.flowName,
      welcomeData?.onboardingFlowInit,
    ]
  );
  const openMediaPicker: ({ isUpdate }) => void = useCallback(
    async ({ isUpdate }) => {
      if (isUpdate) {
        navigateToMediaPicker({
          isOnboarding: true,
          maxLimit: 1,
          onSelectPhotos: async (photos: string[]) => {
            const image = photos[0];
            await updatePhotoFromPicker(image);
          },
        });
      } else {
        const imagesArray = await getSelectedPhotosArray();
        navigateToMediaPicker({
          isOnboarding: true,
          maxLimit: MAX_PHOTOS - imagesArray.length,
          onSelectPhotos: async (photos: string[]) => {
            const idMap = {} as Map<string, string>;
            // addMultiplePhotos()
            addMultiplePhotos(
              photos.map((item) => {
                const uuid = Crypto.randomUUID();
                idMap[item] = uuid;
                return {
                  local: item,
                  status: 'loading',
                  cloudinary: '',

                  uuid,
                };
              })
            );
            const requests = photos.map((item) => {
              return uploadImageToS3({
                filePath: item,
                type: 'USER_PIC',
              });
            });

            const results = await Promise.all(requests);
            const data = results.map((item) => {
              return {
                local: item?.url,
                status: 'success',
                cloudinary: item?.url,
                uuid: idMap[item?.filePath ?? ''],
              } as TransformedData;
            });

            addMultiplePhotos(data);
          },
        });
      }
    },
    [
      addMultiplePhotos,
      getSelectedPhotosArray,
      navigateToMediaPicker,
      updatePhotoFromPicker,
    ]
  );

  /*const getCachedReferencePhoto = async () => {
    const cachedReferencePhoto =
      (await asyncStorage.getItem(StorageKeys.CachedReferenceImagePath)) || '';
    return cachedReferencePhoto;
  };

    const { aiProfileAssistantAvailable, isAiProfileLifetime } =
    useAiProfileFeatureStatus();

  const aiPhotoPress = useCallback(async () => {
    optionsBottomSheetRef.current?.dismiss();
    if (isAiProfileLifetime) {
      if (
        userData?.poseChallengeLog.url &&
        userData?.poseChallengeLog.url.length > 0 &&
        userData?.verificationState === 'VERIFIED'
      ) {
        const cachedReferencePhoto = await getCachedReferencePhoto();
        navigate('ScanPhotos', {
          referenceImage: cachedReferencePhoto,
          maxLimit: 6 - (selectedPhotos.size ?? 0),
          openMediaPicker: openMediaPicker,
          isOnboarding: true,
        });
      } else {
        navigate('AiPhotoPickerInstructions', {
          maxLimit: 6 - (selectedPhotos.size ?? 0),
          openMediaPicker: openMediaPicker,
          isOnboarding: true,
        });
      }
    } else {
      navigation.navigate('Monetization', {
        screen: 'AIPlansScreen',
        params: {
          groupType: 'AI_PROFILE_ASSISTANT',
          isSwipeable: false,
          source: 'Profile Landing Page',
          onSuccess: onSuccess,
        },
      });
    }
  }, [
    isAiProfileLifetime,
    openMediaPicker,
    selectedPhotos.size,
    userData?.poseChallengeLog.url,
    userData?.verificationState,
  ]);*/

  const galleryPress = useCallback(async () => {
    if (configData?.isCustomMediaPickerEnabled) {
      openMediaPicker({ isUpdate: operation === 'UPDATE' ? true : false });
    } else {
      try {
        const profilePic = await getProfilePicFromGallery({});
        if (!profilePic) return;
        if (operation === 'ADD') {
          await saveImageUriAndUpload(profilePic.path);
        } else {
          uploadImageAndUpdate(profilePic.path);
        }
      } catch (e) {
        Logger.error({
          error: new Error('Failed to obtain profile pic'),
        });
        crashlytics().recordError(e);
      }
    }
    // bottomSheetRef.current?.dismiss();
    optionsBottomSheetRef.current?.dismiss();
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPhotos,
      eventName: 'Selected upload from gallery',
      properties: {
        source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
        onboarding_mode: userData?.flowName,
      },
    });
  }, [
    configData?.isCustomMediaPickerEnabled,
    openMediaPicker,
    operation,
    saveImageUriAndUpload,
    uploadImageAndUpdate,
    userData?.flowName,
    welcomeData?.onboardingFlowInit,
  ]);

  const { hasPermission, requestPermission } = useCameraPermission();

  const cameraPress = useCallback(async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPhotos,
      eventName: 'Selected upload from Camera',
      properties: {
        source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
        onboarding_mode: userData?.flowName,
      },
    });
    if (hasPermission) {
      try {
        openCameraPicker({ isUpdate: operation === 'UPDATE' });
        // bottomSheetRef.current?.dismiss();
        optionsBottomSheetRef.current?.dismiss();
      } catch (error) {
        Logger.error({
          error: new Error('Failed to obtain profile pic'),
        });
        crashlytics().recordError(error);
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
          // bottomSheetRef.current?.dismiss();
          optionsBottomSheetRef.current?.dismiss();
        } catch (error) {
          Logger.error({
            error: new Error('Failed to obtain profile pic'),
          });
          crashlytics().recordError(error);
        }
      }
    }
  }, [
    hasPermission,
    openCameraPicker,
    operation,
    requestPermission,
    userData?.flowName,
    welcomeData?.onboardingFlowInit,
  ]);

  const onCameraPressRejectedPhotoUpload = useCallback(async () => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await cameraPress();
  }, [cameraPress]);

  const onPressPlusButton = () => {
    if (firstPlusClickRef.current && selectedPhotos.size === 0) {
      photoAssistantModalRef.current?.present();
      firstPlusClickRef.current = false;
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingPictures,
        eventName: 'Photo guide appeared',
        properties: {
          source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
          onboarding_mode: userData?.flowName,
        },
      });
      return;
    }
    // bottomSheetRef.current?.present();
    optionsBottomSheetRef.current?.present();
    setOperation('ADD');
    return;
  };
  const onPressEditButton = (data) => {
    setSelectedPhoto(data);
    menuSheetRef.current?.present();
  };

  const onPressUpdatePhoto = () => {
    menuSheetRef.current?.dismiss();
    setOperation('UPDATE');
    // bottomSheetRef.current?.present();
    optionsBottomSheetRef.current?.present();
  };
  // wo dont need this for now
  /*const onTapUsersTrusted = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPhotos,
      eventName: 'Trust info clicked',
    });
  };*/
  const onPressRemovePhoto = () => {
    removePhoto(selectedPhoto?.uuid ?? '');
    menuSheetRef.current?.dismiss();
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPictures,
      eventName: 'Remove Picture',
      properties: {
        source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
        onboarding_mode: userData?.flowName,
      },
    });
  };

  const addInstagramPhotos = useCallback(
    async (list: InstagramMediaItem[]) => {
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
        })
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
          caption: item?.caption,
        } as TransformedData;
      });

      addMultiplePhotos(data);
    },
    [addMultiplePhotos]
  );

  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );

  // const onPressIncognitoUpload = () => {
  //   setIsIncognitoModalVisible(false);
  //   // bottomSheetRef.current?.present();
  //   optionsBottomSheetRef.current?.present();
  // };

  const onSubmit = useCallback(async () => {
    const imagesArray = await getSelectedPhotosArray();

    firstTimeRef.current = false;
    if (imagesArray.length <= 0) {
      return;
    }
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
    const response = await mutateAsync({
      userMedia: imageMap,
      isOnboarding: true,
    });
    let i = 0;
    while (i < imageMap.length) {
      const image = imageMap[i];
      const imageId = response.data.user_gallery_media.find(
        (a) => a.cloudinary_public_id === image.publicId
      )?.user_media_id;

      const originalImage = imagesArray.find(
        (a) => a.publicId === image.publicId
      );
      if (!originalImage) {
        i++;
        continue;
      }
      const updatedImage = {
        ...originalImage,
        id: imageId,
      };

      updatePhoto(updatedImage);
      i++;
    }
    if (flow === 'onboarding') {
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingPhotos,
        eventName: 'Continue button',
        properties: {
          photos_uploaded: imageMap.length,
          source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
          onboarding_mode: userData?.flowName,
        },
      });
    }
    if (
      response.data.human_face_review_state === 'APPROVED' ||
      response.data.human_face_review_state === 'UNDER_REVIEW'
    ) {
      if (flow === 'onboarding') {
        AnalyticsManager.logEvent({
          eventType: EventEnum.OnboardingPhotos,
          eventName: 'Human face uploaded',
          properties: {
            source:
              welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
            onboarding_mode: userData?.flowName,
          },
        });
      }
      navigateToNextScreen();
      if (flow === 'onboarding') {
        storeStepStatusLocally('photos', {});
        userMutation({
          onboardingStatus: 'PROFILE_PHOTOS',
          isOnboarding: true,
          ...getFailedKeysWithValues('photos'),
        });
      }
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingPictures,
        eventName: 'Pictures Continue Button',
        properties: {
          source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
          onboarding_mode: userData?.flowName,
        },
      });
      increaseProgress();
    } else {
      queryClient.setQueryData(
        QueryKeyGenerator.InitData(),
        (initData: InitData) => {
          return {
            ...initData,
            isIncognitoEnabled: response.data.is_incognito_enabled,
          };
        }
      );
      if (flow === 'onboarding') {
        AnalyticsManager.logEvent({
          eventType: EventEnum.OnboardingPhotos,
          eventName: 'Photo(s) rejected',
          properties: {
            source:
              welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
            onboarding_mode: userData?.flowName,
          },
        });
      }
      navigateToRejectedPhotoUpload(
        response.data.human_face_review_state === 'PARTIAL_HUMAN_FACE',
        imageMap.map((im) => im.photoUrl),
        onCameraPressRejectedPhotoUpload,
        galleryPress,
        setOperation
      );
    }
  }, [
    onCameraPressRejectedPhotoUpload,
    flow,
    galleryPress,
    getFailedKeysWithValues,
    getSelectedPhotosArray,
    increaseProgress,
    mutateAsync,
    navigateToNextScreen,
    navigateToRejectedPhotoUpload,
    queryClient,
    storeStepStatusLocally,
    updatePhoto,
    userData?.flowName,
    userMutation,
    welcomeData?.onboardingFlowInit,
  ]);

  useEffect(() => {
    // let timeout: ReturnType<typeof setTimeout>;
    if (incognitoStatus) {
      // timeout = setTimeout(() => {
      //   setIsIncognitoModalVisible(true);
      // }, 300);
      removeAllPhotos();
    }
    // return () => {
    //   clearTimeout(timeout);
    // };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incognitoStatus]);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    if (showPicker) {
      timeout = setTimeout(() => {
        // bottomSheetRef.current?.present();
        optionsBottomSheetRef.current?.present();
      }, 300);
    }
    return () => {
      clearTimeout(timeout);
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showPicker]);

  const isDisabled =
    selectedPhotos.size < 1 || isLoading || isImageUploadLoading;

  const shuffleImages = useCallback(
    async (newPositions: Positions) => {
      setIsRearranging(true);
      const updatedPhotos = new Map(
        Array.from(selectedPhotos.entries()).sort(([idA], [idB]) => {
          const positionA = newPositions[idA];
          const positionB = newPositions[idB];
          if (positionA === undefined || positionB === undefined) return 0;
          return positionA - positionB;
        })
      );
      replaceAllPhotos(updatedPhotos);
      setIsRearranging(false);
    },
    [replaceAllPhotos, selectedPhotos]
  );

  const debouncedShuffle = debounce('rearrange-media', shuffleImages, 500);

  const sendTipsEventRef = useRef(false);
  const onPressTips = () => {
    if (!sendTipsEventRef.current) {
      sendTipsEventRef.current = true;
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingPhotos,
        eventName: 'Clicked Photo tips',
        properties: {
          source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
          onboarding_mode: userData?.flowName,
        },
      });
    }
    photoAssistantV2ModalRef.current?.present();
  };

  const onPhotoAssistantContinue = () => {
    if (flow === 'onboarding') {
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingPhotos,
        eventName: 'Continue button on the photo guide',
      });
    }
    photoAssistantModalRef.current?.dismiss();
    onPressPlusButton();
  };

  const handlePlusButtonPress = () => {
    optionsBottomSheetRef.current?.present();
  };

  const photoRenderer = () => {
    if (selectedPhotos.size === 0) {
      return (
        <PhotoRenderLarge
          dob={userData?.dob || new Date()}
          name={userData?.name || ''}
          onPressPlusBotton={onPressPlusButton}
        />
      );
    }
    return (
      <PhotoRender
        flow={flow}
        isLoading={isLoading || isRearranging}
        selectedPhotos={selectedPhotos}
        updatePhoto={onPressEditButton}
        onPressPlusBotton={handlePlusButtonPress}
        onShuffleImages={debouncedShuffle}
      />
    );
  };
  const getTitle = useCallback(() => {
    if (isAdUser) {
      return selectedPhotos.size > 0
        ? selectedPhotos.size === 1
          ? 'Looks good!'
          : `Nice! Click ‘continue’ or keep adding more photos`
        : `Keep it real. Add your photos!`;
    }
    return selectedPhotos.size > 0
      ? `Nice! Click ‘continue’ or keep adding more photos`
      : `Keep it real. Add your photos!`;
  }, [isAdUser, selectedPhotos.size]);
  const getSubttile = useCallback(() => {
    if (isAdUser) {
      return (
        <StyledText
          style={{ color: colors.typography.typoSecondary }}
          variant="b2-m"
        >
          {selectedPhotos.size > 1
            ? `Hold & drag to rearrange the photos`
            : `Join 3M+ users who trusted us with their photos`}
        </StyledText>
      );
    }
    return (
      <StyledText
        style={{ color: colors.typography.typoSecondary }}
        variant="b2-m"
      >
        {selectedPhotos.size > 0
          ? `Hold & drag to rearrange the photos`
          : `Join 3M+ users who trusted us with their photos`}
      </StyledText>
    );
  }, [isAdUser, selectedPhotos.size]);
  const getButton = useCallback(() => {
    if (isAdUser) {
      return selectedPhotos.size > 0 ? (
        <View
          style={[
            styles.buttonWrapper,
            { paddingBottom: bottom + dimensions[4] },
          ]}
        >
          <PrimaryButton
            isDisabled={isDisabled}
            isLoading={isLoading ? !isPaused : false}
            label={'Continue'}
            onPress={onSubmit}
          />
        </View>
      ) : null;
    }
    return (
      <View
        style={[
          styles.buttonWrapper,
          { paddingBottom: bottom + dimensions[4] },
        ]}
      >
        <PrimaryButton
          isDisabled={isDisabled}
          isLoading={isLoading ? !isPaused : false}
          label={'Continue'}
          onPress={onSubmit}
        />
      </View>
    );
  }, [
    bottom,
    isAdUser,
    isDisabled,
    isLoading,
    isPaused,
    onSubmit,
    selectedPhotos.size,
  ]);
  return (
    <BottomSheetProvider>
      <ScreenFrame screenName="Onboarding">
        <View style={[styles.contentWrapper, contentWrapperStyle]}>
          <View style={styles.progressWrapper}>
            <ProfileProgressBar
              flowName={userData?.flowName}
              stepName="PhotoUpload"
            />
          </View>
          <ScrollView
            bounces={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.innerWrapper,
              { gap: dimensions[6] },
            ]}
          >
            <View style={styles.metaText}>
              <StyledText variant="h2">{getTitle()}</StyledText>
              {getSubttile()}
            </View>
            <View style={{ gap: 20 }}>
              {photoRenderer()}
              <Show when={selectedPhotos.size > 0}>
                <CheckOutTips onPress={onPressTips} />
              </Show>
            </View>
            {/* <Show when={selectedPhotos.size === 0}>
              <UseAIInfoView aiPhotoPress={aiPhotoPress} />
            </Show> */}
            {/* {!!isAdUser && ( */}
            {/* )} */}
          </ScrollView>
          {getButton()}
        </View>
        <BottomSheet ref={optionsBottomSheetRef}>
          <UploadingOptionsModal
            showAiPhotoOption={false}
            // onAiPhotoPress={aiPhotoPress}
            onCameraPress={cameraPress}
            onGalleryPress={galleryPress}
          />
        </BottomSheet>
        <BottomModal ref={menuSheetRef}>
          <MenuSheetContent
            onPressRemovePhoto={onPressRemovePhoto}
            onPressUpdatePhoto={onPressUpdatePhoto}
          />
        </BottomModal>
        <Modal visible={isInstagramScreenVisible}>
          <InstagramPhotosScreen
            isOnboarding
            maxLimit={6 - selectedPhotos.size}
            onClose={() => {
              setIsInstagramScreenVisible(false);
            }}
            onPressSelect={(items) => {
              addInstagramPhotos(items);
              setIsInstagramScreenVisible(false);
              // bottomSheetRef.current?.dismiss();
              optionsBottomSheetRef.current?.dismiss();
            }}
          />
        </Modal>
        {/* <Modal
          transparent
          animationType="fade"
          visible={isIncognitoModalVisible}
        >
          <IncognitoOnModal
            screen="photo"
            onClose={() => setIsIncognitoModalVisible(false)}
            onPressCTA={onPressIncognitoUpload}
          />
        </Modal> */}
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={isFocused ? isApprovalModalVisible : false}
        >
          <PhotoApprovalModal onSubmit={marchForward} />
        </Modal>
        <BottomModal ref={photoAssistantModalRef}>
          <PhotoAssistantModal onPress={onPhotoAssistantContinue} />
        </BottomModal>
        <BottomModal ref={photoAssistantV2ModalRef}>
          <PhotoAssistantModalV2 />
        </BottomModal>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

const CheckOutTips = ({ onPress }: { onPress: () => void }) => {
  return (
    <Pressable style={styles.checkOutTipsWrap} onPress={onPress}>
      <View style={styles.bulbIcon}>
        <FastImage
          resizeMode="contain"
          source={require('@assets/images/Onboarding/bulb-icon.webp')}
          style={{ width: dimensions[4], aspectRatio: 1 }}
        />
      </View>
      <StyledText
        variant="b2-m"
        style={{
          color: colors.typography.onyx,
          flex: 1,
        }}
      >
        Not sure which photos to use?{' '}
        <StyledText style={{ color: colors.primary.yaleBlue }} variant="b2-m">
          Check out our photo tips
        </StyledText>
      </StyledText>
    </Pressable>
  );
};

/*const UseAIInfoView = ({ aiPhotoPress }: { aiPhotoPress: () => void }) => {
  return (
    <TouchableOpacity
      style={{
        marginTop: dimensions[2],
        gap: dimensions[2],
        marginHorizontal: dimensions[5],
        borderRadius: borderRadii.xs,
        paddingHorizontal: dimensions[2],
        paddingVertical: dimensions[3],
        backgroundColor: colors.common.white,
        flexDirection: 'row',
        alignItems: 'center',
      }}
      onPress={aiPhotoPress}
    >
      <FastImage
        source={require('@assets/images/photo-picker/ai-picker.webp')}
        style={{ height: dimensions[5], aspectRatio: 1 }}
      />
      <StyledText style={{ flex: 1 }}>
        Use AI to pick your photos quickly
      </StyledText>
      <ArrowIcon color={colors.primary.yaleBlue} size={18} strokeWidth={2.4} />
    </TouchableOpacity>
  );
};*/

const PhotoRenderLarge = ({
  name,
  dob,
  onPressPlusBotton,
}: {
  name: string;
  dob: Date;
  onPressPlusBotton: () => void;
}) => {
  const age = getAge(dob);
  return (
    <Pressable style={styles.largeCard} onPress={onPressPlusBotton}>
      <LinearGradient
        colors={['#E1EDF4', '#BDD5E5']}
        locations={[0, 1]}
        style={styles.gradientBg}
      />
      <View style={styles.largeCardInside}>
        <FastImage
          source={require('@assets/images/Onboarding/onboarding-empty-user.webp')}
          style={styles.largeCardPlaceholder}
        />
        <View
          style={{
            position: 'absolute',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <TopNavIconButton
            withBackground
            colorScheme="blue"
            size="lg"
            icon={
              <PlusIcon
                color={colors.common.white}
                size={18}
                strokeWidth={1.6}
              />
            }
            onPress={onPressPlusBotton}
          />
        </View>
        <View
          style={{
            position: 'absolute',
            left: dimensions[4],
            bottom: dimensions[4],
          }}
        >
          <StyledText style={{ color: colors.primary.yaleBlue }} variant="h2">
            {name}, {age}
          </StyledText>
        </View>
      </View>
    </Pressable>
  );
};
export default PhotoUploadScreen;
