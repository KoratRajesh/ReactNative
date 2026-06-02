import * as DeviceInfo from 'react-native-device-info';
import {
  AlbumPickerScreen,
  MediaPicker,
  MetFeedbackSheet,
  NotMetSheet,
  PauseAccountSheet,
  WebViewScreen,
  WeMetGuideSheet,
  WeMetQuestionSheet,
} from '../Common';

import AiPhotoPickerInstructions from '../../aiphotopicker/AiPhotoPickerInstructions';

import {
  AdvancedFiltersScreen,
  AllChatsScreen,
  ArchivedChatsScreen,
  // BehaviorScoreScreen,
  CameraCaptureScreen,
  ChatMatchGuideScreen,
  ChatMessagesScreen,
  ComplimentScreen,
  CustomerSupportScreen,
  DeleteScreen,
  DropoffOffersScreen,
  FAQScreen,
  FilteredAllProfilesScreen,
  HiddenProfileBlocker,
  HomeScreen,
  InterestsScreen,
  InviteYourCrush,
  MatchFeedbackScreen,
  MatchFUEScreen,
  MatchLocationScreen,
  MatchProfileScreen,
  MediaPreviewsScreen,
  MemePersonalityInsights,
  MyMemesPreviewScreen,
  NotificationCenter,
  OtherTGLocationsScreen,
  PersonalSettingsScreen,
  PokeComplimentScreen,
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
  PhotoCaptionScreen,
  VoiceInputScreen,
  RevealOraclePendingMatchesScreen,
  ProfileVoiceInputIntro,
  ProfileCompletionScreen,
  MatchMakerProfileChatScreen,
  MemeShareCaptionScreen,
} from './screens';

import {
  AnalyticsManager,
  ContactsManager,
  EventEnum,
  // MemeSwipeCountManager,
  NotificationManager,
} from '@managers';
import { startAnrWatchdog, stopAnrWatchdog } from '../../../otel';

import { BottomSheet, BottomSheetProvider, BottomSheetRef } from '@components';
import { ReferralBottomSheet } from './screens/UserProfile/screens/UserProfileOverview/components';
import { AppState, AppStateStatus, Modal, Platform, View } from 'react-native';

import {
  ChatRoom,
  ChatRoomUser,
  InitData,
  Intervention,
  MemeSwipeableItem,
  PurchasableGroupTypes,
  UserProfile,
} from '@types';

import {
  ChatroomCreatedModal,
  ExternalModal,
  ForceUpdateIntervention,
  InviteCrushModal,
  ResetCompleteIntervention,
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
  LGBTForceVerificationModal,
  ProfileVerificationSuccessModal,
} from './components';

import {
  LocalIntervention,
  useAiProfileFeatureStatus,
  // MemeInsightData,
  useAuth,
  useAvailableCommunitiesQuery,
  // useBehaviourScore,
  useChatRoomsV2Listener,
  useCurrentIntervention,
  useFetchAllFlowsProducts,
  useFetchAvailableItems,
  useFetchInitData,
  useFetchSingleFlowProducts,
  // useFetchOfferProducts,
  useForceUpdateQuery,
  useInitDataMutation,
  useInterventionFirebaseListener,
  useInterventionQueue,
  useNotificationChannelQuery,
  useNotificationReadMutation,
  usePaginatedShortcutMatchQuery,
  usePendingMatches,
  usePurchaseDropOffTriggerMutation,
  // usePurchaseDropOffD10Mutation,
  useResetRenewalOffer,
  useSchmoozedYouMatchesV2,
  useSendFacebookEventMutation,
  useSendSnapchatEventMutation,
  useServerTimestampQuery,
  useSessionStartMutation,
  useShortcutTooltipNudge,
  useToPokeProfiles,
  useUserDetailsQuery,
  useVerifyPendingAndroidPurchasesMutation,
  useVerifyPendingPurchasesMutation,
  useWeMetMutation,
  type InterventionQueryData,
  useChatRoomsV2Query,
  useOracleCuratedForYouQuery,
  useCheckInstalledApps,
} from '@hooks';

import {
  asyncStorage,
  MetaInfoStorageKeys,
  primitiveStorage,
  StorageKeys,
} from '@storage';

import { queryClient, useQueryClient } from '@providers';
import { NotificationHandler, QueryKeyGenerator } from '@utils';
import { lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  endConnection,
  finishTransaction,
  getAvailablePurchases,
  getPendingTransactionsIOS,
  initConnection,
} from 'react-native-iap';
import {
  useFetchApiFromIntervention,
  useUpdateSchmoozedYouMatches,
} from './utils';

import {
  AvailableItems,
  FetchFlowProductsResponse,
} from '@api/v1/products/types';
import { transformFlowProducts } from '@api/v1/products/utils';
import { MemeInsight } from '@api/v2/meme-insights/types';
import { VerificationState } from '@api/v2/users/profiles/types';

import { constants } from '@foundation';
import { getGenieChatroomsCountAndSendAnalytics } from '@hooks/genie/createSingleReadQuery';
import usePaginatedMemeInsightsQuery, {
  MemeInsightQueryData,
} from '@hooks/meme-insights/usePaginatedMemeInsightsQuery';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import { FullGalleryAccess } from '@navigation/aiphotopicker';
import AIPhotoPicker from '@navigation/aiphotopicker/AIPhotoPicker';
import notifee from '@notifee/react-native';
import NetInfo from '@react-native-community/netinfo';
import firestore from '@react-native-firebase/firestore';
import messaging, {
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';
import remoteConfig from '@react-native-firebase/remote-config';
import { useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useRealm } from '@realm/react';
import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';

import RNAnimated from 'react-native-reanimated';
import Toast from 'react-native-toast-message';
import { rejectedMessageText } from '../Common/ScreenWrappers/RejectedPhotoWrapper/RejectedPhotoWrapper';
import navigatorOptions from '../navigatorOptions';
// import {
//   behaviorScoreToast,
//   BehaviorScoreToastProvider,
// } from './screens/BehaviorScore/components/Toast';
import { GenieSettingsScreen } from './screens/ChatMessages/screens/NonCSChatMessagesList/components/Genie';
import ShortcutDropOff from './screens/Home/screens/Shortcut/components/ShortcutDropOff';
import Monetization from './screens/Monetization';
import { PaymentErrorModal } from './screens/Monetization/screens/Pricing/components';
import PreferencesScreen from './screens/Preferences';
import { PreferenceTypes } from './screens/Preferences/types';
import { ProfileBoostEndedModal } from './screens/ProfileBoost';

import { ShortcutConfigInfo } from '@hooks/useShortcutConfigInfo';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import RNFetchBlob from 'rn-fetch-blob';
import AiPhotoPickerModule from '../../../../modules/ai-photo-picker';

import { useLogMatchLocationEvent } from '@utils/analytics/logMatchLocationEvent';
import { EventRegister } from 'react-native-event-listeners';
import { CurrentLocationModal } from './screens/Home/screens/MemeSwipe/components';
import {
  AISearchScreen,
  NewAiProfileRevealView,
  SearchHistoryScreen,
} from './screens/Home/screens/SchmoozedYouMatches/components/AISearchScreen';
import { TravelPassExpiredModal } from './screens/MatchLocation/components';
import { OneDayOffer } from './screens/Monetization/components';
import { RevealPendingMatchesScreen } from './screens/RevealPendingMatches';
import { AIBotFlow } from './screens/Home/screens';
const PostOnboardingFlowStack =
  createNativeStackNavigator<PostOnboardingFlowStackParamList>();
const IMAGE_CACHE_CLEAR_INTERVAL = 24 * 60 * 60 * 1000; // 24 hours

const BLOCKER_EXEMPT_SCREENS = [
  'UserProfile',
  'ProfileVerification',
  'MediaPicker',
  'CameraCapture',
  'AiPhotoPickerInstructions',
  'ScanPhotos',
  'CsAdminMessages',
  'AlbumPicker',
  'FullGalleryAccess',
  'AIPlansScreen',
  'UserProfileEdit',
];

const hideSYSuccessToast = [
  'SchmoozedYou',
  'ReactToMatch',
  'MatchSuccess',
  'RelateMeme',
];

const ReferredModal = lazy(() =>
  import('./components').then((module) => ({
    default: module.ReferredModal,
  }))
);
const ReferrelRewardsModal = lazy(() =>
  import('./components').then((module) => ({
    default: module.ReferrelRewardsModal,
  }))
);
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
    name: 'DropoffOffers',
    component: DropoffOffersScreen,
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
    name: 'MatchLocation',
    component: MatchLocationScreen,
  },
  {
    name: 'MediaPreviews',
    component: MediaPreviewsScreen,
    options: {
      animation: 'slide_from_bottom',
    },
  },
  // {
  //   name: 'BehaviorScore',
  //   component: BehaviorScoreScreen,
  // },
  {
    name: 'AiPhotoPickerInstructions',
    component: AiPhotoPickerInstructions,
  },
  {
    name: 'FullGalleryAccess',
    component: FullGalleryAccess,
  },
  {
    name: 'ScanPhotos',
    component: AIPhotoPicker,
  },

  {
    name: 'GenieSettings',
    component: GenieSettingsScreen,
  },
  {
    name: 'PokeCompliment',
    component: PokeComplimentScreen,
    options: {
      animation: 'slide_from_bottom',
      animationDuration: 300,
      gestureEnabled: false,
    },
  },
  {
    name: 'AISchmoozedYouSearch',
    component: AISearchScreen,
    options: {
      animation: 'slide_from_bottom',
      animationDuration: 300,
      gestureEnabled: false,
      navigationBarHidden: true,
    },
  },
  {
    name: 'AISchmoozedYouSearchHistory',
    component: SearchHistoryScreen,
  },
  {
    name: 'NewAiProfileRevealView',
    component: NewAiProfileRevealView,
  },
  {
    name: 'WebView',
    component: WebViewScreen,
  },
  {
    name: 'RevealPendingMatches',
    component: RevealPendingMatchesScreen,
  },
  {
    name: 'RevealOraclePendingMatches',
    component: RevealOraclePendingMatchesScreen,
    options: {
      navigationBarHidden: true,
    },
  },
  {
    name: 'AdvancedFilters',
    component: AdvancedFiltersScreen,
  },
  {
    name: 'FilteredAllProfiles',
    component: FilteredAllProfilesScreen,
  },
  {
    name: 'Interests',
    component: InterestsScreen,
    options: {
      animation: 'slide_from_bottom',
    },
  },
  {
    name: 'PhotoCaption',
    component: PhotoCaptionScreen,
  },
  {
    name: 'ProfileVoiceInput',
    component: VoiceInputScreen,
  },
  {
    name: 'ProfileVoiceInputIntro',
    component: ProfileVoiceInputIntro,
    options: {
      animation: 'slide_from_bottom',
      animationDuration: 300,
    },
  },
  {
    name: 'PersonaSelectionScreen',
    component: AIBotFlow,
    options: {
      animation: 'slide_from_bottom',
      animationDuration: 300,
    },
  },
  {
    name: 'ProfileCompletion',
    component: ProfileCompletionScreen,
  },
  {
    name: 'MatchMakerProfileChat',
    component: MatchMakerProfileChatScreen,
  },
  {
    name: 'MemeShareCaption',
    component: MemeShareCaptionScreen,
  },
] as const;

