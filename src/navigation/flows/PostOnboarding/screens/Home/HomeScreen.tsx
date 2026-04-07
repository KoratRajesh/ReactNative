/**
 * TODO: Move the screen components from `screens` directory to `tabs` and rename every
 * screen from XXScreen to XXTabScreen.
 */
import * as MediaLibrary from 'expo-media-library';

import {
  AIBotFlow,
  ChatListScreen,
  MeetScreen,
  MemeSwipeScreen,
  SchmoozedYouMatchesScreen,
  ShortcutScreen,
  AISearchScreen,
} from './screens';
import { AnalyticsManager, EventEnum, NotificationManager } from '@managers';
import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
} from '@components';
import {
  BottomTabNavigationOptions,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import {
  ChatInterventionContent,
  EditProfileIntervention,
  NotificationIntervention,
  RatingReviewAnswerContent,
  RatingReviewInterventionContent,
  UpdateProfileIntervention,
} from '../../interventions';
import { DeeplinkQueryData, DeeplinkScreenNames } from '@hooks/useDeeplinkData';
import {
  EmailSuccessSheet,
  MailNotificationPromptSheet,
  ReferredModal,
  SecureEmailSheet,
} from '../../components';
import type { HomeScreenTabParamList, Props } from './types';
import {
  InterventionQueryData,
  useAiProfileFeatureStatus,
  useAiProfileVisibilityBits,
  useAuth,
  useChatListQuery,
  useDeeplinkDataQuery,
  useFetchAvailableItems,
  useFetchInitData,
  useInitDataMutation,
  useInterventionDataQuery,
  useInterventionQueue,
  useMemeSeedsQueryV2,
  useOracleCuratedForYouQuery,
  useSchmoozedYouCache,
  useShortcutTabVisible,
  useSwipeableMemesListener,
  useUserDetailsQuery,
} from '@hooks';
import {
  MetaInfoStorageKeys,
  StorageKeys,
  asyncStorage,
  primitiveStorage,
} from '@storage';
import { TabBar, TabBarProps, VerifiedFilterModal } from './components';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import Constants from 'expo-constants';
import EditProfileHiddenIntervention from '../ExploreMode/EditProfileHiddenIntervention/EditProfileHiddenIntervention';
import { InitData } from '@types';
import { Modal } from 'react-native';
import { PauseModeModal } from '@navigation/flows/Common';
import { ReferralBottomSheet } from '../UserProfile/screens/UserProfileOverview/components';
import { PreferenceTypes } from '../Preferences/types';
import { QueryKeyGenerator } from '@utils';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';
import { TabBarVisibilityProvider } from './providers/TabBarVisibilityProvider';
import { UgcLeaderboardTopRankView } from '../UGC/screens/UgcUserLeaderboard/components';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import { colors } from '@foundation';
import { getPostById } from '@api';
import { navigate } from '@navigation/NavigationService';
import { useIsFocused } from '@react-navigation/native';
import { useLocation } from '@navigation/flows/Blockers/hooks';
import { useQueryClient } from '@providers';

const HomeScreenTabs = createBottomTabNavigator<HomeScreenTabParamList>();

const tabBarOptions: BottomTabNavigationOptions = {
  headerShown: false,
  freezeOnBlur: true,
  tabBarStyle: { display: 'none', backgroundColor: colors.common.transparent },
};

const MIN_MEME_VIBE_SELECTIONS: number =
  Constants.expoConfig?.extra?.userMemeVibeMinCount;

const HomeScreen = ({ navigation }: Props) => {
  useSwipeableMemesListener({
    onDataChange: (data) => {
      if (data) {
        primitiveStorage.set('SWIPEABLE_MEMES_DATA', JSON.stringify(data));
      }
    },
    debounceMs: 50, // Prevent duplicate calls within 50ms
  });

  useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'both',
  });
  useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'both',
  });
  useOracleCuratedForYouQuery({});
  // For setting initial visit counter for SchmoozedYouMatches
  useSchmoozedYouCache();

  const [showPauseModal, setShowPauseModal] = useState(false);

  const isFocused = useIsFocused();

  const notificationInterventionRef = useRef<BottomSheetRef>(null);
  const { data: hasSignedUpViaEmail = false } = useFetchInitData({
    select: (data) => data.hasSignedUpViaEmail,
  });
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      isResetOperationPending: data.isResetOperationPending,
      emailNotificationMeta: data.emailNotificationMeta,
    }),
  });

  const { data: userInfo } = useUserDetailsQuery();
  const { processNextIntervention } = useInterventionQueue();

  const { mutateAsync } = useInitDataMutation({});

  const ratingReviewRef = useRef<BottomSheetRef>(null);
  const referralSheetRef = useRef<BottomSheetRef>(null);

  const textReviewRef = useRef<BottomSheetRef>(null);
  const secureEmailSheetRef = useRef<BottomSheetRef>(null);
  const successSheetRef = useRef<BottomSheetRef>(null);
  const mailPromptSheetRef = useRef<BottomSheetRef>(null);
  const verifiedRef = useRef<BottomModalRef>(null);
  const checkMemeVibeSeedsRef = useRef<boolean>(true);

  const [reason, setReason] = useState('');
  const [successEmailText, setSuccessEmailText] = useState({
    header: '',
    body: '',
  });
  const [mailPromptData, setMailPromptData] = useState({
    icon: '',
    label: '',
  });
  const [verifiedModalData, setVerifiedModalData] = useState({
    name: '',
    photoUrl: '',
  });

  const [showChatIntervention, setShowChatIntervention] = useState(false);

  const [editProfileModal, setEditProfileModal] = useState(false);
  const [
    showEditProfileHiddenIntervention,
    setShowEditProfileHiddenIntervention,
  ] = useState(false);
  const [isMemeSwipesEditModalOpen, setIsMemeSwipesEditModalOpen] =
    useState(false);

  const client = useQueryClient();

  const [isReferralModalVisible, setIsReferralModalVisible] = useState({
    title: '',
    showModal: false,
    item_type: '',
    body: '',
  });

  const { data: interventionData } = useInterventionDataQuery();
  const onDismissRatingReview = () => {
    processNextIntervention();
    ratingReviewRef.current?.dismiss();
  };

  const onSelectOtherReasonRatingModal = (reason: string) => {
    setReason(reason);
    textReviewRef.current?.present();
  };

  const { userRegion, locationPromptMeta } = useLocation();

  const onPressBack = (shouldDismiss: boolean) => {
    setTimeout(
      () => {
        textReviewRef.current?.dismiss();
      },
      shouldDismiss ? 100 : 0
    );
    if (shouldDismiss) {
      setTimeout(() => {
        ratingReviewRef.current?.dismiss();
      }, 500);
      processNextIntervention();
    }
  };

  const { data: categorySeeds = [], isSuccess } = useMemeSeedsQueryV2({
    select: (data) => data.data.memeVibeSeeds,
  });
  const selectedTopicsCount = useMemo(() => {
    if (!categorySeeds) return 0;
    return categorySeeds
      .flatMap((item) => item.topics)
      .filter((seed) => seed.isFollowed).length;
  }, [categorySeeds]);

  const hasUploadedPhoto = useMemo(() => {
    return (
      (userInfo?.userMedia.filter(
        (media) => media.humanFaceReviewState !== 'PLACEHOLDER'
      ).length ?? 0) > 0
    );
  }, [userInfo?.userMedia]);

  useEffect(() => {
    if (
      !checkMemeVibeSeedsRef.current &&
      userAppConfig &&
      userAppConfig?.memeVibeModalShown &&
      isSuccess &&
      selectedTopicsCount < MIN_MEME_VIBE_SELECTIONS &&
      hasUploadedPhoto
    ) {
      checkMemeVibeSeedsRef.current = true;
      navigation.navigate('Preferences', {
        preference: PreferenceTypes.MEME_PREFERENCE,
        openPrefModal: true,
      });
    }
  }, [
    isSuccess,
    userAppConfig,
    selectedTopicsCount,
    navigation,
    hasUploadedPhoto,
  ]);
  // useEffect(() => {
  //   if (userAppConfig && !(userAppConfig?.memeVibeModalShown ?? false)) {
  //     navigation.navigate('Preferences', {
  //       preference: PreferenceTypes.MEME_PREFERENCE,
  //     });
  //   }
  // }, [navigation, userAppConfig]);

  useEffect(() => {
    // setTimeout(() => {
    //   navigation.navigate('OtherTGLocations', {});
    // }, 1000);
    if (userDetails?.isResetOperationPending) {
      navigation.navigate('Delete', {
        screen: 'FreshStartLoader',
      });
    }
  }, [navigation, userDetails?.isResetOperationPending]);

  const checkWhitelistedRouting = useCallback(() => {
    if (locationPromptMeta && userRegion && userRegion.case !== 'IN_TG') {
      navigation.navigate('OtherTGLocations', {
        userRegion,
        locationPromptMeta,
      });
    }
  }, [locationPromptMeta, navigation, userRegion]);

  const openMailPromptSheet = useCallback(() => {
    if (
      userDetails &&
      userDetails?.emailNotificationMeta.altEmail.length <= 0
    ) {
      if (hasSignedUpViaEmail) {
        setMailPromptData({
          icon: '',
          label: 'Allow Notification',
        });
      } else {
        setMailPromptData({
          icon: 'google',
          label: 'Continue with google',
        });
      }
      mailPromptSheetRef.current?.present();
    }
  }, [hasSignedUpViaEmail, userDetails]);
  const closeNotificationIntervention = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.NotificationInterventionPrompt,
      eventName: 'Switched On',
    });
    notificationInterventionRef.current?.dismiss();
  }, []);

  const onNotificationDenial = useCallback(() => {
    setTimeout(() => {
      closeNotificationIntervention();
    }, 300);
    setTimeout(() => {
      openMailPromptSheet();
    }, 2000);
  }, [closeNotificationIntervention, openMailPromptSheet]);
  const onNotificationApproval = useCallback(() => {
    setTimeout(() => {
      closeNotificationIntervention();
    }, 300);
    setTimeout(() => {
      if (!hasSignedUpViaEmail) {
        if (
          userDetails &&
          userDetails?.emailNotificationMeta.altEmail.length <= 0
        ) {
          secureEmailSheetRef.current?.present();
        }
      }
    }, 2000);
  }, [closeNotificationIntervention, hasSignedUpViaEmail, userDetails]);
  useEffect(() => {
    setTimeout(() => {
      const cachedData = primitiveStorage.getString('SWIPEABLE_MEMES_DATA');
      AnalyticsManager.logEvent({
        eventType: EventEnum.MEMES_IN_CACHE,
        eventName: 'app open',
        properties: {
          cachedData: JSON.parse(cachedData ?? '{}'),
        },
      });
    }, 100);
  }, []);
  useEffect(() => {
    checkWhitelistedRouting();
  }, [checkWhitelistedRouting]);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const authToken = useAuth((auth) => auth.token);
  const updateFCMToken = useCallback(async () => {
    if (timeout.current) {
      clearTimeout(timeout.current);
    }
    const status = await NotificationManager.requestPermission();
    if (!authToken) {
      return;
    }
    timeout.current = setTimeout(async () => {
      await NotificationManager.updatePreferencesOnServer({
        isNotificationEnabled: status === 'GRANTED' ? true : false,
        authToken,
      });
    }, 1000 * 15);
  }, [authToken]);

  const isProfileNotCompleted =
    (userInfo?.profileCompletionPercentage ?? 0) < 80;

  const hasPhoto =
    (userInfo?.userMedia.filter((m) => m.humanFaceReviewState !== 'PLACEHOLDER')
      .length ?? 0) > 0;

  useEffect(() => {
    updateFCMToken();
    () => clearTimeout(timeout.current);
  }, [updateFCMToken]);

  useEffect(() => {
    // const routes = navigation.getState().routes;
    console.log('interventionData', interventionData);
    // if (
    //   routes[routes.length - 1].name === 'Home' &&
    //   routes[routes.length - 1].state?.index === 0
    // ) {
    if (interventionData?.showChatIntervention) {
      setShowChatIntervention(true);
      client.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showChatIntervention: false,
          };
        }
      );
    } else if (interventionData?.showEmailSecurityIntervention) {
      secureEmailSheetRef.current?.present();
      client.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showEmailSecurityIntervention: false,
          };
        }
      );
    } else if (interventionData?.showEmailNotificationPrompt) {
      openMailPromptSheet();
      client.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showEmailNotificationPrompt: false,
          };
        }
      );
    } else if (interventionData?.showMemeSwipesEditProfileIntervention) {
      setIsMemeSwipesEditModalOpen(isProfileNotCompleted);
      client.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showMemeSwipesEditProfileIntervention: false,
          };
        }
      );
    } else if (interventionData?.showEditProfileIntervention) {
      console.log('showing edit profile intervention');
      if (hasPhoto) {
        setEditProfileModal(true);
      } else {
        setShowEditProfileHiddenIntervention(true);
      }
      // if (
      //   userInfo?.userMedia.filter(
      //     (m) => m.humanFaceReviewState !== 'PLACEHOLDER'
      //   ).length === 0
      // ) {
      //   console.log('showEditProfileHiddenIntervention');
      //   setShowEditProfileHiddenIntervention(true);
      // } else {
      //   console.log('showEditProfileModal');
      //   setEditProfileModal(true);
      // }

      client.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showEditProfileIntervention: false,
          };
        }
      );
      // AnalyticsManager.logEvent({
      //   eventType: EventEnum.EditProfileInterventionPrompt,
      //   eventName: 'Appeared',
      // });
    } else if (interventionData?.showNotificationIntervention) {
      notificationInterventionRef.current?.present();
      client.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showNotificationIntervention: false,
          };
        }
      );
    } else if (interventionData?.showRatingReviewIntervention && isFocused) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.AppReview,
        eventName: 'Appeared',
      });
      ratingReviewRef.current?.present();
      client.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showRatingReviewIntervention: false,
          };
        }
      );
    } else if (interventionData?.showRatingReferralPrompt) {
      setIsReferralModalVisible((prev) => ({
        ...prev,
        title: 'Get 3 FREE Supervibes',
        body: 'Refer your friends to get a Schmooze premium feature for free!',
        item_type: 'SUPERVIBE',
        showModal: true,
      }));
      client.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showRatingReferralPrompt: false,
          };
        }
      );
    } else if (
      interventionData?.showOracleIntro?.showIntervention &&
      userAppConfig
    ) {
      const shownVoiceIntro =
        (userAppConfig?.curatedProfilesIntroCardShown ?? false) ||
        (userAppConfig?.matchMakerIntroShown ?? false);
      if (shownVoiceIntro) {
        processNextIntervention();
      } else {
        const interviewType =
          interventionData?.showOracleIntro?.interviewType ?? 'about_me';
        mutateAsync({ matchMakerIntroShown: true });
        navigation.navigate('ProfileVoiceInputIntro', {
          interviewType: interviewType,
        });
      }
      client.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showOracleIntro: {
              showIntervention: false,
            },
          };
        }
      );
    } else if (interventionData?.showPauseModeIntervention) {
      setShowPauseModal(true);
      client.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showPauseModeIntervention: false,
          };
        }
      );
    } else if (
      interventionData?.verificationNudgePostMatchRec?.showIntervention
    ) {
      verifiedRef.current?.present();
      setVerifiedModalData({
        name: interventionData?.verificationNudgePostMatchRec?.name ?? '',
        photoUrl:
          interventionData?.verificationNudgePostMatchRec?.photoUrl ?? '',
      });
      client.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            verificationNudgePostMatchRec: {
              showIntervention: false,
            },
          };
        }
      );
    }
    // }
  }, [
    hasSignedUpViaEmail,
    client,
    interventionData,
    isFocused,
    openMailPromptSheet,
    navigation,
    isProfileNotCompleted,
    userInfo?.userMedia,
    hasPhoto,
    userAppConfig,
    processNextIntervention,
    mutateAsync,
  ]);

  const onNotificationInterventionDismiss = useCallback(async () => {
    if (
      userInfo?.userMedia.filter(
        (m) => m.humanFaceReviewState !== 'PLACEHOLDER'
      ).length === 0
    ) {
      setShowEditProfileHiddenIntervention(true);
      return;
    }
    const status = await NotificationManager.getPermissionStatus();
    const isPermissionGranted = status === 'GRANTED';
    if (!isPermissionGranted) {
      openMailPromptSheet();
    }
  }, [openMailPromptSheet, userInfo?.userMedia]);

  const updateNotificationTimeStamp = useCallback(async () => {
    const data = client.getQueryData<InitData>(QueryKeyGenerator.InitData());
    if (!data?.userAppConfig.notificationPromptShownAt) {
      await mutateAsync({ notificationPromptShownAt: new Date().getTime() });
    }
  }, [client, mutateAsync]);

  const updateProfileInterventionTimeStamp = useCallback(async () => {
    const data = client.getQueryData<InitData>(QueryKeyGenerator.InitData());
    if (!data?.userAppConfig.editProfileInterventionShownAt) {
      await mutateAsync({
        editProfileInterventionShownAt: new Date().getTime(),
      });
    }
  }, [client, mutateAsync]);
  const {
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible,
  } = useAiProfileVisibilityBits();
  const logProfileInterventionEvent = (type: string, action: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfileInterventionPrompt,
      eventName: 'Update Profile Nudge Clicked',
      properties: {
        type,
        action,
        is_ai_tag_visible: true,
        is_ai_for_profile_visible: isAiForProfileVisible,
        is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
        is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
      },
    });
  };

  const openLeaderboard = () => {
    navigation.navigate('UGC', {
      screen: 'UgcUserLeaderboard',
    });
  };

  const { isAiProfileLifetime, aiProfileAssistantAvailable } =
    useAiProfileFeatureStatus();

  const getCachedReferencePhoto = async () => {
    const cachedReferencePhoto =
      (await asyncStorage.getItem(StorageKeys.CachedReferenceImagePath)) || '';
    return cachedReferencePhoto;
  };

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      poseChallengeLog: data.poseChallengeLog,
      verificationState: data.verificationState,
      flowName: data.flowName,
    }),
  });

  const { data: userMedia = [] } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });
  const navigateToAiFlow = useCallback(async () => {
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
            // openMediaPicker,
            isOnboarding: false,
            maxLimit: 6 - userMedia.length,
          });
        } else {
          navigate('ScanPhotos', {
            referenceImage: cachedReferencePhoto,
            maxLimit: 6 - userMedia.length,
            // openMediaPicker: openMediaPicker,
            isOnboarding: false,
            userPhotoType: 'saved_photos',
          });
        }
      } else {
        navigate('AiPhotoPickerInstructions', {
          maxLimit: 6 - userMedia.length,
          // openMediaPicker: openMediaPicker,
          isOnboarding: false,
        });
      }
    } else {
      navigate('AiPhotoPickerInstructions', {
        maxLimit: 6 - userMedia.length,
        // openMediaPicker: openMediaPicker,
        isOnboarding: false,
      });
    }
  }, [
    userData?.poseChallengeLog.url,
    userData?.verificationState,
    userMedia.length,
  ]);

  const onPressPickPrompt = () => {
    processNextIntervention();
    setEditProfileModal(false);
    logProfileInterventionEvent('first_profile_rec', 'pick prompt');
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { incognitoStatus: false, scrollToSection: 'prompts' },
    });
  };

  const onSuccessAIPlans = useCallback(
    (type: string, label: string, didBuyAnything?: boolean) => {
      if (didBuyAnything) {
        navigation.navigate('UserProfile', {
          screen: 'UserProfileEdit',
          params: { openCompletetionModal: true },
        });
      }
    },
    [navigation]
  );

  const onAddQuickly = () => {
    processNextIntervention();
    setEditProfileModal(false);
    logProfileInterventionEvent('first_profile_rec', 'add quickly');
    if (isAiProfileLifetime) {
      navigateToAiFlow();
    } else {
      navigation.navigate('Monetization', {
        screen: 'AIPlansScreen',
        params: {
          groupType: 'AI_PROFILE_ASSISTANT',
          isSwipeable: false,
          onSuccess: onSuccessAIPlans,
          source: 'Update Profile Nudge',
        },
      });
    }
  };

  const shortcutTabVisible = useShortcutTabVisible();
  const { data: deeplinkData } = useDeeplinkDataQuery();
  const { data: availableItems } = useFetchAvailableItems();
  const hasPremium = useMemo(() => {
    return availableItems?.hasPremium ?? false;
  }, [availableItems?.hasPremium]);

  const navigateToHomeTab = useCallback(
    (screenName: string) => {
      const tabMapping: Record<string, { screen: string; index: number }> = {
        meme: { screen: 'MemeSwipe', index: 0 },
        shortcut: { screen: 'Shortcut', index: 1 },
        sy: {
          screen: 'SchmoozedYou',
          index: shortcutTabVisible ? 2 : 1,
        },
        meet: {
          screen: 'Meet',
          index: shortcutTabVisible ? 3 : 2,
        },
        ai: {
          screen: 'AIBot',
          index: 3,
        },
        chat: {
          screen: 'ChatList',
          index: shortcutTabVisible ? 4 : 4,
        },
      };
      const tabInfo = tabMapping[screenName];
      if (!tabInfo) return;
      const allTabRoutes = shortcutTabVisible
        ? [
            { name: 'MemeSwipe' },
            { name: 'Shortcut' },
            { name: 'SchmoozedYou' },
            { name: 'Meet' },
            { name: 'ChatList' },
          ]
        : [
            { name: 'MemeSwipe' },
            { name: 'SchmoozedYou' },
            { name: 'Meet' },
            { name: 'AIBot' },
            { name: 'ChatList' },
          ];
      // Special case: 'meme' resets to home without tab state
      if (screenName === 'meme') {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Home' }],
        });
      } else {
        // For other tabs, reset with proper tab state
        navigation.reset({
          index: 0,
          routes: [
            {
              name: 'Home',
              state: {
                index: tabInfo.index,
                routes: allTabRoutes,
              },
            },
          ],
        });
      }
    },
    [navigation, shortcutTabVisible]
  );

  const markDeeplinkNavigated = useCallback(() => {
    client.setQueryData(
      QueryKeyGenerator.DeeplinkInfo(),
      (data: DeeplinkQueryData) => {
        return {
          ...data,
          navigated: true,
        };
      }
    );
  }, [client]);

  const handleDeeplinkNavigation = useCallback(
    (tabName: DeeplinkScreenNames) => {
      if (
        ['meme', 'sy', 'shortcut', 'chat', 'ai', 'insights', 'meet'].includes(
          tabName
        )
      ) {
        // Skip shortcut if not visible
        if (tabName === 'shortcut' && !shortcutTabVisible) {
          markDeeplinkNavigated();
          return;
        }
        // Navigate to insights screen if shortcut is visible (insights tab doesn't exist in this case)
        if (tabName === 'insights') {
          navigation.navigate('MemePersonalityInsights', {
            screen: 'PersonalityInsightsHome',
            params: {},
          });
          markDeeplinkNavigated();
          return;
        }
        navigateToHomeTab(tabName);
        markDeeplinkNavigated();
      } else if (tabName === 'profileEdit') {
        navigation.navigate('UserProfile', {
          screen: 'UserProfileEdit',
          params: {},
        });
        markDeeplinkNavigated();
      } else if (tabName === 'matchPref') {
        navigation.navigate('Preferences', {
          preference: PreferenceTypes.MATCH_PREFERENCE,
        });
        markDeeplinkNavigated();
      } else if (tabName === 'memePref') {
        navigation.navigate('Preferences', {
          preference: PreferenceTypes.MEME_PREFERENCE,
        });
        markDeeplinkNavigated();
      } else if (tabName === 'premium' && !hasPremium) {
        // navigation.navigate('Monetization', {
        //   screen: 'Pricing',
        //   params: {
        //     groupType: 'SUBSCRIPTION',
        //     isSwipeable: true,
        //     source: 'Deeplink',
        //   },
        // });
        navigation.navigate('Monetization', {
          screen: 'PremiumTiers',
          params: {
            groupType: 'SUBSCRIPTION',
            source: 'Deeplink',
          },
        });
        markDeeplinkNavigated();
      } else if (
        tabName === 'aiforprofile' &&
        aiProfileAssistantAvailable &&
        !isAiProfileLifetime
      ) {
        navigation.navigate('Monetization', {
          screen: 'AIPlansScreen',
          params: {
            groupType: 'AI_PROFILE_ASSISTANT',
            isSwipeable: false,
            source: 'Deeplink',
            onSuccess: onSuccessAIPlans,
          },
        });
        markDeeplinkNavigated();
      } else if (tabName === 'boost') {
        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'BOOST_PROFILE',
            isSwipeable: false,
            source: 'Deeplink',
          },
        });
        markDeeplinkNavigated();
      }
    },
    [
      hasPremium,
      aiProfileAssistantAvailable,
      isAiProfileLifetime,
      markDeeplinkNavigated,
      shortcutTabVisible,
      navigateToHomeTab,
      navigation,
      onSuccessAIPlans,
    ]
  );

  useEffect(() => {
    const deeplinkNavigated = deeplinkData?.navigated ?? false;
    const tabName = deeplinkData?.screen;
    if (!deeplinkNavigated && tabName) {
      handleDeeplinkNavigation(tabName);
    }
    if (deeplinkData?.otherData?.postId && deeplinkData?.readData) {
      getPostById({ postId: deeplinkData?.otherData?.postId }).then((post) => {
        if (post) {
          client.setQueryData(
            QueryKeyGenerator.SwipeableMemes(),
            (data: SwipeableContentQueryData) => {
              return {
                ...data,
                list: [post, ...data.list],
              };
            }
          );
          client.setQueryData(
            QueryKeyGenerator.MemeVideoPlay(),
            (prev: VideoPlayQueryData) => {
              if (!prev) return { playVideo: true };
              return {
                ...prev,
                playVideo: true,
              };
            }
          );
        }
      });
      client.setQueryData(
        QueryKeyGenerator.DeeplinkInfo(),
        (data: DeeplinkQueryData) => {
          if (!data) return data;
          return {
            ...data,
            otherData: data.otherData
              ? {
                  ...data.otherData,
                  postId: undefined,
                }
              : { postId: undefined },
          };
        }
      );
    }
    client.setQueryData(
      QueryKeyGenerator.DeeplinkInfo(),
      (data: DeeplinkQueryData) => {
        return {
          ...data,
          readData: true,
        };
      }
    );
  }, [
    client,
    deeplinkData?.navigated,
    deeplinkData?.otherData?.postId,
    deeplinkData?.readData,
    deeplinkData?.screen,
    handleDeeplinkNavigation,
    navigation,
  ]);

  return (
    <>
      <BottomSheetProvider>
        <TabBarVisibilityProvider>
          <ScreenFrame>
            {shortcutTabVisible ? (
              <HomeScreenTabs.Navigator
                initialRouteName="MemeSwipe"
                // sceneContainerStyle={styles.wrapper}
                screenOptions={tabBarOptions}
                tabBar={(props) => (
                  <TabBar {...(props as unknown as TabBarProps)} />
                )}
              >
                <HomeScreenTabs.Screen
                  component={MemeSwipeScreen}
                  name="MemeSwipe"
                />
                <HomeScreenTabs.Screen
                  component={SchmoozedYouMatchesScreen}
                  name="SchmoozedYou"
                />
                <HomeScreenTabs.Screen component={MeetScreen} name="Meet" />
                <HomeScreenTabs.Screen
                  component={AISearchScreen}
                  initialParams={{ source: 'GLOBAL' }}
                  name="AiSearch"
                />
                <HomeScreenTabs.Screen
                  component={ShortcutScreen}
                  name="Shortcut"
                />
                <HomeScreenTabs.Screen
                  component={ChatListScreen}
                  name="ChatList"
                />
              </HomeScreenTabs.Navigator>
            ) : (
              <HomeScreenTabs.Navigator
                initialRouteName="MemeSwipe"
                // sceneContainerStyle={styles.wrapper}
                screenOptions={tabBarOptions}
                tabBar={(props) => (
                  <TabBar {...(props as unknown as TabBarProps)} />
                )}
              >
                <HomeScreenTabs.Screen
                  component={MemeSwipeScreen}
                  name="MemeSwipe"
                />
                <HomeScreenTabs.Screen
                  component={SchmoozedYouMatchesScreen}
                  name="SchmoozedYou"
                />
                <HomeScreenTabs.Screen component={MeetScreen} name="Meet" />
                <HomeScreenTabs.Screen
                  component={AISearchScreen}
                  initialParams={{ source: 'GLOBAL' }}
                  name="AiSearch"
                />
                <HomeScreenTabs.Screen component={AIBotFlow} name="AIBot" />
                <HomeScreenTabs.Screen
                  component={ChatListScreen}
                  name="ChatList"
                />
              </HomeScreenTabs.Navigator>
            )}
          </ScreenFrame>
        </TabBarVisibilityProvider>
        <BottomSheet
          ref={notificationInterventionRef}
          onDismiss={onNotificationInterventionDismiss}
        >
          <NotificationIntervention
            onPermissionGranted={onNotificationApproval}
            onPermissionSkip={onNotificationDenial}
          />
        </BottomSheet>

        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={showChatIntervention ? isFocused : false}
        >
          <ChatInterventionContent
            closeModal={() => {
              setShowChatIntervention(false);
              processNextIntervention();
            }}
            routeToChatroom={(chatroom) => {
              setShowChatIntervention(false);
              navigation.navigate('ChatMessages', {
                screen: 'NonCSChatMessagesList',
                params: {
                  chatRoomId: chatroom,
                },
              });
            }}
          />
        </Modal>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={editProfileModal ? isFocused : false}
        >
          <EditProfileIntervention
            onAddQuickly={onAddQuickly}
            onPressPickPrompt={onPressPickPrompt}
            onClickEdit={() => {
              processNextIntervention();
              setEditProfileModal(false);
              logProfileInterventionEvent('first_profile_rec', 'click');
              navigation.navigate('UserProfile', {
                screen: 'UserProfileEdit',
                params: { incognitoStatus: false, openCompletetionModal: true },
              });
            }}
            onClose={() => {
              processNextIntervention();
              updateProfileInterventionTimeStamp();
              logProfileInterventionEvent('first_profile_rec', 'cross');
              setEditProfileModal(false);
            }}
          />
        </Modal>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={showEditProfileHiddenIntervention ? isFocused : false}
        >
          <EditProfileHiddenIntervention
            onClose={() => {
              setShowEditProfileHiddenIntervention(false);
            }}
            onPressCompleteProfile={() => {
              AnalyticsManager.logEvent({
                eventType: EventEnum.EditProfileInterventionPrompt,
                eventName: 'Fill Profile Clicked',
                properties: {
                  onboarding_mode: userData?.flowName,
                },
              });
              navigation.navigate('UserProfile', {
                screen: 'UserProfileEdit',
                params: { addPhoto: true },
              });
              setShowEditProfileHiddenIntervention(false);
            }}
          />
        </Modal>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={isMemeSwipesEditModalOpen ? isFocused : false}
        >
          <UpdateProfileIntervention
            onClickEdit={() => {
              processNextIntervention();
              setIsMemeSwipesEditModalOpen(false);
              logProfileInterventionEvent('100_meme_swipe', 'click');
              navigation.navigate('UserProfile', {
                screen: 'UserProfileEdit',
                params: { incognitoStatus: false, openCompletetionModal: true },
              });
            }}
            onClose={() => {
              processNextIntervention();
              setIsMemeSwipesEditModalOpen(false);
              logProfileInterventionEvent('100_meme_swipe', 'cross');
            }}
          />
        </Modal>
        <Modal
          statusBarTranslucent
          transparent
          visible={isReferralModalVisible.showModal}
        >
          <ReferredModal
            body1={isReferralModalVisible.body}
            title={isReferralModalVisible.title}
            onInviteFriends={() => referralSheetRef.current?.present()}
            onClose={() => {
              processNextIntervention();
              setIsReferralModalVisible((prev) => ({
                ...prev,
                showModal: false,
              }));
            }}
          />
        </Modal>
        <BottomSheet ref={referralSheetRef} paddingBottom={0}>
          <ReferralBottomSheet source="Chats" />
        </BottomSheet>
        <UgcLeaderboardTopRankView openLeaderboard={openLeaderboard} />
        <BottomSheet ref={ratingReviewRef}>
          <RatingReviewInterventionContent
            onDismiss={onDismissRatingReview}
            onSelectedOther={onSelectOtherReasonRatingModal}
          />
        </BottomSheet>
        <BottomSheet ref={textReviewRef}>
          <RatingReviewAnswerContent
            reason={reason}
            onPressBack={onPressBack}
          />
        </BottomSheet>
        {/* Email security bottom sheets start */}

        <BottomSheet
          ref={secureEmailSheetRef}
          onDismiss={() => {
            updateNotificationTimeStamp();
            processNextIntervention();
          }}
        >
          <SecureEmailSheet
            onSuccess={() => {
              setTimeout(() => {
                secureEmailSheetRef.current?.dismiss();
              }, 200);
              setTimeout(() => {
                setSuccessEmailText({
                  header: 'Your account is secured',
                  body: 'You can now use your gmail address for account recovery.',
                });
                successSheetRef.current?.present();
              }, 1000);
            }}
          />
        </BottomSheet>
        <BottomSheet
          ref={mailPromptSheetRef}
          onDismiss={() => {
            updateNotificationTimeStamp();
            processNextIntervention();
          }}
        >
          <MailNotificationPromptSheet
            mailPromptData={mailPromptData}
            onSuccess={() => {
              setTimeout(() => {
                mailPromptSheetRef.current?.dismiss();
              }, 200);
              setTimeout(() => {
                // Match & chat notifications will be sent on email
                setSuccessEmailText({
                  header: 'Match & chat notifications will be sent on email',
                  body: '',
                });
                successSheetRef.current?.present();
              }, 1000);
            }}
          />
        </BottomSheet>
        <BottomSheet
          ref={successSheetRef}
          onDismiss={() => {
            processNextIntervention();
          }}
        >
          <EmailSuccessSheet
            successEmailText={successEmailText}
            onSuccess={() => successSheetRef.current?.dismiss()}
          />
        </BottomSheet>

        {/* Email security bottom sheets end */}
      </BottomSheetProvider>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showPauseModal}
      >
        <PauseModeModal
          onDismiss={() => {
            processNextIntervention();
            setShowPauseModal(false);
          }}
        />
      </Modal>
      <BottomModal ref={verifiedRef}>
        <VerifiedFilterModal
          name={verifiedModalData.name}
          photoUrl={verifiedModalData.photoUrl}
          onClose={() => {
            processNextIntervention();
            verifiedRef.current?.dismiss();
          }}
        />
      </BottomModal>
    </>
  );
};

export default HomeScreen;
