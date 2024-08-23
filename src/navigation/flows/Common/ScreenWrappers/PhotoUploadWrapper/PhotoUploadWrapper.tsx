import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Linking, Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Crypto from 'expo-crypto';
import crashlytics from '@react-native-firebase/crashlytics';
import { useCameraPermission } from 'react-native-vision-camera';
import { colors, dimensions } from '@foundation';
import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import { Logger, QueryKeyGenerator, getProfilePicFromGallery } from '@utils';

import {
  uploadImageToCloudinary,
  uploadImageToS3,
  uploadInstagramImageToCloudinary,
} from '@api';
import {
  BaseButton,
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';

import {
  useUserMediaMutation,
  useFetchInitData,
  InstagramMediaItem,
  useUserDetailsQuery,
  useUserDetailsMutation,
} from '@hooks';

import type { Props } from './types';
import { InitData, UserMedia, UserProfile } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';

import { IncognitoOnModal } from '@navigation/flows/PostOnboarding/components';
import { useQueryClient } from '@providers';
import { ScrollView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import { getRandomImages } from './utils';
import FastImage from 'react-native-fast-image';
import { useIsFocused } from '@react-navigation/native';
import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';
import { styles } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/styles';
import {
  MenuSheetContent,
  PhotoPicker,
  PhotoRender,
  PhotoAssistantModal,
} from './components';
import { useProfileProgress } from '@navigation/flows/Onboarding/hooks';
import {
  PhotoApprovalModal,
  ProfileProgressBar,
} from '@navigation/flows/Onboarding/components';
import { InstagramPhotosScreen } from '@navigation/flows/Onboarding/screens';
import usePhotoQuery from './hooks/useSelectedGalleryPhotos/usePhotosQuery';
import { useScreenCapture } from './useScreenCapture';
const genderCamelcaseMap = {
  Male: 'male',
  Female: 'female',
  'Non-Binary': 'nonBinary',
};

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
  const { top } = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const { mutateAsync, isLoading, isPaused } = useUserMediaMutation({});
  const { mutateAsync: userMutation } = useUserDetailsMutation({});
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };

  const { data: configData } = useFetchInitData({});

  const uploadToAws = configData
    ? configData.awsUploadSources['user_media']
    : false;

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      userMedia: data.userMedia,
      userId: data.userId,
      humanFaceReviewState: data.humanFaceReviewState,
      gender: data.gender,
    }),
  });

  const metaInfoToRender = useMemo(() => {
    if (!configData || !userData?.gender)
      return {
        images: [],
        text: '',
      };
    return {
      images: getRandomImages(configData.photoUploadPlaceholder.images, 2),
      text: configData.photoUploadPlaceholder['text'][
        genderCamelcaseMap[userData?.gender]
      ],
    };
  }, [configData, userData?.gender]);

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
  const firstTimePhotoSetter = useRef<boolean>(true);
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
    getProfilePhoto,
    updatePhoto,
    getSelectedPhotosArray,
  } = usePhotoQuery({ initialData: userData?.userMedia ?? [] });
  const isImageUploadLoading = getStatusArray().includes('loading');

  const marchForward = useCallback(() => {
    setIsApprovalModalVisible(false);
    navigateToNextScreen(getProfilePhoto());
  }, [getProfilePhoto, navigateToNextScreen]);

  const selectedPhotos = useMemo(() => {
    if (!photosData) return new Map<string, TransformedData>();
    return photosData.selectedPhotos;
  }, [photosData]);

  const [showUserImages, setShowUserImages] = useState(false);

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
      setShowUserImages(true);
      // Upload image to cloudinary.
      try {
        const data = uploadToAws
          ? await uploadImageToS3({
              type: 'USER_PIC',
              filePath: imagepath,
            })
          : await uploadImageToCloudinary({
              filePath: imagepath,
              type: 'USER_PIC',
            });
        if (!data) {
          return;
        }
        AnalyticsManager.logEvent({
          eventType: EventEnum.OnboardingPictures,
          eventName: 'Pictures Uploaded - Cloudinary',
          properties: {
            url: data.url,
          },
        });
        updatePhoto({
          local: imagepath,
          status: 'success',
          cloudinary: data.url,
          uuid: selectedPhoto?.uuid ?? '',
          publicId: uploadToAws ? null : data.publicId,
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
    [addPhoto, selectedPhoto?.uuid, updatePhoto, uploadToAws]
  );

  const saveImageUriAndUpload = useCallback(
    async (imagepath: string) => {
      const uuid = Crypto.randomUUID();
      addPhoto({
        local: imagepath,
        status: 'loading',
        uuid,
      });
      setShowUserImages(true);
      try {
        const data = uploadToAws
          ? await uploadImageToS3({
              type: 'USER_PIC',
              // base64: '',
              filePath: imagepath,
            })
          : await uploadImageToCloudinary({
              filePath: imagepath,
              type: 'USER_PIC',
            });
        if (!data) {
          return;
        }
        AnalyticsManager.logEvent({
          eventType: EventEnum.OnboardingPictures,
          eventName: 'Pictures Uploaded - Cloudinary',
          properties: {
            imageUrl: data.url,
          },
        });
        addPhoto({
          local: imagepath,
          status: 'success',
          cloudinary: data.url,
          publicId: uploadToAws ? null : data.publicId,
          uuid,
        });
      } catch (error) {
        crashlytics().recordError(error);
        addPhoto({ local: '', status: 'failure', uuid });
      }
    },
    [addPhoto, uploadToAws]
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
      setShowUserImages(true);
      // Upload image to cloudinary.
      try {
        const data = uploadToAws
          ? await uploadImageToS3({
              type: 'USER_PIC',

              filePath: image,
            })
          : await uploadImageToCloudinary({
              type: 'USER_PIC',
              filePath: image,
            });
        if (!data) {
          return;
        }
        AnalyticsManager.logEvent({
          eventType: EventEnum.OnboardingPictures,
          eventName: 'Pictures Uploaded - Cloudinary',
          properties: {
            url: data.url,
          },
        });
        updatePhoto({
          local: image,
          status: 'success',
          cloudinary: data.url,
          uuid: selectedPhoto?.uuid ?? '',
          publicId: uploadToAws ? null : data.publicId,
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
    [addPhoto, selectedPhoto?.uuid, updatePhoto, uploadToAws]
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
          setShowUserImages(true);
          const item = uploadToAws
            ? await uploadImageToS3({
                filePath: photo,
                type: 'USER_PIC',
              })
            : await uploadImageToCloudinary({
                filePath: photo,
                type: 'USER_PIC',
              });

          const data = {
            local: item?.url,
            status: 'success',
            cloudinary: item?.url,
            publicId: uploadToAws ? null : item?.publicId,
            uuid,
          } as TransformedData;

          addPhoto(data);
        });
      }
    },
    [addPhoto, navigateToCameraCapture, updatePhotoFromPicker, uploadToAws]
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
          maxLimit: 4 - imagesArray.length,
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
            setShowUserImages(true);
            const requests = photos.map((item) => {
              return uploadToAws
                ? uploadImageToS3({
                    filePath: item,
                    type: 'USER_PIC',
                  })
                : uploadImageToCloudinary({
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
                publicId: uploadToAws ? null : item?.publicId,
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
      uploadToAws,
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
  }, [
    configData?.isCustomMediaPickerEnabled,
    openMediaPicker,
    operation,
    saveImageUriAndUpload,
    uploadImageAndUpdate,
  ]);

  const { hasPermission, requestPermission } = useCameraPermission();

  const cameraPress = useCallback(async () => {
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
  }, [hasPermission, openCameraPicker, operation, requestPermission]);

  const onPressPlusButton = () => {
    bottomSheetRef.current?.present();
    setOperation('ADD');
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
      setShowUserImages(true);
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
    if (
      response.data.human_face_review_state === 'APPROVED' ||
      response.data.human_face_review_state === 'UNDER_REVIEW'
    ) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingPictures,
        eventName: 'Pictures Updated - Backend',
        properties: {
          imagesArray,
        },
      });
      const profileImage = getProfilePhoto();
      navigateToNextScreen(profileImage);
      if (flow === 'onboarding') {
        userMutation({
          onboardingStatus: 'PROFILE_PHOTOS',
          isOnboarding: true,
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

      navigateToRejectedPhotoUpload(
        response.data.human_face_review_state === 'PARTIAL_HUMAN_FACE',
        imageMap.map((im) => im.photoUrl)
      );
    }
  };

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (incognitoStatus) {
      timeout = setTimeout(() => {
        setIsIncognitoModalVisible(true);
      }, 300);
      setShowUserImages(true);
      removeAllPhotos();
    }
    return () => {
      clearTimeout(timeout);
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incognitoStatus]);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (showPicker) {
      timeout = setTimeout(() => {
        bottomSheetRef.current?.present();
      }, 300);
      setShowUserImages(true);
    }
    return () => {
      clearTimeout(timeout);
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showPicker]);

  useEffect(() => {
    if (firstTimePhotoSetter.current && selectedPhotos.size > 0) {
      setShowUserImages(true);
      firstTimePhotoSetter.current = false;
    }
    photoAssistantModalRef.current?.present();
  }, [selectedPhotos.size]);

  const isDisabled =
    selectedPhotos.size < 1 || isLoading || isImageUploadLoading;

  console.log('PhotoUploadScreen render');

  useScreenCapture();

  return (
    <BottomSheetProvider>
      <ScreenFrame screenName="Onboarding">
        <View style={[styles.contentWrapper, contentWrapperStyle]}>
          <ProfileProgressBar progress={5} />
          <ScrollView
            bounces={false}
            contentContainerStyle={styles.innerWrapper}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.metaText}>
              <StyledText variant="h3">
                📷 Add a photo with your face
              </StyledText>
              <StyledText
                style={{ color: colors.typography.onyx }}
                variant="b2-m"
              >
                Add at least 1 photo to continue. You can change these photos
                later
              </StyledText>
            </View>
            <View style={styles.tagline}>
              <Show when={!!userData}>
                <Show
                  when={userData?.gender === 'Male'}
                  fallback={
                    <>
                      <View style={{ flexDirection: 'row' }}>
                        <FastImage
                          source={{ uri: metaInfoToRender.images[0] }}
                          style={styles.avatar}
                        />
                        <FastImage
                          source={{ uri: metaInfoToRender.images[1] }}
                          style={[styles.avatar, { right: 7 }]}
                        />
                      </View>
                      <StyledText style={{ flex: 1 }} variant="c1-m">
                        {metaInfoToRender.text}
                      </StyledText>
                    </>
                  }
                >
                  <StyledText style={{ flex: 1 }} variant="c1-m">
                    {metaInfoToRender.text}
                  </StyledText>
                </Show>
              </Show>
            </View>
            <Show
              when={!showUserImages}
              fallback={
                <PhotoRender
                  isOnboarding
                  selectedPhotos={selectedPhotos}
                  updatePhoto={onPressEditButton}
                  onPressPlusBotton={onPressPlusButton}
                />
              }
            >
              <PhotoPicker
                cameraPress={cameraPress}
                galleryPress={galleryPress}
                onSelectPhoto={() => {
                  setIsInstagramScreenVisible(true);
                }}
              />
            </Show>
          </ScrollView>
          <View style={styles.buttonWrapper}>
            <BaseButton
              isDisabled={isDisabled}
              // eslint-disable-next-line react/jsx-no-leaked-render
              isLoading={isLoading && !isPaused}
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
            maxLimit={4 - selectedPhotos.size}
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
          <PhotoAssistantModal onPress={() => console.log('dsaasd')} />
        </BottomModal>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default PhotoUploadScreen;
