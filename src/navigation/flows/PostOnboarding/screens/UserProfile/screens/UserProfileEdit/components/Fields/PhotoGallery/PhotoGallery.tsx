import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Alert, Linking, Modal, View } from 'react-native';

import * as Crypto from 'expo-crypto';

import {
  uploadImageToCloudinary,
  // uploadImageToCloudinary,
  uploadImageToS3,
  uploadInstagramImageToCloudinary,
} from '@api';
import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
  LoadingModal,
  StyledText,
} from '@components';

import { Image as PickerImage } from 'react-native-image-crop-picker';

import {
  InstagramMediaItem,
  useFetchInitData,
  useInitDataMutation,
  useInstagramTokenQuery,
  useUserDetailsQuery,
  useUserMediaMutation,
} from '@hooks';
import {
  debounce,
  getProfilePicFromGallery,
  Logger,
  QueryKeyGenerator,
} from '@utils';

import { InitData, UserMedia, UserProfile } from '@types';
import { styles } from './styles';
import { AddPhotoRef, Props, SubmitProps } from './types';
import {
  ClearPhotoSheet,
  InvalidPhotoModal,
  PhotoMenuSheet,
  PhotoTile,
} from './components';
import SectionHeader from '../../SectionHeader';
import { AnalyticsManager, EventEnum } from '@managers';
import { useCameraPermission } from 'react-native-vision-camera';

import { useQueryClient } from '@providers';
import { InstagramPhotosScreen } from '@navigation/flows/Onboarding/screens';
import { useNavigation } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { PhotoPicker } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/components';
import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';
import { Positions } from '@components/shared/SortableList/config';
import usePhotoQuery from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/hooks/useSelectedGalleryPhotos/usePhotosQuery';

type NavProps = NativeStackScreenProps<PostOnboardingFlowStackParamList>;

