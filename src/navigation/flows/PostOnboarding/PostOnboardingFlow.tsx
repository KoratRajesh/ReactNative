import * as DeviceInfo from 'react-native-device-info';
import * as RNUxcam from 'react-native-ux-cam';
import JailMonkey from 'jail-monkey';
import {
  AlbumPickerScreen,
  MediaPicker,
  MetFeedbackSheet,
  NotMetSheet,
  PauseAccountSheet,
  WeMetGuideSheet,
  WeMetQuestionSheet,
} from '../Common';

import {
  AllChatsScreen,
  ArchivedChatsScreen,
  BehaviorScoreScreen,
  CameraCaptureScreen,
  ChatMatchGuideScreen,
  ChatMessagesScreen,
  ComplimentScreen,
  CustomerSupportScreen,
  DeleteScreen,
  DiscountModalScreen,
  FAQScreen,
  HomeScreen,
  InviteYourCrush,
  MatchFUEScreen,
  MatchFeedbackScreen,
  MatchProfileScreen,
  MediaPreviewsScreen,
  MemePersonalityInsights,
  MyMemesPreviewScreen,
  NotificationCenter,
  OtherTGLocationsScreen,
  PersonalSettingsScreen,
  ProfileVerificationScreen,
  ReactToMatchScreen,
  RejectedPhotoBlocker,
  RelateScreen,
  SchmoozeGuideScreen,
  SharedScreen,
  SuggestionScreen,
  UGCScreen,
  UnderageScreen,
  UserProfileScreen,
} from './screens';

import {
  AnalyticsManager,
  ContactsManager,
  EventEnum,
  NotificationManager,
} from '@managers';

import { BottomSheet, BottomSheetProvider, BottomSheetRef } from '@components';
import { AppState, AppStateStatus, Modal, Platform, View } from 'react-native';

import {
  ChatRoom,
  ChatRoomRaw,
  ChatRoomUser,
  InitData,
  Intervention,
  MemeSwipeableItem,
  PurchasableGroupTypes,
  // PurchasableGroupTypes,
  UserProfile,
} from '@types';

import {
  ChatroomCreatedModal,
  CouponDetails,
  ExternalModal,
  ForceUpdateIntervention,
  InviteCrushModal,
  ResetCompleteIntervention,
  SurpriseGiftIntervention,
  SwiggyCouponModal,
} from './interventions';

import type {
  ChatroomInterventionData,
  ChatroomInterventionProps,
  ItemType,
  PostOnboardingFlowStackParamList,
  PostOnboardingNavigationProp,
} from './types';

import {
  EditArtistPreferencesScreen,
  EditWatchlistPreferencesScreen,
} from './screens/UserProfile/screens';

import {
  ForceVerificationModal,
  PaymentInvoiceModal,
  ReferredModal,
  SchmoozedYouIntroduction,
} from './components';

import {
  type InterventionQueryData,

  // MemeInsightData,
  useAIPromptsQuery,
  useAuth,
  useAvailableCommunitiesQuery,
  useBehaviourScore,
  useFetchAllFlowsProducts,
  useFetchAvailableItems,
  useFetchInitData,
  // useFetchOfferProducts,
  useForceUpdateQuery,
  useInitDataMutation,
  useNotificationChannelQuery,
  useNotificationReadMutation,
  usePaginatedShortcutMatchQuery,
  usePendingMatches,
  useResetRenewalOffer,
  useSchmoozedYouMatchesV2,
  useSendFacebookEventMutation,
  useSendSnapchatEventMutation,
  useSessionStartMutation,
  useShortcutTooltipNudge,
  useSwiggyRewardRegisterActionMutation,
  useToPokeProfiles,
  useUserDetailsQuery,
  useVerifyPendingAndroidPurchasesMutation,
  useVerifyPendingPurchasesMutation,
  useWeMetMutation,
} from '@hooks';

import { MetaInfoStorageKeys, StorageKeys, primitiveStorage } from '@storage';

import { useQueryClient } from '@providers';
import {
  NotificationHandler,
  QueryKeyGenerator,
  checkInstalledApps,
} from '@utils';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  endConnection,
  finishTransaction,
  getAvailablePurchases,
  getPendingPurchasesIOS,
  initConnection,
} from 'react-native-iap';
import {
  useFetchApiFromIntervention,
  useUpdateSchmoozedYouMatches,
} from './utils';

