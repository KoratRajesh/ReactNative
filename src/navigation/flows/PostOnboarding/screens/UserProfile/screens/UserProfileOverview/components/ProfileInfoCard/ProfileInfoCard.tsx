import * as Crypto from 'expo-crypto';
import * as MediaLibrary from 'expo-media-library';

import { AnalyticsManager, EventEnum } from '@managers';
import { InitData, UserMedia, UserProfile } from '@types';
import {
  MetaInfoStorageKeys,
  StorageKeys,
  asyncStorage,
  primitiveStorage,
} from '@storage';
import { Modal, View } from 'react-native';
import { Props, SubmitProps } from './types';
import { dimensions, gradients } from '@foundation';
import {
  useAIPromptCache,
  useAiProfileFeatureStatus,
  useFetchInitData,
  useUserDetailsQuery,
  useUserMediaMutation,
} from '@hooks';
import { useCallback, useEffect, useMemo, useState } from 'react';

import Avatar from '../Avatar';
import BehaviorScoreIntroModal from '../BehaviorScoreIntroModal';
import ImproveYourProfileCard from '../ImproveYourProfileCard';
import { LinearGradient } from 'expo-linear-gradient';
import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';
import { QueryKeyGenerator } from '@utils';
import { Show } from '@components';
import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';
import { navigate } from '@navigation/NavigationService';
import styles from './styles';
import { uploadImageToS3 } from '@api';
import { useAnimatedStyle } from 'react-native-reanimated';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import usePhotoQuery from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/hooks/useSelectedGalleryPhotos/usePhotosQuery';
import { useQueryClient } from '@providers';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MAX_PHOTOS = 6;