const dropoffConfig: Record<
  string,
  { flow: string; group: PurchasableGroupTypes }
> = {
  superlike: {
    flow: ProductFlow.SuperlikePurchaseDropOffOffer,
    group: 'SUPERLIKE',
  },
  shortcut_profile: {
    flow: ProductFlow.ShortcutDropOffFlow,
    group: 'SHORTCUT_PROFILE',
  },
  compliment: {
    flow: ProductFlow.ComplimentPurchaseDropOffOffer,
    group: 'COMPLIMENT',
  },
  two_x_memes: {
    flow: ProductFlow.TwoXMemesPurchaseDropOffOffer,
    group: 'TWO_X_MEMES',
  },
  poke: { flow: ProductFlow.PokePurchaseDropOffOffer, group: 'POKE' },
};

const dropoffConfigD10: Record<
  string,
  { flow: string; group: PurchasableGroupTypes }
> = {
  superlike: {
    flow: ProductFlow.D10DropOffFlowSuperlike,
    group: 'SUPERLIKE',
  },
  shortcut_profile: {
    flow: ProductFlow.D10DropOffFlowShortcut,
    group: 'SHORTCUT_PROFILE',
  },
  compliment: {
    flow: ProductFlow.D10DropOffFlowCompliment,
    group: 'COMPLIMENT',
  },
  two_x_memes: {
    flow: ProductFlow.D10DropOffFlowTwoXMemes,
    group: 'TWO_X_MEMES',
  },
  poke: { flow: ProductFlow.D10DropOffFlowPoke, group: 'POKE' },
};

