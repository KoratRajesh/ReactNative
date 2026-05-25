// import * as MediaLibrary from 'expo-media-library';

import {
  // AddPhotosQuicklyModal,
  Card,
  ProfileProgressBar,
  VerificationResultModal,
  ViewProfileSheet,
} from './components';
import { AnalyticsManager, EventEnum } from '@managers';
import { AppState, AppStateStatus, Modal, View } from 'react-native';
import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  FloatingButton,
  OutlinedText,
  ScreenFrame,
  TopNavIconButton,
} from '@components';
// import {
//   MetaInfoStorageKeys,
//   StorageKeys,
//   asyncStorage,
//   primitiveStorage,
// } from '@storage';
import { colors, dimensions } from '@foundation';
import { queryClient, useQueryClient } from '@providers';
import {
  // useAiProfileFeatureStatus,
  useUserDetailsQuery,
  useWelcomeApiQuery,
} from '@hooks';
import { EventRegister } from 'react-native-event-listeners';
import { useCallback, useEffect, useRef, useState } from 'react';

import Animated from 'react-native-reanimated';
import type { EditCardRef } from './components/Card/types';
import FastImage from '@d11/react-native-fast-image';
import { PauseInfoModal } from '@navigation/flows/Common';
import type { Props } from './types';
import { QueryKeyGenerator } from '@utils';
import RejectedPhotoBlocker from '../../../RejectedPhotoBlocker';
import { UserProfile } from '@types';
import { getFirstEmptyField } from '../../../ProfileCompletion/utils';
// import { navigate } from '@navigation/NavigationService';
import { rejectedMessageText } from '@navigation/flows/Common/ScreenWrappers/RejectedPhotoWrapper/RejectedPhotoWrapper';
import styles from './styles';
import { useIsFocused } from '@react-navigation/native';
// import usePhotoQuery from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/hooks/useSelectedGalleryPhotos/usePhotosQuery';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// const MAX_PHOTOS = 6;
const UserProfileEditScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: 0,
    paddingTop: Math.max(top, dimensions[12]),
  };
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      poseChallengeLog: data.poseChallengeLog,
      verificationState: data.verificationState,
      flowName: data.flowName,
      interests: data.interests,
      userBio: data.userBio,
    }),
  });
  const editCardRef = useRef<EditCardRef>(null);

  const [isBlockerModalVisible, setIsBlockerModalVisible] = useState(false);
  // const [showProfileCompleteModal, setShowProfileCompleteModal] =
  //   useState(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const { data } = useUserDetailsQuery();
  const viewProfileRef = useRef<BottomSheetRef>(null);
  const openedRef = useRef(false);
  const profileRef = useRef<UserProfile | undefined>(undefined);
  const { data: welcomeData } = useWelcomeApiQuery();
  useEffect(() => {
    const profileData = queryClient.getQueryData<UserProfile>(
      QueryKeyGenerator.SelfUser()
    );
    profileRef.current = profileData;
  }, []);

  const isFocused = useIsFocused();
  const interestsCount = userData?.interests?.length ?? 0;

  const { data: userMedia = [] } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  useEffect(() => {
    if (!openedRef.current) {
      const hasCaption =
        userMedia?.some((item) => !!item.caption?.trim()) ?? false;
      const photosCount = userMedia?.length ?? 0;
      openedRef.current = true;
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'Opened',
        properties: {
          profile_completion_percentage: data?.profileCompletionPercentage,
          onboarding_mode: userData?.flowName,
          interests_section_state: interestsCount > 0 ? 'edit' : 'add',
          no_of_interests: interestsCount,
          source: route.params?.openFrom,
          caption_added: hasCaption ? 'yes' : 'no',
          photo_added: photosCount > 0 ? 'yes' : 'no',
          bio_added: userData?.userBio ? 'yes' : 'no',
        },
      });
    }
    if (!isFocused) {
      const differingFields: Partial<UserProfile> = {};
      for (const key of Object.keys(profileRef.current ?? {})) {
        if (
          data &&
          profileRef.current &&
          profileRef.current[key] !== data[key]
        ) {
          differingFields[key] = data[key];
        }
      }
      profileRef.current = data;
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'Navigated From Screen',
        properties: {
          profile_completion_percentage: data?.profileCompletionPercentage,
          onboarding_mode: userData?.flowName,
          ...differingFields,
          previousCompletionPercentage:
            profileRef.current?.profileCompletionPercentage,
        },
      });
    }
  }, [
    data,
    isFocused,
    userData?.flowName,
    interestsCount,
    route.params?.openFrom,
    userMedia,
    userData?.userBio,
  ]);

  const getChangeStatus = (oldValue?: string, newValue?: string) => {
    if (!oldValue && newValue) return 1; // Added
    if (!newValue) return 2; // Does Not Exist or Removed
    if (oldValue && newValue) return 0; // Exists
  };

  // const [isAddPhotosQuicklyModalVisible, setIsAddPhotosQuicklyModalVisible] =
  //   useState(false);
  // const { aiProfileAssistantAvailable, isAiProfileLifetime } =
  //   useAiProfileFeatureStatus();

  // const getCachedReferencePhoto = async () => {
  //   const cachedReferencePhoto =
  //     (await asyncStorage.getItem(StorageKeys.CachedReferenceImagePath)) || '';
  //   return cachedReferencePhoto;
  // };

  // const { data: photoData } = usePhotoQuery({ initialData: userMedia });
  // const selectedPhotos = photoData?.selectedPhotos || new Map();
  // const openMediaPicker = useCallback(async ({ isUpdate }) => {
  // if (isUpdate) {
  //   navigation.navigate('MediaPicker', {
  //     isOnboarding: false,
  //     maxLimit: 1,
  //     onSelectPhotos: async (photos: string[]) => {
  //       setIsLoading(true);
  //       const image = photos[0];
  //       await updatePhotoFromPicker(image);
  //       setIsLoading(false);
  //     },
  //   });
  // } else {
  //   navigation.navigate('MediaPicker', {
  //     isOnboarding: false,
  //     maxLimit: MAX_PHOTOS - userMedia.length,
  //     onSelectPhotos: async (photos: string[]) => {
  //       setIsLoading(true);
  //       const idMap: Map<string, string> = new Map();
  //       addMultiplePhotos(
  //         photos.map((item) => {
  //           const uuid = Crypto.randomUUID();
  //           idMap.set(item, uuid);
  //           return {
  //             local: item,
  //             status: 'loading',
  //             cloudinary: '',
  //             uuid,
  //           };
  //         }),
  //         isVerificationFlow
  //       );
  //       const requests = photos.map((item) => {
  //         return uploadImageToS3({
  //           filePath: item,
  //           type: 'USER_PIC',
  //         });
  //       });
  //       const results = await Promise.all(requests);
  //       const data = results.map((item) => {
  //         const uuid = idMap.get(item?.filePath ?? '') ?? '';
  //         return {
  //           local: item?.url,
  //           status: 'success',
  //           cloudinary: item?.url,
  //           uuid,
  //         } as TransformedData;
  //       });
  //       addMultiplePhotos(data, isVerificationFlow);
  //       setTimeout(() => {
  //         onSubmit({ isUpdate: false });
  //       }, 1000);
  //     },
  //   });
  // }
  // }, []);

  // const navigateToAiFlow = useCallback(
  //   async (showSuccess: boolean) => {
  //     if (
  //       userData?.poseChallengeLog.url &&
  //       userData?.poseChallengeLog.url.length > 0 &&
  //       userData?.verificationState === 'VERIFIED'
  //     ) {
  //       const cachedReferencePhoto = await getCachedReferencePhoto();
  //       if (cachedReferencePhoto.length > 0) {
  //         const { status, accessPrivileges } =
  //           await MediaLibrary.getPermissionsAsync(false, ['photo']);
  //         if (status !== 'granted' || accessPrivileges !== 'all') {
  //           navigate('FullGalleryAccess', {
  //             referenceImage: cachedReferencePhoto,
  //             // openMediaPicker,
  //             isOnboarding: false,
  //             maxLimit: 6 - (selectedPhotos.size ?? 0),
  //           });
  //         } else {
  //           navigate('ScanPhotos', {
  //             referenceImage: cachedReferencePhoto,
  //             maxLimit: 6 - (selectedPhotos.size ?? 0),
  //             // openMediaPicker: openMediaPicker,
  //             isOnboarding: false,
  //             userPhotoType: 'saved_photos',
  //           });
  //         }
  //       } else {
  //         navigate('AiPhotoPickerInstructions', {
  //           maxLimit: 6 - userMedia.length,
  //           // openMediaPicker,
  //           showSuccess,
  //         });
  //       }
  //     } else {
  //       navigate('AiPhotoPickerInstructions', {
  //         maxLimit: 6 - userMedia.length,
  //         // openMediaPicker,
  //         showSuccess,
  //       });
  //     }
  //   },
  //   [
  //     // openMediaPicker,
  //     selectedPhotos.size,
  //     userData?.poseChallengeLog.url,
  //     userData?.verificationState,
  //     userMedia.length,
  //   ]
  // );

  // const onSuccessAIPlans = useCallback(
  //   (type: string, label: string, didBuyAnything?: boolean) => {
  //     if (didBuyAnything && type === 'AI_PROFILE_ASSISTANT') {
  //       setTimeout(() => {
  //         navigateToAiFlow(true);
  //       }, 500);
  //     }
  //   },
  //   [navigateToAiFlow]
  // );

  // const onAiPhotoPress = useCallback(async () => {
  //   if (isAiProfileLifetime) {
  //     navigateToAiFlow(false);
  //   } else {
  //     navigation.navigate('Monetization', {
  //       screen: 'AIPlansScreen',
  //       params: {
  //         groupType: 'AI_PROFILE_ASSISTANT',
  //         isSwipeable: false,
  //         source: 'Update Profile Nudge',
  //         onSuccess: onSuccessAIPlans,
  //       },
  //     });
  //   }
  // }, [isAiProfileLifetime, navigateToAiFlow, navigation, onSuccessAIPlans]);

  // const onAddPhotosQuickly = () => {
  //   primitiveStorage.delete(MetaInfoStorageKeys.UpdateImageData);
  //   setIsAddPhotosQuicklyModalVisible(false);
  //   onAiPhotoPress();
  // };

  // const isMoreThan7Days = (lastShownISO: string | undefined): boolean => {
  //   if (!lastShownISO) return true;
  //   const lastShownTime = new Date(lastShownISO).getTime();
  //   const now = Date.now();
  //   const diffDays = (now - lastShownTime) / (1000 * 60 * 60 * 24);
  //   return diffDays > 7;
  // };
  // useEffect(() => {
  //   if (route.params?.openFrom !== 'profile_landing') return;
  //   if (!aiProfileAssistantAvailable) return;
  //   if (
  //     (data?.userMedia ?? []).length > 3 ||
  //     data?.userMedia.some(
  //       (media) => media.humanFaceReviewState === 'PLACEHOLDER'
  //     )
  //   )
  //     return;
  //   const lastShown = primitiveStorage.getString(
  //     MetaInfoStorageKeys.AddImageUsingAI
  //   );
  //   if (isMoreThan7Days(lastShown)) {
  //     setIsAddPhotosQuicklyModalVisible(true);
  //     primitiveStorage.set(
  //       MetaInfoStorageKeys.AddImageUsingAI,
  //       new Date().toISOString()
  //     );
  //   }
  // }, [aiProfileAssistantAvailable, data?.userMedia, route.params?.openFrom]);

  const logEvent = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Save',
      properties: {
        onboarding_mode: userData?.flowName,
        profile_completion_percentage: data?.profileCompletionPercentage,
        source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
        new_pc_score: data?.profileCompletionPercentage || 0,
        old_pc_score: profileRef.current?.profileCompletionPercentage || 0,
        new_photo_count: data?.userMedia?.length || 0,
        old_photo_count: profileRef.current?.userMedia?.length || 0,
        new_prompt_count: data?.bioPromptResponses?.length || 0,
        old_prompt_count: profileRef.current?.bioPromptResponses?.length || 0,
        new_bl_count: data?.watchlist?.length || 0,
        old_bl_count: profileRef.current?.watchlist?.length || 0,
        new_ma_count: data?.artists?.length || 0,
        old_ma_count: profileRef.current?.artists?.length || 0,
        name_hidden: data?.isNameHidden,
        work: getChangeStatus(profileRef.current?.work, data?.work),
        school: getChangeStatus(profileRef.current?.school, data?.school),
        height: getChangeStatus(profileRef.current?.height, data?.height),
        hometown: getChangeStatus(profileRef.current?.hometown, data?.hometown),
        religious_beliefs: getChangeStatus(
          profileRef.current?.religiousBelief,
          data?.religiousBelief
        ),
        drinking: getChangeStatus(
          profileRef.current?.drinkingHabit,
          data?.drinkingHabit
        ),
        smoking: getChangeStatus(
          profileRef.current?.smokingHabit,
          data?.smokingHabit
        ),
        dating_goals: getChangeStatus(
          profileRef.current?.datingIntentions,
          data?.datingIntentions
        ),
      },
    });
  }, [
    data?.artists?.length,
    data?.bioPromptResponses?.length,
    data?.datingIntentions,
    data?.drinkingHabit,
    data?.height,
    data?.hometown,
    data?.isNameHidden,
    data?.profileCompletionPercentage,
    data?.religiousBelief,
    data?.school,
    data?.smokingHabit,
    data?.userMedia?.length,
    data?.watchlist?.length,
    data?.work,
    userData?.flowName,
    welcomeData?.onboardingFlowInit,
  ]);

  useEffect(() => {
    const handleBeforeRemove = () => {
      logEvent();
    };
    const navListener = navigation.addListener(
      'beforeRemove',
      handleBeforeRemove
    );
    return navListener;
  }, [navigation, logEvent]);

  const appState = useRef(AppState.currentState);
  const handleAppStateChange = useCallback(
    (nextAppState: AppStateStatus) => {
      if (appState.current === 'active' && nextAppState === 'background') {
        const differingFields: Partial<UserProfile> = {};
        for (const key of Object.keys(profileRef.current ?? {})) {
          if (
            data &&
            profileRef.current &&
            profileRef.current[key] !== data[key]
          ) {
            differingFields[key] = data[key];
          }
        }
        profileRef.current = data;
        AnalyticsManager.logEvent({
          eventType: EventEnum.EditProfile,
          eventName: 'Navigated From Screen',
          properties: {
            onboarding_mode: userData?.flowName,
            profile_completion_percentage: data?.profileCompletionPercentage,
            ...differingFields,
            previousCompletionPercentage:
              profileRef.current?.profileCompletionPercentage,
          },
        });
      }
    },
    [data, userData?.flowName]
  );
  useEffect(() => {
    const unsubscribe = AppState.addEventListener(
      'change',
      handleAppStateChange
    );
    return () => {
      unsubscribe.remove();
    };
  }, [handleAppStateChange]);

  const onPressFloatingButton = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'View My Profile',
      properties: {
        onboarding_mode: userData?.flowName,
        profile_completion_percentage: data?.profileCompletionPercentage,
      },
    });
    viewProfileRef.current?.present();
  };

  const routeToProfileVerification = () => {
    if (data?.verificationState === 'REJECTED') {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'Retry Verification Button',
        properties: {
          onboarding_mode: userData?.flowName,
          profile_completion_percentage: data?.profileCompletionPercentage,
        },
      });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'Verify Profile Button',
        properties: {
          onboarding_mode: userData?.flowName,
          profile_completion_percentage: data?.profileCompletionPercentage,
        },
      });
    }
    navigation.navigate('ProfileVerification', {
      screen: 'VerificationTodos',
    });
  };

  const navigateToPreviousScreen = () => {
    const isNonBinary = data?.gender === 'Non-Binary';
    const isVerified = data?.verificationState === 'VERIFIED';
    const isUnderReview = [
      'UNDER_REVIEW__POSE_NOT_MATCH',
      'UNDER_REVIEW__FACE_NOT_MATCH',
      'UNDER_REVIEW',
    ].includes(data?.verificationState ?? '');
    if (isNonBinary && !isVerified && !isUnderReview) {
      EventRegister.emit('LGBTForceVerification');
      return;
    }
    const differingFields: Partial<UserProfile> = {};
    for (const key of Object.keys(profileRef.current ?? {})) {
      if (data && profileRef.current && profileRef.current[key] !== data[key]) {
        differingFields[key] = data[key];
      }
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Cross Button',
      properties: {
        onboarding_mode: userData?.flowName,
        profile_completion_percentage: data?.profileCompletionPercentage,
        source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
        changedProfile: {
          ...differingFields,
          previousCompletionPercentage:
            profileRef.current?.profileCompletionPercentage,
        },
      },
    });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const client = useQueryClient();
  useEffect(() => {
    if (data?.showBadPhotoBlocker === true) {
      setIsBlockerModalVisible(true);
      client.setQueryData(QueryKeyGenerator.SelfUser(), (prev: UserProfile) => {
        return {
          ...prev,
          showBadPhotoBlocker: false,
        };
      });
    }
  }, [data, client, navigation]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const closeModal = () => setIsModalOpen(false);

  //================================================//
  const routeParamsHandledRef = useRef<Record<string, boolean>>({});
  useEffect(() => {
    // if (route.params.openCompletetionModal) {
    //   setShowProfileCompleteModal(true);
    // } else {
    //   setShowProfileCompleteModal(false);
    // }
    if (
      route.params?.openCompletetionModal &&
      data &&
      !routeParamsHandledRef.current.openCompletetionModal
    ) {
      const firstEmptyField = getFirstEmptyField(data);
      if (firstEmptyField) {
        routeParamsHandledRef.current.openCompletetionModal = true;
        navigation.setParams({ openCompletetionModal: undefined });
        setTimeout(() => {
          navigation.navigate('ProfileCompletion', { field: firstEmptyField });
        }, 50);
      }
    }
    if (
      route.params?.openSelfProfile &&
      !routeParamsHandledRef.current.openSelfProfile
    ) {
      routeParamsHandledRef.current.openSelfProfile = true;
      navigation.setParams({ openSelfProfile: undefined });
      viewProfileRef.current?.present();
    }
    if (
      route.params?.openInterests &&
      !routeParamsHandledRef.current.openInterests
    ) {
      routeParamsHandledRef.current.openInterests = true;
      navigation.setParams({ openInterests: undefined });
      editCardRef.current?.onAddInterest();
    }
    if (
      route.params?.openReligiousBeliefs &&
      !routeParamsHandledRef.current.openReligiousBeliefs
    ) {
      routeParamsHandledRef.current.openReligiousBeliefs = true;
      navigation.setParams({ openReligiousBeliefs: undefined });
      editCardRef.current?.openReligiousBeliefs();
    }
    if (
      route.params?.openDatingIntentions &&
      !routeParamsHandledRef.current.openDatingIntentions
    ) {
      routeParamsHandledRef.current.openDatingIntentions = true;
      navigation.setParams({ openDatingIntentions: undefined });
      editCardRef.current?.onOpenDatingIntention();
    }
    if (route.params?.addPhoto && !routeParamsHandledRef.current.addPhoto) {
      routeParamsHandledRef.current.addPhoto = true;
      navigation.setParams({ addPhoto: undefined });
      setTimeout(() => {
        editCardRef.current?.onAddPhotos('normal');
      }, 1200);
    }
    if (
      route.params?.addVerificationPhoto &&
      !routeParamsHandledRef.current.addVerificationPhoto
    ) {
      routeParamsHandledRef.current.addVerificationPhoto = true;
      navigation.setParams({ addVerificationPhoto: undefined });
      setTimeout(() => {
        editCardRef.current?.onAddPhotos('verification');
      }, 400);
    }
  }, [
    data,
    navigation,
    route.params?.openCompletetionModal,
    route.params?.addPhoto,
    route.params?.addVerificationPhoto,
    route.params?.openDatingIntentions,
    route.params?.openInterests,
    route.params?.openReligiousBeliefs,
    route.params?.openSelfProfile,
  ]);
  useEffect(() => {
    if (
      data?.showVerificationModal &&
      data?.verificationState === 'REJECTED__POSE_NOT_MATCH'
    ) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.VerificationFailedPrompt,
        eventName: 'Appeared',
        properties: {
          reason_of_failure: 'pose_not_match',
          onboarding_mode: userData?.flowName,
          profile_completion_percentage: data?.profileCompletionPercentage,
        },
      });
      navigation.navigate('ProfileVerification', {
        screen: 'PhotoConfirmation',
        params: {
          isRejectedPose: true,
          photoPath: '',
        },
      });
      client.setQueryData(QueryKeyGenerator.SelfUser(), (prev: UserProfile) => {
        return {
          ...prev,
          showVerificationModal: false,
        };
      });
    }
  }, [
    client,
    data?.profileCompletionPercentage,
    data?.showVerificationModal,
    data?.verificationState,
    navigation,
    userData?.flowName,
  ]);
  // useEffect(() => {
  //   if (route.params.incognitoStatus) {
  //     setIsIncognitoModalVisible(true);
  //   }
  // }, [route.params.incognitoStatus]);

  useEffect(() => {
    if (data?.pauseStatus) {
      setShowPauseModal(true);
    } else {
      setShowPauseModal(false);
    }
  }, [data?.pauseStatus]);

  const performActionAfterDismiss = (action: () => void, delay = 750) => {
    viewProfileRef.current?.dismiss();
    setTimeout(action, delay);
  };

  const logPlaceholderClickedEvent = (placeholder_name: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Profile Placeholder Clicked',
      properties: {
        placeholder_name,
        onboarding_mode: userData?.flowName,
        profile_completion_percentage: data?.profileCompletionPercentage,
      },
    });
  };

  const onAddPromt = () => {
    logPlaceholderClickedEvent('prompt');
    performActionAfterDismiss(() => editCardRef.current?.onAddPromt());
  };

  const onAddInterest = () => {
    logPlaceholderClickedEvent('interests');
    performActionAfterDismiss(() => editCardRef.current?.onAddInterest());
  };

  const onTapAddHometown = () => {
    logPlaceholderClickedEvent('hometown');
    performActionAfterDismiss(() => editCardRef.current?.onAddHometown());
  };

  const openAddPhoto = () => {
    logPlaceholderClickedEvent('photos');
    performActionAfterDismiss(() => editCardRef.current?.onAddPhotos('normal'));
  };

  const onAddBingeList = () => {
    logPlaceholderClickedEvent('binge_list');
    performActionAfterDismiss(() =>
      navigation.navigate('ProfileCompletion', { field: 'moviesShows' })
    );
  };

  const onAddMusicList = () => {
    logPlaceholderClickedEvent('artist_list');
    performActionAfterDismiss(() =>
      navigation.navigate('ProfileCompletion', { field: 'playlist' })
    );
  };

  const navigateToInsightsMainScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Add My personality',
      properties: {
        onboarding_mode: userData?.flowName,
        profile_completion_percentage: data?.profileCompletionPercentage,
      },
    });
    navigation.navigate('MemePersonalityInsights', {
      screen: 'PersonalityInsightsHome',
      params: { section: 'Visible on profile', source: 'Edit Profile' },
    });
  };

  const navigateToAddYourInterests = (
    source: 'My Profile' | 'Profile Preview'
  ) => {
    navigation.navigate('Interests', {
      mode: interestsCount > 0 ? 'edit' : 'add',
      source,
      openProfileCompletion: true,
    });
  };

  const onAddAboutMe = () => {
    logPlaceholderClickedEvent('more_about_me');
    performActionAfterDismiss(() => editCardRef.current?.onAddAboutMe());
  };

  // TODO: Move provider at the root entry point where all providers are defined.
  return (
    <BottomSheetProvider>
      <ScreenFrame screenName="Edit profile screen">
        <View style={[styles.wrapper, wrapperStyle]}>
          <View style={styles.headerWrapper}>
            <View style={styles.titleWrapper}>
              <TopNavIconButton
                icon={<BackWithShaftIcon size={dimensions[5]} />}
                onPress={navigateToPreviousScreen}
              />
              <OutlinedText variant="h2-pro">Edit Profile</OutlinedText>
            </View>
          </View>
          {/* {(data?.badges?.length ?? 0) >
          0 ? null : overallConfig?.isEarlyUserFlowEnabled ? (
            <View style={styles.earlyUserBadgeWrapper}>
              <StyledText variant="b2-b">Get your early user badge</StyledText>
              <StyledText
                variant="c1-m"
                style={{
                  color: colors.typography.onyx,
                }}
              >
                Complete & verify your profile
              </StyledText>
              <FastImage
                source={require('@images/user-profile-edit-screen/crown.webp')}
                style={{
                  position: 'absolute',
                  right: 0,
                  bottom: 0,
                  height: dimensions[8],
                  width: dimensions[8],
                }}
              />
            </View>
          ) : null} */}
          <View style={styles.innerWrapper}>
            <ProfileProgressBar />

            <Card
              ref={editCardRef}
              isFromForceVerification={route.params?.isFromForceVerification}
              navigateToAddYourInterests={navigateToAddYourInterests}
              navigateToInsightsMainScreen={navigateToInsightsMainScreen}
              // openProfileCompleteModal={showProfileCompleteModal}
              routeToProfileVerification={routeToProfileVerification}
              scrollTo={route.params?.scrollToSection}
              navigateToAllInsights={() => {
                navigation.navigate('MemePersonalityInsights', {
                  screen: 'AllPersonalityInsightsCards',
                  params: {},
                });
              }}
              navigateToCSChatRoom={() => {
                navigation.navigate('CustomerSupport', {
                  screen: 'CsFaq',
                });
              }}
              navigateToEditArtistPreferences={() => {
                navigation.navigate('ProfileCompletion', { field: 'playlist' });
              }}
              navigateToWatchlistPreferences={() => {
                navigation.navigate('ProfileCompletion', {
                  field: 'moviesShows',
                });
              }}
              routeToRejectedPose={() => {
                navigation.navigate('ProfileVerification', {
                  screen: 'PhotoConfirmation',
                  params: {
                    isRejectedPose: true,
                    photoPath: '',
                  },
                });
              }}
            />
          </View>
        </View>
        <Animated.View style={styles.floatingButton}>
          <FloatingButton
            colorScheme="blue"
            icon={
              <FastImage
                source={require('@images/user-profile-edit-screen/Eye.webp')}
                style={styles.floatingButtonIcon}
              />
            }
            onPress={onPressFloatingButton}
          />
        </Animated.View>
      </ScreenFrame>
      <Modal
        transparent
        animationType="fade"
        visible={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
      >
        <VerificationResultModal
          onClose={closeModal}
          onPressCTA={() => {
            closeModal();
            setTimeout(() => {
              editCardRef.current?.onAddPhotos('verification');
            }, 100);
          }}
        />
      </Modal>
      <Modal animationType="fade" visible={isBlockerModalVisible}>
        <RejectedPhotoBlocker
          onClickChallengeDismiss={() => {
            setIsBlockerModalVisible(false);
          }}
          onClickCustomerSupport={() => {
            navigation.navigate('ChatMessages', {
              screen: 'CsAdminMessages',
              params: {
                messageList: [{ type: 'text', content: rejectedMessageText }],
                showMailBlocker: true,
              },
            });
          }}
          onClickIncognitoCallback={() => {
            navigation.navigate('UserProfile', {
              screen: 'UserProfileIncognito',
            });
          }}
          onClickUploadCallback={() => {
            setIsBlockerModalVisible(false);
          }}
        />
      </Modal>
      {/* <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isAddPhotosQuicklyModalVisible}
      >
        <AddPhotosQuicklyModal
          onClose={() => setIsAddPhotosQuicklyModalVisible(false)}
          onPressAddPhotosQuickly={onAddPhotosQuickly}
        />
      </Modal> */}
      <Modal transparent animationType="fade" visible={showPauseModal}>
        <PauseInfoModal
          type={'editProfile'}
          onDismiss={() => {
            setShowPauseModal(false);
          }}
          onPressCTAText={() => {
            setShowPauseModal(false);
          }}
        />
      </Modal>
      <BottomSheet
        ref={viewProfileRef}
        snapPoints={['90%']}
        backgroundStyle={{
          backgroundColor: colors.background.tidalGreen,
        }}
        handleIndicatorStyle={{
          backgroundColor: colors.greenShades.matchRecCard,
          width: 60,
          height: 6,
        }}
      >
        <ViewProfileSheet
          onAddAboutMe={onAddAboutMe}
          onAddBingeList={onAddBingeList}
          onAddInterest={onAddInterest}
          onAddMusicList={onAddMusicList}
          onAddPhoto={openAddPhoto}
          onAddPromt={onAddPromt}
          onTapAddHometown={onTapAddHometown}
        />
      </BottomSheet>
    </BottomSheetProvider>
  );
};

export default UserProfileEditScreen;