type NavigationProp = NavProps['navigation'];
const PhotoGallery = forwardRef<AddPhotoRef, Props>((props: Props, ref) => {
  const navigation = useNavigation<NavigationProp>();

  const { mutateAsync } = useUserMediaMutation({});
  const { mutateAsync: initMutation } = useInitDataMutation({});
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  useInstagramTokenQuery({});
  const [isLoading, setIsLoading] = useState(false);
  const [isRearranging, setIsRearranging] = useState(false);
  const [unclearPhotoFlow, setUnclearPhotoFlow] = useState<
    'non-human' | 'verification'
  >('non-human');
  const [invalidPhotoModalVisible, setInvalidPhotoModalVisible] =
    useState(false);

  const { data: userMedia = [] } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  const { data: configData } = useFetchInitData();

  const uploadToAws = configData?.awsUploadSources
    ? configData.awsUploadSources['user_media']
    : false;

  const { hasPermission, requestPermission } = useCameraPermission();

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const unclearPhotoRef = useRef<BottomModalRef>(null);
  const [unclearPhotoUri, setUnclearPhotoUri] = useState('');
  const client = useQueryClient();
  const [operation, setOperation] = useState<'ADD' | 'UPDATE'>('ADD');
  const [isVerificationFlow, setIsVerificationFlow] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<TransformedData>();
  const [isVisible, setIsVisible] = useState(false);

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
        const data = uploadToAws
          ? await uploadImageToS3({
              type: 'USER_PIC',
              filePath: image.path,
            })
          : await uploadImageToCloudinary({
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
          publicId: uploadToAws ? null : data.publicId,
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
      uploadToAws,
    ]
  );

  const updatePhotoFromPicker = useCallback(
    async (image: string) => {
      updatePhoto({
        local: image,
        status: 'loading',
        uuid: selectedPhoto ? selectedPhoto.uuid : '',
      });
      // Upload image to cloudinary.
      try {
        const data = uploadToAws
          ? await uploadImageToS3({
              type: 'USER_PIC',
              filePath: image,
            })
          : await uploadImageToCloudinary({
              filePath: image,
              type: 'USER_PIC',
            });
        if (!data) {
          return;
        }
        updatePhoto({
          local: image,
          status: 'success',
          cloudinary: data.url,
          publicId: uploadToAws ? null : data.publicId,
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
      isVerificationFlow,
      onSubmit,
      selectedPhoto,
      updatePhoto,
      uploadToAws,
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
            const item = uploadToAws
              ? await uploadImageToS3({
                  filePath: image,
                  type: 'USER_PIC',
                })
              : await uploadImageToCloudinary({
                  filePath: image,
                  type: 'USER_PIC',
                });

            const data = {
              local: item?.url,
              status: 'success',
              cloudinary: item?.url,
              publicId: uploadToAws ? null : item?.publicId,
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
    [
      addPhoto,
      isVerificationFlow,
      navigation,
      onSubmit,
      updatePhotoFromPicker,
      uploadToAws,
    ]
  );

  const openMediaPicker = useCallback(
    async ({ isUpdate }) => {
      if (isUpdate) {
        navigation.navigate('MediaPicker', {
          isOnboarding: false,
          maxLimit: 1,
          onSelectPhotos: async (photos: string[]) => {
            const image = photos[0];
            await updatePhotoFromPicker(image);
          },
        });
      } else {
        navigation.navigate('MediaPicker', {
          isOnboarding: false,
          maxLimit: 5 - userMedia.length,
          onSelectPhotos: async (photos: string[]) => {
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
              const uuid = idMap.get(item?.filePath ?? '') ?? '';
              return {
                local: item?.url,
                status: 'success',
                cloudinary: item?.url,
                publicId: uploadToAws ? null : item?.publicId,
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
      uploadToAws,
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
        const data = uploadToAws
          ? await uploadImageToS3({
              type: 'USER_PIC',
              filePath: image.path,
            })
          : await uploadImageToCloudinary({
              type: 'USER_PIC',
              filePath: image.path,
            });

        if (!data) return;
        addPhoto(
          {
            local: image.path,
            status: 'success',
            cloudinary: data.url,
            publicId: uploadToAws ? null : data.publicId,
            uuid,
          },
          isVerificationFlow
        );
        onSubmit({ isUpdate: false });
      } catch (error) {
        addPhoto({ local: '', status: 'failure', uuid }, isVerificationFlow);
      }
    },
    [addPhoto, isVerificationFlow, onSubmit, uploadToAws]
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

  const galleryPress = useCallback(async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Gallery Button',
    });
    if (configData?.isCustomMediaPickerEnabled) {
      openMediaPicker({ isUpdate: operation === 'UPDATE' ? true : false });
    } else {
      try {
        const profilePic = await getProfilePicFromGallery();
        if (!profilePic) {
          return;
        }
        bottomSheetRef.current?.dismiss();

        await triggerUpload(profilePic);
      } catch (error) {
        Logger.error({
          error: new Error('Failed to obtain profile pic'),
        });
      }
    }
    bottomSheetRef.current?.dismiss();
  }, [
    configData?.isCustomMediaPickerEnabled,
    openMediaPicker,
    operation,
    triggerUpload,
  ]);

  const cameraPress: () => void = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Camera Button',
    });
    if (hasPermission) {
      try {
        openCameraPicker({ isUpdate: operation === 'UPDATE' });
        bottomSheetRef.current?.dismiss();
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
          bottomSheetRef.current?.dismiss();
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
      bottomSheetRef.current?.present();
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
  const onPressEditButton = (data) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Change Button',
    });
    setSelectedPhoto(data);
    setOperation('UPDATE');
    // const photos = getSelectedPhotosArray();
    setTimeout(() => {
      // const isFirstPhoto = photos[0].id === data.id;
      // if (!isFirstPhoto) {
      //   menuSheetRef.current?.present();
      // } else {
      bottomSheetRef.current?.present();
      // }
    }, 0);
  };

  const updatePhotoCTA = () => {
    menuSheetRef.current?.dismiss();
    setOperation('UPDATE');
    bottomSheetRef.current?.present();
  };
  const removePhotoCTA = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Remove Button',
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
          <SectionHeader
            field="photo-gallery"
            heading="Add Photos"
            subHeading={'Hold and drag to reorder your photos'}
          />
        </View>

        <PhotoTile
          isLoading={isLoading || isRearranging}
          presentUnclearPhotoSheet={presentUnclearPhotoSheet}
          selectedPhotos={selectedPhotos}
          updatePhoto={onPressEditButton}
          onPressPlusBotton={() => onPressPlusButton('normal')}
          onShuffleImages={debouncedShuffle}
        />
      </View>
      <BottomSheet ref={bottomSheetRef}>
        <View style={styles.bottomSheet}>
          <StyledText variant="h4">Add Photos from</StyledText>
          <PhotoPicker
            fromBottomSheet
            cameraPress={cameraPress}
            galleryPress={galleryPress}
            onSelectPhoto={() => {
              setIsVisible(true);
            }}
          />
        </View>
      </BottomSheet>
      <BottomModal ref={menuSheetRef}>
        <PhotoMenuSheet removeCTA={removePhotoCTA} updateCTA={updatePhotoCTA} />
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
      <Modal visible={isVisible}>
        <InstagramPhotosScreen
          isOnboarding={false}
          maxLimit={5 - userMedia.length}
          onClose={() => {
            setIsVisible(false);
          }}
          onPressSelect={(items) => {
            addInstagramPhotos(items);
            setIsVisible(false);
            bottomSheetRef.current?.dismiss();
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