const PostOnboardingFlow = () => {
  const logMatchLocationEvent = useLogMatchLocationEvent();
  const { refetch, data: user } = useUserDetailsQuery();
  const {
    processNextIntervention,
    consumeCurrentIntervention,
    addIntervention,
    peekIntervention,
    dequeueIntervention,
    consumeIntervention,
  } = useInterventionQueue();
  // const { refetch: updateScore } = useBehaviourScore({ enabled: false });
  const { currentIntervention } = useCurrentIntervention();
  useInterventionFirebaseListener();
  const { refetch: refetchInsights } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });

  const [showMissingPhotoBlocker, setShowMissingPhotoBlocker] = useState(false);

  // const { refetch: refetchPokeProfiles, data: pokeProfiles } =
  //   useToPokeProfiles();
  const { refetch: refetchPokeProfiles } = useToPokeProfiles();

  const [isBlockerModalVisible, setIsBlockerModalVisible] = useState(false);

  const [showHiddenProfileBlocker, setShowHiddenProfileBlocker] =
    useState(false);

  const hasUploadedPhoto = useMemo(() => {
    return (
      (user?.userMedia?.filter(
        (media) => media?.humanFaceReviewState !== 'PLACEHOLDER'
      )?.length ?? 0) > 0
    );
  }, [user?.userMedia]);

  const [showTravelPassIntro, setShowTravelPassIntro] = useState(false);
  const [showCurrentLocationModal, setShowCurrentLocationModal] =
    useState(false);
  const [locationData, setLocationData] = useState<{
    message?: string;
    matchCity?: string;
  }>();

  // Refs to track modal visibility synchronously (prevent race conditions from batched state updates)
  const showTravelPassIntroRef = useRef(false);
  const showCurrentLocationModalRef = useRef(false);
  const currentRouteRef = useRef<string>('Home');

  const authToken = useAuth((auth) => auth.token);
  const { refetch: refetchProfiles } = usePaginatedShortcutMatchQuery();
  const { startTrackingShortcutTooltip } = useShortcutTooltipNudge();

  //
  const [oneDayOfferModalVisible, setOneDayOfferModalVisible] = useState(false);
  //
  const [purchaseDropoffModalVisible, setPurchaseDropoffModalVisible] =
    useState(false);
  const [shortcutDropOffData, setShortcutDropOffData] = useState<
    FetchFlowProductsResponse | undefined
  >(undefined);
  const interventionRef = useRef<Intervention | null>(null);
  const { mutateAsync } = useVerifyPendingPurchasesMutation({});
  const { updateMatchesData } = useUpdateSchmoozedYouMatches();
  const { mutateAsync: snapchatMutate } = useSendSnapchatEventMutation({});
  const { mutateAsync: facebookMutate } = useSendFacebookEventMutation({});
  // const { data: hasOffers } = useFetchOfferProducts({
  //   select: (data) => data.hasOffers,
  // });
  const { data: notificationChannels } = useNotificationChannelQuery();

  const { refetch: refetchServerTimestamp } = useServerTimestampQuery();
  const { refetch: refetchAllProducts } = useFetchAllFlowsProducts({
    flowNames: [
      ProductFlow.ExhaustionFlowCompliment,
      ProductFlow.ExhaustionFlowSupervibe,
      ProductFlow.PurchaseFlow,
      ProductFlow.RantAiGift,
      ProductFlow.RoastAiGift,
      ProductFlow.SexualWellnessAiGift,
      ProductFlow.ComboOffer,
      ProductFlow.AiForProfile,
      ProductFlow.AICallSecond,
      ProductFlow.SubscriptionTiersFlow,
      ProductFlow.TravelPass,
    ],
  });
  useCheckInstalledApps();

  const [dayOfferData, setDayOfferData] = useState<
    FetchFlowProductsResponse | undefined
  >(undefined);
  const { refetch: refetchProducts } = useFetchSingleFlowProducts({
    flowName: ProductFlow.PurchaseFlow,
    enabled: false,
  });
  useEffect(() => {
    //refetching this because when user just onboarder it uses old cache data that is cached when photo upload warapper mounts duplicate request handled by api client if this is not the case
    refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const showDayOfferModal = useCallback(
    async (interventionData: Intervention) => {
      const other_meta = interventionData.modal_meta.other_meta;
      if (other_meta) {
        refetchProducts();
        const {
          flow_details,
          is_ios_subscription_offers_enabled,
          profile_landing_config,
        } = other_meta;
        const screenDetails = transformFlowProducts({
          flow_details,
          is_ios_subscription_offers_enabled,
          profile_landing_config,
        });
        const abExperiment =
          flow_details?.[ProductFlow.JustForYouOffer]?.[0]?.ab_experiment;

        AnalyticsManager.logEvent({
          eventType: EventEnum.PremiumOfferScreen,
          eventName: 'Offer Triggered',
          properties: {
            screen_ab_exp_variant: abExperiment?.ab_exp_variant ?? '',
            screen_ab_exp_name: abExperiment?.ab_exp_name ?? '',
            screen_ab_platform: abExperiment?.ab_platform ?? '',
            source: ProductFlow.JustForYouOffer,
          },
        });
        setDayOfferData(screenDetails);
        setTimeout(() => setOneDayOfferModalVisible(true), 100);
      } else {
        processNextIntervention();
      }
    },
    [processNextIntervention, refetchProducts]
  );

  const { mutate: initMutate } = useInitDataMutation();
  const [showResetModal, setShowResetModal] = useState(false);
  const [showForceVerifyModal, setShowForceVerifyModal] = useState(false);
  const [showProfileBoostEndedModal, setShowProfileBoostEndedModal] =
    useState(false);
  const { mutate: androidPendingMutate } =
    useVerifyPendingAndroidPurchasesMutation({});
  const navigation = useNavigation<PostOnboardingNavigationProp>();
  const cityReferral = useRef<string>('');
  const schmoozedYouToastCountRef = useRef(0);
  const showMatchToastRef = useRef(false);
  const errorModalRef = useRef<AnimatedLottieView>(null);
  const isMultipleChatrooms = useRef<boolean>(false);
  const chatroomModalVisibleRef = useRef<boolean>(false);
  const { fetchApiFromIntervention } = useFetchApiFromIntervention();
  const { aiProfileAssistantAvailable } = useAiProfileFeatureStatus();
  const downloadedModelRef = useRef(false);
  useEffect(() => {
    if (aiProfileAssistantAvailable && !downloadedModelRef.current) {
      downloadedModelRef.current = true;
      if (Platform.OS === 'android') {
        AiPhotoPickerModule.downloadModel(false).then(() => {
          downloadedModelRef.current = false;
        });
      }
    }
  }, [aiProfileAssistantAvailable]);
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
    notifyOnChangeProps: ['data'],
  });

  const { data: pendingMatchList } = usePendingMatches({
    select: (data) => data.pendingMatchList,
  });
  const { data: pendingMatchData } = usePendingMatches({});
  const memeExaustCardInsertedRef = useRef<boolean>(false);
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

  // const { data: isOffersFlowEnabled } = useFetchInitData({
  //   select: (data) => data.isOffersFlowEnabled,
  //   notifyOnChangeProps: ['data'],
  // });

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
  const renewalOfferIntevation = useCallback(
    ({ validity_type }: { validity_type?: string }) => {
      if (validity_type) {
        resetRenewalMutate({ validity_type });
      } else {
        AnalyticsManager.logEvent({
          eventType: EventEnum.RenewalOffer,
          eventName: `Validity type not found`,
        });
      }
    },
    [resetRenewalMutate]
  );
  const { data: chatroomsData } = useChatRoomsV2Query();
  const shouldShowChatroom = (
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
  };

  const [showVerificationSuccessModal, setShowVerificationSuccessModal] =
    useState(false);
  //LGBT Force Verification
  const [showLGBTForceVerificationModal, setShowLGBTForceVerificationModal] =
    useState(false);
  const daysSinceSignup = config?.activityDateSet
    ? config.activityDateSet.length - 1
    : -1;
  const isNewUser = daysSinceSignup === 0 || daysSinceSignup === 1;
  const getShouldShowLGBTVerification = useCallback(() => {
    if (!user) return false;
    const isNonBinary = user.gender === 'Non-Binary';
    const isVerified = user.verificationState === 'VERIFIED';
    // const isUnderReview = [
    //   'UNDER_REVIEW__POSE_NOT_MATCH',
    //   'UNDER_REVIEW__FACE_NOT_MATCH',
    //   'UNDER_REVIEW',
    // ].includes(user.verificationState ?? '');
    return isNewUser && isNonBinary && !isVerified;
  }, [isNewUser, user]);

  // 1. Logic for NEW Non-Binary users: Force verification immediately
  useEffect(() => {
    if (getShouldShowLGBTVerification()) {
      setShowLGBTForceVerificationModal(true);
    }
  }, [getShouldShowLGBTVerification, user]);

  // 2. Logic for OLD Non-Binary users: Triggered via event from Edit Profile screen
  useEffect(() => {
    const eventName = 'LGBTForceVerification';
    const listenerId = EventRegister.on(eventName, () => {
      console.log('LGBTForceVerification event received');
      setShowLGBTForceVerificationModal(true);
    });
    return () => {
      if (typeof listenerId === 'string') {
        EventRegister.rm(listenerId);
      }
    };
  }, []);

  // 3. Auto-dismissal when verified
  useEffect(() => {
    if (user?.verificationState === 'VERIFIED') {
      setShowLGBTForceVerificationModal(false);
    }
  }, [user?.verificationState]);

  const handleFirstChatroom = (config, chatroomId: string, initMutate) => {
    if (config && config.firstChatroomId === 'NA') {
      initMutate({ firstChatroomId: chatroomId });
    }
  };

  const createInitialChatroomData = (
    interventionData: Intervention,
    type: 'BFF' | 'MATCH'
  ): ChatroomInterventionData => ({
    body1: interventionData.modal_meta.body_1,
    body2: interventionData.modal_meta.body_2,
    otherMeta: {
      chatroomId: interventionData.modal_meta.other_meta?.chatroom_id,
      otherUserId: interventionData.modal_meta.other_meta?.other_user_id,
      otherUserName: interventionData.modal_meta.other_meta?.other_user_name,
      otherUserUrl: interventionData.modal_meta.other_meta?.other_user_pic_url,
    },
    friendsCount: type === 'BFF' ? 1 : 0,
    matchCount: type === 'MATCH' ? 1 : 0,
    showModal: false,
    isMultiple: false,
    title: interventionData.modal_meta.title,
    isMatch: true,
  });

  const updateMultipleChatroomData =
    (interventionData: Intervention, type: 'BFF' | 'MATCH') =>
    (prev: ChatroomInterventionData): ChatroomInterventionData => ({
      ...prev,
      isMultiple: true,
      friendsCount: type === 'BFF' ? prev.friendsCount + 1 : prev.friendsCount,
      matchCount: type === 'MATCH' ? prev.matchCount + 1 : prev.matchCount,
      multiplePhotos: [
        prev.otherMeta?.otherUserUrl ?? '',
        interventionData.modal_meta.other_meta?.other_user_pic_url ?? '',
      ],
    });

  const handleChatroomIntervention = useCallback(
    async ({ interventionList }: ChatroomInterventionProps) => {
      for (const interventionData of interventionList) {
        if (interventionData.subtype === 'EXTERNAL') {
          setExternalChatroomData({
            modalMeta: {
              body: interventionData.modal_meta.body_1,
              title: interventionData.modal_meta.title,
              chatroomId:
                interventionData.modal_meta.other_meta?.chatroom_id ?? '',
              photoUrl: interventionData.modal_meta.other_meta?.logo ?? '',
              showModal: true,
            },
          });
          continue;
        }
        const chatroomId =
          interventionData.modal_meta.other_meta?.chatroom_id ?? '';

        const type = interventionData.subtype as 'BFF' | 'MATCH';
        if (type === 'MATCH') {
          handleFirstChatroom(config, chatroomId, initMutate);
        }

        const chatroomData =
          chatroomsData?.find((room) => room.chatRoomId === chatroomId) || null;
        const selfUser = chatroomData?.userList.find(
          (user) => user.userId === user?.userId
        );
        const msLeft =
          (chatroomData?.expireAfter ??
            (chatroomData?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
          Date.now();
        if (msLeft < 0) continue;
        if (!shouldShowChatroom(chatroomData, selfUser, user?.userId ?? 0)) {
          continue;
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
      }

      if (chatroomsIntervention.current.length > 0) {
        isMultipleChatrooms.current = false;
        chatroomModalVisibleRef.current = true;
        setChatroomCreatedData((prev) => {
          return {
            ...prev,
            showModal: true,
          };
        });
      }
      setTimeout(() => {
        if (!chatroomModalVisibleRef.current) {
          processNextIntervention();
        }
      }, 500);
    },
    [chatroomsData, user?.userId, config, initMutate, processNextIntervention]
  );

  const { refetch: refetchAvailableItems, data: availableItems } =
    useFetchAvailableItems();

  const client = useQueryClient();

  const camalize = function camalize(str: string) {
    return str
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase());
  };
  const onFreeComplimentAdd = useCallback(
    (expireTime: number) => {
      initMutate({
        isFreeComplimentAvailable: true,
        freeComplimentExpiryTime: expireTime,
      });
      refetchAvailableItems();
    },
    [initMutate, refetchAvailableItems]
  );
  const navigateToSchmoozedYouMatches = useCallback(() => {
    navigation.navigate('Home', {
      screen: 'SchmoozedYou',
    });
  }, [navigation]);

  // const openBehaviourScore = useCallback(() => {
  //   behaviorScoreToast.hide();
  //   navigation.navigate('BehaviorScore', { screen: 'BehaviorScoreHome' });
  // }, [navigation]);
  const insertRelegionSelectionCard = useCallback(() => {
    const bucket = 'religion_selection_card';
    const religionCard: MemeSwipeableItem = {
      id: -103,
      hasAudio: false,
      meta: '',
      score: 0,
      type: 'image',
      tags: [],
      bucket: bucket,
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
        if (oldData.list.some((item) => item.bucket === bucket)) {
          return oldData;
        }
        const updatedList = oldData.list.filter(
          (item) => item.bucket !== bucket
        );
        return {
          ...oldData,
          list: [
            ...updatedList.slice(0, 1),
            religionCard,
            ...updatedList.slice(1),
          ],
        };
      }
    );
  }, [client]);
  const insertIntrestSelectionCard = useCallback(() => {
    const bucket = 'intrest_selection_card';
    const intrestCard: MemeSwipeableItem = {
      id: -104,
      hasAudio: false,
      meta: '',
      score: 0,
      type: 'image',
      tags: [],
      bucket: bucket,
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
        if (oldData.list.some((item) => item.bucket === bucket)) {
          return oldData;
        }
        const updatedList = oldData.list.filter(
          (item) => item.bucket !== bucket
        );
        return {
          ...oldData,
          list: [
            ...updatedList.slice(0, 1),
            intrestCard,
            ...updatedList.slice(1),
          ],
        };
      }
    );
  }, [client]);
  // useEffect(() => {
  //   setTimeout(() => {
  //     insertRelegionSelectionCard();
  //   }, 1000);
  // }, [insertRelegionSelectionCard]);

  const shorcutIntroMemecard = useCallback(() => {
    const bucket = 'shortcut_intro_card';
    const shortcutIntroCard: MemeSwipeableItem = {
      id: -105,
      hasAudio: false,
      meta: '',
      score: 0,
      type: 'image',
      tags: [],
      bucket: bucket,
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
        if (oldData.list.some((item) => item.bucket === bucket)) {
          return oldData;
        }
        const updatedList = oldData.list.filter(
          (item) => item.bucket !== bucket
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
  }, [client]);

  const shortcutActivity = useCallback(
    async (isForCreate: boolean) => {
      await refetchProfiles();
      if (isForCreate) {
        startTrackingShortcutTooltip();
        shorcutIntroMemecard();
      }
    },
    [refetchProfiles, shorcutIntroMemecard, startTrackingShortcutTooltip]
  );

  /*const handleGlobalAiSearchMemecard = useCallback(() => {
    const bucket = 'global_ai_search_card';
    const memeCard: MemeSwipeableItem = {
      id: -106,
      hasAudio: false,
      meta: '',
      score: 0,
      type: 'image',
      tags: [],
      bucket: bucket,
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
        if (oldData.list.some((item) => item.bucket === bucket)) {
          return oldData;
        }
        const updatedList = oldData.list.filter(
          (item) => item.bucket !== bucket
        );
        return {
          ...oldData,
          list: [...updatedList.slice(0, 1), memeCard, ...updatedList.slice(1)],
        };
      }
    );
  }, [client]);*/

  const addExpandMatchFilterCard = useCallback(() => {
    const bucket = 'expand_match_filter_card';
    const expandMatchFilterCard: MemeSwipeableItem = {
      id: -107,
      hasAudio: false,
      meta: '',
      score: 0,
      type: 'image',
      tags: [],
      bucket: bucket,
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
        if (oldData.list.some((item) => item.bucket === bucket)) {
          return oldData;
        }
        const updatedList = oldData.list.filter(
          (item) => item.bucket !== bucket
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

  const { refetch: refetchOracleCuratedForYou } = useOracleCuratedForYouQuery(
    {}
  );
  /*const { data: curatedForYou, refetch: refetchOracleCuratedForYou } =
    useOracleCuratedForYouQuery({});
  const insertCuratedProfilesCard = useCallback(() => {
    const bucket = 'curated_profiles_card';
    const curatedProfilesCard: MemeSwipeableItem = {
      id: -108,
      hasAudio: false,
      meta: '',
      score: 0,
      type: 'image',
      tags: [],
      bucket: bucket,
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
        if (oldData.list.some((item) => item.bucket === bucket)) {
          return oldData;
        }
        const updatedList = oldData.list.filter(
          (item) => item.bucket !== bucket
        );
        return {
          ...oldData,
          list: [
            ...updatedList.slice(0, 1),
            curatedProfilesCard,
            ...updatedList.slice(1),
          ],
        };
      }
    );
  }, [client]);

  const insertMatchMakerIntroCard = useCallback(() => {
    const bucket = 'match_maker_intro';
    const matchMakerIntroCard: MemeSwipeableItem = {
      id: -115,
      hasAudio: false,
      meta: '',
      score: 0,
      type: 'image',
      tags: [],
      bucket: bucket,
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
        if (oldData.list.some((item) => item.bucket === bucket)) {
          return oldData;
        }
        const updatedList = oldData.list.filter(
          (item) => item.bucket !== bucket
        );
        return {
          ...oldData,
          list: [
            ...updatedList.slice(0, 1),
            matchMakerIntroCard,
            ...updatedList.slice(1),
          ],
        };
      }
    );
  }, [client]);

  const insertPokeIntroCard = useCallback(() => {
    const bucket = 'poke_intro_card';
    const pokeIntroCard: MemeSwipeableItem = {
      id: -102,
      hasAudio: false,
      meta: '',
      score: 0,
      type: 'image',
      tags: [],
      bucket: bucket,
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
        if (oldData.list.some((item) => item.bucket === bucket)) {
          return oldData;
        }
        const updatedList = oldData.list.filter(
          (item) => item.bucket !== bucket
        );
        return {
          ...oldData,
          list: [
            ...updatedList.slice(0, 1),
            pokeIntroCard,
            ...updatedList.slice(1),
          ],
        };
      }
    );
  }, [client]);

  const insertBoostIntroCard = useCallback(() => {
    const bucket = 'boost_intro_card';
    const boostIntroCard: MemeSwipeableItem = {
      id: -116,
      hasAudio: false,
      meta: '',
      score: 0,
      type: 'image',
      tags: [],
      bucket: bucket,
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
        if (oldData.list.some((item) => item.bucket === bucket)) {
          return oldData;
        }
        const updatedList = oldData.list.filter(
          (item) => item.bucket !== bucket
        );
        return {
          ...oldData,
          list: [
            ...updatedList.slice(0, 1),
            boostIntroCard,
            ...updatedList.slice(1),
          ],
        };
      }
    );
  }, [client]);

  useEffect(() => {
    if (!config || !user) return;
    const daysSinceSignup = (config?.activityDateSet?.length ?? 1) - 1;
    const sessionSwipeCount = MemeSwipeCountManager.swipeCount;
    if (sessionSwipeCount !== 0) return;

    // Priority 1: Matchmaker (Show as a 2nd meme card after onboarding)
    if (
      curatedForYou &&
      !config?.curatedProfilesIntroCardShown &&
      !config?.matchMakerIntroShown
    ) {
      const hasCuratedProfiles = (curatedForYou?.categories?.length ?? 0) > 0;
      if (hasCuratedProfiles) {
        insertCuratedProfilesCard();
      } else if (
        curatedForYou.captureAboutMe ||
        curatedForYou.captureIdealMatch
      ) {
        insertMatchMakerIntroCard();
      }
    }
    // Priority 2: People finder (After D0, D1 show as first meme card)
    else if (daysSinceSignup >= 2 && !config?.globalAiSearchCardShown) {
      handleGlobalAiSearchMemecard();
    }
    // Priority 3: Poke (Have suggestions? New session on 2nd meme swipe)
    else if (
      (pokeProfiles?.totalPokeSuggestionCount ?? 0) > 0 &&
      !config?.poke?.showPokeIntro
    ) {
      insertPokeIntroCard();
    }
    // Priority 4: Shortcut (After ~30th meme swipe, if shortcut profiles available) //BE trigger
    // Priority 5: Boost (D2 -> 2nd meme)
    else if (daysSinceSignup === 2 && !config?.boostProfileIntroCardShown) {
      insertBoostIntroCard();
    }
  }, [
    config,
    curatedForYou,
    handleGlobalAiSearchMemecard,
    insertBoostIntroCard,
    insertCuratedProfilesCard,
    insertMatchMakerIntroCard,
    insertPokeIntroCard,
    pokeProfiles?.totalPokeSuggestionCount,
    user,
  ]);*/

  useEffect(() => {
    if (
      !memeExaustCardInsertedRef.current &&
      pendingMatchData?.showTravelPassCard
    ) {
      memeExaustCardInsertedRef.current = true;
      addExpandMatchFilterCard();
    }
  }, [addExpandMatchFilterCard, pendingMatchData?.showTravelPassCard]);
  /*const showNudgeShortcutIntervention = useCallback(() => {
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
  }, [client]);*/

  const showDropoffOfferTrigger = useCallback(
    async (interventionData: Intervention, type: 'normal' | 'd10') => {
      const dropoffType = interventionData.subtype?.toLowerCase();
      const flowName =
        type === 'd10'
          ? dropoffConfigD10[dropoffType].flow
          : dropoffConfig[dropoffType].flow;
      const groupType =
        type === 'd10'
          ? dropoffConfigD10[dropoffType].group
          : dropoffConfig[dropoffType].group;
      const other_meta = interventionData?.modal_meta?.other_meta;
      if (other_meta) {
        if (
          dropoffType === 'superlike' ||
          dropoffType === 'shortcut_profile' ||
          dropoffType === 'compliment' ||
          dropoffType === 'two_x_memes' ||
          dropoffType === 'poke'
        ) {
          const {
            flow_details,
            is_ios_subscription_offers_enabled,
            profile_landing_config,
            ai_profile_assistant_available,
            free_bio_assistant_available,
          } = other_meta;
          const screenDetails = transformFlowProducts({
            flow_details,
            is_ios_subscription_offers_enabled,
            profile_landing_config,
            ai_profile_assistant_available,
            free_bio_assistant_available,
          });
          const abExperiment = flow_details?.[flowName]?.[0]?.ab_experiment;
          const products = flow_details?.[flowName]?.[0]?.product_details;
          AnalyticsManager.logEvent({
            eventType: EventEnum.DropOffOffer,
            eventName: 'Offer Triggered',
            properties: {
              screen_ab_exp_variant: abExperiment?.ab_exp_variant ?? '',
              screen_ab_exp_name: abExperiment?.ab_exp_name ?? '',
              screen_ab_platform: abExperiment?.ab_platform ?? '',
              offer_type: type === 'd10' ? 'd10_offer' : 'abandon_cart',
              no_of_options: products?.length ?? 0,
              product_type: dropoffType, // Supervibe / Compliment / Poke / Shortcut / 2x Memes
              // drop_off_type : purchase_screen / popular_profile_clicked / ai_compliment_generated / send_poke_clicked / 2x_profiles_exhaustion_card
              // option (visible options)
            },
          });
          const showSurpeise = Boolean(
            flow_details?.[flowName]?.[0]?.template_details?.other_meta
              ?.flip_anim_assets
          );
          navigation.navigate('DropoffOffers', {
            screenDetails,
            showSurpeise,
            source: 'Dropoff interventions',
            flowName,
            groupType,
            offerType: type,
          });
        }
      }
    },
    [navigation]
  );

  const showPremiumNudge = useCallback(
    (interventionData: Intervention) => {
      const subType = interventionData.subtype;
      if (
        subType === 'ACTIVE_SUB' ||
        subType === 'EXPIRED_SUB' ||
        subType === 'POWER_USER' ||
        subType === 'HOPIUM'
      ) {
        navigation.navigate('Monetization', {
          screen: 'PremiumNudge',
          params: { data: interventionData },
        });
      }
    },
    [navigation]
  );

  /*const showBehaviourScoreToast = useCallback(
    async (interventionData: Intervention) => {
      const oldScore =
        interventionData.modal_meta.other_meta?.old_bs_score || 0;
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
        } else if (
          interventionData.subtype === 'UNIDIRECTIONAL_SWIPE_DETECTED'
        ) {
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
                    interventionData.modal_meta?.other_meta
                      ?.highlighted_words ?? [],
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
          } else if (
            interventionData.subtype === 'FAILED_VERIFICATION_WARNING'
          ) {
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
    },
    [client, openBehaviourScore, showNudgeShortcutIntervention, updateScore]
  );*/

  const shortcutDropOoffOffer = useCallback(
    async (interventionData: Intervention) => {
      const other_meta = interventionData.modal_meta.other_meta;
      if (
        availableItems &&
        availableItems?.itemsAllocated.shortcutProfile > 0
      ) {
        processNextIntervention();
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
    },
    [availableItems, processNextIntervention]
  );

  const handleNextIntervention = useCallback(
    async (interventionData: Intervention | LocalIntervention) => {
      console.log('====>>> interventionData', JSON.stringify(interventionData));
      if ('is_local' in interventionData && interventionData.is_local) {
        switch (interventionData.type) {
          case 'ADD_FREE_COMPLIMENT_CARD':
            {
              // client.setQueryData(
              //   QueryKeyGenerator.Intervention(),
              //   (data: InterventionQueryData) => {
              //     return {
              //       ...data,
              //       showFreeComplimentCard: true,
              //     };
              //   }
              // );
            }
            break;
          case 'SHOW_CHAT_INTERVENTION':
            {
              client.setQueryData(
                QueryKeyGenerator.Intervention(),
                (data: InterventionQueryData) => {
                  return {
                    ...data,
                    showChatIntervention: true,
                  };
                }
              );
            }
            break;
          case 'SHOW_NOTIFICATION_INTERVENTION':
            {
              client.setQueryData(
                QueryKeyGenerator.Intervention(),
                (data: InterventionQueryData) => {
                  return {
                    ...data,
                    showNotificationIntervention: true,
                  };
                }
              );
            }
            break;
          case 'SHOW_EMAIL_SECURITY_INTERVENTION':
            {
              client.setQueryData(
                QueryKeyGenerator.Intervention(),
                (data: InterventionQueryData) => {
                  return {
                    ...data,
                    showEmailSecurityIntervention: true,
                  };
                }
              );
            }
            break;
          case 'SHOW_EMAIL_NOTIFICATION_INTERVENTION':
            {
              client.setQueryData(
                QueryKeyGenerator.Intervention(),
                (data: InterventionQueryData) => {
                  return {
                    ...data,
                    showEmailNotificationPrompt: true,
                  };
                }
              );
            }
            break;
          case 'SHOW_EDIT_PROFILE_INTERVENTION':
            {
              client.setQueryData(
                QueryKeyGenerator.Intervention(),
                (data: InterventionQueryData) => {
                  return {
                    ...data,
                    showEditProfileIntervention: true,
                  };
                }
              );
            }
            break;
          case 'SHOW_RATING_REFERRAL_PROMPT':
            {
              client.setQueryData(
                QueryKeyGenerator.Intervention(),
                (data: InterventionQueryData) => {
                  return {
                    ...data,
                    showRatingReferralPrompt: true,
                  };
                }
              );
            }
            break;
          case 'SHOW_PAUSE_MODE_INTERVENTION':
            {
              client.setQueryData(
                QueryKeyGenerator.Intervention(),
                (data: InterventionQueryData) => {
                  return {
                    ...data,
                    showPauseModeIntervention: true,
                  };
                }
              );
            }
            break;
          default:
            break;
        }
        consumeCurrentIntervention();
        return;
      } else if (
        interventionData &&
        typeof interventionData === 'object' &&
        'intervention_id' in interventionData &&
        'type' in interventionData &&
        'subtype' in interventionData
      ) {
        if (interventionData.type === 'AI_COMPANION') {
          const itemsAvailable =
            interventionData.modal_meta.other_meta?.seconds_available || 0;

          if (itemsAvailable) {
            queryClient.setQueryData(
              QueryKeyGenerator.AvailableItems(),
              (prev: AvailableItems) => {
                return {
                  ...prev,
                  itemsAvailable: {
                    ...prev.itemsAvailable,
                    aiCallSecond: itemsAvailable,
                  },
                };
              }
            );
          }
          consumeCurrentIntervention();
        } else if (interventionData.type === 'TRAVEL_PASS_EXPIRY') {
          // Check ref for synchronous state check
          if (showCurrentLocationModalRef.current) {
            return;
          }
          await refetch();
          interventionRef.current = interventionData;
          setShowTravelPassIntro(true);
          showTravelPassIntroRef.current = true;
          consumeCurrentIntervention();
          queryClient.setQueryData(
            QueryKeyGenerator.AvailableItems(),
            (prev: AvailableItems) => {
              return {
                ...prev,
                itemsExpireAt: {
                  ...prev.itemsExpireAt,
                  travelPass: undefined,
                },
              };
            }
          );
          logMatchLocationEvent(
            EventEnum.TravelPassExpirationPopup,
            'Appeared'
          );
        } else if (interventionData.type === 'TRAVEL_PASS_LOCATION_CHANGE') {
          await refetch();
          await new Promise((resolve) => setTimeout(resolve, 1000));
          logMatchLocationEvent(EventEnum.SameMatchLocationModal, 'Appeared');
          // Check ref for synchronous state check
          if (showCurrentLocationModalRef.current) {
            return;
          }

          interventionRef.current = interventionData;
          setShowTravelPassIntro(true);
          showTravelPassIntroRef.current = true;
          consumeCurrentIntervention();
        }
        if (interventionData.type === 'BLIND_DATE_SURVEY') {
          if (interventionData.subtype === 'MEME_CARD') {
            const bucket = 'blind_date_survey_card';
            const freeCompCard: MemeSwipeableItem = {
              id: -109,
              hasAudio: false,
              meta: '',
              score: 0,
              type: 'image',
              tags: [],
              bucket: bucket,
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
                if (oldData.list.some((item) => item.bucket === bucket)) {
                  return oldData;
                }
                const updatedList = oldData.list.filter(
                  (item) => item.bucket !== bucket
                );
                return {
                  ...oldData,
                  list: [freeCompCard, ...updatedList],
                };
              }
            );
            consumeCurrentIntervention();
            processNextIntervention();
          }
        }
        if (interventionData.type === 'CHATROOM_CREATED') {
          const chatInterventionList = [] as Intervention[];
          chatInterventionList.push(interventionData);
          consumeCurrentIntervention();
          while (peekIntervention()?.type === 'CHATROOM_CREATED') {
            const interventionId = peekIntervention()?.intervention_id;
            consumeIntervention(interventionId as string);
            chatInterventionList.push(dequeueIntervention() as Intervention);
          }
          handleChatroomIntervention({
            interventionList: chatInterventionList,
          });
        }
        if (interventionData.type === 'CITY_REFERRAL') {
          if (interventionData.subtype === 'JOIN') {
            cityReferral.current =
              interventionData.modal_meta?.other_meta?.city || '';
            referralSheetRef.current?.present();
            consumeCurrentIntervention();
          }
        }
        if (interventionData.type === 'REFERRAL') {
          const { api_type, fetch_api } = interventionData.api_fetch_meta;
          switch (interventionData.subtype) {
            case 'REFERRER_USERS_JOINED':
              fetchApiFromIntervention({ api_type, fetch_api });
              setIsReferralModalVisible((prev) => ({
                ...prev,
                body: interventionData.modal_meta.body_1,
                body2: interventionData.modal_meta.body_2,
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
            case 'POKE':
              setTimeout(() => {
                fetchApiFromIntervention({ api_type, fetch_api });
              }, 2000);
              setReferrelRewardsData({
                body: interventionData.modal_meta.body_1,
                item_type: interventionData.subtype as ItemType,
                showModal: interventionData.modal_meta.show_modal,
                title: interventionData.modal_meta.title,
                body2: interventionData.modal_meta.body_2 ?? undefined,
                identifier: interventionData.identifier,
              });
              AnalyticsManager.logEvent({
                eventType: EventEnum.InviteFriendsPopup,
                eventName: 'Appeared',
                properties: {
                  event: 'Reward Granted',
                  identifier: interventionData.identifier,
                  interventionData: interventionData,
                },
              });
              break;
            default:
              break;
          }
          consumeCurrentIntervention();
        }
        if (interventionData.type === 'ADJUST_EVENTS') {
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
                AnalyticsManager.sendAppEventToAdjust(
                  AdjustEventTokenEnum.Purchase,
                  {
                    revenue: interventionData.modal_meta.other_meta?.price ?? 0,
                  }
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
              AnalyticsManager.sendAppEventToAdjust(
                AdjustEventTokenEnum.Purchase,
                {
                  revenue: interventionData.modal_meta.other_meta?.price ?? 0,
                }
              );
              AnalyticsManager.registerAdsEvent(
                `repeated_purchase_${user?.gender.toLowerCase()}`
              );
              facebookMutate({
                eventName: 'Purchase',
                revenue: interventionData.modal_meta.other_meta?.price,
              });
              facebookMutate({
                eventName: `Repeated Purchase - ${user?.gender}`,
              });
              break;
            }
          }
          consumeCurrentIntervention();
          processNextIntervention();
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
                      interventionData.modal_meta.other_meta?.media_url ?? '',
                  },
                  title: interventionData.modal_meta.title,
                },
              },
            });
          }
          consumeCurrentIntervention();
          processNextIntervention();
        } else if (interventionData.type === 'PROFILE_BOOST') {
          if (interventionData.subtype === 'PROFILE_BOOST_ENDED') {
            client.setQueryData(QueryKeyGenerator.ProfileBoost(), (prev) => {
              if (!prev) {
                return {
                  matches:
                    interventionData.modal_meta.other_meta?.successful_matches,
                  profileBoostEndTs: 0,
                  boostReachText:
                    interventionData.modal_meta.other_meta?.boost_reach_text,
                };
              }
              return {
                ...prev,
                matches:
                  interventionData.modal_meta.other_meta?.successful_matches,
                boostReachText:
                  interventionData.modal_meta.other_meta?.boost_reach_text,
              };
            });
            setShowProfileBoostEndedModal(true);
            consumeCurrentIntervention();
          }
        }
        if (
          interventionData.type === 'INVITE' &&
          interventionData.subtype === 'SUGGESTION_CREATED'
        ) {
          client.fetchQuery(QueryKeyGenerator.ContactSuggestions());
          consumeCurrentIntervention();
          processNextIntervention();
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
              source: insightData?.source,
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
          consumeCurrentIntervention();
          processNextIntervention();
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
          consumeCurrentIntervention();
          processNextIntervention();
        } else if (interventionData.type === 'FIRST_INSTALL') {
          AnalyticsManager.registerAdsEvent('first_install');
          facebookMutate({ eventName: 'first_install' });
          AnalyticsManager.registerAppsflyerEventForAttribution(
            'first_install'
          );
          consumeCurrentIntervention();
          processNextIntervention();
        } else if (interventionData.type === 'AD_OPTIMISATION') {
          snapchatMutate({
            eventName: 'PURCHASE',
          });
          facebookMutate({ eventName: interventionData.subtype });
          AnalyticsManager.registerAdsEvent(interventionData.subtype);
          AnalyticsManager.registerAppsflyerEventForAttribution(
            interventionData.subtype
          );
          consumeCurrentIntervention();
          processNextIntervention();
        } else if (interventionData.type === 'SHORTCUT_MATCH') {
          shortcutActivity(interventionData.subtype === 'CREATED');
          consumeCurrentIntervention();
          processNextIntervention();
          //TODO: Handle Next
          // } else if (interventionData.type === 'U1_AI_SEARCH') {
          //   if (interventionData.subtype === 'SHOW_MEME_CARD_NUDGE') {
          //     handleGlobalAiSearchMemecard();
          //     consumeCurrentIntervention();
          //     processNextIntervention();
          //   }
        } else if (interventionData.type == 'PROFILE_UPDATE_MEME_CARD') {
          if (interventionData.subtype === 'RELIGIOUS_BELIEF') {
            insertRelegionSelectionCard();
            consumeCurrentIntervention();
            processNextIntervention();
          } else if (interventionData.subtype === 'USER_INTERESTS') {
            insertIntrestSelectionCard();
            consumeCurrentIntervention();
            processNextIntervention();
          }
        } else if (interventionData.type === 'MATCH_EXHAUSTED') {
          addExpandMatchFilterCard();
          consumeCurrentIntervention();
          processNextIntervention();
        } else if (interventionData.type === 'EDIT_PROFILE') {
          if (interventionData.subtype === 'PROFILE_COMPLETION_MEME_SWIPES') {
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
          consumeCurrentIntervention();
        } else if (
          interventionData.type === 'ENGAGEMENT' &&
          interventionData.subtype === 'FREE_COMPLIMENT'
        ) {
          const expireTime =
            interventionData.modal_meta?.other_meta?.expiry_time ?? 0;
          onFreeComplimentAdd(expireTime);
          consumeCurrentIntervention();
          processNextIntervention();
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
          consumeCurrentIntervention();
        } else if (
          interventionData.type === 'PRODUCTS_API_V2' &&
          interventionData.subtype === 'REFETCH_ALL'
        ) {
          refetchAllProducts();
          consumeCurrentIntervention();
          processNextIntervention();
        } else if (
          interventionData.type == 'INSIGHTS' &&
          interventionData.subtype == 'NEW_MATCHMAKER_GENERATED'
        ) {
          client.invalidateQueries({
            queryKey: QueryKeyGenerator.MemeInsightsData(),
          });
          consumeCurrentIntervention();
          processNextIntervention();
        } else if (
          interventionData.type === 'RENEWAL_OFFER' &&
          interventionData.subtype === 'TRIGGER'
        ) {
          const validity_type =
            interventionData.modal_meta?.other_meta?.validity_type;
          renewalOfferIntevation({ validity_type });
          consumeCurrentIntervention();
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
          consumeCurrentIntervention();
        } else if (
          interventionData.type === 'SINGLES_DAY_OFFER' &&
          interventionData.subtype === 'TRIGGERED'
        ) {
          client.setQueryData(
            QueryKeyGenerator.Intervention(),
            (data: InterventionQueryData) => {
              return {
                ...data,
                showSinglesDayOffer: true,
              };
            }
          );
          consumeCurrentIntervention();
          // } else if (interventionData.type === 'USER_BEHAVIOUR') {
          //   showBehaviourScoreToast(interventionData);
          //   consumeCurrentIntervention();
        } else if (interventionData.type === 'PREMIUM_NUDGE') {
          showPremiumNudge(interventionData);
          consumeCurrentIntervention();
        } else if (
          interventionData.type === 'DROP_OFF_OFFER' &&
          interventionData.subtype === 'SHORTCUT_PROFILE'
        ) {
          shortcutDropOoffOffer(interventionData);
          consumeCurrentIntervention();
        } else if (interventionData.type === 'DROP_OFF_OFFER') {
          showDropoffOfferTrigger(interventionData, 'normal');
          consumeCurrentIntervention();
        } else if (interventionData.type === 'D10_DROP_OFF_OFFER') {
          showDropoffOfferTrigger(interventionData, 'd10');
          consumeCurrentIntervention();
        } else if (
          interventionData.type === 'BOOST_1_DAY_OFFER' &&
          interventionData.subtype === 'DAY_10_ACTIVITY'
        ) {
          showDayOfferModal(interventionData);
          consumeCurrentIntervention();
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
          consumeCurrentIntervention();
        } else if (
          interventionData.type === 'RATING_PROMPT' &&
          interventionData.subtype === 'RATING_PROMPT'
        ) {
          client.setQueryData(
            QueryKeyGenerator.Intervention(),
            (data: InterventionQueryData) => {
              return {
                ...data,
                showRatingReviewIntervention: true,
              };
            }
          );
          consumeCurrentIntervention();
        } else if (
          interventionData.type === 'SUBSCRIPTION_CANCELLED' &&
          interventionData.subtype === 'CANCELLED'
        ) {
          refetchAvailableItems();
          consumeCurrentIntervention();
          processNextIntervention();
        } else if (
          interventionData.type === 'SUBSCRIPTION_EXPIRED' &&
          interventionData.subtype === 'EXPIRED'
        ) {
          refetchAvailableItems();
          consumeCurrentIntervention();
          processNextIntervention();
        } else if (
          interventionData.type === 'MATCHMAKER' &&
          interventionData.subtype === 'DAY2_INTRO'
        ) {
          client.setQueryData(
            QueryKeyGenerator.Intervention(),
            (data: InterventionQueryData) => {
              return {
                ...data,
                showMatchMakerD2Intro: true,
              };
            }
          );
          consumeCurrentIntervention();
        } else if (
          interventionData.type === 'PEOPLE_FINDER' &&
          interventionData.subtype === 'DAY2_INTRO'
        ) {
          client.setQueryData(
            QueryKeyGenerator.Intervention(),
            (data: InterventionQueryData) => {
              return {
                ...data,
                showPeopleFinderD2Intro: true,
              };
            }
          );
          consumeCurrentIntervention();
        } else if (
          interventionData.type === 'ORACLE' &&
          interventionData.subtype === 'CURATED_REFRESH'
        ) {
          client.invalidateQueries({
            queryKey: QueryKeyGenerator.OracleCuratedForYou(),
          });
          primitiveStorage.set(MetaInfoStorageKeys.ShowCuratingProfiles, false);
          consumeCurrentIntervention();
          processNextIntervention();
        } else if (
          interventionData.type === 'ORACLE' &&
          interventionData.subtype === 'SHOW_INTRO_OLD_USERS'
        ) {
          const type = interventionData.modal_meta.other_meta?.interview_type;
          const interviewType: 'about_me' | 'ideal_match' =
            type === 'ideal_match' ? 'ideal_match' : 'about_me';
          client.setQueryData(
            QueryKeyGenerator.Intervention(),
            (data: InterventionQueryData) => {
              return {
                ...data,
                showOracleIntro: {
                  showIntervention: true,
                  interviewType: interviewType,
                },
              };
            }
          );
          consumeCurrentIntervention();
        } else {
          consumeCurrentIntervention();
          processNextIntervention();
        }
      }
    },
    [
      showPremiumNudge,
      consumeCurrentIntervention,
      client,
      refetch,
      logMatchLocationEvent,
      processNextIntervention,
      peekIntervention,
      handleChatroomIntervention,
      consumeIntervention,
      dequeueIntervention,
      fetchApiFromIntervention,
      chatroomCreatedData.showModal,
      user?.gender,
      facebookMutate,
      navigation,
      refetchInsights,
      snapchatMutate,
      shortcutActivity,
      // handleGlobalAiSearchMemecard,
      insertRelegionSelectionCard,
      insertIntrestSelectionCard,
      addExpandMatchFilterCard,
      onFreeComplimentAdd,
      refetchAllProducts,
      renewalOfferIntevation,
      // showBehaviourScoreToast,
      shortcutDropOoffOffer,
      showDropoffOfferTrigger,
      showDayOfferModal,
      refetchAvailableItems,
    ]
  );

  useEffect(() => {
    const isExemptScreen = BLOCKER_EXEMPT_SCREENS.includes(
      currentRouteRef.current
    );
    if (user?.shouldForceVerify && !isExemptScreen) {
      setShowForceVerifyModal(true);
    }

    if (user?.verificationState === 'VERIFIED') {
      setShowForceVerifyModal(false);
      if (
        user.poseChallengeLog.url &&
        user.poseChallengeLog.url.length > 0 &&
        !asyncStorage.getItem(StorageKeys.CachedReferenceImagePath)
      ) {
        RNFetchBlob.config({
          fileCache: true,
          appendExt: 'png',
        })
          .fetch('GET', user.poseChallengeLog.url)
          .then(async (res) => {
            const result = await manipulateAsync(res.path(), [], {
              format: SaveFormat.JPEG,
            });
            asyncStorage.setItem(
              StorageKeys.CachedReferenceImagePath,
              result.uri
            );
          });
      }
    }
  }, [
    user?.poseChallengeLog.url,
    user?.shouldForceVerify,
    user?.verificationState,
  ]);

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
    console.log('hasUploadedPhoto', hasUploadedPhoto);
    if (hasUploadedPhoto) {
      setShowHiddenProfileBlocker(false);
    }
  }, [
    user?.verificationState,
    user?.humanFaceReviewState,
    user?.shouldForceVerify,
    hasUploadedPhoto,
    config,
  ]);

  useEffect(() => {
    getGenieChatroomsCountAndSendAnalytics(user?.userId);
  }, [user?.userId]);
  useEffect(() => {
    if (currentIntervention) handleNextIntervention(currentIntervention);
  }, [currentIntervention, handleNextIntervention]);

  useEffect(() => {
    if (showMissingPhotoBlocker) {
      setShowHiddenProfileBlocker(true);
    }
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
  }, [
    showForceVerifyModal,
    isBlockerModalVisible,
    client,
    showMissingPhotoBlocker,
  ]);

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
      if (getShouldShowLGBTVerification() && !showLGBTForceVerificationModal) {
        setShowLGBTForceVerificationModal(true);
        muteVideoPlay();
      }
    },
    [
      isBlockerModalVisible,
      muteVideoPlay,
      showForceVerifyModal,
      showLGBTForceVerificationModal,
      getShouldShowLGBTVerification,
    ]
  );

  const handleStateCase = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (routes: any, profile?: UserProfile) => {
      const currentRoute = routes[routes.length - 1];
      const nestedScreenName =
        currentRoute.params?.screen ||
        currentRoute.state?.routes?.[currentRoute.state?.index ?? 0]?.name;

      currentRouteRef.current = currentRoute.name;
      if (
        currentRoute.name === 'ChatMessages' &&
        nestedScreenName === 'CsAdminMessages'
      ) {
        setIsBlockerModalVisible(false);
        return;
      }

      if (BLOCKER_EXEMPT_SCREENS.includes(currentRoute.name)) {
        setShowHiddenProfileBlocker(false);
        setShowForceVerifyModal(false);
        setIsBlockerModalVisible(false);
        setShowLGBTForceVerificationModal(false);
        return;
      }

      if (currentRoute.name === 'MatchSuggestion') {
        setShowHiddenProfileBlocker(false);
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

      if (getShouldShowLGBTVerification()) {
        if (!showLGBTForceVerificationModal) {
          setShowLGBTForceVerificationModal(true);
          muteVideoPlay();
        }
        return;
      }

      if (showMissingPhotoBlocker) {
        setShowHiddenProfileBlocker(true);
        return;
      }

      setIsBlockerModalVisible(false);
    },
    [
      isBlockerModalVisible,
      muteVideoPlay,
      showForceVerifyModal,
      showMissingPhotoBlocker,
      showLGBTForceVerificationModal,
      getShouldShowLGBTVerification,
    ]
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
    showLGBTForceVerificationModal,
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

  // const { normalChats } = useFetchMatchTypeChats({});
  // console.log(normalChats);

  useEffect(() => {
    const snapshot = firestore()
      .collection('user-profiles')
      .doc(`${user?.userId ?? 0}`);

    const unsubscribe = snapshot.onSnapshot((doc) => {
      if (!doc) return;
      if (!doc.exists()) return;
      const data = doc.data();
      if (!data || !user) return;

      for (const keyVal in data) {
        const dataValue = data[keyVal];
        const keyName = camalize(keyVal);

        if (keyVal === 'show_missing_photo_blocker') {
          setShowMissingPhotoBlocker(dataValue);
        } else if (keyVal === 'communities_joined') {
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
                'verificationState',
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
                  setShowVerificationSuccessModal(true);
                  // Toast.show({
                  //   type: 'customToast',
                  //   text1:
                  //     'Verification successful. A badge will be added to your profile!',

                  //   props: {
                  //     imageSource: require('@images/profile-verification-screen/verified-icon.webp'),
                  //   },
                  // });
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

  const onNotMetDismissed = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.WemetIfYouMeet,
    //   eventName: 'Dismissed Prompt',
    //   properties: {
    //     chatroomId: weMetChatroomData?.chatroomId,
    //   },
    // });
  };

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
  const realm = useRealm();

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
  const [referrelRewardsData, setReferrelRewardsData] = useState<{
    title: string;
    showModal: boolean;
    item_type: ItemType;
    body: string;
    body2?: string;
    identifier?: string;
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

  // const [showSchmoozedYouIntroduction, setShowSchmoozedYouIntroduction] =
  //   useState(false);

  const { mutate: notificationMutate } = useNotificationReadMutation();

  const { refetch: refetchAvailableCommunities, data: availableCommunities } =
    useAvailableCommunitiesQuery({ enabled: false });

  useEffect(() => {
    if (user?.userId ?? 0 > 0) {
      AnalyticsManager.registerUserProperties({ user_id: user?.userId ?? 0 });
      AnalyticsManager.setInviteLink(user?.obfuscatedReferrerId ?? '');
    }
  }, [user?.obfuscatedReferrerId, user?.userId]);

  useEffect(() => {
    DeviceInfo.isEmulator().then((isEmulator) => {
      if (isEmulator) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.AppInfo,
          eventName: 'Emulator Detected',
        });
      }
    });

    const timeout = setTimeout(() => {
      ContactsManager.syncContactsIfChanged(authToken ?? '');
    }, 1000 * 60);
    return () => clearTimeout(timeout);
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

  //Free compliment expiry logic
  const { data: configData } = useFetchInitData({});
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
                // setShowSchmoozedYouIntroduction(true);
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
          setReferrelRewardsData({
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

  // const handleFreeComplimentNotifKilledMode = useCallback(() => {
  //   addIntervention({
  //     type: 'ADD_FREE_COMPLIMENT_CARD',
  //     is_local: true,
  //   } as LocalIntervention);
  // }, [addIntervention]);

  const todayDateString = new Date().toISOString().split('T')[0];
  const handleFreeComplimentNotifTap = useCallback(() => {
    const shownDate =
      configData?.userAppConfig?.freeComplimentCardShownDate ?? '';
    const shownCount =
      configData?.userAppConfig?.freeComplimentCardShownCount ?? 0;
    const maxCount = configData?.freeComplimentScreenMaxView ?? 0;
    if (shownDate !== todayDateString && maxCount > shownCount) {
      const bucket = 'free_compliment_card';
      const freeCompCard: MemeSwipeableItem = {
        id: -110,
        hasAudio: false,
        meta: '',
        score: 0,
        type: 'image',
        tags: [],
        bucket: bucket,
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
          if (oldData.list.some((item) => item.bucket === bucket)) {
            return oldData;
          }
          const updatedList = oldData.list.filter(
            (item) => item.bucket !== bucket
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

  const handleChatRouting = useCallback(
    async (data, checkForOpenChatroom) => {
      const chatRoomId = data['chatroomId'];
      if (data['campaign_code'] === 'match_expiry_timer') {
        const chatroomData =
          chatroomsData?.find((room) => room.chatRoomId === chatRoomId) || null;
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
    [chatroomsData, navigation]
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
            addIntervention({
              type: 'SHOW_CHAT_INTERVENTION',
              is_local: true,
            } as LocalIntervention);
            break;
          case 'NOTIFICATION':
            addIntervention({
              type: 'SHOW_NOTIFICATION_INTERVENTION',
              is_local: true,
            } as LocalIntervention);
            break;
          case 'SECURE_ACCOUNT_EMAIL':
            addIntervention({
              type: 'SHOW_EMAIL_SECURITY_INTERVENTION',
              is_local: true,
            } as LocalIntervention);

            break;
          case 'EMAIL_NOTIFICATION':
            addIntervention({
              type: 'SHOW_EMAIL_NOTIFICATION_INTERVENTION',
              is_local: true,
            } as LocalIntervention);
            break;
          case 'PROFILE_EDIT':
            addIntervention({
              type: 'SHOW_EDIT_PROFILE_INTERVENTION',
              is_local: true,
            } as LocalIntervention);
            break;
        }
      } else if (message.data['type']) {
        const type = message.data['type'];
        switch (type) {
          case 'purchased-items-refetch':
            handlePurchaseItemsRefetch(message);
            break;
          case 'curated_screen':
            refetchOracleCuratedForYou();
            break;
          case 'schmoozed-you-match': {
            const userId = message.data['other_user_id'] as string;
            await handleSYRefetch(userId);
            break;
          }
          case 'database-reset-messages':
            realm.deleteAll();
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
                availableCommunities?.data?.length === 0 &&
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
      addIntervention,
      availableCommunities?.data?.length,
      client,
      handlePurchaseItemsRefetch,
      handleSYRefetch,
      navigation,
      notificationMutate,
      realm,
      refetch,
      refetchOracleCuratedForYou,
      refetchAvailableCommunities,
    ]
  );

  const { mutate: purchaseDropOffTrigger } =
    usePurchaseDropOffTriggerMutation();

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
            // handleFreeComplimentNotifKilledMode();
            break;
          case 'curated_screen':
            navigation.navigate('Home', {
              screen: 'Meet',
              params: { source: 'notification' },
            });
            break;
          case 'purchase-dropoff-trigger': {
            const productName = message.data['product-name'] as
              | 'shortcut_profile'
              | 'superlike'
              | 'compliment'
              | 'two_x_memes'
              | 'poke';
            purchaseDropOffTrigger(productName);
            break;
          }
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
          case 'refetch-available-communities':
            refetchAvailableCommunities();
            break;
          case 'schmoozed-you-match':
            navigateToSchmoozedYouMatches();
            break;
          case 'poke-views':
            refetchPokeProfiles();
            navigateToSchmoozedYouMatches();
            break;
          default:
            navigationCheckedforSchmoozedYou.current = true;
        }
      }
    },
    [
      handleChatRouting,
      handleCommunityChatRouting,
      // handleFreeComplimentNotifKilledMode,
      handlePurchaseItemsRefetch,
      handleSupportChatRouting,
      navigateToSchmoozedYouMatches,
      navigation,
      notificationMutate,
      refetchAvailableCommunities,
      refetchPokeProfiles,
      purchaseDropOffTrigger,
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
          case 'purchase-dropoff-trigger': {
            const productName = message.data['product-name'] as
              | 'shortcut_profile'
              | 'superlike'
              | 'compliment'
              | 'two_x_memes'
              | 'poke';
            purchaseDropOffTrigger(productName);
            break;
          }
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
          case 'curated_screen':
            refetchOracleCuratedForYou();
            navigation.navigate('Home', {
              screen: 'Meet',
              params: { source: 'notification' },
            });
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
                  availableCommunities?.data?.length === 0 &&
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
      availableCommunities?.data?.length,
      checkForSchmoozedYouMatches,
      handleChatRouting,
      handleCommunityChatRouting,
      handleFreeComplimentNotifTap,
      handlePurchaseItemsRefetch,
      handleSYRefetch,
      handleSupportChatRouting,
      navigateToSchmoozedYouMatches,
      navigation,
      refetchOracleCuratedForYou,
      notificationMutate,
      purchaseDropOffTrigger,
      refetch,
      refetchAvailableCommunities,
      refetchPokeProfiles,
    ]
  );

  const realmCallback = useCallback(
    (collection) => {
      const chatrooms = collection.map(
        (m) => JSON.parse(m.chatroom as string) as ChatRoom
      ) as ChatRoom[];
      let isMatchUnread = false;
      let isFriendUnread = false;
      let isArchiveUnread = false;
      let isBooUnread = false;

      for (const chatroom of chatrooms) {
        const lastMessageDetails = chatroom.lastMessageDetails;
        const users = chatroom.userList;
        const archivedList = chatroom.archived;
        const chatroomUser = users.find(
          (chatroomUser) => chatroomUser.userId === user?.userId
        );
        const lastReadTime = chatroomUser?.lastReadTime ?? 0;

        const createdAt = chatroom?.createdOn ?? 0;
        const expireAfter = chatroom?.expireAfter;
        const expiryAt = expireAfter ?? createdAt + constants.MS_IN_TWO_DAYS;
        const msLeft = expiryAt - Date.now();

        if (chatroom.isDeleted || lastMessageDetails?.type === 'memeDrop')
          continue;

        if (
          ((!!lastMessageDetails &&
            lastMessageDetails.createdAt > lastReadTime &&
            lastMessageDetails.senderId !== user?.userId) ||
            lastReadTime === 0) &&
          !chatroom.isClosed &&
          chatroom.invisibleToUserIds?.length === 0 &&
          msLeft > 0
        ) {
          if (archivedList?.includes(user?.userId ?? 0)) {
            isArchiveUnread = true;
          } else if (chatroom.type === 'FRIEND') {
            isFriendUnread = true;
          } else {
            if (lastMessageDetails?.senderId === 18868) {
              isBooUnread = true;
            } else {
              isMatchUnread = true;
            }
          }
        }
      }
      client.setQueryData(QueryKeyGenerator.ChatUnreadData(), () => {
        return {
          isArchiveUnread,
          isFriendUnread,
          isMatchUnread,
          isBooUnread,
        };
      });
    },
    [client, user?.userId]
  );

  useEffect(() => {
    const messageObject = realm.objects('Chatroom');
    const chatrooms = messageObject.map(
      (m) => JSON.parse(m.chatroom as string) as ChatRoom
    );

    let isMatchUnread = false;
    let isFriendUnread = false;
    let isArchiveUnread = false;
    let isBooUnread = false;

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
          if (lastMessageDetails?.senderId === 18868) {
            isBooUnread = true;
          } else {
            isMatchUnread = true;
          }
        }
      }
    }
    client.setQueryData(QueryKeyGenerator.ChatUnreadData(), () => {
      return {
        isArchiveUnread,
        isFriendUnread,
        isMatchUnread,
        isBooUnread,
      };
    });
    messageObject.addListener(realmCallback);
    return () => {
      messageObject.removeListener(realmCallback);
    };
  }, [client, realm, realmCallback, user?.userId]);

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

  useEffect(() => {
    checkForSchmoozedYouMatches(true);
  }, [checkForSchmoozedYouMatches]);

  const handlePendingPurchases = useCallback(async () => {
    if (Platform.OS === 'ios') {
      getPendingTransactionsIOS().then(async (purchases) => {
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
    let timeout: ReturnType<typeof setTimeout>;
    const yayPressed = primitiveStorage.getBoolean(
      MetaInfoStorageKeys.YayPressedRecently
    );

    if (config?.appKilledAfterYay && yayPressed) {
      timeout = setTimeout(() => {
        addIntervention({
          type: 'SHOW_RATING_REFERRAL_PROMPT',
          is_local: true,
        } as LocalIntervention);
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
  }, [addIntervention, client, config?.appKilledAfterYay]);
  const { data: forceUpdate } = useForceUpdateQuery();

  const forceUpdateRef = useRef<BottomSheetRef>(null);
  const referralSheetRef = useRef<BottomSheetRef>(null);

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
    if (!authToken) return;
    startAnrWatchdog();
    const listener = messaging().onTokenRefresh((token) => {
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

    return () => {
      stopAnrWatchdog();
      listener();
    };
  }, [authToken]);

  const { mutate } = useSessionStartMutation();

  const appState = useRef(AppState.currentState);

  useEffect(() => {
    primitiveStorage.set(StorageKeys.IsOnboardingComplete, true);
    AnalyticsManager.initializeMixpanel();
    if (user?.userId) {
      AnalyticsManager.registerUserProperties({ user_id: user.userId });
    }
  }, [user?.userId]);

  // Release unobserved query cache and FastImage memory cache when the app
  // moves to background. Reduces the chance of Hermes/libc SIGSEGV crashes
  // on low-memory devices caused by memory pressure during GC.
  const handleMemoryCacheManagement = useCallback(
    (currentState: AppStateStatus, nextState: AppStateStatus) => {
      // Clear unobserved query cache when moving to background
      if (currentState === 'active' && nextState.match(/inactive|background/)) {
        queryClient
          .getQueryCache()
          .getAll()
          .filter((q) => q.getObserversCount() === 0)
          .forEach((q) => queryClient.removeQueries({ queryKey: q.queryKey }));
      }

      // Clear FastImage memory cache once per day when app comes to foreground
      if (currentState.match(/inactive|background/) && nextState === 'active') {
        const now = Date.now();
        const lastCleared =
          primitiveStorage.getNumber(
            MetaInfoStorageKeys.LastImageCacheClearTs
          ) ?? 0;
        if (now - lastCleared > IMAGE_CACHE_CLEAR_INTERVAL) {
          FastImage.clearMemoryCache();
          primitiveStorage.set(MetaInfoStorageKeys.LastImageCacheClearTs, now);
        }
      }
    },
    []
  );

  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      handleMemoryCacheManagement(appState.current, nextAppState);

      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        refetchServerTimestamp();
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
          notifee.cancelDisplayedNotifications();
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
    handleMemoryCacheManagement,
    initMutate,
    mutate,
    notificationChannels?.channelGroups,
    refetchServerTimestamp,
  ]);
  // const timeout = useRef<number | undefined>(undefined);
  useEffect(() => {
    mutate({});

    //TOOD confirm ayush if we need this we already request and sync notification permission on homeScreen
    /*
    NotificationManager.requestPermission().then((status) => {
      if (!authToken) return;
      timeout.current = setTimeout(() => {
        NotificationManager.updatePreferencesOnServer({
          isNotificationEnabled: status === 'GRANTED',
          authToken: authToken ?? '',
        });
      }, 30 * 1000);
    });
    return () => {
      if (timeout.current) clearTimeout(timeout.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    */
  }, [mutate]);

  // Event listener for CurrentLocationModal
  useEffect(() => {
    EventRegister.addEventListener(
      'SHOW_MATCH_LOACATION_CHANGED',
      (data?: { message?: string; matchCity?: string }) => {
        // Don't show CurrentLocationModal if TravelPassIntro is already showing (using ref for synchronous check)
        if (showTravelPassIntroRef.current) {
          return;
        }
        setLocationData(data);
        setShowCurrentLocationModal(true);
        showCurrentLocationModalRef.current = true;
      }
    );
    return () => {
      EventRegister.removeEventListener('SHOW_MATCH_LOACATION_CHANGED');
    };
  }, []);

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
          const isPremiumTier =
            groupType === 'SUBSCRIPTION' ||
            groupType === 'SUBSCRIPTION_PLUS' ||
            groupType === 'SUBSCRIPTION_VIP';
          if (isPremiumTier) {
            navigation.navigate('Monetization', {
              screen: 'PremiumTiers',
              params: { groupType, source: 'Notification Click' },
            });
          } else {
            navigation.navigate('Monetization', {
              screen: 'Pricing',
              params: {
                groupType,
                isSwipeable: true,
              },
            });
          }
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

  const onErrorModalClose = (groupType, flow: 'NORMAL' | 'OFFER') => {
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
  };

  const onChatroomCreatedModalDismiss = () => {
    isMultipleChatrooms.current = false;
    chatroomModalVisibleRef.current = false;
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
  };

  // const onPressSchmoozeTab = () => {
  //   setShowSchmoozedYouIntroduction(false);
  //   Toast.hide();
  //   navigateToSchmoozedYouMatches();
  // };

  const onCloseInviteCrushModal = () => {
    setInviteCrushData((prev) => {
      return {
        ...prev,
        showModal: false,
      };
    });
  };

  const onPressSelectVibe = () => {
    setShowResetModal(false);
    navigation.navigate('Preferences', {
      preference: PreferenceTypes.MEME_PREFERENCE,
    });
  };

  const onPressDismissExternalModal = () => {
    setExternalChatroomData((prev) => {
      return {
        ...prev,
        modalMeta: {
          ...prev.modalMeta,
          showModal: false,
        },
      };
    });
  };
  const routeToProfileVerification = useCallback(() => {
    setShowLGBTForceVerificationModal(false);
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName:
        user?.verificationState === 'REJECTED'
          ? 'Retry Verification Button'
          : 'Verify Profile Button',
      properties: {
        onboarding_mode: user?.flowName,
        profile_completion_percentage: user?.profileCompletionPercentage,
      },
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { isFromForceVerification: true },
    });
    // navigation.navigate('ProfileVerification', {
    //   screen: 'VerificationTodos',
    // });
  }, [
    navigation,
    user?.flowName,
    user?.profileCompletionPercentage,
    user?.verificationState,
  ]);

  const screens = useMemo(
    () =>
      screenConfig.map(({ name, component, options }) => (
        <PostOnboardingFlowStack.Screen
          key={name}
          component={component}
          name={name}
          options={({ route }) => {
            if (route.name !== 'MatchSuggestion') return options;
            return {
              ...options,
              animation: route.params?.animation ?? 'slide_from_bottom',
            };
          }}
        />
      )),
    []
  );

  // Behaviour score intervention logic start
  /*const sendEvent = (event: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.BSTrigger,
      eventName: event,
    });
  };*/

  const onPokeThemNow = () => {
    processNextIntervention();
    setReferrelRewardsData({
      ...referrelRewardsData,
      showModal: false,
    });
    navigation.navigate('Home', { screen: 'SchmoozedYou' });
  };
  // Initialize chatrooms_v2 listener (singleton pattern ensures only one listener)
  useChatRoomsV2Listener();
  return (
    // <BehaviorScoreToastProvider>
    <BottomSheetProvider>
      <PostOnboardingFlowStack.Navigator
        initialRouteName={'Home'}
        screenOptions={navigatorOptions}
      >
        {screens}
      </PostOnboardingFlowStack.Navigator>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={referrelRewardsData.showModal}
      >
        <ReferrelRewardsModal
          body={referrelRewardsData.body2}
          identifier={referrelRewardsData.identifier}
          subtitle={referrelRewardsData.body}
          title={referrelRewardsData.title}
          onPokeThemNow={onPokeThemNow}
          onClose={() => {
            processNextIntervention();
            setReferrelRewardsData({
              ...referrelRewardsData,
              showModal: false,
            });
          }}
        />
      </Modal>
      <PaymentErrorModal
        ref={errorModalRef}
        errorMessage={paymentErrorData.body}
        isModalVisible={paymentErrorData.showModal}
        label="Retry"
        onShow={() => errorModalRef.current?.play()}
        onClose={() =>
          onErrorModalClose(paymentErrorData.item_type, paymentErrorData.flow)
        }
      />
      <Modal
        statusBarTranslucent
        transparent
        visible={isReferralModalVisible.showModal}
      >
        <ReferredModal
          body1={isReferralModalVisible.body}
          body2={isReferralModalVisible.body2 || ''}
          title={isReferralModalVisible.title}
          onClose={() => {
            setIsReferralModalVisible((prev) => ({
              ...prev,
              showModal: false,
            }));
            processNextIntervention();
          }}
          onInviteFriends={async () => {
            if (isReferralModalVisible.showModal) {
              setIsReferralModalVisible((prev) => ({
                ...prev,
                showModal: false,
              }));
              await new Promise((resolve) => setTimeout(resolve, 1000));
            }
            referralSheetRef.current?.present();
          }}
        />
      </Modal>
      <BottomSheet
        ref={referralSheetRef}
        paddingBottom={0}
        onDismiss={processNextIntervention}
      >
        <ReferralBottomSheet
          city={cityReferral.current}
          source="Profile Landing Page"
        />
      </BottomSheet>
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
            processNextIntervention();
          }}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={externalChatroomData.modalMeta.showModal}
      >
        <ExternalModal
          data={externalChatroomData.modalMeta}
          onDismiss={() => {
            onPressDismissExternalModal();
          }}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={oneDayOfferModalVisible}
      >
        <OneDayOffer
          screenDetails={dayOfferData}
          source="Profile Landing Page"
          onPaymentSuccess={(type, label, didBuyAnything) => {
            setOneDayOfferModalVisible(false);
            processNextIntervention();
            if (didBuyAnything) {
              if (type === 'BOOST_PROFILE_1_DAY') {
                navigation.navigate('UserProfile', {
                  screen: 'UserProfileOverview',
                  params: {
                    showBoostPurchaseSuccess: true,
                  },
                });
              }
            }
          }}
          onTapClose={() => {
            setOneDayOfferModalVisible(false);
            processNextIntervention();
          }}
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
          onTapClose={() => {
            setPurchaseDropoffModalVisible(false);
            processNextIntervention();
          }}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={inviteCrushData.showModal}
      >
        <InviteCrushModal
          data={inviteCrushData}
          onClose={() => {
            onCloseInviteCrushModal();
          }}
        />
      </Modal>
      {/* <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showSchmoozedYouIntroduction}
      >
        <SchmoozedYouIntroduction
          onClose={() => setShowSchmoozedYouIntroduction(false)}
          onPressSchmoozeTab={() => {
            onPressSchmoozeTab();
          }}
        />
      </Modal> */}
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showResetModal}
      >
        <ResetCompleteIntervention
          onPressSelectVibe={() => {
            onPressSelectVibe();
          }}
        />
      </Modal>
      <BottomSheet
        ref={forceUpdateRef}
        autoClose={false}
        enableDismissOnClose={false}
        enableHandlePanningGesture={false}
        enablePanDownToClose={false}
        pressBehaviour={
          remoteConfig().getBoolean('isForceUpdateEnabled') ? 'none' : undefined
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
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showLGBTForceVerificationModal}
      >
        <LGBTForceVerificationModal
          navigateToProfileEdit={routeToProfileVerification}
          onDismiss={() => setShowLGBTForceVerificationModal(false)}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showVerificationSuccessModal}
      >
        <ProfileVerificationSuccessModal
          isLGBT={user?.gender === 'Non-Binary'}
          onClose={() => setShowVerificationSuccessModal(false)}
          onPreviewProfile={() => {
            setShowVerificationSuccessModal(false);
            navigation.navigate('UserProfile', {
              screen: 'UserProfileEdit',
              params: { openSelfProfile: true },
            });
          }}
        />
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
                params: { isFromForceVerification: true },
              });
            }}
          />
        </AnimatedView>
      ) : null}
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isBlockerModalVisible}
      >
        <View style={{ flex: 1 }}>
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
              navigation.navigate('UserProfile', {
                screen: 'UserProfileEdit',
                params: { incognitoStatus: false },
              });
            }}
          />
        </View>
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showTravelPassIntro}
      >
        <TravelPassExpiredModal
          intervention={interventionRef.current}
          onClose={() => {
            setShowTravelPassIntro(false);
            showTravelPassIntroRef.current = false;
            processNextIntervention();
          }}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showCurrentLocationModal}
      >
        <CurrentLocationModal
          locationData={locationData}
          onDismiss={() => {
            processNextIntervention();
            setShowCurrentLocationModal(false);
            showCurrentLocationModalRef.current = false;
          }}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showHiddenProfileBlocker}
      >
        <HiddenProfileBlocker />
      </Modal>
    </BottomSheetProvider>
    // </BehaviorScoreToastProvider>
  );
};

export default PostOnboardingFlow;