import { MemeInsight } from '@api/v2/meme-insights/types';
import { VerificationState } from '@api/v2/users/profiles/types';
import { useDevCycleClient } from '@devcycle/react-native-client-sdk';
import { setUserIdentifier } from '@embrace-io/react-native';
import { transformRawChatRoom } from '@hooks/chatData/utils';
import usePaginatedMemeInsightsQuery, {
  MemeInsightQueryData,
} from '@hooks/meme-insights/usePaginatedMemeInsightsQuery';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';
import useNavigationStateQuery from '@hooks/useNavigationStateQuery';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import notifee from '@notifee/react-native';
import NetInfo from '@react-native-community/netinfo';
import firestore from '@react-native-firebase/firestore';
import messaging, {
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';
import remoteConfig from '@react-native-firebase/remote-config';
import { useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSQLiteContext, addDatabaseChangeListener } from 'expo-sqlite';
import { getAllChatroomsFromSQLite } from '@db/sqllite/operations/chatroomOperations';
import AnimatedLottieView from 'lottie-react-native';
import RNAnimated from 'react-native-reanimated';
import Toast from 'react-native-toast-message';
import { rejectedMessageText } from '../Common/ScreenWrappers/RejectedPhotoWrapper/RejectedPhotoWrapper';
import navigatorOptions from '../navigatorOptions';
import {
  BehaviorScoreToastProvider,
  behaviorScoreToast,
} from './screens/BehaviorScore/components/Toast';
import Monetization from './screens/Monetization';
import { PaymentErrorModal } from './screens/Monetization/screens/Pricing/components';
import PreferencesScreen from './screens/Preferences';
import { PreferenceTypes } from './screens/Preferences/types';
import { GenieSettingsScreen } from './screens/ChatMessages/screens/NonCSChatMessagesList/components/Genie';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { getGenieChatroomsCountAndSendAnalytics } from '@hooks/genie/createSingleReadQuery';
import { constants } from '@foundation';
import { deleteDatabase } from '@db';
import { ProfileBoostEndedModal } from './screens/ProfileBoost';
import { ShortcutConfigInfo } from '@hooks/useShortcutConfigInfo';
import { transformFlowProducts } from '@api/v1/products/utils';
import ShortcutDropOff from './screens/Home/screens/Shortcut/components/ShortcutDropOff';
import { FetchFlowProductsResponse } from '@api/v1/products/types';
import { ShortcutPurchaseSuccess } from './screens/Home/screens/Shortcut/components';
const PostOnboardingFlowStack =
  createNativeStackNavigator<PostOnboardingFlowStackParamList>();
const hideSYSuccessToast = [
  'SchmoozedYou',
  'ReactToMatch',
  'MatchSuccess',
  'RelateMeme',
];

const notShowAnyModal = ['MatchSuggestion'];
const AnimatedView = RNAnimated.createAnimatedComponent(View);

const screenConfig = [
  {
    name: 'AllChats',
    component: AllChatsScreen,
  },
  {
    name: 'ArchivedChats',
    component: ArchivedChatsScreen,
  },
  {
    name: 'ChatMessages',
    component: ChatMessagesScreen,
  },
  {
    name: 'EditWatchlistPreferences',
    component: EditWatchlistPreferencesScreen,
  },
  {
    name: 'FAQ',
    component: FAQScreen,
  },
  {
    name: 'EditArtistPreferences',
    component: EditArtistPreferencesScreen,
  },
  {
    name: 'Home',
    component: HomeScreen,
  },
  {
    name: 'PremiumDiscount',
    component: DiscountModalScreen,
    options: { presentation: 'transparentModal', animation: 'fade' },
  },
  {
    name: 'Monetization',
    component: Monetization,
    options: { animation: 'slide_from_bottom' },
  },
  {
    name: 'MatchProfile',
    component: MatchProfileScreen,
  },
  {
    name: 'RelateMeme',
    component: RelateScreen,
    options: {
      animation: 'slide_from_bottom',
      animationDuration: 300,
    },
  },
  {
    name: 'ChatMatchGuide',
    component: ChatMatchGuideScreen,
  },
  {
    name: 'MatchFUE',
    component: MatchFUEScreen,
  },
  {
    name: 'CustomerSupport',
    component: CustomerSupportScreen,
  },
  {
    name: 'MatchSuggestion',
    component: SuggestionScreen,
    options: {
      animation: 'slide_from_bottom',
      animationDuration: 300,
      gestureEnabled: false,
    },
  },
  {
    name: 'ShortcutMatch',
    component: SuggestionScreen,
    options: {
      gestureEnabled: false,
    },
  },
  {
    name: 'PokeProfile',
    component: SuggestionScreen,
    options: {
      gestureEnabled: false,
    },
  },
  {
    name: 'Preferences',
    component: PreferencesScreen,
    options: { gestureEnabled: false },
  },
  {
    name: 'MyMemesPreview',
    component: MyMemesPreviewScreen,
  },
  {
    name: 'PersonalSettings',
    component: PersonalSettingsScreen,
  },
  {
    name: 'UserProfile',
    component: UserProfileScreen,
  },
  {
    name: 'Compliment',
    component: ComplimentScreen,
    options: {
      animation: 'slide_from_bottom',
      animationDuration: 300,
      gestureEnabled: false,
    },
  },
  {
    name: 'CameraCapture',
    component: CameraCaptureScreen,
  },
  {
    name: 'SchmoozeGuide',
    component: SchmoozeGuideScreen,
  },
  {
    name: 'OtherTGLocations',
    component: OtherTGLocationsScreen,
  },
  {
    name: 'ProfileVerification',
    component: ProfileVerificationScreen,
    options: {
      animation: 'slide_from_bottom',
    },
  },
  {
    name: 'Shared',
    component: SharedScreen,
    options: {
      animation: 'fade_from_bottom',
      gestureDirection: 'vertical',
      presentation: 'card',
    },
  },
  {
    name: 'MediaPicker',
    component: MediaPicker,
  },
  {
    name: 'ReactToMatch',
    component: ReactToMatchScreen,
  },
  {
    name: 'AlbumPicker',
    component: AlbumPickerScreen,
  },
  {
    name: 'UGC',
    component: UGCScreen,
    options: { gestureEnabled: false },
  },
  {
    name: 'Delete',
    component: DeleteScreen,
  },
  {
    name: 'Underage',
    component: UnderageScreen,
  },
  {
    name: 'InviteYourCrush',
    component: InviteYourCrush,
  },
  {
    name: 'NotificationCenter',
    component: NotificationCenter,
  },
  {
    name: 'MemePersonalityInsights',
    component: MemePersonalityInsights,
    options: {
      animation: 'slide_from_bottom',
    },
  },
  {
    name: 'MatchFeedback',
    component: MatchFeedbackScreen,
  },
  {
    name: 'MediaPreviews',
    component: MediaPreviewsScreen,
    options: {
      animation: 'slide_from_bottom',
    },
  },
  {
    name: 'BehaviorScore',
    component: BehaviorScoreScreen,
  },
  {
    name: 'GenieSettings',
    component: GenieSettingsScreen,
  },
] as const;

const PostOnboardingFlow = () => {
  const surpriseGiftRef = useRef<BottomSheetRef>(null);
  const couponDetailsRef = useRef<BottomSheetRef>(null);
  const [showCouponModal, setShowCouponModal] = useState(false);
  const hasTakenSwiggyCouponAction = useRef(false);

  const { refetch: refetchInsights } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });

  const [isBlockerModalVisible, setIsBlockerModalVisible] = useState(false);
  const [interventionData, setInterventionData] = useState<{
    interventionType: string;
    interventionSubType: string;
  } | null>(null);
  const { mutate: swiggyRewardRegisterActionMutate } =
    useSwiggyRewardRegisterActionMutation({});
  // surpriseGiftRef.current?.present();
  const authToken = useAuth((auth) => auth.token);
  useAvailableCommunitiesQuery({});
  useAIPromptsQuery({});

  const { refetch: refetchPokeProfiles } = useToPokeProfiles();

  const { data: navigationState } = useNavigationStateQuery({
    select: (data) => data.state,
  });

  const { mutateAsync } = useVerifyPendingPurchasesMutation({});
  const { updateMatchesData } = useUpdateSchmoozedYouMatches();
  const { mutateAsync: snapchatMutate } = useSendSnapchatEventMutation({});
  const { mutateAsync: facebookMutate } = useSendFacebookEventMutation({});
  // const { data: hasOffers } = useFetchOfferProducts({
  //   select: (data) => data.hasOffers,
  // });
  const { data: notificationChannels } = useNotificationChannelQuery();

  const { refetch: refetchAllProducts } = useFetchAllFlowsProducts({
    flowNames: [
      ProductFlow.ExhaustionFlowCompliment,
      ProductFlow.ExhaustionFlowSupervibe,
      ProductFlow.PurchaseDropOffFlow,
      ProductFlow.PurchaseFlow,
      ProductFlow.RantAiGift,
      ProductFlow.RoastAiGift,
      ProductFlow.SexualWellnessAiGift,
      ProductFlow.ComboOffer,
    ],
  });

  const { mutate: initMutate } = useInitDataMutation();
  const [showResetModal, setShowResetModal] = useState(false);
  const [showForceVerifyModal, setShowForceVerifyModal] = useState(false);
  const [showProfileBoostEndedModal, setShowProfileBoostEndedModal] =
    useState(false);
  const { mutate: androidPendingMutate } =
    useVerifyPendingAndroidPurchasesMutation({});
  const navigation = useNavigation<PostOnboardingNavigationProp>();

  const schmoozedYouToastCountRef = useRef(0);
  const showMatchToastRef = useRef(false);
  const errorModalRef = useRef<AnimatedLottieView>(null);
  const isMultipleChatrooms = useRef<boolean>(false);
  const { fetchApiFromIntervention } = useFetchApiFromIntervention();

  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
    notifyOnChangeProps: ['data'],
  });
  const { refetch, data: user } = useUserDetailsQuery();

  const { data: pendingMatchList } = usePendingMatches({
    select: (data) => data.pendingMatchList,
  });

  // const { data: isOffersFlowEnabled } = useFetchInitData({
  //   select: (data) => data.isOffersFlowEnabled,
  //   notifyOnChangeProps: ['data'],
  // });

  const { data: isReferralFlowEnabled } = useFetchInitData({
    select: (data) => data.isReferralFlowEnabled,
  });

  const client = useQueryClient();

  const camalize = function camalize(str: string) {
    return str
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase());
  };
  const navigateToSchmoozedYouMatches = useCallback(() => {
    navigation.navigate('Home', {
      screen: 'SchmoozedYou',
    });
  }, [navigation]);

  useEffect(() => {
    if (user?.shouldForceVerify) {
      setShowForceVerifyModal(true);
    }

    if (user?.verificationState === 'VERIFIED') {
      setShowForceVerifyModal(false);
    }
  }, [user?.shouldForceVerify, user?.verificationState]);

  useEffect(() => {
    if (user?.verificationState === 'VERIFIED' || !user?.shouldForceVerify) {
      setShowForceVerifyModal(false);
    }
    if (
      ['APPROVED', 'UNDER_REVIEW', 'CHALLENGED'].includes(
        user?.humanFaceReviewState ?? 'NA'
      )
    ) {
      setIsBlockerModalVisible(false);
    }
  }, [
    user?.verificationState,
    user?.humanFaceReviewState,
    user?.shouldForceVerify,
  ]);
  useEffect(() => {
    getGenieChatroomsCountAndSendAnalytics(user?.userId);
  }, [user?.userId]);

  useEffect(() => {
    if (showForceVerifyModal || isBlockerModalVisible) {
      client.setQueryData(
        QueryKeyGenerator.MemeVideoPlay(),
        (prev: VideoPlayQueryData) => {
          return { ...prev, isMuted: true };
        }
      );
    } else {
      client.setQueryData(
        QueryKeyGenerator.MemeVideoPlay(),
        (prev: VideoPlayQueryData) => {
          return { ...prev, isMuted: false };
        }
      );
    }
  }, [showForceVerifyModal, isBlockerModalVisible, client]);

  const muteVideoPlay = useCallback(() => {
    client.setQueryData(
      QueryKeyGenerator.MemeVideoPlay(),
      (prev: VideoPlayQueryData) => ({
        ...prev,
        isMuted: true,
      })
    );
  }, [client]);

  const handleNoStateCase = useCallback(
    (profile?: UserProfile) => {
      if (
        profile?.shouldForceVerify &&
        profile.verificationState !== 'VERIFIED' &&
        !showForceVerifyModal
      ) {
        setShowForceVerifyModal(true);
        muteVideoPlay();
      }

      if (
        ['PARTIAL_HUMAN_FACE', 'NO_HUMAN_FACE', 'REJECTED'].includes(
          profile?.humanFaceReviewState ?? ''
        ) &&
        !isBlockerModalVisible
      ) {
        setIsBlockerModalVisible(true);
        muteVideoPlay();
      }
    },
    [isBlockerModalVisible, muteVideoPlay, showForceVerifyModal]
  );

  const handleStateCase = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (routes: any, profile?: UserProfile) => {
      const currentRoute = routes[routes.length - 1];

      if (
        currentRoute.name === 'ChatMessages' &&
        currentRoute.params?.screen === 'CsAdminMessages'
      ) {
        setIsBlockerModalVisible(false);
        return;
      }

      if (
        [
          'UserProfile',
          'ProfileVerification',
          'MediaPicker',
          'CameraCapture',
        ].includes(currentRoute.name)
      ) {
        setShowForceVerifyModal(false);
        setIsBlockerModalVisible(false);
        return;
      }

      if (
        profile?.shouldForceVerify &&
        profile.verificationState !== 'VERIFIED'
      ) {
        if (!showForceVerifyModal) {
          setShowForceVerifyModal(true);
          muteVideoPlay();
        }
        return;
      }

      if (
        ['PARTIAL_HUMAN_FACE', 'NO_HUMAN_FACE', 'REJECTED'].includes(
          profile?.humanFaceReviewState ?? ''
        )
      ) {
        if (!isBlockerModalVisible) {
          setIsBlockerModalVisible(true);
          muteVideoPlay();
        }
        return;
      }

      setIsBlockerModalVisible(false);
    },
    [isBlockerModalVisible, muteVideoPlay, showForceVerifyModal]
  );

  useEffect(() => {
    // Create the event handler inside useEffect to access latest props/state
    const handleNavigationState = (event) => {
      const profile = user; // This will now reference the latest user value
      if (!event.data.state) {
        handleNoStateCase(profile);
        return;
      }
      handleStateCase(event.data.state.routes, profile);
    };

    // Add the listener
    const unsubscribe = navigation.addListener('state', handleNavigationState);

    // Clean up the listener
    return () => unsubscribe();
  }, [
    client,
    handleNoStateCase,
    handleStateCase,
    isBlockerModalVisible,
    navigation,
    showForceVerifyModal,
    user,
  ]);

  // Helper functions to improve readability

  useEffect(() => {
    if (!user || !config) return;

    if (
      !!user &&
      user.verificationState === 'REJECTED' &&
      !!config &&
      !config.rejectedModalShown &&
      !user.hasAnySuccessfulProfileVerification
    ) {
      initMutate({ rejectedModalShown: true });
      AnalyticsManager.logEvent({
        eventType: EventEnum.VerificationFailedPrompt,
        eventName: 'Appeared',
      });
      navigation.navigate('ProfileVerification', {
        screen: 'PhotoConfirmation',
        params: {
          isRejectedPose: true,
          photoPath: user.poseChallengeLog.url ?? '',
        },
      });
    }
  }, [config, user, initMutate, navigation]);

  useEffect(() => {
    const snapshot = firestore()
      .collection('user-profiles')
      .doc(`${user?.userId ?? 0}`);

    const unsubscribe = snapshot.onSnapshot((doc) => {
      const data = doc.data();
      if (!data || !user) return;

      for (const keyVal in data) {
        const dataValue = data[keyVal];
        const keyName = camalize(keyVal);
        if (keyVal === 'communities_joined') {
          client.setQueryData(QueryKeyGenerator.JoinedCommunities(), () => {
            return {
              ...dataValue,
            };
          });
        } else if (keyVal === 'notification_centre_topics') {
          client.setQueryData(
            QueryKeyGenerator.NotificationCenterTopics(),
            () => {
              return {
                ...dataValue,
              };
            }
          );
        } else if (keyVal === 'shortcut_match_availability_state') {
          client.setQueryData(
            QueryKeyGenerator.ShortcutConfigInfo(),
            (oldData: ShortcutConfigInfo | undefined) => ({
              ...(oldData ?? {}),
              shortcutMatchAvailabilityState: dataValue,
            })
          );
        } else if (keyVal === 'shortcut_match_available_count') {
          client.setQueryData(
            QueryKeyGenerator.ShortcutConfigInfo(),
            (oldData: ShortcutConfigInfo | undefined) => ({
              ...(oldData ?? {}),
              shortcutMatchAvailableCount: dataValue,
            })
          );
        } else if (keyVal === 'profile_boost_end_ts') {
          client.setQueryData(QueryKeyGenerator.ProfileBoost(), (prev) => {
            if (!prev) {
              return {
                profileBoostEndTs: dataValue * 1000,
              };
            }
            return {
              ...prev,
              profileBoostEndTs: dataValue * 1000,
            };
          });
        }
        if (
          keyName in user &&
          dataValue != user[camalize(keyVal)] &&
          typeof dataValue === typeof user[camalize(keyVal)]
        ) {
          client.setQueryData(
            QueryKeyGenerator.SelfUser(),
            (prev: UserProfile) => {
              if (!prev) return prev;
              const firebaseVerificationState = data.verification_state;
              const keysForToast = [
                'verification_state',
                'humanFaceReviewState',
              ];

              if (firebaseVerificationState && keysForToast.includes(keyName)) {
                const positiveStates: VerificationState[] = ['VERIFIED'];
                const negativeStates: VerificationState[] = [
                  'REJECTED',
                  'REJECTED__FACE_NOT_MATCH',
                  'REJECTED__POSE_NOT_MATCH',
                ];
                if (positiveStates.includes(firebaseVerificationState)) {
                  if (!config?.adEvents['profile_verified']) {
                    AnalyticsManager.sendAppEventToAdjust(
                      AdjustEventTokenEnum.UserVerified
                    );
                    initMutate({
                      adEvents: {
                        ...config?.adEvents,
                        profile_verified: true,
                      },
                    });
                  }
                  Toast.show({
                    type: 'customToast',
                    text1:
                      'Verification successful. A badge will be added to your profile!',

                    props: {
                      imageSource: require('@images/profile-verification-screen/verified-icon.webp'),
                    },
                  });
                } else if (negativeStates.includes(firebaseVerificationState)) {
                  Toast.show({
                    type: 'retryToast',
                    text1:
                      'Your photo verification has failed. Please try again',
                    props: {
                      imageSource: require('@images/profile-verification-screen/warning.webp'),
                      showRetry:
                        firebaseVerificationState !==
                        'REJECTED__FACE_NOT_MATCH',
                      onPress: () =>
                        navigation.navigate('ProfileVerification', {
                          screen: 'PhotoConfirmation',
                          params: { isRejectedPose: true, photoPath: '' },
                        }),
                    },
                  });
                }
              }

              return {
                ...prev,
                [keyName]: dataValue,
              };
            }
          );
        }
      }
    });
    return () => {
      unsubscribe();
    };
  }, [client, config?.adEvents, initMutate, navigation, user]);

  const { mutateAsync: resetRenewalMutate } = useResetRenewalOffer({
    onSuccess: () => {
      client.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showRenewalOffer: true,
          };
        }
      );
    },
  });
  const renewalOfferIntevation = ({
    validity_type,
  }: {
    validity_type?: string;
  }) => {
    if (validity_type) {
      resetRenewalMutate({ validity_type });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.RenewalOffer,
        eventName: `Validity type not found`,
      });
    }
  };

  const { mutate: weMetMutate } = useWeMetMutation();
  const { data: schmoozedYouList } = useSchmoozedYouMatchesV2();
  const schmoozedYouMatchList = useMemo(() => {
    if (!schmoozedYouList) return null;
    return schmoozedYouList.bucketedSyMatches.flatMap(
      (bucket) => bucket.matches
    );
  }, [schmoozedYouList]);

  const navigationCheckedforSchmoozedYou = useRef<boolean>(false);
  const showPaymentModalFromBackground = useRef<boolean>(false);

  const [openReferralAfterTimeout, setOpenReferralAfterTimeout] =
    useState(false);
  const weMetQuestionSheetRef = useRef<BottomSheetRef>(null);
  const notMetSheetRef = useRef<BottomSheetRef>(null);
  const metFeedbackSheetRef = useRef<BottomSheetRef>(null);
  const pauseAccountSheetRef = useRef<BottomSheetRef>(null);
  const weMetGuideSheetRef = useRef<BottomSheetRef>(null);
  const respondedToWeMet = useRef(false);
  const [weMetChatroomData, setWeMetChatroomData] = useState<{
    chatroomId: string;
    avatarUrl: string;
    name: string;
  } | null>();

  const [weMetVariant, setWeMetVariant] = useState<'normal' | 'metFeedback'>(
    'normal'
  );

  const onDismissQuestionSheet = () => {
    const responded = respondedToWeMet.current;

    if (!responded) {
      // AnalyticsManager.logEvent({
      //   eventType:
      //     weMetVariant === 'normal'
      //       ? EventEnum.WeMetPrompt
      //       : EventEnum.WeMetLikeToSeeAgain,
      //   eventName: `Dismissed Prompt`,
      //   properties: {
      //     chatroomId: weMetChatroomData?.chatroomId,
      //   },
      // });
    }

    setTimeout(() => {
      if (weMetVariant === 'normal') {
        if (!responded)
          weMetMutate({
            action: 'CANCELLED',
            chatroomId: weMetChatroomData?.chatroomId ?? '',
            source: 'NOT_IN_CR',
          });
        if (config && config.showWeMetChatroomOptionSheet && !responded) {
          weMetGuideSheetRef.current?.present();
          initMutate({
            showWeMetChatroomOptionSheet: false,
          });
        }
      } else {
        if (!responded)
          weMetMutate({
            wouldLikeToSeeAgain: 'CANCELLED',
            chatroomId: weMetChatroomData?.chatroomId ?? '',
            source: 'NOT_IN_CR',
          });
      }
    }, 500);
    respondedToWeMet.current = false;
  };

  const onPressMetFeedback = (answer: 'YES' | 'NO') => {
    respondedToWeMet.current = true;
    weMetQuestionSheetRef.current?.dismiss();

    AnalyticsManager.logEvent({
      eventType:
        weMetVariant === 'normal'
          ? EventEnum.WeMetPrompt
          : EventEnum.WeMetLikeToSeeAgain,
      eventName: `${answer} Button`,
      properties: {
        chatroomId: weMetChatroomData?.chatroomId,
      },
    });

    const chatroomId = weMetChatroomData?.chatroomId ?? '';

    const mutateData = {
      chatroomId,

      ...(weMetVariant === 'metFeedback'
        ? { wouldLikeToSeeAgain: answer }
        : { action: answer }),
    };

    const presentSheet = (sheetRef, delay = 1000) => {
      setTimeout(() => {
        sheetRef.current?.present();
      }, delay);
    };

    if (answer === 'NO') {
      if (weMetVariant === 'normal') {
        presentSheet(notMetSheetRef, 2000);
      } else presentSheet(metFeedbackSheetRef, 2000);
      setTimeout(() => {
        weMetMutate({ ...mutateData, source: 'NOT_IN_CR' });
      }, 2000);
      return;
    }
    setTimeout(() => {
      weMetMutate({ ...mutateData, source: 'NOT_IN_CR' });
    }, 1000);

    if (weMetVariant === 'metFeedback') {
      setTimeout(() => {
        setWeMetVariant('normal');
      }, 1500);
      presentSheet(pauseAccountSheetRef, 2000);
    } else {
      setTimeout(() => {
        setWeMetVariant('metFeedback');
      }, 1500);
      presentSheet(weMetQuestionSheetRef, 2000);
    }
  };

  const onNotMetDismissed = useCallback(() => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.WemetIfYouMeet,
    //   eventName: 'Dismissed Prompt',
    //   properties: {
    //     chatroomId: weMetChatroomData?.chatroomId,
    //   },
    // });
  }, []);

  useEffect(() => {
    const listener = AppState.addEventListener('memoryWarning', () => {
      // FastImage.clearMemoryCache();
    });
    return () => listener.remove();
  }, []);

  const onDismissNotMet = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.WemetIfYouMeet,
      eventName: 'Ok,got it Button',
      properties: {
        chatroomId: weMetChatroomData?.chatroomId,
      },
    });
    notMetSheetRef.current?.dismiss();
  };

  const onDismissMetFeedback = () => {
    metFeedbackSheetRef.current?.dismiss();
  };
  const db = useSQLiteContext();

  const onDismissPause = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.WeMetPauseAccount,
      eventName: 'Ok,got it button',
      properties: {
        chatroomId: weMetChatroomData?.chatroomId,
      },
    });
    pauseAccountSheetRef.current?.dismiss();
  };

  const onPauseDismissed = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.WeMetPauseAccount,
      eventName: 'Dismissed Prompt',
      properties: {
        chatroomId: weMetChatroomData?.chatroomId,
      },
    });
  };

  const onPressPreferences = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.WeMetPauseAccount,
      eventName: 'Preferences Button',
      properties: {
        chatroomId: weMetChatroomData?.chatroomId,
      },
    });
    pauseAccountSheetRef.current?.dismiss();
    navigation.navigate('Preferences', {
      preference: PreferenceTypes.MATCH_PREFERENCE,
      scrollToPauseAccount: true,
    });
  };

  const onDismissWeMetGuideSheet = () => {
    weMetGuideSheetRef.current?.dismiss();
  };

  const [isReferralModalVisible, setIsReferralModalVisible] = useState({
    title: '',
    showModal: false,
    item_type: '',
    body: '',
  });

  const [chatroomCreatedData, setChatroomCreatedData] =
    useState<ChatroomInterventionData>({
      title: '',
      body1: '',
      body2: '',
      isMatch: false,
      isMultiple: false,
      matchCount: 0,
      friendsCount: 0,
      showModal: false,
    });

  const [inviteCrushData, setInviteCrushData] = useState({
    title: '',
    showModal: false,
    body1: '',
    body2: '',
  });

  const [externalChatroomData, setExternalChatroomData] = useState<{
    modalMeta: {
      body: string;
      title: string;
      chatroomId: string;
      photoUrl: string;
      showModal: boolean;
    };
  }>({
    modalMeta: {
      body: '',
      title: '',
      chatroomId: '',
      photoUrl: '',
      showModal: false,
    },
  });

  const chatroomsIntervention = useRef<string[]>([]);

  // const [isInternetReachable, setIsInternetReachable] = useState(true);
  const [paymentSuccessData, setPaymentSuccessData] = useState<{
    title: string;
    showModal: boolean;
    item_type: ItemType;
    body: string;
    body2?: string;
  }>({
    title: '',
    showModal: false,
    item_type: '',
    body: '',
  });
  const [paymentErrorData, setPaymentErrorData] = useState<{
    title: string;
    showModal: boolean;
    item_type: ItemType;
    body: string;
    flow: 'NORMAL' | 'OFFER';
  }>({
    title: '',
    showModal: false,
    item_type: '',
    body: '',
    flow: 'NORMAL',
  });

  const [showSchmoozedYouIntroduction, setShowSchmoozedYouIntroduction] =
    useState(false);

  const { mutate: notificationMutate } = useNotificationReadMutation();

  const {
    data: availableItems,
    refetch: refetchAvailableItems,
    // checkForSubscriptionOfferEligibility,
  } = useFetchAvailableItems();

  const { refetch: refetchAvailableCommunities, data: availableCommunities } =
    useAvailableCommunitiesQuery({});

  const devcycleClient = useDevCycleClient();

  useEffect(() => {
    if (user?.userId ?? 0 > 0) {
      RNUxcam.default.setUserIdentity((user?.userId ?? 0).toString());

      AnalyticsManager.registerUserProperties({ user_id: user?.userId ?? 0 });
      AnalyticsManager.setInviteLink(user?.obfuscatedReferrerId ?? '');

      devcycleClient.identifyUser({ user_id: (user?.userId ?? 0).toString() });
      setUserIdentifier((user?.userId ?? 0).toString());
    }
  }, [devcycleClient, user?.obfuscatedReferrerId, user?.userId]);

  useEffect(() => {
    checkInstalledApps();
    DeviceInfo.getInstallerPackageName().then((installerPackageName) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.AppInfo,
        eventName: 'Installer Package Name',
        properties: { installerPackageName: installerPackageName },
      });
    });
    DeviceInfo.isEmulator().then((isEmulator) => {
      if (isEmulator) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.AppInfo,
          eventName: 'Emulator Detected',
        });
      }
    });
    if (JailMonkey.isJailBroken()) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.AppInfo,
        eventName: 'Jailbroken Device Detected',
      });
    }
    ContactsManager.syncContactsIfChanged(authToken ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config]);

  const onPressToastViewProfile = useCallback(() => {
    Toast.hide();
    navigateToSchmoozedYouMatches();
  }, [navigateToSchmoozedYouMatches]);

  const calculateShowToast = useCallback(() => {
    const lastRouteName = primitiveStorage.getString(
      MetaInfoStorageKeys.LastRouteName
    );
    if (!lastRouteName) return true;
    return !hideSYSuccessToast.includes(lastRouteName);
  }, []);

  const disableSYIntervention = useCallback(() => {
    client.setQueryData(QueryKeyGenerator.InitData(), (data: InitData) => {
      if (!data) {
        return;
      }
      return {
        ...data,
        userAppConfig: {
          ...data.userAppConfig,
          showSchmoozedYouIntervention: false,
        },
      };
    });
  }, [client]);

  const { data: configData } = useFetchInitData({});
  //Free compliment expiry logic
  const onFreeComplimentAdd = (expireTime: number) => {
    initMutate({
      isFreeComplimentAvailable: true,
      freeComplimentExpiryTime: expireTime,
    });
    refetchAvailableItems();
  };

  const onFreeComplimentExpire = useCallback(() => {
    initMutate({
      isFreeComplimentAvailable: false,
      freeComplimentExpiryTime: 0,
    });
    refetchAvailableItems();
    hasSetTimeoutRef.current = false;
  }, [initMutate, refetchAvailableItems]);

  const freeComptimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasSetTimeoutRef = useRef(false);
  useEffect(() => {
    const isAvailable =
      configData?.userAppConfig?.isFreeComplimentAvailable ?? false;
    const expiryTime = configData?.userAppConfig?.freeComplimentExpiryTime ?? 0;
    if (!isAvailable || hasSetTimeoutRef.current) return;

    const delay = expiryTime - Date.now();
    if (expiryTime > 0 && delay > 0) {
      hasSetTimeoutRef.current = true;
      freeComptimeoutRef.current = setTimeout(() => {
        onFreeComplimentExpire();
      }, delay);
    } else {
      hasSetTimeoutRef.current = true;
      onFreeComplimentExpire();
    }
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [
    configData?.userAppConfig?.isFreeComplimentAvailable,
    configData?.userAppConfig?.freeComplimentExpiryTime,
    onFreeComplimentExpire,
  ]);

  const checkForSchmoozedYouMatches = useCallback(
    (firstTime?: boolean) => {
      if (!schmoozedYouMatchList?.length) return;

      if (!navigationCheckedforSchmoozedYou.current) {
        navigationCheckedforSchmoozedYou.current = true;
        if (schmoozedYouMatchList.length > 0) {
          if (firstTime) {
            if ((config?.activityDateSet.length ?? 0) <= 2) {
              Toast.hide();
              navigateToSchmoozedYouMatches();
              AnalyticsManager.logEvent({
                eventType: EventEnum.SchmoozedYouAutoOpen,
                eventName: 'appeared',
              });
            }
          } else {
            Toast.hide();
            navigateToSchmoozedYouMatches();
            AnalyticsManager.logEvent({
              eventType: EventEnum.SchmoozedYouAutoOpen,
              eventName: 'appeared',
            });
          }
        }
      } else if (schmoozedYouMatchList.length > 0) {
        if (
          !config?.schmoozedYouIntroductionShown &&
          config?.showSchmoozedYouIntervention
        ) {
          if (navigation.getState()) {
            const routes = navigation.getState().routes;
            if (
              routes[routes.length - 1].name === 'Home' &&
              routes[routes.length - 1].state?.index != 1
            ) {
              disableSYIntervention();
              // AnalyticsManager.logEvent({
              //   eventType: EventEnum.SchmoozedYouTooltip,
              //   eventName: 'appeared',
              // });
              const routes = navigation.getState()
                ? navigation.getState().routes
                : [];
              const route = routes[routes.length - 1];
              if (!notShowAnyModal.includes(route.name)) {
                setShowSchmoozedYouIntroduction(true);
                initMutate({
                  schmoozedYouIntroductionShown: true,
                });
                return;
              }
            }
          }
          return;
        } else if (
          pendingMatchList &&
          schmoozedYouToastCountRef.current < 2 &&
          pendingMatchList.length == 0 &&
          showMatchToastRef.current
        ) {
          showMatchToastRef.current = false;

          disableSYIntervention();
          const routes = navigation.getState()
            ? navigation.getState().routes
            : [];
          if (!routes || routes.length == 0) return;
          schmoozedYouToastCountRef.current += 1;
        } else {
          disableSYIntervention();
        }
      }
    },
    [
      config?.activityDateSet.length,
      config?.schmoozedYouIntroductionShown,
      config?.showSchmoozedYouIntervention,
      disableSYIntervention,
      initMutate,
      navigateToSchmoozedYouMatches,
      navigation,
      pendingMatchList,
      schmoozedYouMatchList,
    ]
  );

  const handlePurchaseItemsRefetch = useCallback(
    async (message: FirebaseMessagingTypes.RemoteMessage) => {
      if (message.data) {
        if (message.data['purchase_modal_type'] == 'SUCCESS') {
          setPaymentSuccessData({
            item_type: message.data['item_type'] as ItemType,
            title: message.data['title'] as string,
            showModal: JSON.parse(
              message.data['show_purchase_modal'] as string
            ),
            body: message.data['body'] as string,
          });
          refetchAvailableItems();
        } else if (
          message.data['purchase_modal_type'] == 'ERROR' ||
          message.data['purchase_modal_type'] == 'CANCELLED'
        ) {
          setPaymentErrorData({
            title: message.data['title'] as string,
            flow: message.data['purchase_type'] as 'NORMAL' | 'OFFER',
            showModal: JSON.parse(
              message.data['show_purchase_modal'] as string
            ),
            body: message.data['body'] as string,
            item_type: message.data['item_type'] as ItemType,
          });
        }
      }
    },
    [refetchAvailableItems]
  );

  const handleFreeComplimentNotifKilledMode = useCallback(() => {
    client.setQueryData(
      QueryKeyGenerator.Intervention(),
      (data: InterventionQueryData) => {
        return {
          ...data,
          showFreeComplimentCard: true,
        };
      }
    );
  }, [client]);

  const todayDateString = new Date().toISOString().split('T')[0];
  const handleFreeComplimentNotifTap = useCallback(() => {
    const shownDate =
      configData?.userAppConfig?.freeComplimentCardShownDate ?? '';
    const shownCount =
      configData?.userAppConfig?.freeComplimentCardShownCount ?? 0;
    const maxCount = configData.freeComplimentScreenMaxView ?? 0;
    if (shownDate !== todayDateString && maxCount > shownCount) {
      const freeCompCard: MemeSwipeableItem = {
        id: -16,
        hasAudio: false,
        meta: '',
        score: 0,
        type: 'image',
        tags: [],
        bucket: 'free_compliment_card',
        thumbnailUrl: '',
        blurhash: '',
        contentUrl: '',
        isLastItem: false,
        shareThumbnailUrl: '',
        shareUrl: '',
        isPromo: false,
      };
      client.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData: SwipeableContentQueryData) => {
          if (!oldData) return oldData;
          const updatedList = oldData.list.filter(
            (item) => item.bucket !== 'free_compliment_card'
          );
          return {
            ...oldData,
            list: [freeCompCard, ...updatedList],
          };
        }
      );
      AnalyticsManager.logEvent({
        eventType: EventEnum.freeComplimentCard,
        eventName: 'Appeared',
      });
      initMutate({
        freeComplimentCardShownCount: shownCount + 1,
        freeComplimentCardShownDate: todayDateString,
      });
      navigation.reset({
        index: 0,
        routes: [
          {
            name: 'Home',
          },
        ],
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, initMutate]);

  const handleSupportChatRouting = useCallback(() => {
    navigation.navigate('CustomerSupport', {
      screen: 'CsFaq',
    });
  }, [navigation]);
  const getChatroomData = useCallback(
    async (chatroomId: string, type: 'FRIEND' | 'MATCH') => {
      const snapshot = await firestore()
        .collection('chatrooms_v2')
        .doc(chatroomId)
        .get();

      if (!snapshot) {
        throw new Error('No chatroom found');
      }

      const chatroom = snapshot.data() as ChatRoomRaw;
      return transformRawChatRoom(chatroom, type);
    },
    []
  );
  const handleChatRouting = useCallback(
    async (data, checkForOpenChatroom) => {
      const chatRoomId = data['chatroomId'];
      if (data['campaign_code'] === 'match_expiry_timer') {
        const chatroomData = await getChatroomData(chatRoomId, 'MATCH');
        const msLeft =
          (chatroomData?.expireAfter ??
            (chatroomData?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
          Date.now();
        if (msLeft < 0) return;
      }
      if (checkForOpenChatroom) {
        const state = navigation.getState();
        if (!state) {
          return;
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { name, params } = state.routes[state.routes.length - 1] as any;

        if (
          name === 'ChatMessages' &&
          params.screen === 'NonCSChatMessagesList'
        ) {
          if (params.params.chatRoomId === chatRoomId) return;
        }
        navigation.navigate('ChatMessages', {
          screen: 'NonCSChatMessagesList',
          params: {
            chatRoomId,
            lastMessage: null,
          },
        });
      } else {
        navigation.navigate('ChatMessages', {
          screen: 'NonCSChatMessagesList',
          params: {
            chatRoomId,
            lastMessage: null,
          },
        });
      }
    },
    [getChatroomData, navigation]
  );

  const handleCommunityChatRouting = useCallback(
    (data, checkForOpenChatroom) => {
      const chatroomId = data['chatroomId'];

      const chatroomIdentifier = data['communityIdentifier'];
      if (checkForOpenChatroom) {
        const state = navigation.getState();
        if (!state) {
          return;
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { name, params } = state.routes[state.routes.length - 1] as any;

        if (name === 'ChatMessages' && params.screen === 'CommunityChat') {
          if (params.params.chatRoomId === chatroomId) return;
        }

        navigation.navigate('ChatMessages', {
          screen: 'CommunityChat',
          params: {
            chatroomId,
            chatroomIdentifier,
            openVerificationSheet: false,
          },
        });
      } else {
        navigation.navigate('ChatMessages', {
          screen: 'CommunityChat',
          params: {
            chatroomId,
            chatroomIdentifier,
            openVerificationSheet: false,
          },
        });
      }
    },
    [navigation]
  );
  const handleSYRefetch = useCallback(
    async (userId: string) => {
      if (userId && Number.isInteger(parseInt(userId))) {
        showMatchToastRef.current = true;
        schmoozedYouToastCountRef.current += 1;
        const showToast = calculateShowToast();
        await updateMatchesData(
          parseInt(userId),
          showToast,
          onPressToastViewProfile
        );
      }
    },
    [calculateShowToast, onPressToastViewProfile, updateMatchesData]
  );
  const handleOnMessage = useCallback(
    async (message: FirebaseMessagingTypes.RemoteMessage) => {
      if (!message.data) return;
      if (message.data['campaign_code']) {
        notificationMutate({
          campaignCode: message.data['campaign_code'] as string,
          instanceCode: message.data['instance_code'] as string,
          openBy: 'foreground',
        });
      }
      if (
        message.data &&
        (message.data['check_whitelist_status'] ||
          message.data['is_profile_verification_complete'])
      ) {
        await refetch();
        const data = client.getQueryData<UserProfile>(
          QueryKeyGenerator.SelfUser()
        );

        if (
          data?.isWhitelistedUser === null ||
          data?.isWhitelistedUser === undefined
        ) {
          return;
        }
        if (!(data?.isWhitelistedUser ?? true)) {
          navigation.reset({
            index: 0,
            routes: [
              {
                name: 'Home',
              },
            ],
          });
        }
      }

      if (message.data['is_intervention']) {
        switch (message.data['intervention_type']) {
          case 'CHAT':
            client.setQueryData(
              QueryKeyGenerator.Intervention(),
              (data: InterventionQueryData) => {
                return {
                  ...data,
                  showChatIntervention: true,
                };
              }
            );
            break;
          case 'NOTIFICATION':
            client.setQueryData(
              QueryKeyGenerator.Intervention(),
              (data: InterventionQueryData) => {
                return {
                  ...data,
                  showNotificationIntervention: true,
                };
              }
            );
            break;
          case 'SECURE_ACCOUNT_EMAIL':
            client.setQueryData(
              QueryKeyGenerator.Intervention(),
              (data: InterventionQueryData) => {
                return {
                  ...data,
                  showEmailSecurityIntervention: true,
                };
              }
            );
            break;
          case 'EMAIL_NOTIFICATION':
            client.setQueryData(
              QueryKeyGenerator.Intervention(),
              (data: InterventionQueryData) => {
                return {
                  ...data,
                  showEmailNotificationPrompt: true,
                };
              }
            );
            break;
          case 'PROFILE_EDIT':
            client.setQueryData(
              QueryKeyGenerator.Intervention(),
              (data: InterventionQueryData) => {
                return {
                  ...data,
                  showEditProfileIntervention: true,
                };
              }
            );
            break;
          case 'RATING':
            client.setQueryData(
              QueryKeyGenerator.Intervention(),
              (data: InterventionQueryData) => {
                return {
                  ...data,
                  showRatingReviewIntervention: true,
                };
              }
            );
        }
      } else if (message.data['type']) {
        const type = message.data['type'];
        switch (type) {
          case 'purchased-items-refetch':
            handlePurchaseItemsRefetch(message);
            break;
          case 'schmoozed-you-match': {
            const userId = message.data['other_user_id'] as string;
            await handleSYRefetch(userId);
            break;
          }
          case 'database-reset-messages':
            deleteDatabase();
            break;
          case 'we-met-nudge':
            setWeMetChatroomData({
              avatarUrl: message.data['other_user_profile_photo'] as string,
              chatroomId: message.data['chatroom_id'] as string,
              name: message.data['other_user_name'] as string,
            });
            AnalyticsManager.logEvent({
              eventType: EventEnum.WeMetPrompt,
              eventName: 'appeared',
              properties: {
                chatroomId: message.data['chatroom_id'],
              },
            });
            weMetQuestionSheetRef.current?.present();
            break;
          case 'refetch-profile':
            refetch();
            break;
          case 'refetch-available-communities': {
            await refetchAvailableCommunities();

            const routes = navigation.getState().routes;
            if (!routes) return;
            const lastRoute = routes[routes.length - 1];
            if (
              lastRoute.name === 'ChatMessages' &&
              lastRoute.params &&
              lastRoute.params['screen'] === 'CommunityChat'
            ) {
              if (
                availableCommunities?.data.length === 0 &&
                navigation.canGoBack()
              )
                navigation.goBack();
            }

            break;
          }
        }
      }
    },
    [
      availableCommunities?.data.length,
      client,
      handlePurchaseItemsRefetch,
      handleSYRefetch,
      navigation,
      notificationMutate,
      refetch,
      refetchAvailableCommunities,
    ]
  );

  const handleGetInitialNotification = useCallback(
    async (message: FirebaseMessagingTypes.RemoteMessage) => {
      navigationCheckedforSchmoozedYou.current = true;
      if (!message.data) return;
      if (message.data['campaign_code']) {
        notificationMutate({
          campaignCode: message.data['campaign_code'] as string,
          instanceCode: message.data['instance_code'] as string,
          openBy: 'appClosed',
        });
      }
      if (message.data['type']) {
        const type = message.data['type'];

        switch (type) {
          case 'ENGAGEMENT_FREE_COMPLIMENT':
            handleFreeComplimentNotifKilledMode();
            break;
          case 'chat':
            navigationCheckedforSchmoozedYou.current = true;
            handleChatRouting(message.data, false);
            break;
          case 'community-chat':
            handleCommunityChatRouting(message.data, false);
            break;
          case 'ai-bot':
            navigation.navigate('AIBot', {
              screen: 'AIChatScreen',
              params: {
                chatroomId: message.data['chatroom_id'],
              },
            });
            break;
          case 'purchased-items-refetch':
            if (showPaymentModalFromBackground.current) {
              handlePurchaseItemsRefetch(message);
              showPaymentModalFromBackground.current = false;
            }
            break;
          case 'supportChat':
            navigationCheckedforSchmoozedYou.current = true;
            handleSupportChatRouting();
            break;
          case 'match':
            navigationCheckedforSchmoozedYou.current = false;
            break;
          case 'schmoozed-you-match':
            navigateToSchmoozedYouMatches();
            break;
          case 'poke-views':
            refetchPokeProfiles();
            navigateToSchmoozedYouMatches();
            break;
          case 'refetch-available-communities':
            refetchAvailableCommunities();
            break;
          default:
            navigationCheckedforSchmoozedYou.current = true;
        }
      }
    },
    [
      handleChatRouting,
      handleCommunityChatRouting,
      handleFreeComplimentNotifKilledMode,
      handlePurchaseItemsRefetch,
      handleSupportChatRouting,
      navigateToSchmoozedYouMatches,
      navigation,
      notificationMutate,
      refetchAvailableCommunities,
      refetchPokeProfiles,
    ]
  );

  const handleOnNotificationOpenedApp = useCallback(
    async (message: FirebaseMessagingTypes.RemoteMessage) => {
      navigationCheckedforSchmoozedYou.current = true;
      if (!message.data) return;
      if (message.data['campaign_code']) {
        notificationMutate({
          campaignCode: (message.data['campaign_code'] as string) ?? '',
          instanceCode: (message.data['instance_code'] as string) ?? '',
          openBy: 'appBackground',
        });
      }
      if (message.data && message.data['is_profile_verification_complete']) {
        refetch();
      } else if (message.data['type']) {
        const type = message.data['type'];
        switch (type) {
          case 'ENGAGEMENT_FREE_COMPLIMENT':
            handleFreeComplimentNotifTap();
            break;
          case 'schmoozed-you-match': {
            showMatchToastRef.current = true;
            const userId = message.data['other_user_id'] as string;
            await handleSYRefetch(userId);
            navigationCheckedforSchmoozedYou.current = false;
            checkForSchmoozedYouMatches();
            break;
          }
          case 'poke-views':
            refetchPokeProfiles();
            navigateToSchmoozedYouMatches();
            break;
          case 'purchased-items-refetch':
            handlePurchaseItemsRefetch(message);
            navigationCheckedforSchmoozedYou.current = true;
            break;
          case 'chat':
            handleChatRouting(message.data, true);
            navigationCheckedforSchmoozedYou.current = true;
            break;
          case 'community-chat':
            handleCommunityChatRouting(message.data, true);
            break;

          case 'supportChat':
            handleSupportChatRouting();
            navigationCheckedforSchmoozedYou.current = true;
            break;
          case 'match': {
            navigationCheckedforSchmoozedYou.current = false;
            const userId = message.data['other_user_id'] as string;
            await handleSYRefetch(userId);
            checkForSchmoozedYouMatches();
            break;
          }
          case 'refetch-available-communities':
            {
              await refetchAvailableCommunities();

              const routes = navigation.getState().routes;
              if (!routes) return;
              const lastRoute = routes[routes.length - 1];
              if (
                lastRoute.name === 'ChatMessages' &&
                lastRoute.params &&
                lastRoute.params['screen'] === 'CommunityChat'
              ) {
                if (
                  availableCommunities?.data.length === 0 &&
                  navigation.canGoBack()
                )
                  navigation.goBack();
              }

              break;
            }
            break;
          case 'ai-bot':
            navigation.navigate('AIBot', {
              screen: 'AIChatScreen',
              params: {
                chatroomId: message.data['chatroom_id'],
              },
            });
        }
      }
    },
    [
      availableCommunities?.data.length,
      checkForSchmoozedYouMatches,
      handleChatRouting,
      handleCommunityChatRouting,
      handleFreeComplimentNotifTap,
      handlePurchaseItemsRefetch,
      handleSYRefetch,
      handleSupportChatRouting,
      navigateToSchmoozedYouMatches,
      navigation,
      notificationMutate,
      refetch,
      refetchAvailableCommunities,
      refetchPokeProfiles,
    ]
  );

  /*const realmCallback = useCallback(
    (collection) => {
      const chatrooms = collection.map(
        (m) => JSON.parse(m.chatroom as string) as ChatRoom
      ) as ChatRoom[];
      let isMatchUnread = false;
      let isFriendUnread = false;
      let isArchiveUnread = false;

      for (const chatroom of chatrooms) {
        const lastMessageDetails = chatroom.lastMessageDetails;
        const users = chatroom.userList;
        const archivedList = chatroom.archived;
        const chatroomUser = users.find(
          (chatroomUser) => chatroomUser.userId === user?.userId
        );
        const lastReadTime = chatroomUser?.lastReadTime ?? 0;

        if (chatroom.isDeleted || lastMessageDetails?.type === 'memeDrop')
          continue;

        if (
          ((!!lastMessageDetails &&
            lastMessageDetails.createdAt > lastReadTime &&
            lastMessageDetails.senderId !== user?.userId) ||
            lastReadTime === 0) &&
          !chatroom.isClosed &&
          chatroom.invisibleToUserIds?.length === 0
        ) {
          if (archivedList?.includes(user?.userId ?? 0)) {
            isArchiveUnread = true;
          } else if (chatroom.type === 'FRIEND') {
            isFriendUnread = true;
          } else {
            isMatchUnread = true;
          }
        }
      }
      client.setQueryData(QueryKeyGenerator.ChatUnreadData(), () => {
        return {
          isArchiveUnread,
          isFriendUnread,
          isMatchUnread,
        };
      });
    },
    [client, user?.userId]
  );*/

  useEffect(() => {
    const processChatrooms = async () => {
      try {
        const dbChatrooms = await getAllChatroomsFromSQLite(db);
        const chatrooms = dbChatrooms.map(
          (m) => JSON.parse(m.chatroom as string) as ChatRoom
        );

        let isMatchUnread = false;
        let isFriendUnread = false;
        let isArchiveUnread = false;

        for (const chatroom of chatrooms) {
          const lastMessageDetails = chatroom.lastMessageDetails;
          const users = chatroom.userList;
          const archivedList = chatroom.archived;
          const chatroomUser = users.find(
            (chatroomUser) => chatroomUser.userId === user?.userId
          );
          const lastReadTime = chatroomUser?.lastReadTime ?? 0;

          if (chatroom.isDeleted || lastMessageDetails?.type === 'memeDrop')
            continue;

          if (
            ((!!lastMessageDetails &&
              lastMessageDetails.createdAt > lastReadTime &&
              lastMessageDetails.senderId !== user?.userId) ||
              lastReadTime === 0) &&
            !chatroom.isClosed &&
            chatroom.invisibleToUserIds?.length === 0
          ) {
            if (archivedList?.includes(user?.userId ?? 0)) {
              isArchiveUnread = true;
            } else if (chatroom.type === 'FRIEND') {
              isFriendUnread = true;
            } else {
              isMatchUnread = true;
            }
          }
        }

        client.setQueryData(QueryKeyGenerator.ChatUnreadData(), () => {
          return {
            isArchiveUnread,
            isFriendUnread,
            isMatchUnread,
          };
        });
      } catch (error) {
        console.error('Error processing chatrooms for unread status:', error);
      }
    };
    processChatrooms();

    const removeListener = addDatabaseChangeListener(processChatrooms);

    return () => {
      removeListener.remove();
    };
  }, [client, db, user?.userId]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((event) => {
      const isInternetReachable = event.isInternetReachable;
      if (isInternetReachable === null || isInternetReachable) {
        Toast.hide();
      } else {
        Toast.show({
          type: 'customToast',
          autoHide: false,
          props: {
            imageSource: require('@images/common/no-internet.webp'),
          },
          text1: 'Please check your internet connection',
        });
      }
    });
    return unsubscribe;
  }, []);

  const checkedForUXCam = useRef(false);

  useEffect(() => {
    checkForSchmoozedYouMatches(true);
  }, [checkForSchmoozedYouMatches]);

  const handlePendingPurchases = useCallback(async () => {
    if (Platform.OS === 'ios') {
      getPendingPurchasesIOS().then(async (purchases) => {
        if (purchases.length === 0) {
          return;
        }
        const transactionsList: {
          product_id: string;
          transaction_date: number;
          transaction_id: string | undefined;
        }[] = [];
        purchases.forEach(async (purchase) => {
          const transactionDetails = {
            product_id: purchase.productId,
            transaction_date: purchase.transactionDate,
            transaction_id: purchase.transactionId,
          };
          transactionsList.push(transactionDetails);
        });
        try {
          await mutateAsync({
            payload: {
              transaction_details: transactionsList,
            },
          });
        } catch (error) {
          console.error('appStoreMutation Error:', error);
        }
        purchases.forEach(async (purchase) => {
          try {
            await finishTransaction({
              purchase,
            });
          } catch (error) {
            console.log('finishTransaction Error:', error);
          }
        });
      });
    } else {
      const purchases = await getAvailablePurchases();
      const pendingPurchases = purchases.filter(
        (purchase) => !purchase.isAcknowledgedAndroid
      );
      if (pendingPurchases.length === 0) return;

      const pendingPurchasePayload = pendingPurchases.map((purchase) => {
        return {
          product_sku_id: purchase.productId,
          order_id: purchase.transactionId ?? '',
          purchase_token: purchase.purchaseToken ?? '',
          purchase_time: purchase.transactionDate,
        };
      });
      androidPendingMutate({
        pending_purchases: pendingPurchasePayload,
      });
    }
  }, [androidPendingMutate, mutateAsync]);

  useEffect(() => {
    initConnection().then(() => handlePendingPurchases());
    return () => {
      endConnection();
    };
  }, [handlePendingPurchases]);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    const yayPressed = primitiveStorage.getBoolean(
      MetaInfoStorageKeys.YayPressedRecently
    );

    if (config?.appKilledAfterYay && yayPressed) {
      timeout = setTimeout(() => {
        client.setQueryData(
          QueryKeyGenerator.Intervention(),
          (data: InterventionQueryData) => {
            return {
              ...data,
              showRatingReferralPrompt: true,
            };
          }
        );
      }, 20 * 1000);
      client.setQueryData(QueryKeyGenerator.InitData(), (data: InitData) => {
        return {
          ...data,
          userAppConfig: {
            ...data.userAppConfig,
            appKilledAfterYay: false,
          },
        };
      });

      // Clear relevant storage keys
      primitiveStorage.delete(MetaInfoStorageKeys.YayPressedRecently);
      primitiveStorage.delete(MetaInfoStorageKeys.YayPressTime);
      primitiveStorage.delete(MetaInfoStorageKeys.YayBackgroundTimestamp);
    }

    return () => {
      clearTimeout(timeout);
    };
  }, [client, config?.appKilledAfterYay]);
  const { data: forceUpdate } = useForceUpdateQuery();

  const forceUpdateRef = useRef<BottomSheetRef>(null);

  useEffect(() => {
    if (forceUpdate && forceUpdate.show && !__DEV__) {
      client.setQueryData(QueryKeyGenerator.MemeVideoPlay(), () => {
        return { playVideo: false, isMuted: true };
      });
      forceUpdateRef.current?.present();
    }
  }, [forceUpdate, client]);
  useEffect(() => {
    const data = NotificationHandler({
      onMessage: (message) => {
        handleOnMessage(message);
      },
      onNotificationOpenedApp: (message) => {
        handleOnNotificationOpenedApp(message);
      },
      getInitialNotification: (message) => {
        handleGetInitialNotification(message);
      },
    });
    return () => {
      data.unsubscribe();
      data.unsubscribeOnMessage();
    };
  }, [
    handleGetInitialNotification,
    handleOnMessage,
    handleOnNotificationOpenedApp,
  ]);

  useEffect(() => {
    const listener = messaging().onTokenRefresh((token) => {
      if (!authToken) return;
      AnalyticsManager.logEvent({
        eventType: EventEnum.FcmRegisterRequest,
        eventName: 'notification register token refresh call',
        properties: {
          file: 'PostOnboardingFlow.tsx:1720',
          payload: {
            newToken: token,
            authToken: authToken,
          },
        },
      });
      NotificationManager.updateNewTokenToServer({
        authToken,
        newToken: token,
      });
    });

    return listener;
  }, [authToken]);

  const { mutate } = useSessionStartMutation();

  const appState = useRef(AppState.currentState);

  const shouldShowChatroom = useCallback(
    (
      chatroomData: ChatRoom | null,
      selfUser: ChatRoomUser | undefined,
      userId: number
    ) => {
      return (
        (!selfUser || !selfUser.lastReadTime || selfUser.lastReadTime === 0) &&
        !(
          chatroomData?.isClosed ||
          chatroomData?.invisibleToUserIds?.includes(userId)
        )
      );
    },
    []
  );

  const handleFirstChatroom = useCallback(
    (config, chatroomId: string, initMutate) => {
      if (config && config.firstChatroomId === 'NA') {
        initMutate({ firstChatroomId: chatroomId });
      }
    },
    []
  );

  const createInitialChatroomData = useCallback(
    (
      interventionData: Intervention,
      type: 'BFF' | 'MATCH'
    ): ChatroomInterventionData => ({
      body1: interventionData.modal_meta.body_1,
      body2: interventionData.modal_meta.body_2,
      otherMeta: {
        chatroomId: interventionData.modal_meta.other_meta?.chatroom_id,
        otherUserId: interventionData.modal_meta.other_meta?.other_user_id,
        otherUserName: interventionData.modal_meta.other_meta?.other_user_name,
        otherUserUrl:
          interventionData.modal_meta.other_meta?.other_user_pic_url,
      },
      friendsCount: type === 'BFF' ? 1 : 0,
      matchCount: type === 'MATCH' ? 1 : 0,
      showModal: false,
      isMultiple: false,
      title: interventionData.modal_meta.title,
      isMatch: true,
    }),
    []
  );

  const updateMultipleChatroomData = useCallback(
    (interventionData: Intervention, type: 'BFF' | 'MATCH') =>
      (prev: ChatroomInterventionData): ChatroomInterventionData => ({
        ...prev,
        isMultiple: true,
        friendsCount:
          type === 'BFF' ? prev.friendsCount + 1 : prev.friendsCount,
        matchCount: type === 'MATCH' ? prev.matchCount + 1 : prev.matchCount,
        multiplePhotos: [
          prev.otherMeta?.otherUserUrl ?? '',
          interventionData.modal_meta.other_meta?.other_user_pic_url ?? '',
        ],
      }),
    []
  );

  const handleChatroomIntervention = useCallback(
    async ({
      interventionData,
      userId,
      config,
      initMutate,
      chatroomsIntervention,
      isMultipleChatrooms,
      setChatroomCreatedData,
      setExternalChatroomData,
    }: ChatroomInterventionProps) => {
      const chatroomId =
        interventionData.modal_meta.other_meta?.chatroom_id ?? '';

      if (interventionData.subtype === 'EXTERNAL') {
        setExternalChatroomData({
          modalMeta: {
            body: interventionData.modal_meta.body_1,
            title: interventionData.modal_meta.title,
            chatroomId,
            photoUrl: interventionData.modal_meta.other_meta?.logo ?? '',
            showModal: true,
          },
        });
        return;
      }

      const type = interventionData.subtype as 'BFF' | 'MATCH';
      if (type === 'MATCH') {
        handleFirstChatroom(config, chatroomId, initMutate);
      }

      const chatroomData = await getChatroomData(
        chatroomId,
        type === 'BFF' ? 'FRIEND' : 'MATCH'
      );
      const selfUser = chatroomData?.userList.find(
        (user) => user.userId === userId
      );
      const msLeft =
        (chatroomData?.expireAfter ??
          (chatroomData?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
        Date.now();
      if (msLeft < 0) return;
      if (!shouldShowChatroom(chatroomData, selfUser, userId)) {
        return;
      }

      if (!chatroomsIntervention.current.includes(chatroomId)) {
        chatroomsIntervention.current.push(chatroomId);

        if (!isMultipleChatrooms.current) {
          setChatroomCreatedData(
            createInitialChatroomData(interventionData, type)
          );
          isMultipleChatrooms.current = true;
        } else {
          setChatroomCreatedData(
            updateMultipleChatroomData(interventionData, type)
          );
        }
      }
    },
    [
      createInitialChatroomData,
      getChatroomData,
      handleFirstChatroom,
      shouldShowChatroom,
      updateMultipleChatroomData,
    ]
  );

  const startUxCamRecordingIfEligible = useCallback(async () => {
    if (!navigationState?.routes) return;

    // Get the current route (last route in the stack)
    const currentRoute =
      navigationState.routes[navigationState.routes.length - 1];

    // Check if we're in ChatMessages screen
    if (currentRoute.name === 'ChatMessages') {
      // Get the nested state from ChatMessages
      const chatMessagesState = currentRoute.state;

      // Check if the current screen in ChatMessages is NonCSChatMessagesList
      if (chatMessagesState?.routes && chatMessagesState.routes.length > 0) {
        const currentChatScreen =
          chatMessagesState.routes[chatMessagesState.index || 0];
        const isInNonCSChatMessagesList =
          currentChatScreen.name === 'NonCSChatMessagesList';

        if (!isInNonCSChatMessagesList) {
          if (user?.allowUxCamRecording ?? true)
            AnalyticsManager.startRecording();
        } else {
          RNUxcam.default.pauseScreenRecording();
        }
      }
    } else {
      // Not in ChatMessages, so we can record

      if (user?.allowUxCamRecording ?? true) AnalyticsManager.startRecording();
    }

    checkedForUXCam.current = true;
  }, [navigationState, user?.allowUxCamRecording]);

  useEffect(() => {
    primitiveStorage.set(StorageKeys.IsOnboardingComplete, true);
    if (checkedForUXCam.current) return;
    if (!navigationState) return;
    checkedForUXCam.current = true;
    Promise.resolve(() => setTimeout(() => {}, 2000)).then(() => {
      startUxCamRecordingIfEligible();
    });
  }, [navigationState, startUxCamRecordingIfEligible]);

  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        checkedForUXCam.current = false;
        startUxCamRecordingIfEligible();
        const today = new Date().toISOString().split('T')[0];
        if (config && !config?.activityDateSet.includes(today)) {
          const arr = [...(config?.activityDateSet ?? []), today];
          initMutate({
            activityDateSet: arr,
          });
        }
        mutate({});
        try {
          notifee.setBadgeCount(0);
          notificationChannels?.channelGroups.forEach(async (group) => {
            await notifee.createChannelGroup({
              id: group.id,
              name: group.name,
            });
            await notifee.createChannels(
              group.channels.map((channel) => {
                return {
                  id: channel.id,
                  name: channel.name,
                  groupId: group.id,
                  importance: channel.importance,
                };
              })
            );
          });
        } catch (e) {
          console.log('error', e);
        }
      }

      appState.current = nextAppState;
    };
    const today = new Date().toISOString().split('T')[0];
    if (config && !config?.activityDateSet.includes(today)) {
      const arr = [...(config?.activityDateSet ?? []), today];
      initMutate({
        activityDateSet: arr,
      });
    }

    const listener = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      listener.remove();
    };
  }, [
    authToken,
    client,
    config,
    initMutate,
    mutate,
    notificationChannels?.channelGroups,
    startUxCamRecordingIfEligible,
  ]);

  useEffect(() => {
    mutate({});
    NotificationManager.requestPermission().then((status) => {
      if (!authToken) return;
      AnalyticsManager.logEvent({
        eventType: EventEnum.FcmRegisterRequest,
        eventName: 'notification register token refresh call',
        properties: {
          file: 'PostOnboardingFlow.tsx:1964',
          payload: {
            isNotificationEnabled: status === 'GRANTED',
            authToken: authToken,
          },
        },
      });
      NotificationManager.updatePreferencesOnServer({
        isNotificationEnabled: status === 'GRANTED',
        authToken: authToken ?? '',
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mutate]);

  AnalyticsManager.registerWebEngageNotificationOnClickCallback({
    onClick(data) {
      const type = data['type'];
      if (type === 'PURCHASE_NUDGE') {
        const groupType = data['group_type'];
        setTimeout(() => {
          AnalyticsManager.logEvent({
            eventType: EventEnum.PurchaseOptionsScreen,
            eventName: 'Opened through Notification',
            properties: {
              group_type: groupType,
            },
          });
          navigation.navigate('Monetization', {
            screen: 'Pricing',
            params: {
              groupType,
              isSwipeable: true,
            },
          });
        }, 1000);
      } else if (type === 'poke-views') {
        refetchPokeProfiles();
        navigateToSchmoozedYouMatches();
      } else if (type === 'schmoozed-you-match') {
        navigateToSchmoozedYouMatches();
      }
    },
  });
  const timeoutRef = useRef<NodeJS.Timeout>(null);
  useEffect(() => {
    const userId = user?.userId ?? 0;
    if (userId === 0) return;

    const query = firestore()
      .collection('user_interventions')
      .doc(userId.toString())
      .collection('interventions')
      .where('is_consumed', '==', false)
      .where('is_deleted', '==', false);
    const unsubscribe = query.onSnapshot(async (querySnapshot) => {
      if (querySnapshot)
        for (const docChange of querySnapshot.docChanges()) {
          if (docChange.type === 'added' || docChange.type === 'modified') {
            const interventionData = docChange.doc.data() as Intervention;
            setInterventionData({
              interventionType: interventionData.type,
              interventionSubType: interventionData.subtype,
            });

            if (interventionData.type === 'SWIGGY_REWARDS') {
              if (interventionData.subtype === 'FOLLOW_TO_WIN_COUPON') {
                surpriseGiftRef.current?.present();
              } else if (interventionData.subtype === 'REVEAL_COUPON_CODE') {
                setShowCouponModal(true);
              }
              docChange.doc.ref.update({
                is_consumed: true,
                consumed_at: Date.now(),
              });
              break;
            } else if (interventionData.type === 'PROFILE_BOOST') {
              if (interventionData.subtype === 'PROFILE_BOOST_ENDED') {
                client.setQueryData(
                  QueryKeyGenerator.ProfileBoost(),
                  (prev) => {
                    if (!prev) {
                      return {
                        matches:
                          interventionData.modal_meta.other_meta
                            ?.successful_matches,
                        profileBoostEndTs: 0,
                        boostReachText:
                          interventionData.modal_meta.other_meta
                            ?.boost_reach_text,
                      };
                    }
                    return {
                      ...prev,
                      matches:
                        interventionData.modal_meta.other_meta
                          ?.successful_matches,
                      boostReachText:
                        interventionData.modal_meta.other_meta
                          ?.boost_reach_text,
                    };
                  }
                );
                setShowProfileBoostEndedModal(true);
              }
            }
            if (interventionData.type === 'ADJUST_EVENTS') {
              docChange.doc.ref.update({
                is_consumed: true,
                consumed_at: Date.now(),
              });

              switch (interventionData.subtype) {
                case 'FIRST_SUCCESSFUL_MATCH': {
                  const gender =
                    user?.gender === 'Male'
                      ? AdjustEventTokenEnum.MatchSuccessMale
                      : AdjustEventTokenEnum.MatchSuccessFemale;
                  AnalyticsManager.sendAppEventToAdjust(gender);
                  facebookMutate({
                    eventName: `First Successful Match - ${user?.gender}`,
                  });
                  AnalyticsManager.registerAdsEvent(
                    `first_successful_match_${user?.gender.toLowerCase()}`
                  );
                  break;
                }
                case 'FIRST_SUCCESSFUL_REFERRAL': {
                  const gender =
                    user?.gender === 'Male'
                      ? AdjustEventTokenEnum.InviteFriendsNewUserSignup
                      : AdjustEventTokenEnum.InviteFriendsNewUserSignup;
                  AnalyticsManager.sendAppEventToAdjust(gender);
                  facebookMutate({
                    eventName: `First Successful Referral - ${user?.gender}`,
                  });
                  AnalyticsManager.registerAdsEvent(
                    `first_successful_referral_${user?.gender.toLowerCase()}`
                  );
                  break;
                }
                case 'FIRST_SUCCESSFUL_PURCHASE':
                  {
                    AnalyticsManager.sendAppEventToAdjust(
                      AdjustEventTokenEnum.FirstPurchase
                    );
                    facebookMutate({
                      eventName: `First Purchase - ${user?.gender}`,
                    });
                    facebookMutate({
                      eventName: 'Purchase',
                      revenue: interventionData.modal_meta.other_meta?.price,
                    });
                    AnalyticsManager.registerAdsEvent(
                      `first_purchase_${user?.gender.toLowerCase()}`
                    );
                  }
                  break;
                case 'REPEATED_SUCCESSFUL_PURCHASE': {
                  AnalyticsManager.sendAppEventToAdjust(
                    AdjustEventTokenEnum.RepeatPurchase
                  );
                  AnalyticsManager.registerAdsEvent(
                    `repeated_purchase_${user?.gender.toLowerCase()}`
                  );
                  facebookMutate({
                    eventName: `Repeated Purchase - ${user?.gender}`,
                  });
                  facebookMutate({
                    eventName: 'Purchase',
                    revenue: interventionData.modal_meta.other_meta?.price,
                  });
                  break;
                }
              }
            }
            if (
              interventionData.type == 'INSIGHTS' &&
              interventionData.subtype == 'NEW_GENERATED'
            ) {
              // refetchInsights();
              const insightData =
                interventionData.modal_meta.other_meta?.insight_data;
              if (!insightData) {
                refetchInsights();
              } else {
                const transformedInsightData = {
                  gradient: insightData?.gradient,
                  graphic: insightData?.graphic,
                  highlightWords: insightData?.highlight_words,
                  id: insightData.id,
                  pattern: insightData?.pattern,
                  insightText: insightData?.insight_text,
                  shareUrl: insightData?.share_url,
                  status: insightData?.status,
                  profilePosition: insightData?.profile_position,
                  createdAt: insightData?.created_at,
                  isMothersDayInsight: insightData?.is_mothers_day_insight,
                  promptId: insightData?.prompt_id ?? 1,
                } as MemeInsight;
                const addIfNotExists = (list: MemeInsight[]) => {
                  const exists = list.some(
                    (i) => i.id === transformedInsightData.id
                  );
                  return exists ? list : [transformedInsightData, ...list];
                };
                primitiveStorage.set(MetaInfoStorageKeys.InsightOpened, false);
                client.setQueryData<MemeInsightQueryData>(
                  QueryKeyGenerator.MemeInsightsData('ALL'),
                  (prev) => {
                    if (!prev) return prev;
                    return {
                      ...prev,
                      pages: prev.pages.map((page, index) => ({
                        ...page,
                        insights: {
                          all:
                            index === 0
                              ? addIfNotExists(page.insights.all)
                              : page.insights.all,
                          relatable: page.insights.relatable,
                          notReacted: page.insights.notReacted,
                        },
                      })),
                    };
                  }
                );
                client.setQueryData<MemeInsightQueryData>(
                  QueryKeyGenerator.MemeInsightsData('NOT_REACTED'),
                  (prev) => {
                    if (!prev) return prev;
                    return {
                      ...prev,
                      pages: prev.pages.map((page, index) => ({
                        ...page,
                        insights: {
                          all: page.insights.all,
                          relatable: page.insights.relatable,
                          notReacted:
                            index === 0
                              ? addIfNotExists(page.insights.notReacted)
                              : page.insights.notReacted,
                        },
                      })),
                    };
                  }
                );
              }
              client.setQueryData(QueryKeyGenerator.InsightSnackbar(), () => {
                return {
                  showSnackbar: true,
                };
              });
              docChange.doc.ref.update({
                is_consumed: true,
                consumed_at: Date.now(),
              });
              break;
            }
            if (
              interventionData.type === 'INVITE' &&
              interventionData.subtype === 'SUGGESTION_CREATED'
            ) {
              client.fetchQuery(QueryKeyGenerator.ContactSuggestions());
            }
            if (interventionData.type === 'RESET') {
              client.setQueryData(
                QueryKeyGenerator.SelfUser(),
                (prev: UserProfile) => {
                  return {
                    ...prev,
                    isResetOperationPending: false,
                  };
                }
              );
              navigation.reset({
                index: 0,
                routes: [
                  {
                    name: 'Home',
                  },
                ],
              });
              timeoutRef.current = setTimeout(() => {
                setShowResetModal(true);
                AnalyticsManager.logEvent({
                  eventType: EventEnum.FreshStartPopUp,
                  eventName: 'Appeared',
                });
              }, 1000);
            }
            if (interventionData.type === 'PROFILE_COMPLETION') {
              const { api_type, fetch_api } = interventionData.api_fetch_meta;
              fetchApiFromIntervention({ api_type, fetch_api });
              setPaymentSuccessData({
                body: interventionData.modal_meta.body_1,
                item_type: interventionData.subtype as ItemType,
                showModal: interventionData.modal_meta.show_modal,
                title: interventionData.modal_meta.title,
                body2: interventionData.modal_meta.body_2 ?? undefined,
              });
            } else if (interventionData.type === 'REFERRAL') {
              const { api_type, fetch_api } = interventionData.api_fetch_meta;
              switch (interventionData.subtype) {
                case 'REFERRER_USERS_JOINED':
                  fetchApiFromIntervention({ api_type, fetch_api });
                  setIsReferralModalVisible((prev) => ({
                    ...prev,
                    body: interventionData.modal_meta.body_1,
                    showModal: chatroomCreatedData.showModal
                      ? false
                      : interventionData.modal_meta.show_modal,
                    title: interventionData.modal_meta.title,
                  }));
                  if (chatroomCreatedData.showModal) {
                    setOpenReferralAfterTimeout(true);
                  }
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.InviteFriendsPopup,
                    eventName: 'Appeared',
                    properties: {
                      event: 'Friends Joined',
                    },
                  });
                  break;
                case 'SUPERLIKE':
                case 'COMPLIMENT':
                case 'TWO_X_MEMES':
                case 'SUBSCRIPTION':
                case 'READ_RECEIPT':
                  fetchApiFromIntervention({ api_type, fetch_api });
                  setPaymentSuccessData({
                    body: interventionData.modal_meta.body_1,
                    item_type: interventionData.subtype as ItemType,
                    showModal: interventionData.modal_meta.show_modal,
                    title: interventionData.modal_meta.title,
                    body2: interventionData.modal_meta.body_2 ?? undefined,
                  });
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.InviteFriendsPopup,
                    eventName: 'Appeared',
                    properties: {
                      event: 'Reward Granted',
                      identifier: interventionData.identifier,
                    },
                  });
                  break;
                default:
                  break;
              }
              if (!interventionData.is_consumed) {
                const currentTimeStamp = Date.now();
                await docChange.doc.ref.update({
                  is_consumed: true,
                  consumed_at: currentTimeStamp,
                });
              }
              break;
            } else if (interventionData.type === 'CHATROOM_CREATED') {
              await handleChatroomIntervention({
                interventionData,
                userId,
                config,
                initMutate,
                chatroomsIntervention,
                isMultipleChatrooms,
                setChatroomCreatedData,
                setExternalChatroomData,
              });
            } else if (interventionData.type === 'AD_OPTIMISATION') {
              snapchatMutate({
                eventName: 'PURCHASE',
              });
              facebookMutate({ eventName: interventionData.subtype });
              AnalyticsManager.registerAdsEvent(interventionData.subtype);
              AnalyticsManager.registerAppsflyerEventForAttribution(
                interventionData.subtype
              );
            } else if (interventionData.type === 'FIRST_INSTALL') {
              AnalyticsManager.registerAdsEvent('first_install');
              facebookMutate({ eventName: 'first_install' });
              AnalyticsManager.registerAppsflyerEventForAttribution(
                'first_install'
              );
              // } else if (
              //   isOffersFlowEnabled &&
              //   hasOffers &&
              //   interventionData.type === 'OFFER_NUDGE'
              // ) {
              //   const { api_type, fetch_api } = interventionData.api_fetch_meta;
              //   fetchApiFromIntervention({ api_type, fetch_api });
              //   const groupType =
              //     interventionData.subtype as PurchasableGroupTypes;
              //   AnalyticsManager.logEvent({
              //     eventType: EventEnum.PurchaseOfferScreen,
              //     eventName: 'Nudge',
              //     properties: {
              //       group_type: groupType,
              //     },
              //   });
              //   const isEligible = checkForSubscriptionOfferEligibility();
              //   if (isEligible) {
              //     navigation.navigate('Monetization', {
              //       screen: 'ExhaustionOffers',
              //       params: {
              //         groupType: groupType,
              //         flow:
              //           groupType === 'SUBSCRIPTION'
              //             ? 'PREMIUM_NUDGE'
              //             : 'INTERVENTION',
              //         source: 'Offer Intervention',
              //       },
              //     });
              //   }
              //   docChange.doc.ref.update({
              //     is_consumed: true,
              //     consumed_at: Date.now(),
              //   });
            } else if (interventionData.type === 'UNDERAGE') {
              if (interventionData.subtype === 'TURNED_18') {
                AnalyticsManager.logEvent({
                  eventType: EventEnum.UnderageFlow,
                  eventName: 'Turned 18',
                });
                navigation.navigate('Underage', {
                  screen: 'UnderageInit',
                  params: {
                    initData: {
                      body1: interventionData.modal_meta.body_1,
                      body2: interventionData.modal_meta.body_2,
                      otherMeta: {
                        mediaUrl:
                          interventionData.modal_meta.other_meta?.media_url ??
                          '',
                      },
                      title: interventionData.modal_meta.title,
                    },
                  },
                });
              }
            } else if (interventionData.type === 'TWO_X_MEMES') {
              if (interventionData.subtype === 'ACTIVATED') {
                client.setQueryData(
                  QueryKeyGenerator.Intervention(),
                  (data: InterventionQueryData) => {
                    return {
                      ...data,
                      showTwoXMemeModalActive: true,
                    };
                  }
                );
              }
            } else if (interventionData.type === 'EDIT_PROFILE') {
              if (
                interventionData.subtype === 'PROFILE_COMPLETION_MEME_SWIPES'
              ) {
                client.setQueryData(
                  QueryKeyGenerator.Intervention(),
                  (data: InterventionQueryData) => {
                    return {
                      ...data,
                      showMemeSwipesEditProfileIntervention: true,
                    };
                  }
                );
              }
            } else if (
              interventionData.type === 'INVITE_YOUR_CRUSH' &&
              interventionData.subtype === 'CRUSH_JOINED'
            ) {
              setInviteCrushData({
                body1: interventionData.modal_meta.body_1,
                body2: interventionData.modal_meta.body_2,
                showModal: true,
                title: interventionData.modal_meta.title,
              });
            } else if (interventionData.type === 'SHORTCUT_MATCH') {
              shortcutActivity(interventionData.subtype === 'CREATED');
            } else if (interventionData.type === 'SHORTCUT_DROP_OFF_OFFER') {
              shortcutDropOoffOffer(interventionData);
            } else if (interventionData.type === 'MATCH_EXHAUSTED') {
              addExpandMatchFilterCard();
            } else if (
              interventionData.type === 'ENGAGEMENT' &&
              interventionData.subtype === 'FREE_COMPLIMENT'
            ) {
              const expireTime =
                interventionData.modal_meta?.other_meta?.expiry_time ?? 0;
              onFreeComplimentAdd(expireTime);
            } else if (interventionData.type === 'USER_BEHAVIOUR') {
              showBehaviourScoreToast(interventionData);
            } else if (interventionData.type === 'WELCOME_OFFER') {
              client.setQueryData(
                QueryKeyGenerator.Intervention(),
                (data: InterventionQueryData) => {
                  return {
                    ...data,
                    showWelcomeOffer: {
                      showIntervention: true,
                      isForReminder: interventionData.subtype === 'REMINDER',
                    },
                  };
                }
              );
            } else if (
              interventionData.type === 'PRODUCTS_API_V2' &&
              interventionData.subtype === 'REFETCH_ALL'
            ) {
              refetchAllProducts();
            } else if (
              interventionData.type === 'RENEWAL_OFFER' &&
              interventionData.subtype === 'TRIGGER'
            ) {
              const validity_type =
                interventionData.modal_meta?.other_meta?.validity_type;
              renewalOfferIntevation({ validity_type });
            } else if (
              interventionData.type === 'WEEKEND_PROMO' &&
              interventionData.subtype === 'WEEKEND_OFFER'
            ) {
              client.setQueryData(
                QueryKeyGenerator.Intervention(),
                (data: InterventionQueryData) => {
                  return {
                    ...data,
                    showWeekendOffer: true,
                  };
                }
              );
            }
            if (!interventionData.is_consumed) {
              const currentTimeStamp = Date.now();
              docChange.doc.ref.update({
                is_consumed: true,
                consumed_at: currentTimeStamp,
              });
            }
          }
        }

      if (chatroomCreatedData.otherMeta && !chatroomCreatedData.showModal) {
        isMultipleChatrooms.current = false;
        setChatroomCreatedData((prev) => {
          return {
            ...prev,
            showModal: true,
          };
        });
      }
    });
    return () => {
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    chatroomCreatedData,

    fetchApiFromIntervention,
    isReferralFlowEnabled,
    user?.userId,
  ]);

  const onErrorModalClose = useCallback(
    (groupType, flow: 'NORMAL' | 'OFFER') => {
      if (flow === 'OFFER') {
        navigation.navigate('Monetization', {
          screen: 'ExhaustionOffers',
          params: {
            groupType,
            flow: 'INTERVENTION',
          },
        });
      } else {
        navigation.navigate('UserProfile', {
          screen: 'UserProfileOverview',
          params: {
            initialCard: groupType,
          },
        });
      }
      setPaymentErrorData({ ...paymentErrorData, showModal: false });
    },
    [navigation, paymentErrorData]
  );

  const onChatroomCreatedModalDismiss = useCallback(() => {
    isMultipleChatrooms.current = false;
    setChatroomCreatedData((prev) => {
      return {
        ...prev,
        otherMeta: undefined,
        showModal: false,
        isMultiple: false,
        multiplePhotos: [],
      };
    });
    if (openReferralAfterTimeout) {
      setOpenReferralAfterTimeout(false);
      setTimeout(() => {
        setIsReferralModalVisible((prev) => ({
          ...prev,
          showModal: true,
        }));
      }, 1000);
    }
  }, [openReferralAfterTimeout]);

  const onPressSchmoozeTab = useCallback(() => {
    setShowSchmoozedYouIntroduction(false);
    Toast.hide();
    navigateToSchmoozedYouMatches();
  }, [navigateToSchmoozedYouMatches]);

  const onCloseInviteCrushModal = useCallback(() => {
    setInviteCrushData((prev) => {
      return {
        ...prev,
        showModal: false,
      };
    });
  }, []);

  const onPressSelectVibe = useCallback(() => {
    setShowResetModal(false);
    navigation.navigate('Preferences', {
      preference: PreferenceTypes.MEME_PREFERENCE,
    });
  }, [navigation]);

  const onPressDismissExternalModal = useCallback(() => {
    setExternalChatroomData((prev) => {
      return {
        ...prev,
        modalMeta: {
          ...prev.modalMeta,
          showModal: false,
        },
      };
    });
  }, []);

  const onDismissSwiggyCouponModal = useCallback(() => {
    setShowCouponModal(false);
    Toast.show({
      type: 'customToast',
      autoHide: false,
      props: {
        imageSource: require('@images/interventions/coupon-icon.webp'),
      },
      text1: 'Your Swiggy coupon is saved in the chats section.',
    });
    if (!hasTakenSwiggyCouponAction.current) {
      swiggyRewardRegisterActionMutate({
        action: 'DISMISSED',
        interventionType: interventionData?.interventionType ?? '',
        interventionSubtype: interventionData?.interventionSubType ?? '',
      });
    }
  }, [
    interventionData?.interventionSubType,
    interventionData?.interventionType,
    swiggyRewardRegisterActionMutate,
  ]);

  const screens = useMemo(
    () =>
      screenConfig.map(({ name, component, options }) => (
        <PostOnboardingFlowStack.Screen
          key={name}
          component={component}
          name={name}
          options={options}
        />
      )),
    []
  );

  //Expand match filter Logic
  const addExpandMatchFilterCard = useCallback(() => {
    const expandMatchFilterCard: MemeSwipeableItem = {
      id: -16,
      hasAudio: false,
      meta: '',
      score: 0,
      type: 'image',
      tags: [],
      bucket: 'expand_match_filter_card',
      thumbnailUrl: '',
      blurhash: '',
      contentUrl: '',
      isLastItem: false,
      shareThumbnailUrl: '',
      shareUrl: '',
      isPromo: false,
    };
    client.setQueryData(
      QueryKeyGenerator.SwipeableMemes(),
      (oldData: SwipeableContentQueryData) => {
        if (!oldData?.list) return oldData;
        const updatedList = oldData.list.filter(
          (item) => item.bucket !== 'expand_match_filter_card'
        );
        return {
          ...oldData,
          list: [
            ...updatedList.slice(0, 1),
            expandMatchFilterCard,
            ...updatedList.slice(1),
          ],
        };
      }
    );
  }, [client]);

  //Shortcut Logic Start
  const { refetch: refetchProfiles } = usePaginatedShortcutMatchQuery();
  const { startTrackingShortcutTooltip } = useShortcutTooltipNudge();

  const shortcutActivity = async (isForCreate: boolean) => {
    await refetchProfiles();
    if (isForCreate) {
      startTrackingShortcutTooltip();
      const shortcutIntroCard: MemeSwipeableItem = {
        id: -16,
        hasAudio: false,
        meta: '',
        score: 0,
        type: 'image',
        tags: [],
        bucket: 'shortcut_intro_card',
        thumbnailUrl: '',
        blurhash: '',
        contentUrl: '',
        isLastItem: false,
        shareThumbnailUrl: '',
        shareUrl: '',
        isPromo: false,
      };
      client.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData: SwipeableContentQueryData) => {
          if (!oldData) return oldData;
          const updatedList = oldData.list.filter(
            (item) => item.bucket !== 'shortcut_intro_card'
          );
          return {
            ...oldData,
            list: [
              ...updatedList.slice(0, 1),
              shortcutIntroCard,
              ...updatedList.slice(1),
            ],
          };
        }
      );
    }
  };

  const [purchaseDropoffModalVisible, setPurchaseDropoffModalVisible] =
    useState(false);
  const [shortcutDropOffData, setShortcutDropOffData] = useState<
    FetchFlowProductsResponse | undefined
  >(undefined);
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const [invoiceGroupType, setInvoiceGroupType] = useState<
    PurchasableGroupTypes | ''
  >('');

  const shortcutDropOoffOffer = async (interventionData: Intervention) => {
    const other_meta = interventionData.modal_meta.other_meta;
    if (availableItems && availableItems?.itemsAllocated.shortcutProfile > 0) {
      //
    } else if (other_meta) {
      const flow_details = other_meta?.flow_details;
      const is_ios_subscription_offers_enabled =
        other_meta?.is_ios_subscription_offers_enabled;
      const profile_landing_config = other_meta?.profile_landing_config;

      const screenDetails = transformFlowProducts({
        flow_details,
        is_ios_subscription_offers_enabled,
        profile_landing_config,
      });
      setShortcutDropOffData(screenDetails);
      setTimeout(() => {
        setPurchaseDropoffModalVisible(true);
      }, 100);
    }
  };
  //Shortcut Logic End

  // Behaviour score intervention logic start
  const sendEvent = (event: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.BSTrigger,
      eventName: event,
    });
  };

  const showNudgeShortcutIntervention = () => {
    setTimeout(() => {
      client.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showNudgeShortcutIntervention: true,
          };
        }
      );
    }, 8000);
  };

  const { data: scoreData, refetch: updateScore } = useBehaviourScore();
  const showBehaviourScoreToast = async (interventionData: Intervention) => {
    const oldScore = scoreData?.userBehaviourScore ?? 0;
    if (
      interventionData.subtype === 'RAGE_SWIPE_WARNING' ||
      interventionData.subtype === 'UNIDIRECTIONAL_SWIPE_WARNING'
    ) {
      const showNudge =
        interventionData.modal_meta.other_meta?.show_shortcut_nudge;
      if (showNudge) {
        showNudgeShortcutIntervention();
      }
      sendEvent(
        interventionData.subtype === 'RAGE_SWIPE_WARNING'
          ? 'rage swipe warning appeared'
          : 'uni swipe warning appeared'
      );
      behaviorScoreToast.show({
        title: interventionData.modal_meta.title,
        progress: oldScore,
        localImage: require('@assets/images/behaviour-score/warning.webp'),
        duration: 8000,
        imageIconStyle: { width: 30, height: 30 },
        onTapToast: openBehaviourScore,
        highlightedWords:
          interventionData.modal_meta?.other_meta?.highlighted_words ?? [],
      });
    } else {
      if (
        interventionData.subtype === 'SCORE_UPDATED' ||
        interventionData.subtype === 'PROFILE_COMPLETION_SCORE_UPDATED' ||
        interventionData.subtype === 'GALLERY_UPDATED'
      ) {
        //Don't show toast only data update
        await updateScore();
      } else if (interventionData.subtype === 'RAGE_SWIPE_DETECTED') {
        await updateScore();
        const showNudge =
          interventionData.modal_meta.other_meta?.show_shortcut_nudge;
        client.setQueryData(
          QueryKeyGenerator.Intervention(),
          (data: InterventionQueryData) => {
            return {
              ...data,
              showRushedSwipesDetected: {
                showIntervention: true,
                oldScore: oldScore,
                showShortcutNudge: showNudge,
              },
            };
          }
        );
      } else if (interventionData.subtype === 'UNIDIRECTIONAL_SWIPE_DETECTED') {
        await updateScore();
        client.setQueryData(
          QueryKeyGenerator.Intervention(),
          (data: InterventionQueryData) => {
            return {
              ...data,
              showUnidirectionalSwipeDetected: {
                title: interventionData.modal_meta.title,
                info: interventionData.modal_meta.body_1,
                highlightedWords:
                  interventionData.modal_meta?.other_meta?.highlighted_words ??
                  [],
                showIntervention: true,
                oldScore: oldScore,
              },
            };
          }
        );
      } else {
        const newData = await updateScore();
        const newScore = newData?.data?.userBehaviourScore ?? oldScore;
        const diff = newScore - oldScore;
        const progress = newScore - diff;

        let icon: undefined | number = undefined;
        if (interventionData.subtype === 'MIN_DAILY_SWIPES_DETECTED') {
          sendEvent('10+ meme swiped appeared');
        } else if (interventionData.subtype === 'RAGE_SWIPE_REVERSED') {
          sendEvent('rage swipe points earned');
        } else if (
          interventionData.subtype === 'UNIDIRECTIONAL_SWIPE_REVERSED'
        ) {
          sendEvent('uni direction swipe points earned');
        } else if (
          interventionData.subtype === 'FAILED_VERIFICATION_EXCEEDED'
        ) {
          sendEvent('multiple failed verification attempt appeared');
        } else if (interventionData.subtype === 'REPORTED_MULTIPLE_TIMES') {
          sendEvent('reported many times appeared');
        } else if (
          interventionData.subtype === 'INAPPROPRIATE_MESSAGE_DETECTED'
        ) {
          sendEvent('inappropriate message flagged appeared');
        } else if (interventionData.subtype === 'FAILED_VERIFICATION_WARNING') {
          sendEvent('failed verification attempt warning appeared');
          icon = require('@assets/images/behaviour-score/warning.webp');
        } else if (interventionData.subtype === 'PERFECT_AGE_RANGE') {
          sendEvent('picked ideal age range appeared');
        } else if (interventionData.subtype === 'WIDE_AGE_GAP') {
          sendEvent('age gap appeared');
        } else if (interventionData.subtype === 'WIDE_AGE_RANGE') {
          sendEvent('wide age range gap appeared');
        } else if (interventionData.subtype === 'VERIFICATION_SUCCESS') {
          sendEvent('verification success appeared');
        }
        behaviorScoreToast.show({
          title: interventionData.modal_meta.title,
          progress: progress,
          increasedBy: diff,
          duration: 8000,
          localImage: icon,
          imageIconStyle: { width: 30, height: 30 },
          onTapToast: openBehaviourScore,
          highlightedWords:
            interventionData.modal_meta?.other_meta?.highlighted_words ?? [],
        });
      }
    }
  };

  const openBehaviourScore = useCallback(() => {
    behaviorScoreToast.hide();
    navigation.navigate('BehaviorScore', { screen: 'BehaviorScoreHome' });
  }, [navigation]);
  const onClosePaymentInvoiceModal = useCallback(
    () => setPaymentSuccessData({ ...paymentSuccessData, showModal: false }),
    [paymentSuccessData]
  );
  const onClosePaymentErrorModal = useCallback(
    () => onErrorModalClose(paymentErrorData.item_type, paymentErrorData.flow),
    [onErrorModalClose, paymentErrorData.flow, paymentErrorData.item_type]
  );
  const onCloseReferralModal = useCallback(
    () =>
      setIsReferralModalVisible((prev) => ({
        ...prev,
        showModal: false,
      })),
    []
  );
  const onShowPaymentErrorModal = useCallback(
    () => errorModalRef.current?.play(),
    []
  );
  const onHowToRedeemSwiggyCouponModal = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SwiggyCoupon,
      eventName: 'How to redeem',
    });
    couponDetailsRef.current?.present();
  }, []);
  const onPressCopyCouponCodeSwiggyCouponModal = useCallback(() => {
    hasTakenSwiggyCouponAction.current = true;
    swiggyRewardRegisterActionMutate({
      action: 'COUPON_CODE_COPIED',
      interventionType: interventionData?.interventionType ?? '',
      interventionSubtype: interventionData?.interventionSubType ?? '',
    });
  }, [
    interventionData?.interventionSubType,
    interventionData?.interventionType,
    swiggyRewardRegisterActionMutate,
  ]);
  const onPressRedeemCouponSwiggyCouponModal = useCallback(() => {
    hasTakenSwiggyCouponAction.current = true;
    swiggyRewardRegisterActionMutate({
      action: 'CLICKED_CTA',
      interventionType: interventionData?.interventionType ?? '',
      interventionSubtype: interventionData?.interventionSubType ?? '',
    });
  }, [
    interventionData?.interventionSubType,
    interventionData?.interventionType,
    swiggyRewardRegisterActionMutate,
  ]);
  const onDismissExternalModal = useCallback(() => {
    onPressDismissExternalModal();
  }, [onPressDismissExternalModal]);
  const onCloseSchmoozedYouIntroduction = useCallback(
    () => setShowSchmoozedYouIntroduction(false),
    []
  );
  return (
    <BehaviorScoreToastProvider>
      <BottomSheetProvider>
        <PostOnboardingFlowStack.Navigator
          initialRouteName={'Home'}
          screenOptions={navigatorOptions}
        >
          {screens}
        </PostOnboardingFlowStack.Navigator>

        <Modal
          transparent
          animationType="fade"
          visible={paymentSuccessData.showModal}
        >
          <PaymentInvoiceModal
            body={paymentSuccessData.body}
            body2={paymentSuccessData.body2}
            title={paymentSuccessData.title}
            type={paymentSuccessData.item_type}
            onClose={onClosePaymentInvoiceModal}
          />
        </Modal>
        <PaymentErrorModal
          ref={errorModalRef}
          errorMessage={paymentErrorData.body}
          isModalVisible={paymentErrorData.showModal}
          label="Retry"
          onClose={onClosePaymentErrorModal}
          onShow={onShowPaymentErrorModal}
        />
        <Modal transparent visible={isReferralModalVisible.showModal}>
          <ReferredModal
            body1={isReferralModalVisible.body}
            title={isReferralModalVisible.title}
            onClose={onCloseReferralModal}
          />
        </Modal>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={chatroomCreatedData.showModal}
        >
          <ChatroomCreatedModal
            data={chatroomCreatedData}
            onDismiss={() => {
              onChatroomCreatedModalDismiss();
            }}
          />
        </Modal>

        {showCouponModal ? (
          <SwiggyCouponModal
            onDismiss={onDismissSwiggyCouponModal}
            onHowToRedeemPress={onHowToRedeemSwiggyCouponModal}
            onPressCopyCouponCode={onPressCopyCouponCodeSwiggyCouponModal}
            onPressRedeemCoupon={onPressRedeemCouponSwiggyCouponModal}
          />
        ) : null}

        <Modal
          transparent
          animationType="fade"
          visible={externalChatroomData.modalMeta.showModal}
        >
          <ExternalModal
            data={externalChatroomData.modalMeta}
            onDismiss={onDismissExternalModal}
          />
        </Modal>

        <Modal
          transparent
          animationType="fade"
          visible={inviteCrushData.showModal}
        >
          <InviteCrushModal
            data={inviteCrushData}
            onClose={onCloseInviteCrushModal}
          />
        </Modal>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={showSchmoozedYouIntroduction}
        >
          <SchmoozedYouIntroduction
            onClose={onCloseSchmoozedYouIntroduction}
            onPressSchmoozeTab={onPressSchmoozeTab}
          />
        </Modal>
        <Modal transparent animationType="fade" visible={showResetModal}>
          <ResetCompleteIntervention onPressSelectVibe={onPressSelectVibe} />
        </Modal>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={showProfileBoostEndedModal}
        >
          <ProfileBoostEndedModal
            onDismiss={() => setShowProfileBoostEndedModal(false)}
          />
        </Modal>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={purchaseDropoffModalVisible}
        >
          <ShortcutDropOff
            screenDetails={shortcutDropOffData}
            source="Shortcut drop off"
            onTapClose={() => setPurchaseDropoffModalVisible(false)}
            onPaymentSuccess={(type, label, didBuyAnything) => {
              setPurchaseDropoffModalVisible(false);
              if (didBuyAnything) {
                setInvoiceGroupType(type);
                setInvoiceTitle(label);
                setIsInvoiceModalVisible(true);
              }
            }}
          />
        </Modal>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={isInvoiceModalVisible}
        >
          {invoiceGroupType === 'SHORTCUT_PROFILE' ? (
            <ShortcutPurchaseSuccess
              label={invoiceTitle}
              onDismiss={() => setIsInvoiceModalVisible(false)}
            />
          ) : (
            <PaymentInvoiceModal
              title={invoiceTitle}
              type={invoiceGroupType}
              onClose={() => setIsInvoiceModalVisible(false)}
            />
          )}
        </Modal>

        {showForceVerifyModal ? (
          <AnimatedView
            style={{
              flex: 1,
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
          >
            <ForceVerificationModal
              navigateToProfileEdit={() => {
                navigation.navigate('UserProfile', {
                  screen: 'UserProfileEdit',
                  params: {},
                });
              }}
            />
          </AnimatedView>
        ) : null}
        <BottomSheetWrapper
          couponDetailsRef={couponDetailsRef}
          forceUpdateRef={forceUpdateRef}
          interventionData={interventionData}
          metFeedbackSheetRef={metFeedbackSheetRef}
          notMetSheetRef={notMetSheetRef}
          pauseAccountSheetRef={pauseAccountSheetRef}
          surpriseGiftRef={surpriseGiftRef}
          swiggyRewardRegisterActionMutate={swiggyRewardRegisterActionMutate}
          weMetChatroomData={weMetChatroomData}
          weMetGuideSheetRef={weMetGuideSheetRef}
          weMetQuestionSheetRef={weMetQuestionSheetRef}
          weMetVariant={weMetVariant}
          onDismissMetFeedback={onDismissMetFeedback}
          onDismissNotMet={onDismissNotMet}
          onDismissPause={onDismissPause}
          onDismissQuestionSheet={onDismissQuestionSheet}
          onDismissWeMetGuideSheet={onDismissWeMetGuideSheet}
          onNotMetDismissed={onNotMetDismissed}
          onPauseDismissed={onPauseDismissed}
          onPressMetFeedback={onPressMetFeedback}
          onPressPreferences={onPressPreferences}
        />
        {isBlockerModalVisible ? (
          <AnimatedView
            style={{
              flex: 1,
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
          >
            <RejectedPhotoBlocker
              onClickChallengeDismiss={() => {
                setIsBlockerModalVisible(false);
              }}
              onClickCustomerSupport={() => {
                navigation.navigate('ChatMessages', {
                  screen: 'CsAdminMessages',
                  params: {
                    messageList: [
                      { type: 'text', content: rejectedMessageText },
                    ],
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
                navigation.navigate('UserProfile', {
                  screen: 'UserProfileEdit',
                  params: { incognitoStatus: false },
                });
              }}
            />
          </AnimatedView>
        ) : null}
      </BottomSheetProvider>
    </BehaviorScoreToastProvider>
  );
};

export default PostOnboardingFlow;
type BottomSheetWrapperProps = {
  onPauseDismissed: () => void;
  forceUpdateRef: React.RefObject<BottomSheetRef | null>;
  weMetQuestionSheetRef: React.RefObject<BottomSheetRef | null>;
  onDismissQuestionSheet: () => void;
  onDismissNotMet: () => void;
  onDismissMetFeedback: () => void;
  onDismissPause: () => void;
  onDismissWeMetGuideSheet: () => void;
  weMetChatroomData:
    | {
        chatroomId: string;
        avatarUrl: string;
        name: string;
      }
    | null
    | undefined;
  weMetVariant: 'normal' | 'metFeedback';
  onPressMetFeedback: (answer: 'YES' | 'NO') => void;
  notMetSheetRef: React.RefObject<BottomSheetRef | null>;
  metFeedbackSheetRef: React.RefObject<BottomSheetRef | null>;
  pauseAccountSheetRef: React.RefObject<BottomSheetRef | null>;
  weMetGuideSheetRef: React.RefObject<BottomSheetRef | null>;
  onNotMetDismissed: () => void;
  onPressPreferences: () => void;
  surpriseGiftRef: React.RefObject<BottomSheetRef | null>;
  couponDetailsRef: React.RefObject<BottomSheetRef | null>;
  swiggyRewardRegisterActionMutate: ({
    action,
    interventionType,
    interventionSubtype,
  }: {
    action: string;
    interventionType: string;
    interventionSubtype: string;
  }) => void;
  interventionData: {
    interventionType: string;
    interventionSubType: string;
  } | null;
};
const BottomSheetWrapper = React.memo(
  ({
    forceUpdateRef,
    weMetQuestionSheetRef,
    onDismissQuestionSheet,
    onDismissNotMet,
    onDismissMetFeedback,
    onDismissWeMetGuideSheet,
    weMetChatroomData,
    weMetVariant,
    onPressMetFeedback,
    notMetSheetRef,
    metFeedbackSheetRef,
    pauseAccountSheetRef,
    weMetGuideSheetRef,
    onNotMetDismissed,
    onDismissPause,
    onPressPreferences,
    onPauseDismissed,
    surpriseGiftRef,
    swiggyRewardRegisterActionMutate,
    interventionData,
    couponDetailsRef,
  }: BottomSheetWrapperProps) => {
    const { data: forceUpdate } = useForceUpdateQuery();
    const hasTakenSurpriseGiftAction = useRef(false);
    return (
      <>
        <BottomSheet
          ref={forceUpdateRef}
          autoClose={false}
          enableDismissOnClose={false}
          enableHandlePanningGesture={false}
          enablePanDownToClose={false}
          pressBehaviour={
            remoteConfig().getBoolean('isForceUpdateEnabled')
              ? 'none'
              : undefined
          }
        >
          <ForceUpdateIntervention
            header={forceUpdate?.header ?? ''}
            moreText={forceUpdate?.moreText ?? ''}
          />
        </BottomSheet>
        <BottomSheet
          ref={weMetQuestionSheetRef}
          onDismiss={onDismissQuestionSheet}
        >
          <WeMetQuestionSheet
            name={weMetChatroomData?.name ?? ''}
            profilePic={weMetChatroomData?.avatarUrl ?? ''}
            variant={weMetVariant}
            onPressFeedback={onPressMetFeedback}
          />
        </BottomSheet>
        <BottomSheet ref={notMetSheetRef} onDismiss={onNotMetDismissed}>
          <NotMetSheet
            profilePic={weMetChatroomData?.avatarUrl}
            onDismiss={onDismissNotMet}
          />
        </BottomSheet>
        <BottomSheet ref={metFeedbackSheetRef}>
          <MetFeedbackSheet onDismiss={onDismissMetFeedback} />
        </BottomSheet>
        <BottomSheet ref={pauseAccountSheetRef} onDismiss={onPauseDismissed}>
          <PauseAccountSheet
            onPressDismiss={onDismissPause}
            onPressPreferences={onPressPreferences}
          />
        </BottomSheet>
        <BottomSheet ref={weMetGuideSheetRef}>
          <WeMetGuideSheet onDismiss={onDismissWeMetGuideSheet} />
        </BottomSheet>
        <BottomSheet
          ref={surpriseGiftRef}
          onDismiss={() => {
            if (!hasTakenSurpriseGiftAction.current) {
              AnalyticsManager.logEvent({
                eventType: EventEnum.SwiggyCoupon,
                eventName: 'Dismissed',
              });
              swiggyRewardRegisterActionMutate({
                action: 'DISMISSED',
                interventionType: interventionData?.interventionType ?? '',
                interventionSubtype:
                  interventionData?.interventionSubType ?? '',
              });
            }
          }}
        >
          <SurpriseGiftIntervention
            onPressButton={() => {
              hasTakenSurpriseGiftAction.current = true;
              surpriseGiftRef.current?.close();
              swiggyRewardRegisterActionMutate({
                action: 'CLICKED_CTA',
                interventionType: interventionData?.interventionType ?? '',
                interventionSubtype:
                  interventionData?.interventionSubType ?? '',
              });
            }}
          />
        </BottomSheet>

        <BottomSheet ref={couponDetailsRef} snapPoints={['90%']}>
          <CouponDetails />
        </BottomSheet>
      </>
    );
  }
);