const ProfileInfoCard = ({ scrollBsSection }: Props) => {
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });
  const { data: config } = useFetchInitData();
  const navigation = useNavigation<PostOnboardingNavigationProp>();
  const isFocused = useIsFocused();
  // const [animationFinish, setAnimationFinish] = useState(false);
  const [showIntroModal, setShowIntroModal] = useState(false);
  // const [bsCardY, setBsCardY] = useState<number>(0);

  const { top } = useSafeAreaInsets();
  const wrapperStyle = useAnimatedStyle(() => {
    return {
      paddingTop: Math.max(top, dimensions[12]),
    };
  });

  const introShown = !!config?.userAppConfig?.behaviorScore?.introShown;
  const bookmarkIntroShown =
    !!config?.userAppConfig?.bookmarkIntro?.introModalShown;
  const bookmarkTooltipShown =
    !!config?.userAppConfig?.bookmarkIntro?.tooltipShown;

  useEffect(() => {
    // if (!animationFinish) return;
    if (isFocused) {
      const shouldShowIntro =
        !introShown && !(bookmarkIntroShown && !bookmarkTooltipShown);
      if (shouldShowIntro) {
        setShowIntroModal(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [introShown, bookmarkIntroShown, isFocused]);

  const { data: aiCache } = useAIPromptCache();
  const { data: prompts = [] } = useUserDetailsQuery({
    select: (data) => data.bioPromptResponses,
  });
  const isAnyPromptEligibleForAiTag = useMemo(() => {
    if (!aiCache?.cache?.length || !prompts?.length) return false;
    return prompts.some((prompt) => {
      if (prompt.is_external) return false;
      const isSuperbAnswer = aiCache.cache.some(
        (item) => item.prompt === prompt.prompt && !prompt.is_external
      );
      return !isSuperbAnswer;
    });
  }, [aiCache?.cache, prompts]);
  const aiPromptVisible = prompts.length < 2 || isAnyPromptEligibleForAiTag;

  const navigateToProfileEditScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Edit profile top button',
      properties: {
        current_profile_completion_score: percentComplete,
        is_ai_for_profile_purchased: isAiProfileLifetime,
        is_profile_verified: userData?.verificationState === 'VERIFIED',
        is_ai_tag_on_prompt_visible: aiPromptVisible,
      },
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { incognitoStatus: false, openFrom: 'profile_landing' },
    });
  };

  const onTapCloseIntro = () => {
    setShowIntroModal(false);
    scrollBsSection();
  };

  const { mutateAsync } = useUserMediaMutation({});
  const { aiProfileAssistantAvailable, isAiProfileLifetime } =
    useAiProfileFeatureStatus();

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
    }),
  });

  const client = useQueryClient();
  const { data: userMedia = [] } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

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

  const {
    data: photoData,
    addMultiplePhotos,
    addPhoto,
    // removePhoto,
    updatePhoto,
    getSelectedPhotosArray,
  } = usePhotoQuery({
    initialData: userMedia.filter(
      (media) => media.humanFaceReviewState !== 'PLACEHOLDER'
    ),
  });

  const selectedPhotos = photoData?.selectedPhotos || new Map();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<TransformedData>();
  const [isVerificationFlow, setIsVerificationFlow] = useState(false);

  //TODO: remove this
  useEffect(() => {
    console.log(isLoading);
    setSelectedPhoto({});
    setIsVerificationFlow(false);
  }, [isLoading]);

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
          caption: item.caption,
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
          caption: item.caption,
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

  const getCachedReferencePhoto = async () => {
    const cachedReferencePhoto =
      (await asyncStorage.getItem(StorageKeys.CachedReferenceImagePath)) || '';
    return cachedReferencePhoto;
  };

  const navigateToAiFlow = useCallback(
    async (showSuccess: boolean) => {
      primitiveStorage.delete(MetaInfoStorageKeys.UpdateImageData);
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
            isOnboarding: false,
          });
        }
      } else {
        navigate('AiPhotoPickerInstructions', {
          maxLimit: 6 - userMedia.length,
          openMediaPicker: openMediaPicker,
          showSuccess,
          isOnboarding: false,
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
      setTimeout(() => {
        if (didBuyAnything && type === 'AI_PROFILE_ASSISTANT') {
          navigateToAiFlow(true);
        }
      }, 500);
    },
    [navigateToAiFlow]
  );

  const onSuccessAIBioPlans = useCallback(
    (type: string, label: string, didBuyAnything?: boolean) => {
      setTimeout(() => {
        if (didBuyAnything && type === 'AI_PROFILE_ASSISTANT') {
          navigation.navigate('UserProfile', {
            screen: 'UserProfileEdit',
            params: { incognitoStatus: false, scrollToSection: 'prompts' },
          });
        }
      }, 500);
    },
    [navigation]
  );

  const navigateToBehaviorScore = () => {
    setShowIntroModal(false);
    scrollBsSection();
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Behaviour score',
    });
    navigation.navigate('BehaviorScore', { screen: 'BehaviorScoreHome' });
  };

  const usePromptAi =
    primitiveStorage.getBoolean(MetaInfoStorageKeys.UsedMakeItBetterPrompt) ??
    false;
  const useAiPhotoPicker =
    primitiveStorage.getBoolean(MetaInfoStorageKeys.UsedAiPhotoPicker) ?? false;
  const { showAIPhotoPicker, showAiIntro } = useMemo(() => {
    const showAIPhotoPicker =
      aiProfileAssistantAvailable && userMedia.length < 6 && !useAiPhotoPicker;
    const showAiIntro = !usePromptAi || showAIPhotoPicker;
    return { showAIPhotoPicker, showAiIntro };
  }, [
    aiProfileAssistantAvailable,
    useAiPhotoPicker,
    usePromptAi,
    userMedia.length,
  ]);

  const options = useMemo(() => {
    const canShowPhotoPicker =
      aiProfileAssistantAvailable && userMedia.length < 6 && !useAiPhotoPicker;
    const shouldShowIntro = !usePromptAi || canShowPhotoPicker;
    if (!shouldShowIntro) return 'none';
    if (canShowPhotoPicker && !usePromptAi) return 'ai_photo_and_prompt';
    if (canShowPhotoPicker) return 'ai_photo';
    return 'ai_prompt';
  }, [
    aiProfileAssistantAvailable,
    useAiPhotoPicker,
    usePromptAi,
    userMedia.length,
  ]);

  const onPressAIPhotopicker = useCallback(async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Nudge Clicked',
      properties: {
        is_ai_for_profile_purchased: isAiProfileLifetime,
        ai_for_profile_nudge: 'ai_photo',
        options,
      },
    });
    if (isAiProfileLifetime) {
      navigateToAiFlow(false);
    } else {
      navigation.navigate('Monetization', {
        screen: 'AIPlansScreen',
        params: {
          groupType: 'AI_PROFILE_ASSISTANT',
          isSwipeable: false,
          source: 'My Profile Nudge',
          onSuccess: onSuccessAIPlans,
        },
      });
    }
  }, [
    isAiProfileLifetime,
    navigateToAiFlow,
    navigation,
    onSuccessAIPlans,
    options,
  ]);

  const onPressImproveMyBio = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Nudge Clicked',
      properties: {
        is_ai_for_profile_purchased: isAiProfileLifetime,
        options,
        ai_for_profile_nudge: 'ai_prompt',
      },
    });
    if (isAiProfileLifetime || !aiProfileAssistantAvailable) {
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: { incognitoStatus: false, scrollToSection: 'prompts' },
      });
    } else {
      navigation.navigate('Monetization', {
        screen: 'AIPlansScreen',
        params: {
          groupType: 'AI_PROFILE_ASSISTANT',
          isSwipeable: false,
          source: 'My Profile Nudge',
          onSuccess: onSuccessAIBioPlans,
        },
      });
    }
  };

  return (
    <>
      <View style={styles.wrapper}>
        <LinearGradient
          colors={gradients.userProfileHeader}
          style={[styles.gradient, wrapperStyle]}
        />
        <Avatar onPress={navigateToProfileEditScreen} />
        <Show when={showAiIntro}>
          <ImproveYourProfileCard
            showAiPhoto={showAIPhotoPicker}
            showPromptAi={!usePromptAi}
            onPressAIPhotopicker={onPressAIPhotopicker}
            onPressImproveMyBio={onPressImproveMyBio}
          />
        </Show>
      </View>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showIntroModal}
      >
        <BehaviorScoreIntroModal
          onClose={onTapCloseIntro}
          onPress={navigateToBehaviorScore}
        />
      </Modal>
    </>
  );
};

export default ProfileInfoCard;
