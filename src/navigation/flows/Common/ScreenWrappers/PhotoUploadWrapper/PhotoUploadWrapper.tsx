import * as Crypto from 'expo-crypto';

import { uploadImageToS3, uploadInstagramImageToCloudinary } from '@api';
import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  IconButton,
  PlusIcon,
  PrimaryButton,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import {
  InstagramMediaItem,
  useFetchInitData,
  useOnboardingStepsCompletion,
  useUserDetailsMutation,
  useUserDetailsQuery,
  useUserMediaMutation,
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
  getProfilePicFromGallery
} from '@utils';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, ImageBackground, Linking, Modal, View } from 'react-native';
import {
  MenuSheetContent,
  PhotoAssistantModal,
  PhotoPicker,
  PhotoRender,
} from './components';

import { Positions } from '@components/shared/SortableList/config';
import FastImage from '@d11/react-native-fast-image';
import { useFeatureValue } from '@growthbook/growthbook-react';
import { navigate } from '@navigation';
import OptionsModal from '@navigation/aiphotopicker/OptionsModal';
import { styles } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/styles';
import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';
import { useProfileProgress } from '@navigation/flows/Onboarding/hooks';
import { InstagramPhotosScreen } from '@navigation/flows/Onboarding/screens';
import { IncognitoOnModal } from '@navigation/flows/PostOnboarding/components';
import { useQueryClient } from '@providers';
import crashlytics from '@react-native-firebase/crashlytics';
import { useIsFocused } from '@react-navigation/native';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { useCameraPermission } from 'react-native-vision-camera';
import usePhotoQuery from './hooks/useSelectedGalleryPhotos/usePhotosQuery';
import type { Props } from './types';
const PhotoUploadScreen = ({
  incognitoStatus,
  navigateToMediaPicker,
  navigateToNextScreen,
  navigateToRejectedPhotoUpload,
  navigateToCameraCapture,
  showPicker,
  flow,
}: Props) => {
  const optionsModalRef = useRef<BottomModalRef>(null);
  const userType = useFeatureValue('onboarding-photo-upload', 0);
  const queryClient = useQueryClient();
  const { top } = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const { mutateAsync, isLoading, isPaused } = useUserMediaMutation({});
  const { mutateAsync: userMutation } = useUserDetailsMutation({
    onSuccess: () => {
      setSuccessStatus('photos');
    },
  });
  const tooltipClicked = useRef(false);
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const [isRearranging, setIsRearranging] = useState(false);
  const { setSuccessStatus, getFailedKeysWithValues, storeStepStatusLocally } =
    useOnboardingStepsCompletion();
  const { data: configData } = useFetchInitData({});

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      name: data.fullFirstName,
      userMedia: data.userMedia,
      userId: data.userId,
      humanFaceReviewState: data.humanFaceReviewState,
      gender: data.gender,
      dob: data.dob,
    }),
  });
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPhotos,
      eventName: 'opened',
      properties: {
        type: userType == 0 ? 'group A' : userType == 1 ? 'group B' : 'group C',
        'screen variant': userType == 0 ? 'A' : userType == 1 ? 'B' : 'C',
      },
    });
  }, [userType]);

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

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const firstTimeRef = useRef<boolean>(true);
  const firstPlusClickRef = useRef<boolean>(true);
  const photoAssistantModalRef = useRef<BottomModalRef>(null);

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
  const [isIncognitoModalVisible, setIsIncognitoModalVisible] = useState(false);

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
    [addPhoto, selectedPhoto?.uuid, updatePhoto]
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
            },
          });
        }
      } catch (error) {
        crashlytics().recordError(error);
        addPhoto({ local: '', status: 'failure', uuid });
      }
    },
    [addPhoto, flow]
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
    [addPhoto, selectedPhoto?.uuid, updatePhoto]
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
              },
            });
          }
        });
      }
    },
    [addPhoto, flow, navigateToCameraCapture, updatePhotoFromPicker]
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
          maxLimit: 5 - imagesArray.length,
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
  const galleryPress = useCallback(async () => {
    if (configData?.isCustomMediaPickerEnabled) {
      openMediaPicker({ isUpdate: operation === 'UPDATE' ? true : false });
    } else {
      try {
        const profilePic = await getProfilePicFromGallery();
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
    bottomSheetRef.current?.dismiss();
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPhotos,
      eventName: 'Selected upload from gallery',
      properties: {
        'screen variant': userType == 0 ? 'A' : userType == 1 ? 'B' : 'C',
      },
    });
  }, [
    configData?.isCustomMediaPickerEnabled,
    openMediaPicker,
    operation,
    saveImageUriAndUpload,
    uploadImageAndUpdate,
    userType,
  ]);

  const { hasPermission, requestPermission } = useCameraPermission();

  const cameraPress = useCallback(async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPhotos,
      eventName: 'Selected upload from Camera',
      properties: {
        'screen variant': userType == 0 ? 'A' : userType == 1 ? 'B' : 'C',
      },
    });
    if (hasPermission) {
      try {
        openCameraPicker({ isUpdate: operation === 'UPDATE' });
        bottomSheetRef.current?.dismiss();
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
          bottomSheetRef.current?.dismiss();
        } catch (error) {
          Logger.error({
            error: new Error('Failed to obtain profile pic'),
          });
          crashlytics().recordError(error);
        }
      }
    }
  }, [hasPermission, openCameraPicker, operation, requestPermission, userType]);
  const onPressPlusButton = () => {
    if (firstPlusClickRef.current && selectedPhotos.size === 0) {
      photoAssistantModalRef.current?.present();
      firstPlusClickRef.current = false;
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingPictures,
        eventName: 'Photo guide appeared',
      });
      return;
    }
    bottomSheetRef.current?.present();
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
    bottomSheetRef.current?.present();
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
        } as TransformedData;
      });

      addMultiplePhotos(data);
    },
    [addMultiplePhotos]
  );

  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );

  const onPressIncognitoUpload = () => {
    setIsIncognitoModalVisible(false);
    bottomSheetRef.current?.present();
  };

  const onSubmit = async () => {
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
        });
      }
      navigateToRejectedPhotoUpload(
        response.data.human_face_review_state === 'PARTIAL_HUMAN_FACE',
        imageMap.map((im) => im.photoUrl),
        cameraPress,
        galleryPress,
        setOperation
      );
    }
  };

  useEffect(() => {
    let timeout: number;
    if (incognitoStatus) {
      timeout = setTimeout(() => {
        setIsIncognitoModalVisible(true);
      }, 300);
      removeAllPhotos();
    }
    return () => {
      clearTimeout(timeout);
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incognitoStatus]);

  useEffect(() => {
    let timeout: number;
    if (showPicker) {
      timeout = setTimeout(() => {
        bottomSheetRef.current?.present();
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
    optionsModalRef.current?.present();
  };

  const photoRenderer = () => {
    if ((userType === 1 || userType === 2) && selectedPhotos.size === 0) {
      return (
        <PhotoRenderLarge
          dob={userData?.dob || new Date()}
          name={userData?.name || ''}
          onPressPlusBotton={handlePlusButtonPress}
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
  return (
    <BottomSheetProvider>
      <ScreenFrame screenName="Onboarding">
        <View style={[styles.contentWrapper, contentWrapperStyle]}>
          <View style={styles.progressWrapper}>
            <ProfileProgressBar progress={5} />
          </View>
          <ScrollView
            bounces={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.innerWrapper,
              { gap: userType == 0 ? dimensions[4] : dimensions[3] },
            ]}
          >
            <View style={styles.metaText}>
              <StyledText variant="h3">
                {userType <= 1
                  ? '📷 Keep it real. Add your photos!'
                  : '📷 Add photos to make your profile shine'}
              </StyledText>
              <Show fallback={null} when={userType == 0}>
                <StyledText
                  style={{ color: colors.typography.onyx }}
                  variant="b2-m"
                >
                  Hold and drag to reorder your photos
                </StyledText>
              </Show>
            </View>
            {photoRenderer()}
          </ScrollView>
          <View style={styles.buttonWrapper}>
            {userType == 2 && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  maxWidth: '90%',
                }}
              >
                <View
                  style={{
                    width: dimensions[8],
                    height: dimensions[8],
                    marginRight: dimensions[2],
                    borderRadius: borderRadii['xs'],
                    backgroundColor: colors.background.arcticBlue,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <FastImage
                    resizeMode="contain"
                    source={require('@assets/images/Onboarding/bulb-icon.webp')}
                    style={{ width: dimensions[4], height: dimensions[4] }}
                  />
                </View>
                <StyledText
                  style={{ color: colors.typography.onyx }}
                  variant="b2-m"
                >
                  Not sure which photos to use?{' '}
                  <StyledText
                    style={{ color: colors.primary.yaleBlue }}
                    variant="b2-m"
                    onPress={() => {
                      if (tooltipClicked.current) return;
                      AnalyticsManager.logEvent({
                        eventType: EventEnum.OnboardingPhotos,
                        eventName: 'Clicked Photo tips',
                        properties: {
                          'screen variant':
                            userType == 0 ? 'A' : userType == 1 ? 'B' : 'C',
                        },
                      });
                      tooltipClicked.current = true;
                      photoAssistantModalRef.current?.present();
                    }}
                  >
                    Check out our photo tips
                  </StyledText>
                </StyledText>
              </View>
            )}
            <PrimaryButton
              isDisabled={isDisabled}
              isLoading={isLoading ? !isPaused : false}
              label={'Continue'}
              onPress={onSubmit}
            />
          </View>
        </View>
        <BottomSheet ref={bottomSheetRef}>
          <View style={styles.bottomSheet}>
            <StyledText>Add Photos from</StyledText>
            <PhotoPicker
              fromBottomSheet
              cameraPress={cameraPress}
              galleryPress={galleryPress}
              onSelectPhoto={() => {
                setIsInstagramScreenVisible(true);
              }}
            />
          </View>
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
            maxLimit={5 - selectedPhotos.size}
            onClose={() => {
              setIsInstagramScreenVisible(false);
            }}
            onPressSelect={(items) => {
              addInstagramPhotos(items);
              setIsInstagramScreenVisible(false);
              bottomSheetRef.current?.dismiss();
            }}
          />
        </Modal>
        <Modal
          transparent
          animationType="fade"
          visible={isIncognitoModalVisible}
        >
          <IncognitoOnModal
            screen="photo"
            onClose={() => setIsIncognitoModalVisible(false)}
            onPressCTA={onPressIncognitoUpload}
          />
        </Modal>
        <Modal
          transparent
          animationType="fade"
          visible={isFocused ? isApprovalModalVisible : false}
        >
          <PhotoApprovalModal onSubmit={marchForward} />
        </Modal>
        <BottomModal ref={photoAssistantModalRef}>
          <PhotoAssistantModal onPress={onPhotoAssistantContinue} />
        </BottomModal>
      </ScreenFrame>
      <OptionsModal
        ref={optionsModalRef}
        onAiPhotoPress={() => {
          optionsModalRef.current?.dismiss();
          navigate('AiPhotoPickerInstructions', {
            maxLimit: 6,
            openMediaPicker: openMediaPicker,
            isOnboarding: true
          });
        }}
        onGalleryPress={() => {
          optionsModalRef.current?.dismiss();
          userType === 2 ? galleryPress() : onPressPlusButton();
        }}
      />
    </BottomSheetProvider>
  );
};

const PhotoRenderLarge = ({
  name,
  dob,
  onPressPlusBotton,
}: {
  name: string;
  dob: Date;
  onPressPlusBotton?: () => void;
}) => {
  const age = getAge(dob);
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ImageBackground
        source={require('@assets/images/Onboarding/onboarding-empty-user.webp')}
        imageStyle={{
          borderRadius: dimensions[4],
          borderWidth: 1,
          borderColor: colors.divider.dividerBlueDiv,
        }}
        style={{
          width: 335,
          height: 360,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            position: 'absolute',
            left: dimensions[4],
            bottom: dimensions[4],
          }}
        >
          <StyledText style={{ color: colors.primary.yaleBlue }} variant="h3">
            {name}, {age}
          </StyledText>
        </View>
        <IconButton
          icon={<PlusIcon />}
          size="lg"
          onPress={onPressPlusBotton || (() => { })}
        />
      </ImageBackground>
    </View>
  );
};
export default PhotoUploadScreen;
