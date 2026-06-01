import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
import {
  AppState,
  AppStateStatus,
  Dimensions,
  Keyboard,
  Modal,
  Pressable,
  View,
  DeviceEventEmitter,
} from 'react-native';
import {
  BackWithShaftIcon,
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ClockIcon,
  CrossIcon,
  OutlinedText,
  PrimaryButton,
  ScreenFrame,
  Show,
  StyledText,
  UndoIcon,
} from '@components';
import type {
  Gender,
  InitData,
  Interest,
  MatchReaction,
  PurchasableGroupTypes,
  PurchaseFlowSourceName,
} from '@types';
import {
  InterventionQueryData,
  LocalComplimentData,
  LocalIntervention,
  PendingMatchQueryData,
  ShortcutProfilesQueryData,
  TimeTrackerQueryData,
  useAiProfileFeatureStatus,
  useBlockUserMutation,
  useFetchAvailableItems,
  useFetchInitData,
  useFetchSingleFlowProducts,
  useInitDataMutation,
  useInterventionQueue,
  useLocalComplimentData,
  useMatchFeedbackNudge,
  useMemeSwipeEditProfileHandler,
  usePendingMatches,
  useReactToMatchMutation,
  useSendPoke,
  useUndoProfileQuery,
  useUserDetailsQuery,
  useViewProfileMutation,
  useWidgetEventsMutation,
} from '@hooks';
import type { MatchWidget, Props } from './types';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import React, {
  JSX,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import ReportProfileSheets, {
  ReportFnProps,
  ReportSheetRef,
} from '@navigation/flows/Common/BottomSheet/ReportProfileSheets';
import { StackActions, useFocusEffect } from '@react-navigation/native';
import { borderRadii, colors, dimensions } from '@foundation';
import { isMatchRecNudgeShown, setMatchRecNudgeShown } from './types';

import { AiComplimentNudgeSheet } from '../../components/profile/PendingMatchCard/components';
import DismissPokeModal from '../Home/screens/SchmoozedYouMatches/components/PokeSection/DismissPokeModal/DismissPokeModal';
import { EVENT_NAME } from '@api/utils';
import { EventRegister } from 'react-native-event-listeners';
import FastImage from '@d11/react-native-fast-image';
import { MatchProfile } from '@api/v3/matches/types';
import { PendingMatchCard } from '../../components';
import { PendingMatchRef } from '../../components/profile/PendingMatchCard/types';
import PokeTimerInfo from '../Home/screens/SchmoozedYouMatches/components/PokeSection/PokeTimerInfo/PokeTimerInfo';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { QueryKeyGenerator } from '@utils';
import {
  SearchBottomTab,
  SearchWithSparkleIcon,
} from '@components/oasis/Icon/Search/SearchIcon';
import { SessionLevelInfo } from '../UserProfile/screens/UserProfileOverview/types';
import { ShortcutNudgeModal } from './components';
import { ShortcutNudgeModalInfo } from '../Home/screens/Shortcut/types';
import { ToPokeProfilesQueryData } from '@hooks/poke/useToPokeProfiles';
import Toast from 'react-native-toast-message';
import { TooltipUndoTips } from '../Home/screens/SchmoozedYouMatches/components';
import { TwoXMemeMatchQueryData } from '@hooks/matchData/useTwoXMemePendingMatches';
import { UndoProfileQueryData } from '@hooks/matchData/useUndoProfileQuery';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import { getPronoun } from '@utils/utility';
import remoteConfig from '@react-native-firebase/remote-config';
import styles from './styles';
import { ulid } from 'ulid';
import useGlobalAiSearchEvents from '@hooks/useGlobalAiSearchEvents';
import { useGlobalAISearch } from '@hooks';
import { useMatchRecEligibleNudgeTrigger } from '../../utils';
import { useQueryClient } from '@providers';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MeetIconStatic from '../Home/components/MeetIcon/MeetIconStatic';

const BACKGROUND = [colors.background.tidalGreen, colors.background.tidalGreen];
const TIME_SPENT_THRESHOLD = 20000; // 20 seconds

const PopularProfileModal = lazy(() =>
  import('./components').then((module) => ({
    default: module.PopularProfileModal,
  }))
);
const FreeComplimentModal = lazy(() =>
  import('./components').then((module) => ({
    default: module.FreeComplimentModal,
  }))
);
const Get2xprofilesModal = lazy(() =>
  import('./components').then((module) => ({
    default: module.Get2xprofilesModal,
  }))
);

const UgcProfileSheet = lazy(() =>
  import('./components').then((module) => ({ default: module.UgcProfileSheet }))
);
const VerifiedBottomSheet = lazy(() =>
  import('./components').then((module) => ({
    default: module.VerifiedBottomSheet,
  }))
);
const SchmoozedYouSheet = lazy(() =>
  import('./components').then((module) => ({
    default: module.SchmoozedYouSheet,
  }))
);

const SchmoozedYouWithAIProfileModal = lazy(() =>
  import('./components').then((module) => ({
    default: module.SchmoozedYouWithAIProfileModal,
  }))
);

const SchmoozedYouWithBoostModal = lazy(() =>
  import('./components').then((module) => ({
    default: module.SchmoozedYouWithBoostModal,
  }))
);
const ComplimentNudgeSheet = lazy(() =>
  import('./components').then((module) => ({
    default: module.ComplimentNudgeSheet,
  }))
);

const MatchSuccessModal = lazy(() =>
  import('../ReactToMatch/components').then((module) => ({
    default: module.MatchSuccessModal,
  }))
);
const IsTheOneModal = lazy(() =>
  import('./components').then((module) => ({
    default: module.IsTheOneModal,
  }))
);
const IncreaseYourChanceModal = lazy(() =>
  import('./components').then((module) => ({
    default: module.IncreaseYourChanceModal,
  }))
);

const COLOR = '#093B5D';
const UndoYourSnoozeModal = lazy(() =>
  import('./components').then((module) => ({
    default: module.UndoYourSnoozeModal,
  }))
);

const MatchSuggestionsScreen = ({ navigation, route }: Props) => {
  // this hook is just called here just to prepare the initial empty compliment data
  useLocalComplimentData();
  const { mutate: sendPokeMutation } = useSendPoke({
    onSuccess: () => {
      schmoozedYouRef.current?.present();
    },
  });

  useEffect(() => {
    primitiveStorage.set(
      MetaInfoStorageKeys.MatchSessionId,
      ulid(Date.now()).toString()
    );
  }, []);

  const { width, height } = Dimensions.get('screen');
  const snapPercent = ((width + 44 + 65) * 100) / height;
  const [isDismissPokeModalOpen, setIsDismissPokeModalOpen] = useState(false);
  const { data: superLikeCount = -1 } = useFetchAvailableItems({
    select: (data) => data.itemsAvailable.superlike,
  });

  const { data: complimentCount = -1 } = useFetchAvailableItems({
    select: (data) => data.itemsAvailable.compliment,
  });
  const { data: boostCount = -1 } = useFetchAvailableItems({
    select: (data) => data.itemsAvailable.boostProfile,
  });

  const { data: userDetails } = useUserDetailsQuery({});
  const { addIntervention } = useInterventionQueue();
  const { mutate: viewProfileMutate } = useViewProfileMutation({});
  const [totalTime, setTotalTime] = useState(0);
  const { top } = useSafeAreaInsets();

  useFocusEffect(
    useCallback(() => {
      const prevData =
        primitiveStorage.getString(MetaInfoStorageKeys.SessionTimeInfo) ?? '{}';
      const prevDataObj: TimeTrackerQueryData = JSON.parse(prevData);
      const prevTime = prevDataObj.totalTime;
      setTotalTime(prevTime ?? 0);
    }, [setTotalTime])
  );
  const { data } = usePendingMatches({
    select: (data) => ({
      matchList:
        route.params.type === 'pending'
          ? data.pendingMatchList
          : data.schmoozedYouList,
      matchWidget: data.matchWidget,
    }),
    notifyOnChangeProps: ['data'],
  });
  const matchList = useMemo(() => data?.matchList ?? [], [data]);
  const widgetState: MatchWidget | undefined = useMemo(
    () => data?.matchWidget,
    [data]
  );

  const { data: initData } = useFetchInitData();
  const config = initData?.userAppConfig;

  const { data: isOffersFlowEnabled } = useFetchInitData({
    select: (data) => data.isOffersFlowEnabled,
  });

  const { data: localComplimentMeta } = useLocalComplimentData({
    select: (data) => data.meta,
  });

  const initMutation = useInitDataMutation({
    onSuccess: () => {
      primitiveStorage.set(MetaInfoStorageKeys.ShowMatchRecInterventions, true);
    },
  });
  const { canShowMemeSwipeEditProfile } = useMemeSwipeEditProfileHandler();
  const shortcutProfile = route.params.userProfile;
  const globalAisearchProfile = route.params.globalSearchSelectedProfile;
  const isFromGlobalSearch = globalAisearchProfile !== undefined;
  const screenType = route.params.screenType || '';
  const flowName =
    screenType === 'U1_ORACLE_CURATED_PENDING' ||
    screenType === 'U1_ORACLE_CURATED_REVEAL'
      ? 'match_maker'
      : null;
  const profileId = route.params.exhaustionProfileId;
  const undoProfile = route.params.undoProfile;

  const matchProfileData = useMemo(() => {
    if (matchList.length > 0) {
      return matchList[0];
    }
    return null;
  }, [matchList]);

  useEffect(() => {
    if (
      shortcutProfile === undefined &&
      undoProfile === undefined &&
      profileId === undefined &&
      !isFromGlobalSearch &&
      matchList.length > 0 &&
      route.params.type === 'pending'
    ) {
      primitiveStorage.set(
        MetaInfoStorageKeys.MatchRecData,
        JSON.stringify(matchList)
      );
      primitiveStorage.set(MetaInfoStorageKeys.MatchRecTimestamp, Date.now());
    }
  }, [
    isFromGlobalSearch,
    matchList,
    profileId,
    route.params.type,
    shortcutProfile,
    undoProfile,
  ]);

  const ugcRef = useRef<BottomSheetRef>(null);
  const schmoozedYouRef = useRef<BottomSheetRef>(null);
  const schmoozedYouWithBoostRef = useRef<BottomSheetRef>(null);
  const schmoozedYouWithAIProfileRef = useRef<BottomSheetRef>(null);
  const successMatchRef = useRef<BottomSheetRef>(null);
  const verifiedRef = useRef<BottomSheetRef>(null);
  const reportProfileRef = useRef<ReportSheetRef>(null);
  const queryClient = useQueryClient();
  const pengingMatchRef = useRef<PendingMatchRef>(null);
  const complimentNudgeRef = useRef<BottomModalRef>(null);
  const onDismissUndoInfo = useCallback(() => {
    setIsUndoInfoModalVisible(false);
  }, []);
  const [isUndoInfoModalVisible, setIsUndoInfoModalVisible] = useState(false);

  const allowBackActionRef = useRef<boolean>(false);

  const [localMatchData, setLocalMatchData] = useState<MatchProfile>();
  const [nudgePrompted, setNudgePrompted] = useState(false);

  const [isPopularModalVisible, setIsPopularModalVisible] = useState(false);

  const [totalBackgroundTime, setTotalBackgroundTime] = useState(0);

  const selfProfilePhoto = useMemo(() => {
    if (!localMatchData) return '';
    return localMatchData.otherUserProfile.userMedia[0]?.photoUrl;
  }, [localMatchData]);

  //2X Meme Profile logic
  const pokeProfile = route.params.pokeProfile;
  const userType = remoteConfig().getString('ai_compliment_variant') || 'A';

  const onPaymentSuccess = useCallback(
    (
      type: PurchasableGroupTypes | '',
      label: string,
      didBuyAnything: boolean
    ) => {
      if (didBuyAnything) {
        queryClient.setQueryData(QueryKeyGenerator.SwipeableMemes(), null);
        queryClient.invalidateQueries({
          queryKey: QueryKeyGenerator.SwipeableMemes(),
        });
      }
    },
    [queryClient]
  );

  const [isGet2xModalVisible, setIsGet2xModalVisible] = useState(false);
  const { data: twoxProfileDays = -1 } = useFetchAvailableItems({
    select: (data) => data.itemsAvailable.twoXMemes,
  });
  const { data: availableItems } = useFetchAvailableItems();
  const [shortcutProfileIndex, setShortcutProfileIndex] = useState<
    number | null
  >(null);

  const show2XBlocker = useMemo(() => {
    return twoxProfileDays <= 0 && profileId !== undefined;
  }, [profileId, twoxProfileDays]);

  const shouldBoostNudge = useMemo(() => {
    if (boostCount > 0) return false;
    return localMatchData?.boostNudgeMeta?.shouldNudge ?? false;
  }, [boostCount, localMatchData?.boostNudgeMeta?.shouldNudge]);

  const [twoXMemeProfile, setTwoXMemeProfile] = useState<MatchProfile>();
  useEffect(() => {
    const twoXMemePendingMatchs =
      queryClient.getQueryData<TwoXMemeMatchQueryData>(
        QueryKeyGenerator.TwoXMemePendingMatches()
      );
    const matchList = twoXMemePendingMatchs?.pendingMatchList ?? [];
    if (profileId) {
      const selectedProfile = matchList.find((user) => {
        return user?.otherUserProfile?.userId === profileId;
      });
      if (selectedProfile) setTwoXMemeProfile(selectedProfile);
    }
  }, [navigation, profileId, queryClient, route.params.exhaustionProfileId]);

  const onDismissGetTwoXProfilesModal = useCallback(() => {
    setIsGet2xModalVisible(false);
  }, []);

  const undoFrom = route.params.undoFrom;
  const onTapHeaderClose = useCallback(() => {
    allowBackActionRef.current = true;
    navigation.goBack();
  }, [navigation]);

  const totalUndosLeft = availableItems?.itemsAvailable.undoSnooze ?? 0;
  const undoInfo = useUndoProfileQuery({});
  const latestUndoProfile = undoInfo?.shortcut;
  const undoVariant = undoInfo?.userVariant;
  const { getCommonProperties } = useGlobalAiSearchEvents();
  const { removeReactedProfileFromCache } = useGlobalAISearch({
    query: '',
    enabled: false,
  });
  const onTapClose = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Close Button',
      properties: {
        is_snoozed_profile: !!undoProfile,
        undo_balance: totalUndosLeft,
        undo_button_state: undoProfile
          ? 'NA'
          : latestUndoProfile
          ? 'enabled'
          : 'disabled',
        screen: 'MatchRec Screen',
        undo_ab_exp_variant: undoVariant,
        is_revealed_profile: isFromGlobalSearch,
        ...getCommonProperties(),
        ...(route.params.props ?? {}),
        ai_search_type: isFromGlobalSearch ? 'GLOBAL_SEARCH' : '',
        ...(flowName ? { flow: flowName } : {}),
      },
    });
    allowBackActionRef.current = true;
    navigation.goBack();
  }, [
    flowName,
    getCommonProperties,
    isFromGlobalSearch,
    latestUndoProfile,
    navigation,
    totalUndosLeft,
    undoProfile,
    undoVariant,
    route.params.props,
  ]);

  const common2xProfileEventProperties = useMemo(() => {
    const profileData =
      localMatchData?.otherUserProfile ?? twoXMemeProfile?.otherUserProfile;
    if (!profileData) return {};
    return {
      myUserId: userDetails?.userId ?? -1,
      myGender: userDetails?.gender ?? '',
      otherUserId: profileData.userId ?? -1,
      otherUserGender: profileData?.gender ?? '',
      profile_completion: profileData.profileCompletionPercentage,
      profile_verified: profileData.isProfileVerified,
      photo_count: profileData.userMedia?.length ?? 0,
      prompt_count: profileData.bioPromptResponses?.length ?? 0,
      profile_likeness: profileData.likeabilityPercentage ?? 0,
      reactions_on_profile: profileData.matchActionOnUserCount ?? 0,
      is_popular_profile:
        profileData?.popularProfileMeta?.isPopularProfile ?? false,
      popular_profile_nudge_shown: nudgePrompted,
      has_compliment_balance: complimentCount > 0,
      has_supervibe_balance: superLikeCount > 0,
      ...(route.params.props ?? {}),
      ...(flowName ? { flow: flowName } : {}),
    };
  }, [
    flowName,
    complimentCount,
    localMatchData?.otherUserProfile,
    twoXMemeProfile?.otherUserProfile,
    nudgePrompted,
    superLikeCount,
    userDetails?.gender,
    userDetails?.userId,
    route.params.props,
  ]);

  const log2xProfileEvent = useCallback(
    (eventName: string, properties?: Record<string, unknown>) => {
      const time_spent =
        screenStartTimeRef.current > 0
          ? Math.floor(
              Math.max(
                Date.now() - screenStartTimeRef.current - totalBackgroundTime,
                0
              ) / 1000
            )
          : 0;
      AnalyticsManager.logEvent({
        eventType: EventEnum.Get2xProfilesV2,
        eventName: eventName,
        properties: {
          ...common2xProfileEventProperties,
          ...(properties ?? {}),
          time_spent,
        },
      });
    },
    [common2xProfileEventProperties, totalBackgroundTime]
  );

  const onOpen2xModal = useCallback(() => {
    log2xProfileEvent('Paywall BS Opened');
  }, [log2xProfileEvent]);
  const [action, setAction] = useState<MatchReaction | ''>('');
  const actionOnU2 = useRef<string>('');
  const onPressGetTwoXProfiles = useCallback(() => {
    log2xProfileEvent('Clicked Buy CTA on Paywall BS');
    setIsGet2xModalVisible(false);
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'TWO_X_MEMES',
        isSwipeable: false,
        onSuccess: onPaymentSuccess,
        source: `Memes Exhaustion | ${'U1 Profile' + alternateSource.current}`,
        otherUserId: localMatchData?.otherUserProfile.userId,
      },
    });
    alternateSource.current = '';
  }, [
    localMatchData?.otherUserProfile.userId,
    log2xProfileEvent,
    navigation,
    onPaymentSuccess,
  ]);
  //

  const [isFreeComModalVisible, setIsFreeComModalVisible] = useState(false);
  const isPopularOrFreeModalShown = useRef(false);
  const { data: initConfig } = useFetchInitData();

  const isFreeComplimentAvailable = useMemo(() => {
    return initConfig?.userAppConfig?.isFreeComplimentAvailable ?? false;
  }, [initConfig?.userAppConfig?.isFreeComplimentAvailable]);

  const screenStartTimeRef = useRef<number>(0);

  useFocusEffect(
    useCallback(() => {
      if (!screenStartTimeRef.current) screenStartTimeRef.current = Date.now();
    }, [])
  );

  const appState = useRef(AppState.currentState);
  const backgroundStartTime = useRef<number | null>(null);
  const { mutate: widgetEventsMutations } = useWidgetEventsMutation({});
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (
        appState.current.match(/active|inactive/) &&
        nextAppState === 'background'
      ) {
        backgroundStartTime.current = Date.now();
        if (isNormalMatchRecRef.current) {
          widgetEventsMutations({
            eventName: EVENT_NAME.PROFILE_RECOMMENDATION_DROPOFF,
          });
        }
      }
      if (
        appState.current === 'background' &&
        nextAppState.match(/active|inactive/)
      ) {
        if (backgroundStartTime.current) {
          const timeSpent = Date.now() - backgroundStartTime.current;
          setTotalBackgroundTime((prev) => prev + timeSpent);
          backgroundStartTime.current = null;
        }
      }
      appState.current = nextAppState;
    };
    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange
    );
    return () => {
      subscription.remove();
    };
  }, [totalBackgroundTime, widgetEventsMutations]);

  const getNextShortcutProfile = useCallback(() => {
    if (!shortcutProfile) return null;
    const profilesList = queryClient.getQueryData<ShortcutProfilesQueryData>(
      QueryKeyGenerator.ShortcutPendingMatches()
    );
    const filterList = getDedupedPendingMatches(profilesList);
    if (filterList.length === 0) return null;

    const shortcutUserId = shortcutProfile?.otherUserProfile?.userId;
    const liveIndex = filterList.findIndex(
      (p) => p.otherUserProfile.userId === shortcutUserId
    );

    let nextIndex: number = 0;
    if (liveIndex >= 0) {
      nextIndex = liveIndex + 1;
    } else if (shortcutProfileIndex !== null) {
      nextIndex = shortcutProfileIndex;
    }
    if (nextIndex >= filterList.length) {
      nextIndex = 0;
    }
    const nextMatch = filterList[nextIndex];
    const isSameProfile =
      nextMatch?.otherUserProfile?.userId === shortcutUserId;
    if (!nextMatch || isSameProfile) {
      return null;
    }
    return { nextMatch, nextIndex };
  }, [queryClient, shortcutProfile, shortcutProfileIndex]);

  const shouldNudgeToVerify = useMemo(() => {
    return (
      route.params.type === 'pending' &&
      localMatchData?.otherUserProfile.nudgeToVerify
    );
  }, [localMatchData, route.params.type]);

  const { mutate } = useReactToMatchMutation({
    onError: () => {
      onSetUndoProfile();
    },
    onSuccess: (data) => {
      const undoLeft = data?.itemsAvailable?.undoSnooze ?? 0;
      if (canShowMemeSwipeEditProfile()) {
        queryClient.setQueryData(
          QueryKeyGenerator.Intervention(),
          (data: InterventionQueryData) => {
            return {
              ...data,
              showMemeSwipesEditProfileIntervention: true,
            };
          }
        );
      }
      const matchData =
        action === 'schmooze' || action === 'superlike'
          ? widgetState?.widgetDetails.reactedSchmooze
          : widgetState?.widgetDetails.reactedSnooze;

      queryClient.setQueryData(QueryKeyGenerator.WidgetData(), () => {
        return { ...matchData };
      });

      // check for verification nudges
      if (shouldNudgeToVerify) {
        addIntervention({
          is_local: true,
          type: 'SHOW_VERIFICATION_NUDGE_POST_MATCH_REC',
          intervention_meta: {
            name: localMatchData?.otherUserProfile.firstName ?? '',
            photoUrl:
              localMatchData?.otherUserProfile.userMedia[0]?.photoUrl ?? '',
            showIntervention: true,
          },
        } as LocalIntervention);
      }
      if (undoProfile) {
        if (data?.itemsAllocated?.undoSnooze >= 99999) return;
        setTimeout(() => {
          Toast.show({
            topOffset: top * 2,
            type: 'infoToast',
            props: {
              text1: `${undoLeft} Undo snooze left`,
              bgColor: colors.common.black,
              text1Color: colors.common.white,
              text1Style: {
                fontSize: 10,
              },
            },
          });
        }, 1000);
      }
    },
  });

  const { setMatchFeedbackNudge } = useMatchFeedbackNudge();

  const navigateBack = useCallback(() => {
    if (actionOnU2.current === 'schmooze' && !getNextShortcutProfile()) {
      DeviceEventEmitter.emit('onProfileSchmoozed', {
        flow: flowName || 'profilerec',
        otherUserProfile: localMatchData?.otherUserProfile,
      });
    }
    const stepsToGoBack = route.params.parent === 'match-fue' ? 2 : 1;
    navigation.dispatch(StackActions.pop(stepsToGoBack));
  }, [
    flowName,
    getNextShortcutProfile,
    localMatchData?.otherUserProfile,
    navigation,
    route.params.parent,
  ]);

  const openEditProfile = useCallback(() => {
    navigateBack();
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Fill your profile nudge Clicked',
      properties: {
        onboarding_mode: userDetails?.flowName,
        ...(route.params.props ?? {}),
        ...(flowName ? { flow: flowName } : {}),
      },
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: {
        addPhoto: true,
      },
    });
  }, [
    navigateBack,
    navigation,
    userDetails?.flowName,
    flowName,
    route.params.props,
  ]);

  const onBoostPaymentSuccess = useCallback(
    (
      type: PurchasableGroupTypes | '',
      label: string,
      didBuyAnything: boolean
    ) => {
      if (didBuyAnything) {
        schmoozedYouWithBoostRef.current?.dismiss();
        setTimeout(() => {
          navigation.replace('UserProfile', {
            screen: 'UserProfileOverview',
            params: {
              showBoostPurchaseSuccess: true,
            },
          });
        }, 300);
      }
    },
    [navigation]
  );

  const { isAiProfileLifetime } = useAiProfileFeatureStatus();
  const isEligibleForAiProfileNudge = useMemo(() => {
    const matchRecIds =
      queryClient.getQueryData<SessionLevelInfo>(
        QueryKeyGenerator.SessionLevelInfo()
      )?.matchRecIds ?? [];
    if (matchRecIds.length < 2) return false;
    if (shouldBoostNudge || isAiProfileLifetime) return false;
    const completion = userDetails?.profileCompletionPercentage ?? 0;
    const totalPhotos = userDetails?.userMedia?.length ?? 0;
    if (totalPhotos > 5 || completion > 80) return false;
    const hasEnoughMedia =
      (localMatchData?.otherUserProfile?.userMedia?.length ?? 0) > 3;
    const hasBioResponses =
      (localMatchData?.otherUserProfile?.bioPromptResponses?.length ?? 0) > 0;
    return hasEnoughMedia && hasBioResponses;
  }, [
    queryClient,
    shouldBoostNudge,
    isAiProfileLifetime,
    userDetails?.profileCompletionPercentage,
    userDetails?.userMedia?.length,
    localMatchData?.otherUserProfile,
  ]);

  const shouldAiProfileNudge = useMemo(() => {
    if (!isEligibleForAiProfileNudge) return false;
    const todayDate = new Date().toISOString().split('T')[0];
    const eventDate = primitiveStorage.getString(
      MetaInfoStorageKeys.AiForProfileMatchrecNudgeDate
    );
    return todayDate !== eventDate;
  }, [isEligibleForAiProfileNudge]);

  const openSchmoozedYouWithAIProfilModal = useCallback(() => {
    schmoozedYouWithAIProfileRef.current?.present();
    const todayDate = new Date().toISOString().split('T')[0];
    primitiveStorage.set(
      MetaInfoStorageKeys.AiForProfileMatchrecNudgeDate,
      todayDate
    );
  }, []);

  const onSuccessAIPlans = useCallback(
    (type: string, label: string, didBuyAnything?: boolean) => {
      if (didBuyAnything) {
        setTimeout(() => {
          navigation.replace('UserProfile', {
            screen: 'UserProfileEdit',
            params: {
              openCompletetionModal: true,
            },
          });
        }, 300);
      }
    },
    [navigation]
  );

  const onPressImproveProfile = useCallback(() => {
    if (isAiProfileLifetime) {
      setTimeout(() => {
        navigation.replace('UserProfile', {
          screen: 'UserProfileEdit',
          params: {
            openCompletetionModal: true,
          },
        });
      }, 300);
    } else {
      navigation.navigate('Monetization', {
        screen: 'AIPlansScreen',
        params: {
          groupType: 'AI_PROFILE_ASSISTANT',
          isSwipeable: false,
          source: 'Matchrec Success Nudge',
          onSuccess: onSuccessAIPlans,
        },
      });
    }
  }, [isAiProfileLifetime, navigation, onSuccessAIPlans]);

  const onPressBoost = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Boost Nudge Clicked',
      properties: {
        type: '2x_memes_activation',
      },
    });
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'BOOST_PROFILE',
        isSwipeable: false,
        onSuccess: onBoostPaymentSuccess,
        source: 'Boost Upsell Nudge',
        otherUserId: localMatchData?.otherUserProfile.userId,
      },
    });
  }, [
    localMatchData?.otherUserProfile.userId,
    navigation,
    onBoostPaymentSuccess,
  ]);

  const { data: products } = useFetchSingleFlowProducts({
    flowName: ProductFlow.ExhaustionFlowSupervibe,
  });
  const hasOffers = useMemo(() => {
    const flowDetails =
      products?.data?.flowDetails?.[ProductFlow.ExhaustionFlowSupervibe] ?? [];
    return flowDetails.length > 0;
  }, [products?.data?.flowDetails]);

  //Shortcut Continuous Flow
  const callNextProfileAction = useRef(false);
  const findShortcutProfileIndex = useCallback(() => {
    if (shortcutProfileIndex !== null) return;
    const profilesList = queryClient.getQueryData<ShortcutProfilesQueryData>(
      QueryKeyGenerator.ShortcutPendingMatches()
    );
    const filterList = getDedupedPendingMatches(profilesList);
    if (filterList.length === 0) return;
    const liveIndex = filterList.findIndex(
      (p) =>
        p.otherUserProfile.userId === shortcutProfile?.otherUserProfile?.userId
    );
    setShortcutProfileIndex(liveIndex >= 0 ? liveIndex : null);
  }, [queryClient, shortcutProfile, shortcutProfileIndex]);

  const navigateToShortcutNextProfile = useCallback(() => {
    if (callNextProfileAction.current) return;
    callNextProfileAction.current = true;
    if (action == 'poke') {
      const queryKey = QueryKeyGenerator.PokeProfiles();
      const data = queryClient.getQueryData<ToPokeProfilesQueryData>(queryKey);
      const filterList = data?.suggestions ?? [];
      const liveIndex = filterList.findIndex(
        (p) =>
          p?.otherUserProfile?.userId ===
          localMatchData?.otherUserProfile?.userId
      );
      const nextProfile = filterList[liveIndex + 1];
      if (nextProfile) {
        navigation.replace('PokeProfile', {
          type: 'pending',
          parent: 'meme-swipe',
          pokeProfile: nextProfile,
        });
      } else {
        navigateBack();
      }
      return;
    }

    const nextData = getNextShortcutProfile();
    if (!nextData) {
      return navigateBack();
    }
    const { nextMatch, nextIndex } = nextData;
    const isSchmooze = nextMatch.matchDetails.otherUserStatus ?? false;
    if (isSchmooze) {
      navigation.replace('ReactToMatch', {
        from: 'shortcut',
        item: nextMatch,
        indexOfMatch: nextIndex,
      });
    } else {
      navigation.replace('ShortcutMatch', {
        type: 'pending',
        parent: 'meme-swipe',
        userProfile: nextMatch,
      });
    }
  }, [
    action,
    localMatchData?.otherUserProfile?.userId,
    navigateBack,
    navigation,
    queryClient,
    getNextShortcutProfile,
  ]);

  const updateInitData = useCallback(() => {
    allowBackActionRef.current = true;
    navigateBack();
    queryClient.setQueryData(QueryKeyGenerator.InitData(), (data: InitData) => {
      if (!data) {
        return;
      }
      return {
        ...data,
        userAppConfig: {
          ...data.userAppConfig,
          showSchmoozedYouIntervention: true,
        },
      };
    });
  }, [navigateBack, queryClient]);

  const refetchShortcuts = useCallback(() => {
    queryClient.invalidateQueries({
      queryKey: QueryKeyGenerator.ShortcutPendingMatches(),
    });
  }, [queryClient]);
  const updateShortcutMatches = useCallback(
    (matchId?: number) => {
      queryClient.setQueryData<ShortcutProfilesQueryData>(
        QueryKeyGenerator.ShortcutPendingMatches(),
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            pages: oldData.pages.map((page) => {
              const filteredPending = page.pendingMatchList.filter(
                (match) => match.otherUserProfile.userId !== matchId
              );
              const removedCount =
                page.pendingMatchList.length - filteredPending.length;
              const restCount = page.pendingMatchesTotalCount - removedCount;
              if (restCount === 0) {
                refetchShortcuts();
              }
              return {
                ...page,
                pendingMatchList: filteredPending,
                pendingMatchesTotalCount: Math.max(0, restCount),
              };
            }),
          };
        }
      );
    },
    [queryClient, refetchShortcuts]
  );

  const { mutateAsync: unmatchMutate } = useBlockUserMutation({
    onMutate: () => {
      if (isFromGlobalSearch && globalAisearchProfile) {
        removeReactedProfileFromCache(
          globalAisearchProfile.otherUserProfile.userId
        );
      }
      onSetUndoProfile();
      Keyboard.dismiss();
      reportProfileRef.current?.dismissAll();
      const matchId = localMatchData?.otherUserProfile.userId;
      queryClient.setQueryData<PendingMatchQueryData>(
        QueryKeyGenerator.PendingMatches(),
        (data) => {
          if (data) {
            const updatedPendingMatchList = data.pendingMatchList.filter(
              (matchData) => {
                return matchData.otherUserProfile.userId !== matchId;
              }
            );

            if (
              updatedPendingMatchList.length !== data.pendingMatchList.length
            ) {
              return {
                ...data,
                pendingMatchList: updatedPendingMatchList,
              };
            }
          }
        }
      );
      if (shortcutProfile) {
        updateShortcutMatches(matchId);
      }
      navigateToPrevScreen();
      return true;
    },
    onSuccess: () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      Toast.show({
        type: 'successToast',
        text1: 'Profile reported',
        text2: 'We will take appropriate actions',
      });
    },
  });

  const shortcutUserVarient =
    remoteConfig().getString('shortcut_quick_action_variant') || 'A';
  const commonMixPanelProperties = useMemo(() => {
    const profileData = localMatchData?.otherUserProfile;
    if (!profileData) return {};
    const myZodiac = userDetails?.sunsign ?? '';
    const u2Zodiac = profileData?.sunsign ?? '';
    const areZodiacsSame =
      myZodiac && u2Zodiac
        ? myZodiac.toLowerCase() === u2Zodiac.toLowerCase()
          ? 'yes'
          : 'no'
        : 'NA';
    return {
      screen: 'MatchRec Screen',
      myUserId: userDetails?.userId ?? -1,
      myGender: userDetails?.gender ?? '',
      otherUserId: profileData.userId ?? -1,
      otherUserGender: profileData?.gender ?? '',
      profile_completion: profileData.profileCompletionPercentage,
      profile_verified: profileData.isProfileVerified,
      photo_count: profileData.userMedia?.length ?? 0,
      prompt_count: profileData.bioPromptResponses?.length ?? 0,
      profile_likeness: profileData.likeabilityPercentage ?? 0,
      reactions_on_profile: profileData.matchActionOnUserCount ?? 0,
      is_popular_profile:
        profileData?.popularProfileMeta?.isPopularProfile ?? false,
      popular_profile_nudge_shown: nudgePrompted,
      from_shortcut: shortcutProfile !== undefined,
      has_compliment_balance: complimentCount > 0,
      has_supervibe_balance: superLikeCount > 0,
      ...(flowName ? { flow: flowName } : {}),
      ...(route.params.props ?? {}),
      //ADD UNDO INFO
      ...(shortcutProfile !== undefined && {
        screen_ab_exp_variant: shortcutUserVarient,
        screen_ab_exp_name: 'shortcut_quick_action_variant',
        screen_ab_platform: 'Firebase',
      }),
      is_snoozed_profile: !!undoProfile,
      ab_exp: 'quick_action_button',
      ab_exp_var: initData?.matchreactionFabVariant ?? 'A',
      undo_balance: totalUndosLeft,
      undo_button_state: undoProfile
        ? 'NA'
        : latestUndoProfile
        ? 'enabled'
        : 'disabled',
      undo_ab_exp_variant: undoVariant,
      user_zodiac: myZodiac || 'not visible',
      other_user_zodiac: u2Zodiac || 'not visible',
      are_zodiacs_same: areZodiacsSame,
    };
  }, [
    initData?.matchreactionFabVariant,
    route.params.props,
    flowName,
    complimentCount,
    localMatchData?.otherUserProfile,
    nudgePrompted,
    shortcutProfile,
    shortcutUserVarient,
    superLikeCount,
    totalUndosLeft,
    latestUndoProfile,
    undoProfile,
    undoVariant,
    userDetails?.sunsign,
    userDetails?.gender,
    userDetails?.userId,
  ]);

  const logEvent = useCallback(
    (
      eventType: EventEnum,
      eventName: string,
      properties?: Record<string, unknown>
    ) => {
      const time_spent =
        screenStartTimeRef.current > 0
          ? Math.floor(
              Math.max(
                Date.now() - screenStartTimeRef.current - totalBackgroundTime,
                0
              ) / 1000
            )
          : 0;
      AnalyticsManager.logEvent({
        eventType: eventType,
        eventName: eventName,
        properties: {
          ai_search_type: isFromGlobalSearch ? 'GLOBAL_SEARCH' : '',
          is_revealed_profile: isFromGlobalSearch,
          ...commonMixPanelProperties,
          ...(properties ?? {}),
          time_spent,
          ...getCommonProperties(),
        },
      });
    },
    [
      commonMixPanelProperties,
      getCommonProperties,
      isFromGlobalSearch,
      totalBackgroundTime,
    ]
  );

  const reportProfile = useCallback(
    (data: ReportFnProps) => {
      logEvent(EventEnum.MatchRecCard, 'Report Profile', {
        ...data,
        matchType:
          route.params.type === 'pending' ? 'match_rec' : 'u1_match_rec',
      });
      primitiveStorage.delete(MetaInfoStorageKeys.MatchRecData);
      primitiveStorage.delete(MetaInfoStorageKeys.MatchRecTimestamp);
      unmatchMutate({
        userId: localMatchData?.otherUserProfile.userId ?? -1,
        isReport: data.isReport ?? true,
        reportedFromFlow: screenType
          ? screenType.toLowerCase()
          : shortcutProfile
          ? 'shortcut_match'
          : 'match',
        reportReason: data.l1Reason,
        reportSubReason: data.l2Reason,
        reportReasonMoreText: data.otherReason,
        isVerified: localMatchData?.otherUserProfile.isProfileVerified ?? false,
      });
    },
    [
      localMatchData?.otherUserProfile.isProfileVerified,
      localMatchData?.otherUserProfile.userId,
      logEvent,
      route.params.type,
      screenType,
      shortcutProfile,
      unmatchMutate,
    ]
  );
  const onReportPress = () => reportProfileRef.current?.openL1Sheet();

  const openPopularModal = useCallback(
    (opened_by_user: boolean) => {
      setNudgePrompted(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      logEvent(
        EventEnum.PopularProfile,
        isFreeComplimentAvailable
          ? 'Appeared with Free Compliment'
          : 'Appeared',
        { opened_by_user }
      );
      isPopularOrFreeModalShown.current = true;
      setIsPopularModalVisible(true);
    },
    [isFreeComplimentAvailable, logEvent]
  );

  const closePopularModal = useCallback(
    () => setIsPopularModalVisible(false),
    []
  );

  //Shortcut Nudge
  const { mutate: initAppConfigMutation } = useInitDataMutation();
  const shortcutNudgeRef = useRef<boolean>(false);

  const todayDateString = new Date().toISOString().split('T')[0];

  const shortcutNudgeDate = useMemo(() => {
    return initConfig?.userAppConfig?.shortcutNudgeModal?.modalShownDate ?? '';
  }, [initConfig?.userAppConfig?.shortcutNudgeModal?.modalShownDate]);

  const shortcutNudgeCount = useMemo(() => {
    return initConfig?.userAppConfig?.shortcutNudgeModal?.modalShownCount ?? 0;
  }, [initConfig?.userAppConfig?.shortcutNudgeModal?.modalShownCount]);

  const isNotHaveCompSupervibe = useMemo(() => {
    return superLikeCount === 0 || complimentCount === 0;
  }, [complimentCount, superLikeCount]);

  const [isShortcutNudgeModalVisible, setIsShortcutNudgeModalVisible] =
    useState(false);

  const closeShortcutModal = () => setIsShortcutNudgeModalVisible(false);
  const checkShortcutNudgeLogic = useCallback(
    (type: MatchReaction) => {
      if (
        (type === 'schmooze' || type === 'snooze') &&
        shortcutProfile !== undefined
      ) {
        ShortcutNudgeModalInfo.hasShownNudge = true;
      }
    },
    [shortcutProfile]
  );

  const onOpenShortcutModal = useCallback(() => {
    if (shortcutNudgeRef.current) return;
    logEvent(EventEnum.Shortcut, 'Impress nudge appear');
    setIsShortcutNudgeModalVisible(true);
    shortcutNudgeRef.current = true;
    initAppConfigMutation({
      shortcutNudgeModal: {
        modalShownCount: shortcutNudgeCount + 1,
        modalShownDate: todayDateString,
      },
    });
  }, [initAppConfigMutation, logEvent, shortcutNudgeCount, todayDateString]);

  const { storeProfileView, isNudgeEligible, markNudgeShown } =
    useMatchRecEligibleNudgeTrigger();
  const hasRunRef = useRef(false);
  useEffect(() => {
    if (hasRunRef.current) return;
    const shouldShowNudge =
      ShortcutNudgeModalInfo.hasShownNudge &&
      shortcutProfile &&
      shortcutNudgeCount < 2 &&
      isNotHaveCompSupervibe &&
      shortcutNudgeDate !== todayDateString;

    if (shouldShowNudge) {
      setMatchRecNudgeShown(true);
      markNudgeShown(
        'SHORTCUT_IMPRESS_NUDGE',
        localMatchData?.otherUserProfile.userId ?? -1
      );
      onOpenShortcutModal();
      hasRunRef.current = true;
    }
  }, [
    isNotHaveCompSupervibe,
    localMatchData?.otherUserProfile.userId,
    markNudgeShown,
    onOpenShortcutModal,
    shortcutNudgeCount,
    shortcutNudgeDate,
    shortcutProfile,
    todayDateString,
  ]);

  const onDismissShortcutModal = useCallback(() => {
    logEvent(EventEnum.Shortcut, 'Impress nudge dismissed');
    closeShortcutModal();
  }, [logEvent]);
  const onSetUndoProfile = useCallback(
    (action?: MatchReaction) => {
      queryClient.setQueryData(
        QueryKeyGenerator.UndoSnoozeProfiles(),
        (oldData: UndoProfileQueryData | undefined) => {
          const profile = action === 'snooze' ? localMatchData : undefined;
          if (shortcutProfile || undoFrom === 'shortcut') {
            return { ...oldData, shortcut: profile };
          } else if (undoFrom === 'global-ai-search') {
            return { ...oldData, aiSearch: profile };
          } else {
            return { ...oldData, pendingMatch: profile };
          }
        }
      );
    },
    [localMatchData, queryClient, shortcutProfile, undoFrom]
  );

  const onPressSendCompliment = useCallback(() => {
    logEvent(EventEnum.Shortcut, 'Impress nudge CTA', {
      action: 'Compliment',
    });
    closeShortcutModal();
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'COMPLIMENT',
        isSwipeable: false,
        onSuccess: onPaymentSuccess,
        source: 'Shortcut Profile',
        otherUserId: localMatchData?.otherUserProfile.userId,
      },
    });
  }, [
    localMatchData?.otherUserProfile.userId,
    logEvent,
    navigation,
    onPaymentSuccess,
  ]);

  const onPressSendSupervibe = useCallback(() => {
    logEvent(EventEnum.Shortcut, 'Impress nudge CTA', {
      action: 'Supervibe',
    });
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'SUPERLIKE',
        isSwipeable: false,
        onSuccess: onPaymentSuccess,
        source: 'Shortcut Profile',
        otherUserId: localMatchData?.otherUserProfile.userId,
      },
    });
    closeShortcutModal();
  }, [
    localMatchData?.otherUserProfile.userId,
    logEvent,
    navigation,
    onPaymentSuccess,
  ]);

  const callSchmoozeEvent = useCallback(() => {
    logEvent(EventEnum.MatchRecCard, 'Schmooze Sent');
  }, [logEvent]);

  const callSupervibeEvent = useCallback(() => {
    logEvent(EventEnum.MatchRecCard, 'Supervibe Sent');
  }, [logEvent]);

  //Free compliment
  const openFreeCompModal = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    logEvent(EventEnum.FreeComplimentNudge, 'Appeared');
    isPopularOrFreeModalShown.current = true;
    setIsFreeComModalVisible(true);
  }, [logEvent]);

  const [increaseYourChanceModal, setIncreaseYourChanceModal] = useState(false);
  const shownIncreaseYourChanceModal = useRef(false);
  const todayDate = new Date().toISOString().split('T')[0];

  const showIncreaseYourChance = useMemo(() => {
    if (undoProfile) return false;
    const raw = primitiveStorage.getString(
      MetaInfoStorageKeys.MatchIncreaseChanceMeta
    );
    let lastShownDate: string | null = null;
    let weekId: string | null = null;
    let weeklyCount = 0;
    if (raw) {
      try {
        const {
          lastShownDate: date,
          weekId: week,
          weeklyCount: count,
        } = JSON.parse(raw) ?? {};
        lastShownDate = typeof date === 'string' ? date : null;
        weekId = typeof week === 'string' ? week : null;
        weeklyCount = typeof count === 'number' && count >= 0 ? count : 0;
      } catch {
        // ignore corrupted JSON and fall back to defaults
      }
    }
    const now = new Date();
    const currentWeekId = `${now.getFullYear()}-${getWeekNumber(now)}`;
    const effectiveWeeklyCount = weekId !== currentWeekId ? 0 : weeklyCount;
    const eligibleForContent = superLikeCount > 0 || complimentCount > 0;
    return (
      lastShownDate !== todayDate &&
      effectiveWeeklyCount < 2 &&
      eligibleForContent
    );
  }, [undoProfile, superLikeCount, complimentCount, todayDate]);

  const saveIncreaseChanceMeta = () => {
    const now = new Date();
    const weekId = `${now.getFullYear()}-${getWeekNumber(now)}`;
    let meta;
    try {
      meta = JSON.parse(
        primitiveStorage.getString(
          MetaInfoStorageKeys.MatchIncreaseChanceMeta
        ) || '{}'
      );
    } catch {
      meta = {};
    }
    const prevWeek = meta?.weekId ?? '';
    const prevCount = meta?.weeklyCount ?? 0;
    const payload = {
      lastShownDate: now.toISOString().split('T')[0],
      weekId,
      weeklyCount: prevWeek === weekId ? prevCount + 1 : 1,
    };
    primitiveStorage.set(
      MetaInfoStorageKeys.MatchIncreaseChanceMeta,
      JSON.stringify(payload)
    );
  };

  const openUndoPurchase = useCallback(() => {
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'UNDO_SNOOZE',
        isSwipeable: false,
        source: undoFrom === 'shortcut' ? 'Shortcut screen' : 'Meme Card',
      },
    });
  }, [navigation, undoFrom]);

  const openIncreaseChanceModal = useCallback(() => {
    if (showIncreaseYourChance) {
      shownIncreaseYourChanceModal.current = true;
      setIncreaseYourChanceModal(true);
      saveIncreaseChanceMeta();
    }
  }, [showIncreaseYourChance]);
  const alternateSource = useRef<string>('');
  const reactToMatch = useCallback(
    async (type: MatchReaction) => {
      alternateSource.current = '';
      if (show2XBlocker) {
        log2xProfileEvent('React button on profile', {
          reaction: type,
        });
        if (type === 'snooze' && route.params.onPressSnooze !== undefined) {
          route.params.onPressSnooze();
          navigation.goBack();
        } else {
          setIsGet2xModalVisible(true);
          return;
        }
      }
      if (undoProfile && totalUndosLeft < 1) {
        openUndoPurchase();
        return;
      }
      if (!config) return;
      if (
        type === 'schmooze' &&
        showIncreaseYourChance &&
        !shownIncreaseYourChanceModal.current
      ) {
        openIncreaseChanceModal();
        return;
      }
      checkShortcutNudgeLogic(type);
      if (config.matchRecCount < 2) {
        initMutation.mutate({
          matchRecCount:
            config.matchRecCount + (config.firstMatchRecShown ? 2 : 1),
        });
      }
      const rawTimeSpent =
        screenStartTimeRef.current > 0
          ? Date.now() - screenStartTimeRef.current
          : 0;
      const timeSpent = Math.max(rawTimeSpent - totalBackgroundTime, 0);
      if (localMatchData) {
        setMatchFeedbackNudge({
          name: localMatchData?.otherUserProfile.firstName ?? '',
          photoUrl:
            localMatchData?.otherUserProfile.userMedia[0]?.photoUrl ?? '',
          userId: localMatchData?.otherUserProfile.userId ?? -1,
          itsSchmooze: type !== 'snooze',
        });
      }
      if (
        localMatchData &&
        !isPopularOrFreeModalShown.current &&
        shortcutProfile === undefined &&
        undoProfile === undefined &&
        type === 'schmooze' &&
        !shownIncreaseYourChanceModal.current
      ) {
        const isPopularEligible =
          !isMatchRecNudgeShown &&
          isNudgeEligible(
            'POPULAR_PROFILE',
            localMatchData?.otherUserProfile.userId ?? -1
          );
        const isFreeCompEligible =
          !isMatchRecNudgeShown &&
          isNudgeEligible(
            'FREE_COMPLIMENT',
            localMatchData?.otherUserProfile.userId ?? -1
          );
        const isPopularProfile =
          localMatchData?.otherUserProfile?.popularProfileMeta
            ?.isPopularProfile ?? false;
        if (isPopularEligible && isPopularProfile && !nudgePrompted) {
          setMatchRecNudgeShown(true);
          markNudgeShown(
            'POPULAR_PROFILE',
            localMatchData?.otherUserProfile.userId ?? -1
          );
          openPopularModal(false);
          return;
        } else if (
          isFreeComplimentAvailable &&
          timeSpent > TIME_SPENT_THRESHOLD &&
          isFreeCompEligible
        ) {
          setMatchRecNudgeShown(true);
          markNudgeShown(
            'FREE_COMPLIMENT',
            localMatchData?.otherUserProfile.userId ?? -1
          );
          openFreeCompModal();
          return;
        }
      }
      primitiveStorage.delete(MetaInfoStorageKeys.MatchRecData);
      setAction(type);
      actionOnU2.current = type;
      if (config && localMatchData) {
        primitiveStorage.set(
          MetaInfoStorageKeys.LatestReactionOnMatchRec,
          type
        );
        if (shortcutProfile === undefined) {
          if (type !== 'snooze') {
            if (route.params.type === 'pending') {
              let matchRecCount =
                primitiveStorage.getNumber(MetaInfoStorageKeys.MatchRecCount) ??
                0;
              primitiveStorage.set(
                MetaInfoStorageKeys.MatchRecCount,
                (matchRecCount ?? 0) + 1
              );
              matchRecCount =
                primitiveStorage.getNumber(MetaInfoStorageKeys.MatchRecCount) ??
                0;
              if (
                matchRecCount > 2 &&
                !(
                  (shouldBoostNudge || shouldAiProfileNudge) &&
                  type === 'schmooze'
                )
              ) {
                setTimeout(() => {
                  updateInitData();
                }, 2500);
              }
              if (shouldBoostNudge && type === 'schmooze') {
                schmoozedYouWithBoostRef.current?.present();
              } else if (shouldAiProfileNudge && type === 'schmooze') {
                openSchmoozedYouWithAIProfilModal();
              } else {
                schmoozedYouRef.current?.present();
              }
            } else {
              successMatchRef.current?.present();
            }
          } else {
            updateInitData();
          }
        } else if (isFromGlobalSearch) {
          // Global search profiles: show success screen and navigate back (like normal profiles)
          if (type !== 'snooze') {
            if (route.params.type === 'pending') {
              schmoozedYouRef.current?.present();
            } else {
              successMatchRef.current?.present();
            }
          } else {
            navigateBack();
          }
        } else {
          // Shortcut profiles: navigate to next profile
          if (type !== 'snooze') {
            findShortcutProfileIndex();
            if (route.params.type === 'pending') {
              schmoozedYouRef.current?.present();
            } else {
              successMatchRef.current?.present();
            }
          } else {
            navigateToShortcutNextProfile();
          }
        }
        const nudgeShown = localComplimentMeta?.nudgeShown;

        if (type === 'schmooze') {
          callSchmoozeEvent();
        } else if (type === 'superlike') {
          callSupervibeEvent();
        }
        onSetUndoProfile(type);
        mutate({
          matchId: localMatchData?.otherUserProfile?.userId ?? -1,
          isVerified:
            localMatchData?.otherUserProfile.isProfileVerified ?? false,
          payload: {
            matchReaction: type,
            screenType: route.params.screenType
              ? route.params.screenType
              : route.params.type === 'pending'
              ? shortcutProfile || undoFrom === 'shortcut'
                ? 'SHORTCUT'
                : 'PENDING_MATCH'
              : 'PENDING_MATCH_SCM_YOU_REC',
            complimentBuyDropOffNudgeMeta: { nudgeShown: nudgeShown ?? false },
            boostNudgeMeta:
              type === 'schmooze' && shouldBoostNudge
                ? { boostNudgeFlag: true }
                : undefined,
            status: type,
            extendedFeature: undoProfile ? 1 : undefined,
            userActions: { isSuperliked: type === 'superlike' },
            nudge_to_verify_meta: shouldNudgeToVerify
              ? {
                  is_nudged: shouldNudgeToVerify,
                }
              : undefined,
            popularProfileNudgeMeta: localMatchData?.otherUserProfile
              .popularProfileMeta.isPopularProfile
              ? {
                  nudgedFor:
                    localMatchData?.otherUserProfile.popularProfileMeta
                      .nudgeFor,
                  nudgePrompted,
                  userAction: nudgePrompted
                    ? type === 'superlike' || type === 'compliment'
                      ? 'REACTED'
                      : 'SKIPPED'
                    : 'NA',
                }
              : undefined,
            screenTimeMs: timeSpent,
          },
        });
      }
    },
    [
      undoFrom,
      totalUndosLeft,
      openUndoPurchase,
      undoProfile,
      onSetUndoProfile,
      show2XBlocker,
      config,
      checkShortcutNudgeLogic,
      totalBackgroundTime,
      localMatchData,
      log2xProfileEvent,
      route.params,
      navigation,
      initMutation,
      setMatchFeedbackNudge,
      isFreeComplimentAvailable,
      openPopularModal,
      openFreeCompModal,
      shortcutProfile,
      localComplimentMeta?.nudgeShown,
      mutate,
      isNudgeEligible,
      markNudgeShown,
      shouldNudgeToVerify,
      nudgePrompted,
      shouldBoostNudge,
      shouldAiProfileNudge,
      updateInitData,
      findShortcutProfileIndex,
      navigateToShortcutNextProfile,
      callSchmoozeEvent,
      callSupervibeEvent,
      openSchmoozedYouWithAIProfilModal,
      showIncreaseYourChance,
      openIncreaseChanceModal,
      isFromGlobalSearch,
      navigateBack,
    ]
  );
  const navigateToCompliment = useCallback(
    (
      from: 'FREE_MODAL' | 'POPULAR_MODAL',
      sourceName: PurchaseFlowSourceName
    ) => {
      if (!config) return;
      if (localMatchData) {
        setTimeout(() => {
          if (undoProfile && totalUndosLeft < 1) {
            navigation.navigate('Monetization', {
              screen: 'Pricing',
              params: {
                groupType: 'UNDO_SNOOZE',
                isSwipeable: false,
                source:
                  undoFrom === 'shortcut' ? 'Shortcut screen' : 'Meme Card',
              },
            });
            return;
          }
          navigation.navigate('Compliment', {
            startTime: Math.max(
              screenStartTimeRef.current - totalBackgroundTime,
              0
            ),
            index: 0,
            section: 'PHOTO_DUMP',
            flow: from === 'FREE_MODAL' ? 'normal' : 'popular-nudge',
            nudgePrompted,
            profileID: profileId,
            userProfile: shortcutProfile,
            undoProfile: undoProfile,
            fromAICompliment: false,
            sourceName,
            undoFrom: undoFrom ?? shortcutProfile ? 'shortcut' : undefined,
            aiSearchProfile: isFromGlobalSearch
              ? globalAisearchProfile
              : undefined,
          });
        }, 100);
      }
    },
    [
      config,
      localMatchData,
      undoProfile,
      totalUndosLeft,
      navigation,
      totalBackgroundTime,
      nudgePrompted,
      profileId,
      shortcutProfile,
      undoFrom,
      isFromGlobalSearch,
      globalAisearchProfile,
    ]
  );
  //Free compliment

  const closeFreeCompModal = useCallback(
    () => setIsFreeComModalVisible(false),
    []
  );

  const onDismissIcreaseChanceModal = useCallback(() => {
    //Event
    setIncreaseYourChanceModal(false);
  }, []);

  const onPressIncreaseChanceSchmooze = useCallback(() => {
    // logEvent(EventEnum.FreeComplimentNudge, 'Clicked Schmooze anyway');
    setIncreaseYourChanceModal(false);
    setTimeout(() => {
      reactToMatch('schmooze');
    }, 100);
  }, [reactToMatch]);

  const onPressIncreaseChanceSend = useCallback(() => {
    //Event
    setIncreaseYourChanceModal(false);
    if (superLikeCount > 0) {
      setTimeout(() => {
        reactToMatch('superlike');
      }, 100);
    } else {
      navigation.navigate('Compliment', {
        startTime: Math.max(
          screenStartTimeRef.current - totalBackgroundTime,
          0
        ),
        index: 0,
        section: 'PHOTO_DUMP',
        flow: 'normal',
        nudgePrompted,
        profileID: profileId,
        userProfile: shortcutProfile,
        undoProfile: undoProfile,
        fromAICompliment: false,
        sourceName:
          shortcutProfile !== undefined ? 'Shortcut Profile' : 'U1 Profile',
        undoFrom: undoFrom ?? shortcutProfile ? 'shortcut' : undefined,
        aiSearchProfile: isFromGlobalSearch ? globalAisearchProfile : undefined,
      });
    }
  }, [
    superLikeCount,
    reactToMatch,
    navigation,
    totalBackgroundTime,
    nudgePrompted,
    profileId,
    shortcutProfile,
    undoProfile,
    undoFrom,
    isFromGlobalSearch,
    globalAisearchProfile,
  ]);

  const onDismissFreeComplimentModal = useCallback(() => {
    logEvent(EventEnum.FreeComplimentNudge, 'Dismissed');
    closeFreeCompModal();
  }, [closeFreeCompModal, logEvent]);

  const onPressSchmoozeAnyway = useCallback(() => {
    logEvent(EventEnum.FreeComplimentNudge, 'Clicked Schmooze anyway');
    closeFreeCompModal();
    setTimeout(() => {
      reactToMatch('schmooze');
    }, 100);
  }, [closeFreeCompModal, logEvent, reactToMatch]);

  const onPressUseFreeCompliment = useCallback(() => {
    logEvent(EventEnum.FreeComplimentNudge, 'Clicked Use Free Compliment');
    closeFreeCompModal();
    navigateToCompliment(
      'FREE_MODAL',
      shortcutProfile !== undefined ? 'Shortcut Profile' : 'U1 Profile'
    );
  }, [closeFreeCompModal, logEvent, navigateToCompliment, shortcutProfile]);

  //Popular profile
  const onDismissPopularProfileModal = useCallback(() => {
    logEvent(EventEnum.PopularProfile, 'Nudge dismissed');
    closePopularModal();
  }, [closePopularModal, logEvent]);

  const onPressCompliment = useCallback(() => {
    logEvent(EventEnum.PopularProfile, 'compliment', {
      has_balance: complimentCount > 0,
    });
    closePopularModal();
    navigateToCompliment(
      'POPULAR_MODAL',
      shortcutProfile !== undefined
        ? 'Shortcut Profile | Popular Nudge'
        : 'U1 Profile | Popular Nudge'
    );
  }, [
    closePopularModal,
    complimentCount,
    logEvent,
    navigateToCompliment,
    shortcutProfile,
  ]);

  const onPressFreeCompliment = useCallback(() => {
    logEvent(EventEnum.PopularProfile, 'Use Free Compliment');
    closePopularModal();
    navigateToCompliment(
      'POPULAR_MODAL',
      shortcutProfile !== undefined
        ? 'Shortcut Profile | Popular Nudge'
        : 'U1 Profile | Popular Nudge'
    );
  }, [closePopularModal, logEvent, navigateToCompliment, shortcutProfile]);

  const onPressSupervibe = useCallback(() => {
    logEvent(EventEnum.PopularProfile, 'superlike', {
      has_balance: superLikeCount > 0,
    });
    closePopularModal();
    if (!config) return;
    if (localMatchData) {
      setTimeout(() => {
        pengingMatchRef.current?.supervibeMatch();
      }, 100);
    }
  }, [closePopularModal, config, localMatchData, logEvent, superLikeCount]);

  const onPressComplimentButton = useCallback(() => {
    if (show2XBlocker) {
      alternateSource.current = ' | compliment';
      setIsGet2xModalVisible(true);
      return;
    }
  }, [show2XBlocker]);

  const onSupervibePress = useCallback(() => {
    if (show2XBlocker) {
      alternateSource.current = ' | supervibe';
      setIsGet2xModalVisible(true);
      return;
    }
  }, [show2XBlocker]);

  const openUgcSheet = useCallback(() => {
    if (localMatchData) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Creator button',
        properties: {
          otherUserId: localMatchData.otherUserProfile.userId,
          screen: 'MatchRec Screen',
          matchType:
            route.params.type === 'pending' ? 'match_rec' : 'u1_match_rec',
          ...(flowName ? { flow: flowName } : {}),
          ...(route.params.props ?? {}),
        },
      });
    }
    ugcRef.current?.present();
  }, [localMatchData, route.params.type, flowName, route.params.props]);

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      allowBackActionRef.current = true;
      navigateBack();
      queryClient.setQueryData(
        QueryKeyGenerator.InitData(),
        (data: InitData) => {
          if (!data) {
            return;
          }
          return {
            ...data,
            userAppConfig: {
              ...data.userAppConfig,
              showSchmoozedYouIntervention: true,
            },
          };
        }
      );
    }
  }, [navigateBack, navigation, queryClient]);

  const openVerifiedSheet = useCallback(() => {
    if (show2XBlocker) return;
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Other User Verified Button',
      properties: {
        matchType:
          route.params.type === 'pending' ? 'match_rec' : 'u1_match_rec',
        ...(flowName ? { flow: flowName } : {}),
      },
    });
    verifiedRef.current?.present();
  }, [route.params.type, show2XBlocker, flowName]);

  const navigateToSwipeMemes = useCallback(() => {
    allowBackActionRef.current = true;
    navigateBack();
    queryClient.setQueryData(QueryKeyGenerator.InitData(), (data: InitData) => {
      if (!data) {
        return;
      }
      return {
        ...data,
        userAppConfig: {
          ...data.userAppConfig,
          showSchmoozedYouIntervention: true,
        },
      };
    });
  }, [navigateBack, queryClient]);

  const onDismissSchmoozedYouSheet = useCallback(() => {
    setTimeout(() => {
      if (
        !show2XBlocker &&
        isOffersFlowEnabled &&
        action === 'superlike' &&
        superLikeCount === 0 &&
        hasOffers
      ) {
        navigation.navigate('Monetization', {
          screen: 'ExhaustionOffers',
          params: {
            groupType: 'SUPERLIKE',
            flow: 'EXHAUSTION',
            source: 'Supervibe Exhaustion',
            otherUserId: localMatchData?.otherUserProfile.userId,
          },
        });
      }
    }, 1500);
  }, [
    action,
    hasOffers,
    localMatchData?.otherUserProfile.userId,
    isOffersFlowEnabled,
    navigation,
    show2XBlocker,
    superLikeCount,
  ]);

  const handleComplimentNudge = useCallback(() => {
    if (!localComplimentMeta?.nudgeMatchIds) return;
    const showComplimentNudge = localComplimentMeta?.showComplimentNudge;
    const shouldNudge =
      localMatchData?.otherUserProfile.complimentBuyDropOffNudgeMeta
        ?.shouldNudge;
    const isPopularProfile =
      localMatchData?.otherUserProfile?.popularProfileMeta?.isPopularProfile ??
      false;
    const hasId = localComplimentMeta?.nudgeMatchIds.has(
      localMatchData?.otherUserProfile.userId ?? -1
    );
    const isEligible =
      !isMatchRecNudgeShown &&
      isNudgeEligible(
        'COMPLIMENT_OPPORTUNITY',
        localMatchData?.otherUserProfile.userId ?? -1
      );
    if (
      isEligible &&
      showComplimentNudge &&
      shouldNudge &&
      !hasId &&
      !isPopularProfile
    ) {
      setMatchRecNudgeShown(true);
      markNudgeShown(
        'COMPLIMENT_OPPORTUNITY',
        localMatchData?.otherUserProfile.userId ?? -1
      );
      complimentNudgeRef.current?.present();
      queryClient.setQueryData(
        QueryKeyGenerator.LocalComplimentData(),
        (prev: LocalComplimentData) => {
          return {
            ...prev,
            meta: { ...prev.meta, nudgeShown: true },
          };
        }
      );
    }
  }, [
    isNudgeEligible,
    localComplimentMeta?.nudgeMatchIds,
    localComplimentMeta?.showComplimentNudge,
    localMatchData?.otherUserProfile.complimentBuyDropOffNudgeMeta?.shouldNudge,
    localMatchData?.otherUserProfile?.popularProfileMeta?.isPopularProfile,
    localMatchData?.otherUserProfile.userId,
    markNudgeShown,
    queryClient,
  ]);
  const aiComplimentGuideSheetRef = useRef<BottomSheetRef>(null);

  const onTapUseAiCompliment = () => {
    aiComplimentGuideSheetRef.current?.dismiss();
    navigation.navigate('Compliment', {
      startTime: Math.max(screenStartTimeRef.current - totalBackgroundTime, 0),
      index: 0,
      section: 'PHOTO_DUMP',
      flow: 'normal',
      nudgePrompted,
      profileID: profileId,
      userProfile: shortcutProfile,
      undoProfile: undoProfile,
      fromAICompliment: true,
      sourceName:
        shortcutProfile !== undefined ? 'Shortcut Profile' : 'U1 Profile',
      undoFrom: undoFrom ?? shortcutProfile ? 'shortcut' : undefined,
      aiSearchProfile: isFromGlobalSearch ? globalAisearchProfile : undefined,
    });
  };

  const onCloseComplimentScreen = useCallback(() => {
    if (
      route.params.type === 'pending' &&
      (initData?.isAiComplimentEnabled ?? false)
    ) {
      const showModal =
        !isMatchRecNudgeShown &&
        isNudgeEligible(
          'AI_COMPLIMENT',
          localMatchData?.otherUserProfile.userId
        );
      if (showModal) {
        setMatchRecNudgeShown(true);
        markNudgeShown(
          'AI_COMPLIMENT',
          localMatchData?.otherUserProfile.userId
        );
        aiComplimentGuideSheetRef.current?.present();
      }
    }
  }, [
    isNudgeEligible,
    route.params.type,
    localMatchData?.otherUserProfile.userId,
    initData?.isAiComplimentEnabled,
    markNudgeShown,
  ]);

  const onPressComplimentNudgeCTA = useCallback(() => {
    complimentNudgeRef.current?.dismiss();
    setTimeout(() => {
      if (undoProfile && totalUndosLeft < 1) {
        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'UNDO_SNOOZE',
            isSwipeable: false,
            source: undoFrom === 'shortcut' ? 'Shortcut screen' : 'Meme Card',
          },
        });
        return;
      }
      if (complimentCount > 0) {
        navigation.navigate('Compliment', {
          flow: 'normal',
          index: 0,
          nudgePrompted: false,
          section: localComplimentMeta?.complimentSection ?? 'PHOTO_DUMP',
          startTime: Math.max(
            screenStartTimeRef.current - totalBackgroundTime,
            0
          ),
          profileID: profileId,
          userProfile: shortcutProfile,
          undoProfile: undoProfile,
          onClose: onCloseComplimentScreen,
          fromAICompliment: false,
          sourceName:
            shortcutProfile !== undefined ? 'Shortcut Profile' : 'U1 Profile',
          undoFrom: undoFrom ?? shortcutProfile ? 'shortcut' : undefined,
          aiSearchProfile: isFromGlobalSearch
            ? globalAisearchProfile
            : undefined,
        });
      } else {
        pengingMatchRef.current?.navigateToPricing('COMPLIMENT');
      }
    }, 500);
  }, [
    undoProfile,
    totalUndosLeft,
    complimentCount,
    navigation,
    undoFrom,
    localComplimentMeta?.complimentSection,
    totalBackgroundTime,
    profileId,
    shortcutProfile,
    onCloseComplimentScreen,
    isFromGlobalSearch,
    globalAisearchProfile,
  ]);

  const getCommonItems = useCallback((arr1: Interest[], arr2: Interest[]) => {
    const smallerList = arr1.length <= arr2.length ? arr1 : arr2;
    const largerList = smallerList === arr2 ? arr1 : arr2;
    const idSet = new Set(smallerList.map((item) => item.externalId));
    const commonItems = largerList.filter((item) => idSet.has(item.externalId));
    return commonItems;
  }, []);

  const commonItems = useMemo(() => {
    if (!localMatchData || !userDetails) return { artists: [], watchlist: [] };
    const commonWatchlist = getCommonItems(
      localMatchData.otherUserProfile.watchlist,
      userDetails.watchlist ?? []
    );
    const commonArtists = getCommonItems(
      localMatchData.otherUserProfile.artists,
      userDetails.artists ?? []
    );
    return { artists: commonArtists, watchlist: commonWatchlist };
  }, [getCommonItems, localMatchData, userDetails]);

  const onDismissComplimentNudge = useCallback(() => {
    queryClient.setQueryData(
      QueryKeyGenerator.LocalComplimentData(),
      (prev: LocalComplimentData) => {
        const idSet = new Set(prev?.meta?.nudgeMatchIds);
        idSet.add(localMatchData?.otherUserProfile.userId ?? -1);
        return {
          ...prev,
          meta: {
            ...prev.meta,
            nudgeMatchIds: idSet,
          },
        };
      }
    );
  }, [localMatchData?.otherUserProfile.userId, queryClient]);

  const navigateToChatScreen = useCallback(() => {
    const chatroomId = localMatchData?.matchDetails.chatroomId;
    if (!chatroomId) return;

    navigation.replace('ChatMessages', {
      screen: 'NonCSChatMessagesList',
      params: {
        chatRoomId: chatroomId,
      },
    });
    successMatchRef.current?.dismiss();
  }, [localMatchData?.matchDetails.chatroomId, navigation]);

  useEffect(() => {
    const todayDateString = new Date().toISOString().split('T')[0];
    primitiveStorage.set(
      MetaInfoStorageKeys.ProfileRecOpenDate,
      todayDateString
    );
  }, []);

  useEffect(() => {
    const userId = localMatchData?.otherUserProfile.userId;
    if (userId) {
      const key = QueryKeyGenerator.SessionLevelInfo();
      const existingData = queryClient.getQueryData<SessionLevelInfo>(key);
      const currentIds = existingData?.matchRecIds ?? [];
      if (currentIds.includes(userId)) return;
      const updatedData: SessionLevelInfo = {
        isCloseDayOffer: existingData?.isCloseDayOffer ?? false,
        matchRecIds: [...currentIds, userId],
      };
      queryClient.setQueryData(key, updatedData);
    }
  }, [localMatchData?.otherUserProfile.userId, queryClient]);

  const { data: incognitoStatus = false } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });

  const logOpendEvent = useCallback(
    (matchProfile: MatchProfile, eventName?: string) => {
      const noOfInterests =
        matchProfile?.otherUserProfile?.userInterests?.length ?? 0;
      const noOfInsights =
        matchProfile?.otherUserProfile?.userMemeInsights?.length ?? 0;
      const myZodiac = userDetails?.sunsign ?? '';
      const u2Zodiac = matchProfile?.otherUserProfile?.sunsign ?? '';
      const areZodiacsSame =
        myZodiac && u2Zodiac
          ? myZodiac.toLowerCase() === u2Zodiac.toLowerCase()
            ? 'yes'
            : 'no'
          : 'NA';
      const otherUser = matchProfile?.otherUserProfile;
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: eventName ?? 'Profile Opened',
        properties: {
          incognito_mode: incognitoStatus ? 'on' : 'off',
          current_location: matchProfile?.matchDetails?.locationText,
          current_match_location: matchProfile?.otherUserProfile?.matchCity,
          used_travel_pass: matchProfile?.matchDetails?.isUsingTravelPass,
          is_revealed_profile: isFromGlobalSearch ? 'yes' : 'no',
          ai_search_type: isFromGlobalSearch ? 'GLOBAL_SEARCH' : '',
          screen_ab_exp_variant: userType,
          interest_section_present: noOfInterests > 0 ? 'yes' : 'no',
          insight_section_present: noOfInsights > 0 ? 'yes' : 'no',
          no_of_interests: noOfInterests,
          user_zodiac: myZodiac || 'not visible',
          other_user_zodiac: u2Zodiac || 'not visible',
          are_zodiacs_same: areZodiacsSame,
          screen_ab_exp_name: 'ai_compliment_variant',
          screen_ab_platform: 'Firebase',
          screen: 'MatchRec Screen',
          profile_completion: otherUser?.profileCompletionPercentage ?? 0,
          profile_verified: otherUser?.isProfileVerified ?? false,
          photo_count: otherUser?.userMedia?.length ?? 0,
          prompt_count: otherUser?.bioPromptResponses?.length ?? 0,
          otherUserId: otherUser?.userId ?? -1,
          myUserId: userDetails?.userId ?? -1,
          myGender: userDetails?.gender ?? '',
          otherUserGender: otherUser?.gender ?? '',
          is_popular_profile:
            otherUser?.popularProfileMeta?.isPopularProfile ?? false,
          other_profile_likeness: otherUser?.likeabilityPercentage ?? 0,
          reactions_on_other_profile: otherUser?.matchActionOnUserCount ?? 0,
          tag_name: otherUser?.activityStatus ? 'active_match' : undefined,
          premium_interaction: matchProfile?.matchUserActions?.isSuperliked
            ? 'superliked'
            : matchProfile?.matchUserActions?.compliments?.length > 0
            ? 'complimented'
            : undefined,
          matchType:
            route.params.type === 'pending' ? 'match_rec' : 'u1_match_rec',
          from_shortcut: shortcutProfile !== undefined,
          is_snoozed_profile: !!undoProfile,
          undo_balance: totalUndosLeft,
          ab_exp: 'quick_action_button',
          ab_exp_var: initData?.matchreactionFabVariant ?? 'A',
          undo_button_state: undoProfile
            ? 'NA'
            : latestUndoProfile
            ? 'enabled'
            : 'disabled',
          undo_ab_exp_variant: undoVariant,
          ...getCommonProperties(),
          ...(flowName ? { flow: flowName } : {}),
          ...(route.params.props ?? {}),
          eligible_for_ai_compliment:
            route.params.type === 'pending' &&
            (initData?.isAiComplimentEnabled ?? false),
        },
      });
    },
    [
      initData?.matchreactionFabVariant,
      route.params.props,
      flowName,
      userDetails?.sunsign,
      userDetails?.userId,
      userDetails?.gender,
      getCommonProperties,
      shortcutProfile,
      undoProfile,
      totalUndosLeft,
      latestUndoProfile,
      undoVariant,
      incognitoStatus,
      isFromGlobalSearch,
      userType,
      route.params.type,
      initData?.isAiComplimentEnabled,
    ]
  );

  const onPressPopularTag = () => {
    logEvent(EventEnum.MatchRecCard, 'Clicked popular profile tag');
    openPopularModal(true);
  };
  const popularClickLogicRef = useRef(false);
  useEffect(() => {
    if (!popularClickLogicRef.current && localMatchData && shortcutProfile) {
      const showPopularModal = route.params?.showPopularModal ?? false;
      popularClickLogicRef.current = true;
      if (showPopularModal) {
        setMatchRecNudgeShown(true);
        markNudgeShown(
          'POPULAR_PROFILE',
          localMatchData?.otherUserProfile.userId ?? -1
        );
        openPopularModal(true);
      }
    }
  }, [
    localMatchData,
    markNudgeShown,
    openPopularModal,
    route.params?.showPopularModal,
    shortcutProfile,
  ]);
  const isNormalMatchRecRef = useRef(false);
  const onPressSuperlikeFromShortcut = useCallback(() => {
    if (superLikeCount > 0) {
      reactToMatch('superlike');
    } else {
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'SUPERLIKE',
          isSwipeable: false,
          onSuccess: onPaymentSuccess,
          source: 'Shortcut Profile',
          otherUserId: localMatchData?.otherUserProfile.userId,
        },
      });
    }
  }, [
    localMatchData?.otherUserProfile.userId,
    navigation,
    onPaymentSuccess,
    reactToMatch,
    superLikeCount,
  ]);

  const onDismissIsTheOneModal = useCallback(() => {
    setIsTheOne(false);
  }, []);
  const onPressIsTheOneSupervibe = useCallback(() => {
    setIsTheOne(false);
    // logEvent(EventEnum.PopularProfile, 'superlike', {
    //   has_balance: superLikeCount > 0,
    // });
    onPressSuperlikeFromShortcut();
  }, [onPressSuperlikeFromShortcut]);

  const [isTheOne, setIsTheOne] = useState(false);
  const openShortcutQuickActionRef = useRef(false);

  useEffect(() => {
    if (
      !openShortcutQuickActionRef.current &&
      localMatchData &&
      shortcutProfile
    ) {
      const quickAction = route.params?.quickAction;
      openShortcutQuickActionRef.current = true;
      if (quickAction === 'is-the-one') {
        setIsTheOne(true);
        setMatchRecNudgeShown(true);
        markNudgeShown(
          'IS_THE_ONE',
          localMatchData?.otherUserProfile.userId ?? -1
        );
      } else if (quickAction === 'ai-compliment') {
        setTimeout(() => {
          navigation.navigate('Compliment', {
            startTime: Math.max(
              screenStartTimeRef.current - totalBackgroundTime,
              0
            ),
            index: 0,
            section: 'PHOTO_DUMP',
            flow: 'normal',
            nudgePrompted,
            profileID: profileId,
            userProfile: shortcutProfile,
            undoProfile: undoProfile,
            fromAICompliment: true,
            sourceName: 'Shortcut Profile',
            undoFrom: undoFrom ?? shortcutProfile ? 'shortcut' : undefined,
            aiSearchProfile: isFromGlobalSearch
              ? globalAisearchProfile
              : undefined,
          });
        }, 100);
      } else if (quickAction === 'schmooze') {
        setTimeout(() => {
          reactToMatch('schmooze');
        }, 100);
      } else if (quickAction === 'supervibe') {
        setTimeout(() => {
          onPressSuperlikeFromShortcut();
        }, 100);
      }
    }
  }, [
    undoFrom,
    undoProfile,
    localMatchData,
    markNudgeShown,
    navigation,
    nudgePrompted,
    onPaymentSuccess,
    onPressSuperlikeFromShortcut,
    openPopularModal,
    profileId,
    reactToMatch,
    route.params?.quickAction,
    shortcutProfile,
    superLikeCount,
    totalBackgroundTime,
    isFromGlobalSearch,
    globalAisearchProfile,
  ]);

  useEffect(() => {
    if (!localMatchData) return;
    queryClient.setQueryData(QueryKeyGenerator.OpenedProfileRec(), {
      name: localMatchData?.otherUserProfile?.firstName ?? '',
      image: localMatchData?.otherUserProfile.userMedia?.[0]?.photoUrl ?? '',
    });
  }, [localMatchData, queryClient]);

  const loggedEventsRef = useRef(new Set<string>());
  useEffect(() => {
    const logOnce = (profile: MatchProfile, eventName?: string) => {
      const key = `${profile.otherUserProfile.userId}_${
        eventName || 'Profile Opened'
      }`;
      if (!loggedEventsRef.current.has(key)) {
        logOpendEvent(profile, eventName);
        loggedEventsRef.current.add(key);
      }
    };
    if (undoProfile) {
      logOnce(undoProfile);
      setLocalMatchData(undoProfile);
    } else if (pokeProfile) {
      logOnce(pokeProfile);
      setLocalMatchData(pokeProfile);
      setAction('poke');
    } else if (profileId && twoXMemeProfile) {
      logOnce(twoXMemeProfile);
      setLocalMatchData(twoXMemeProfile);
    } else if (shortcutProfile) {
      logOnce(shortcutProfile);
      setLocalMatchData(shortcutProfile);
    } else if (globalAisearchProfile) {
      logOnce(globalAisearchProfile);
      setLocalMatchData(globalAisearchProfile);
    } else if (matchProfileData) {
      logOnce(matchProfileData);
      logOnce(matchProfileData, 'Opened Pending Match Card');
      setLocalMatchData(matchProfileData);
      isNormalMatchRecRef.current = true;
    }
  }, [
    undoProfile,
    matchProfileData,
    profileId,
    pokeProfile,
    route.params.userProfile,
    shortcutProfile,
    twoXMemeProfile,
    logOpendEvent,
    globalAisearchProfile,
  ]);
  const callViewProfile = useRef(false);
  useEffect(() => {
    const userId = localMatchData?.otherUserProfile?.userId;
    const screenTypeMap = {
      U1_AI_SEARCH_PENDING: 'U1_AIS_PENDING_FULL_VIEW',
      U1_AI_SEARCH_REVEAL: 'U1_AIS_REVEAL_FULL_VIEW',
      U1_ORACLE_CURATED_REVEAL: 'U1_ORACLE_CURATED_FULL_VIEW',
      U1_ORACLE_CURATED_PENDING: 'U1_ORACLE_CURATED_FULL_VIEW',
    };
    if (!callViewProfile.current && userId) {
      callViewProfile.current = true;
      storeProfileView(userId);
      setMatchRecNudgeShown(false);
      viewProfileMutate({
        payload: {
          flow_name: route.params.screenType
            ? screenTypeMap[route.params.screenType]
            : route.params.type === 'pending'
            ? pokeProfile
              ? 'POKE_SUGGESTION_FULL_VIEW'
              : shortcutProfile
              ? 'SHORTCUT_FULL_VIEW'
              : 'MATCH_REC_VIEW'
            : 'U1_MATCH_REC_VIEW',
          other_user_ids: [userId],
          curation_id: route.params.curationId,
        },
      });
    }
  }, [
    localMatchData?.otherUserProfile?.userId,
    matchProfileData,
    pokeProfile,
    profileId,
    route.params.screenType,
    route.params.type,
    route.params.curationId,
    shortcutProfile,
    storeProfileView,
    viewProfileMutate,
  ]);

  useFocusEffect(() => {
    setTimeout(() => {
      handleComplimentNudge();
    }, 1000);
  });

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      pengingMatchRef.current?.handleModalToggle();
      // Prevent default behavior of leaving the screen
      if (
        e.data.action.type === 'GO_BACK' &&
        shortcutProfile === undefined &&
        matchList.length > 0 &&
        !allowBackActionRef.current
      ) {
        e.preventDefault();
      }
      queryClient.setQueryData(
        QueryKeyGenerator.MemeVideoPlay(),
        (prevData: VideoPlayQueryData) => {
          return {
            ...prevData,
            playVideo: true,
          };
        }
      );
      console.log('deleting sessionId');
      primitiveStorage.delete(MetaInfoStorageKeys.MatchSessionId);
      onDismissSchmoozedYouSheet();
      // Prompt the user before leaving the screen
    });
    return listener;
  }, [
    navigation,
    matchList,
    shortcutProfile,
    queryClient,
    onDismissSchmoozedYouSheet,
  ]);

  const showCloseButton = useMemo(
    () =>
      shortcutProfile !== undefined ||
      !!profileId ||
      !!pokeProfile ||
      !!undoProfile,
    [profileId, shortcutProfile, pokeProfile, undoProfile]
  );

  const onPokePress = useCallback(() => {
    setTimeout(() => {
      if (localMatchData)
        navigation.navigate('PokeCompliment', {
          index: 0,
          section: 'PHOTO_DUMP',
          userProfile: localMatchData,
        });
    }, 100);
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchesTab,
      eventName: 'Poke',
      properties: {
        gender: initData?.gender,
      },
    });
  }, [initData?.gender, localMatchData, navigation]);

  const dismissNoPokeConfirmationModal = useCallback(
    (confirm: 'confirm' | 'cancel') => {
      setIsDismissPokeModalOpen(false);
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchesTab,
        eventName: 'Donot Poke Confirmation',
        properties: {
          action: confirm,
        },
      });
    },
    []
  );
  const openNoPokeConfirmationModal = useCallback(() => {
    setIsDismissPokeModalOpen(true);
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchesTab,
      eventName: 'Do not Poke',
      properties: {
        expiration_time:
          pokeProfile?.pokeSuggestionMeta?.fomoTimerRemainingSeconds,
      },
    });
  }, [pokeProfile?.pokeSuggestionMeta?.fomoTimerRemainingSeconds]);

  const removeFromPokeList = useCallback(() => {
    dismissNoPokeConfirmationModal('confirm');
    navigateToShortcutNextProfile();
    sendPokeMutation({
      otherUserId: localMatchData?.otherUserProfile.userId ?? -1,
      pokeNote: null,
      isHidden: true,
    });
  }, [
    dismissNoPokeConfirmationModal,
    localMatchData?.otherUserProfile.userId,
    navigateToShortcutNextProfile,
    sendPokeMutation,
  ]);

  const pokeTimerBottomSheetRef = useRef<BottomSheetRef>(null);
  const onTapTimer = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Expiration time tooltip clicked',
      properties: {
        expiration_time:
          pokeProfile?.pokeSuggestionMeta?.fomoTimerRemainingSeconds,
      },
    });
    pokeTimerBottomSheetRef.current?.present();
  }, [pokeProfile?.pokeSuggestionMeta?.fomoTimerRemainingSeconds]);

  const onTapUndo = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Undo Button',
      properties: {
        is_snoozed_profile: !!undoProfile,
        undo_balance: totalUndosLeft,
        undo_button_state: undoProfile
          ? 'NA'
          : latestUndoProfile
          ? 'enabled'
          : 'disabled',
        undo_ab_exp_variant: undoVariant,
        screen: 'MatchRec Screen',
        ...(route.params.props ?? {}),
        ...(flowName ? { flow: flowName } : {}),
      },
    });
    if (latestUndoProfile) {
      // if (undoVariant === 'B' && totalUndosLeft < 1) {
      //   openUndoPurchase();
      //   return;
      // }
      navigation.replace('MatchSuggestion', {
        type: 'pending',
        parent: 'meme-swipe',
        undoProfile: latestUndoProfile,
        undoFrom: undoFrom ?? shortcutProfile ? 'shortcut' : undefined,
        animation: 'slide_from_left',
      });
    } else {
      setIsUndoInfoModalVisible(true);
    }
  }, [
    route.params.props,
    flowName,
    shortcutProfile,
    undoFrom,
    undoProfile,
    latestUndoProfile,
    navigation,
    // openUndoPurchase,
    totalUndosLeft,
    undoVariant,
  ]);

  return (
    <BottomSheetProvider>
      <ScreenFrame colors={BACKGROUND} screenName="Match Suggestion screen">
        <View style={styles.wrapper}>
          <Header
            from={screenType}
            isPokeProfile={!!pokeProfile}
            pokeProfile={pokeProfile}
            pronoun={getPronoun(localMatchData?.otherUserProfile.gender)}
            showUndoButton={shortcutProfile !== undefined}
            undoAvailable={!!latestUndoProfile}
            croseClose={
              undoFrom === 'meme-swipe' || isFromGlobalSearch
                ? 'cross'
                : showCloseButton
                ? 'back'
                : undefined
            }
            customTitle={
              undoProfile ? (
                <StyledText style={{ flex: 1, paddingLeft: 44 }} variant="h3">
                  Your chance to Undo
                </StyledText>
              ) : undefined
            }
            onTapClose={onTapHeaderClose}
            onTapTimer={onTapTimer}
            onTapUndo={onTapUndo}
          />
          {/* todo amir change title in case of match maker after getting from design team */}
          {!!route.params.searchQuery && (
            <View
              style={{
                backgroundColor: colors.primary.blueShadesBlue_1,
                padding: dimensions[4],
              }}
            >
              {route.params.screenType === 'U1_ORACLE_CURATED_PENDING' ? (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <MeetIconStatic color={colors.background.tidalGreen} />
                  <StyledText
                    variant="b1-m"
                    style={{
                      color: colors.typography.typoWhite,
                      marginLeft: dimensions[2],
                    }}
                  >
                    {route.params.searchQuery}
                  </StyledText>
                </View>
              ) : (
                <>
                  <View style={{ flexDirection: 'row' }}>
                    <SearchBottomTab
                      color={colors.background.tidalGreen}
                      size={dimensions[4]}
                      sparkleColor={colors.background.tidalGreen}
                    />
                    <StyledText
                      variant="c1-m"
                      style={{
                        color: colors.background.tidalGreen,
                        marginLeft: dimensions[1],
                        letterSpacing: 1,
                      }}
                    >
                      YOU SEARCHED
                    </StyledText>
                  </View>
                  <StyledText
                    variant="b1-m"
                    style={{
                      color: colors.typography.typoWhite,
                      marginTop: dimensions[1],
                    }}
                  >
                    {route.params.searchQuery}
                  </StyledText>
                </>
              )}
            </View>
          )}
          {localMatchData ? (
            <PendingMatchCard
              ref={pengingMatchRef}
              isOnTop
              analyticsProps={route.params.props}
              backgroundTime={totalBackgroundTime}
              data={localMatchData}
              forShortcut={shortcutProfile !== undefined}
              isFromAiSearch={isFromGlobalSearch}
              isPokeProfile={!!pokeProfile}
              isUndoProfile={!!undoProfile}
              matchType={route.params.type}
              openUgcSheet={openUgcSheet}
              openVerifiedSheet={openVerifiedSheet}
              profileID={profileId}
              profileNudgePrompted={nudgePrompted}
              screenType={route.params.screenType}
              show2xBlocker={show2XBlocker}
              startTime={screenStartTimeRef.current}
              undoFrom={undoFrom}
              variant="green"
              switchToCustomState={
                widgetState?.widgetDetails.reactedSchmooze?.switchToCustomState
              }
              onAction={(type) => reactToMatch(type)}
              onClosePress={onTapClose}
              onPressPopularTag={onPressPopularTag}
              onReportPress={onReportPress}
              onSupervibePress={onSupervibePress}
              onPressCompliment={
                show2XBlocker ? onPressComplimentButton : undefined
              }
            />
          ) : null}
        </View>
        <ModalProvider
          complimentCount={complimentCount}
          increaseYourChance={increaseYourChanceModal}
          isFreeComModalVisible={isFreeComModalVisible}
          isFreeComplimentAvailable={isFreeComplimentAvailable}
          isGet2xModalVisible={isGet2xModalVisible}
          isPopularModalVisible={isPopularModalVisible}
          isTheOne={isTheOne}
          localMatchData={localMatchData}
          selfProfilePhoto={selfProfilePhoto}
          superLikeCount={superLikeCount}
          twoXMemeProfile={twoXMemeProfile}
          undoYourSnooze={isUndoInfoModalVisible}
          onDismissFreeComplimentModal={onDismissFreeComplimentModal}
          onDismissGetTwoXProfilesModal={onDismissGetTwoXProfilesModal}
          onDismissIcreaseChanceModal={onDismissIcreaseChanceModal}
          onDismissIsTheOneModal={onDismissIsTheOneModal}
          onDismissPopularProfileModal={onDismissPopularProfileModal}
          onDismissUndoInfo={onDismissUndoInfo}
          onOpen2xModal={onOpen2xModal}
          onPressCompliment={onPressCompliment}
          onPressFreeCompliment={onPressFreeCompliment}
          onPressGetTwoXProfiles={onPressGetTwoXProfiles}
          onPressIncreaseChanceSchmooze={onPressIncreaseChanceSchmooze}
          onPressIncreaseChanceSend={onPressIncreaseChanceSend}
          onPressSchmoozeAnyway={onPressSchmoozeAnyway}
          onPressSendSupervibe={onPressIsTheOneSupervibe}
          onPressSupervibe={onPressSupervibe}
          onPressUseFreeCompliment={onPressUseFreeCompliment}
        />

        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={isShortcutNudgeModalVisible}
        >
          <ShortcutNudgeModal
            availableCompliment={complimentCount}
            availableSupervibe={superLikeCount}
            onDismiss={onDismissShortcutModal}
            onPressCompliment={onPressSendCompliment}
            onPressSupervibe={onPressSendSupervibe}
          />
        </Modal>
        {!!pokeProfile && (
          <PokeFooter
            gender={localMatchData?.otherUserProfile.gender}
            name={localMatchData?.otherUserProfile.firstName}
            onPokeDismiss={openNoPokeConfirmationModal}
            onPokePress={onPokePress}
          />
        )}
      </ScreenFrame>
      <BottomSheet
        ref={ugcRef}
        snapPoints={[`${snapPercent}%`]}
        backgroundComponent={({ ...props }) => (
          <UgcProfileSheet
            imageSource={selfProfilePhoto}
            matchName={localMatchData?.otherUserProfile?.firstName ?? ''}
            ugcData={localMatchData?.otherUserProfile?.ugcUserData}
            {...props}
          />
        )}
      >
        {/* TODO: change it later. We do not want anything here and our bottom sheet should be able to handle it */}
        <View />
      </BottomSheet>
      <BottomSheet ref={pokeTimerBottomSheetRef}>
        <PokeTimerInfo
          isButtonHidden
          gender={localMatchData?.otherUserProfile.gender ?? 'Male'}
          name={localMatchData?.otherUserProfile.firstName ?? ''}
          profilePicUrl={
            localMatchData?.otherUserProfile.userMedia[0].photoUrl ?? ''
          }
          timeLeft={`${
            Math.floor(
              ((pokeProfile?.pokeSuggestionMeta?.fomoTimerRemainingSeconds ??
                0) -
                totalTime / 1000) /
                3600
            ) > 0
              ? Math.max(
                  Math.floor(
                    ((pokeProfile?.pokeSuggestionMeta
                      ?.fomoTimerRemainingSeconds ?? 0) -
                      totalTime / 1000) /
                      3600
                  ),
                  0
                )
              : Math.max(
                  Math.floor(
                    ((pokeProfile?.pokeSuggestionMeta
                      ?.fomoTimerRemainingSeconds ?? 0) -
                      totalTime / 1000) /
                      60
                  ),
                  0
                )
          } ${
            Math.floor(
              ((pokeProfile?.pokeSuggestionMeta?.fomoTimerRemainingSeconds ??
                0) -
                totalTime / 1000) /
                3600
            ) > 0
              ? 'hrs'
              : 'mins'
          }`}
          onOpenProfile={() => {}}
        />
      </BottomSheet>
      <BottomSheet ref={verifiedRef}>
        <Suspense fallback={<View />}>
          <VerifiedBottomSheet
            onPressVerify={() => {
              AnalyticsManager.logEvent({
                eventType: EventEnum.MatchRecCard,
                eventName: 'Pressed verify from bottom sheet',
                properties: {
                  matchType:
                    route.params.type === 'pending'
                      ? 'match_rec'
                      : 'u1_match_rec',
                },
              });
              navigation.navigate('ProfileVerification', {
                screen: 'PoseVerificationInstructions',
              });
            }}
          />
        </Suspense>
      </BottomSheet>
      <BottomSheet
        ref={schmoozedYouRef}
        autoClose={false}
        enablePanDownToClose={false}
        handleIndicatorStyle={{ opacity: 0 }}
        snapPoints={['100%']}
        backgroundStyle={{
          backgroundColor: colors.background.tidalGreen,
        }}
      >
        <Suspense fallback={<View />}>
          <SchmoozedYouSheet
            action={action}
            forShortcut={shortcutProfile !== undefined && !isFromGlobalSearch}
            navigateToShortcutNextProfile={navigateToShortcutNextProfile}
            openEditProfile={openEditProfile}
            photoUrl={selfProfilePhoto}
            name={
              localMatchData ? localMatchData.otherUserProfile.firstName : ''
            }
            navigateToSwipeMemes={
              shortcutProfile !== undefined && !isFromGlobalSearch
                ? navigateBack
                : (primitiveStorage.getNumber(
                    MetaInfoStorageKeys.MatchRecCount
                  ) ?? 0) <= 2
                ? navigateToSwipeMemes
                : undefined
            }
            showClose={
              shortcutProfile !== undefined ||
              !!pokeProfile ||
              isFromGlobalSearch
            }
            userId={
              localMatchData ? localMatchData.otherUserProfile.userId : -1
            }
            onClose={navigateBack}
          />
        </Suspense>
      </BottomSheet>
      <BottomSheet
        ref={schmoozedYouWithBoostRef}
        autoClose={false}
        enablePanDownToClose={false}
        handleIndicatorStyle={{ opacity: 0 }}
        snapPoints={['100%']}
        backgroundStyle={{
          backgroundColor: colors.background.tidalGreen,
        }}
      >
        <Suspense fallback={<View />}>
          <SchmoozedYouWithBoostModal
            photoUrl={selfProfilePhoto}
            userId={
              localMatchData ? localMatchData.otherUserProfile.userId : -1
            }
            onClose={updateInitData}
            onPressBoost={onPressBoost}
          />
        </Suspense>
      </BottomSheet>
      <BottomSheet
        ref={schmoozedYouWithAIProfileRef}
        autoClose={false}
        enablePanDownToClose={false}
        handleIndicatorStyle={{ opacity: 0 }}
        snapPoints={['100%']}
        backgroundStyle={{
          backgroundColor: colors.background.tidalGreen,
        }}
      >
        <Suspense fallback={<View />}>
          <SchmoozedYouWithAIProfileModal
            name={localMatchData?.otherUserProfile.firstName ?? ''}
            photoUrl={selfProfilePhoto}
            totalPhotos={
              localMatchData?.otherUserProfile?.userMedia?.length ?? 0
            }
            totalPrompts={
              localMatchData?.otherUserProfile?.bioPromptResponses?.length ?? 0
            }
            userId={
              localMatchData ? localMatchData.otherUserProfile.userId : -1
            }
            onClose={updateInitData}
            onPressImproveProfile={onPressImproveProfile}
          />
        </Suspense>
      </BottomSheet>
      <BottomSheet
        ref={successMatchRef}
        autoClose={false}
        enablePanDownToClose={false}
        handleIndicatorStyle={{ opacity: 0 }}
        snapPoints={['100%']}
        backgroundStyle={{
          backgroundColor: colors.background.tidalGreen,
        }}
      >
        <Suspense fallback={<View />}>
          <MatchSuccessModal
            navigateToChatScreen={navigateToChatScreen}
            navigateToPrevScreen={navigateToPrevScreen}
            routeParams={{
              matchId: localMatchData?.otherUserProfile.userId ?? -1,
              matchName: localMatchData?.otherUserProfile.firstName ?? '',
              chatRoomId: localMatchData?.matchDetails.chatroomId ?? '',
              matchProfilePicUrl:
                localMatchData?.otherUserProfile.userMedia?.[0]?.photoUrl ?? '',
              variant: 'green',
              action,
            }}
          />
        </Suspense>
      </BottomSheet>

      <ReportProfileSheets
        ref={reportProfileRef}
        flow="match"
        reportProfile={reportProfile}
      />

      <BottomModal
        ref={complimentNudgeRef}
        onDismiss={onDismissComplimentNudge}
      >
        <Suspense fallback={<View />}>
          <ComplimentNudgeSheet
            commonItems={commonItems}
            selfProfilePhoto={selfProfilePhoto}
            onPressCompliment={onPressComplimentNudgeCTA}
          />
        </Suspense>
      </BottomModal>
      <BottomSheet ref={aiComplimentGuideSheetRef}>
        <AiComplimentNudgeSheet
          name={localMatchData?.otherUserProfile?.firstName ?? ''}
          onTapUseAiCompliment={onTapUseAiCompliment}
        />
      </BottomSheet>
      {!!pokeProfile && (
        <Modal transparent visible={isDismissPokeModalOpen}>
          <DismissPokeModal
            onDismiss={() => dismissNoPokeConfirmationModal('cancel')}
            onPressNo={() => dismissNoPokeConfirmationModal('cancel')}
            onPressYes={removeFromPokeList}
          />
        </Modal>
      )}
    </BottomSheetProvider>
  );
};

export default MatchSuggestionsScreen;

const Header = React.memo(
  ({
    onTapClose,
    onTapUndo,
    isPokeProfile,
    showUndoButton,
    undoAvailable,
    pronoun = '',
    pokeProfile,
    onTapTimer,
    customTitle,
    croseClose,
    from,
  }: {
    onTapClose: () => void;
    onTapUndo: () => void;
    isPokeProfile: boolean;
    showUndoButton: boolean;
    undoAvailable: boolean;
    pronoun?: string;
    pokeProfile?: MatchProfile;
    onTapTimer: () => void;
    customTitle?: JSX.Element;
    croseClose?: 'back' | 'cross' | undefined;
    from?: string;
  }) => {
    const { top } = useSafeAreaInsets();
    const [totalTime, setTotalTime] = useState(0);
    const { data: availableItems } = useFetchAvailableItems();

    useFocusEffect(
      useCallback(() => {
        const prevData =
          primitiveStorage.getString(MetaInfoStorageKeys.SessionTimeInfo) ??
          '{}';
        const prevDataObj: TimeTrackerQueryData = JSON.parse(prevData);
        const prevTime = prevDataObj.totalTime;
        setTotalTime(prevTime ?? 0);
      }, [setTotalTime])
    );
    const wrapperStyles = useMemo(() => {
      return { paddingTop: Math.max(top, dimensions[14]) };
    }, [top]);
    return (
      <View>
        {croseClose ? null : (
          <FastImage
            resizeMode="contain"
            source={require('@images/match-recommendation-screen/hearts-header.webp')}
            style={[styles.image, { top: 20 }]}
          />
        )}
        <View style={[styles.headerWrapper, wrapperStyles]}>
          <Show when={croseClose !== undefined}>
            <Pressable
              style={styles.closeButton}
              onPress={() => {
                setTimeout(() => {
                  EventRegister.emit('SHOW_AI_SEARCH_TOAST');
                }, 1000);
                onTapClose();
              }}
            >
              {croseClose === 'back' ? (
                <BackWithShaftIcon color={colors.primary.yaleBlue} size={20} />
              ) : (
                <CrossIcon color={colors.primary.yaleBlue} size={20} />
              )}
            </Pressable>
          </Show>
          {customTitle
            ? customTitle
            : !['U1_AI_SEARCH_REVEAL', 'U1_AI_SEARCH_PENDING'].includes(
                from || ''
              ) && (
                <View style={{ flex: 1, alignItems: 'center' }}>
                  <OutlinedText variant="h2-pro">
                    {isPokeProfile ? 'Poke ' + pronoun : '#profilerec'}
                  </OutlinedText>
                </View>
              )}
          <Show when={showUndoButton}>
            <Pressable style={styles.undoButton} onPress={onTapUndo}>
              <UndoIcon
                size={20}
                strokeWidth={1.3}
                color={
                  undoAvailable
                    ? colors.primary.yaleBlue
                    : colors.greenShades.greenDull2
                }
              />
            </Pressable>
          </Show>
          {/* <View style={{ flex: 1, alignItems: 'center' }}>
            <OutlinedText variant="h2-pro">
              {isPokeProfile ? 'Poke ' + pronoun : '#profilerec'}
            </OutlinedText>
          </View> */}

          {isPokeProfile ? (
            <Pressable
              style={{
                paddingVertical: dimensions[1],
                paddingHorizontal: dimensions[2],
                flexDirection: 'row',
                alignItems: 'center',
                gap: dimensions[1],
                backgroundColor: COLOR,

                borderRadius: borderRadii.md,
              }}
              onPress={onTapTimer}
            >
              <ClockIcon
                color={colors.background.tidalGreen}
                isWithGradient={false}
                size={12}
                strokeWidth={2}
              />
              <StyledText
                style={{ color: colors.background.tidalGreen }}
                variant="c1-m"
              >
                Expires in{' '}
                {Math.floor(
                  ((pokeProfile?.pokeSuggestionMeta
                    ?.fomoTimerRemainingSeconds ?? 0) -
                    totalTime / 1000) /
                    3600
                ) > 0
                  ? Math.max(
                      Math.floor(
                        ((pokeProfile?.pokeSuggestionMeta
                          ?.fomoTimerRemainingSeconds ?? 0) -
                          totalTime / 1000) /
                          3600
                      ),
                      0
                    )
                  : Math.max(
                      Math.floor(
                        ((pokeProfile?.pokeSuggestionMeta
                          ?.fomoTimerRemainingSeconds ?? 0) -
                          totalTime / 1000) /
                          60
                      ),
                      0
                    )}{' '}
                {Math.floor(
                  ((pokeProfile?.pokeSuggestionMeta
                    ?.fomoTimerRemainingSeconds ?? 0) -
                    totalTime / 1000) /
                    3600
                ) > 0
                  ? 'hrs'
                  : 'mins'}{' '}
              </StyledText>
            </Pressable>
          ) : null}
          {['U1_AI_SEARCH_REVEAL', 'U1_AI_SEARCH_PENDING'].includes(
            from || ''
          ) && (
            <View style={{ alignItems: 'flex-start', flexDirection: 'row' }}>
              <StyledText style={{ marginLeft: dimensions[12] }} variant="h3">
                Revealed profile
              </StyledText>
              <View style={{ flex: 1 }} />
              {!!availableItems?.itemsAvailable?.u1AiSearchReveal &&
                availableItems?.itemsAvailable?.u1AiSearchReveal > 0 &&
                from === 'U1_AI_SEARCH_REVEAL' && (
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: colors.background.white,
                      borderRadius: borderRadii.md,
                      borderWidth: 1,
                      borderColor: colors.divider.dividerWhiteDiv,
                      paddingVertical: dimensions[1],
                      paddingHorizontal: dimensions[2],
                    }}
                  >
                    <SearchWithSparkleIcon size={12} />
                    <View style={{ width: dimensions[1] }} />
                    <StyledText variant="c1-m">
                      {availableItems?.itemsAvailable?.u1AiSearchReveal || 0}{' '}
                      left
                    </StyledText>
                  </View>
                )}
            </View>
          )}
        </View>
        <TooltipUndoTips
          isAvailable={undoAvailable}
          wrapperStyle={{ right: 14, top: 96 }}
        />
      </View>
    );
  }
);
const WINDOW_WIDTH = Dimensions.get('window').width;
const PokeFooter = React.memo(
  ({
    gender,
    onPokePress,
    onPokeDismiss,
    name,
  }: {
    gender?: Gender;
    onPokePress: () => void;
    onPokeDismiss: () => void;
    name?: string;
  }) => {
    const { bottom } = useSafeAreaInsets();
    const getPronoun = useCallback((gender?: Gender) => {
      if (!gender) {
        return '';
      }
      return gender?.toLowerCase() == 'female'
        ? 'her'
        : gender?.toLowerCase() == 'male'
        ? 'him'
        : 'them';
    }, []);
    return (
      <View
        style={{
          width: WINDOW_WIDTH,
          paddingTop: dimensions[3],
          paddingBottom: Math.max(dimensions[4], bottom),
          paddingHorizontal: dimensions[4],
          backgroundColor: colors.typography.vampireBlack,
        }}
      >
        <StyledText
          style={{ color: colors.common.white, textAlign: 'center' }}
          variant="b2"
        >
          {`You can poke ${name} and move to the top of ${getPronoun(
            gender
          )} matches!`}
        </StyledText>
        <View style={{ height: dimensions[4] }} />
        <PrimaryButton
          label={`Poke ${getPronoun(gender)}`}
          icon={
            <FastImage
              source={require('@images/poke/poke.webp')}
              style={{ width: dimensions[4], aspectRatio: 1 }}
            />
          }
          onPress={onPokePress}
        />
        <View style={{ height: dimensions[4] }} />
        <StyledText
          variant="b1-m"
          style={{
            color: colors.semantics.cinnamonRedRed_1,
            textAlign: 'center',
          }}
          onPress={onPokeDismiss}
        >
          Don’t want to Poke
        </StyledText>
      </View>
    );
  }
);
const ModalProvider = React.memo(
  ({
    isPopularModalVisible,
    isFreeComModalVisible,
    isGet2xModalVisible,
    isFreeComplimentAvailable,
    onDismissPopularProfileModal,
    onDismissFreeComplimentModal,
    onDismissGetTwoXProfilesModal,
    onOpen2xModal,
    onPressGetTwoXProfiles,
    onPressCompliment,
    onPressFreeCompliment,
    onPressSupervibe,
    localMatchData,
    selfProfilePhoto,
    onPressSchmoozeAnyway,
    onPressUseFreeCompliment,
    twoXMemeProfile,
    isTheOne,
    increaseYourChance,
    onPressSendSupervibe,
    onDismissIsTheOneModal,
    onDismissIcreaseChanceModal,
    onPressIncreaseChanceSchmooze,
    onPressIncreaseChanceSend,
    complimentCount,
    superLikeCount,
    undoYourSnooze,
    onDismissUndoInfo,
  }: {
    isPopularModalVisible: boolean;
    isFreeComModalVisible: boolean;
    isGet2xModalVisible: boolean;
    isFreeComplimentAvailable: boolean;
    onDismissPopularProfileModal: () => void;
    onDismissFreeComplimentModal: () => void;
    onDismissGetTwoXProfilesModal: () => void;
    onOpen2xModal: () => void;
    onPressGetTwoXProfiles: () => void;
    onPressCompliment: () => void;
    onPressFreeCompliment: () => void;
    onPressSupervibe: () => void;
    localMatchData: MatchProfile | undefined;
    selfProfilePhoto: string;
    onPressSchmoozeAnyway: () => void;
    onPressUseFreeCompliment: () => void;
    twoXMemeProfile: MatchProfile | undefined;
    isTheOne: boolean;
    increaseYourChance: boolean;
    onPressSendSupervibe: () => void;
    onDismissIsTheOneModal: () => void;
    onDismissIcreaseChanceModal: () => void;
    onPressIncreaseChanceSchmooze: () => void;
    onPressIncreaseChanceSend: () => void;
    complimentCount: number;
    superLikeCount: number;
    undoYourSnooze: boolean;
    onDismissUndoInfo: () => void;
  }) => {
    return (
      <>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={isPopularModalVisible}
        >
          <Suspense fallback={<View />}>
            <PopularProfileModal
              freeComplimentAvailable={isFreeComplimentAvailable}
              gender={localMatchData?.otherUserProfile.gender}
              name={localMatchData?.otherUserProfile?.firstName ?? ''}
              uri={selfProfilePhoto}
              isVerified={
                localMatchData?.otherUserProfile.isProfileVerified ?? false
              }
              onDismiss={onDismissPopularProfileModal}
              onPressCompliment={onPressCompliment}
              onPressFreeCompliment={onPressFreeCompliment}
              onPressSupervibe={onPressSupervibe}
            />
          </Suspense>
        </Modal>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={isFreeComModalVisible}
        >
          <Suspense fallback={<View />}>
            <FreeComplimentModal
              uri={selfProfilePhoto}
              onDismiss={onDismissFreeComplimentModal}
              onPressSchmoozeAnyway={onPressSchmoozeAnyway}
              onPressUseFreeCompliment={onPressUseFreeCompliment}
            />
          </Suspense>
        </Modal>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={isGet2xModalVisible}
        >
          <Suspense fallback={<View />}>
            <Get2xprofilesModal
              name={twoXMemeProfile?.otherUserProfile.firstName ?? ''}
              uri={
                twoXMemeProfile?.otherUserProfile?.userMedia[0]?.photoUrl ?? ''
              }
              onDismiss={onDismissGetTwoXProfilesModal}
              onOpenModal={onOpen2xModal}
              onPressGetTwoXProfiles={onPressGetTwoXProfiles}
            />
          </Suspense>
        </Modal>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={isTheOne}
        >
          <Suspense fallback={<View />}>
            <IsTheOneModal
              uri={
                localMatchData?.otherUserProfile?.userMedia[0]?.photoUrl ?? ''
              }
              onDismiss={onDismissIsTheOneModal}
              onPressSendSupervibe={onPressSendSupervibe}
            />
          </Suspense>
        </Modal>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={increaseYourChance}
        >
          <Suspense fallback={<View />}>
            <IncreaseYourChanceModal
              count={superLikeCount > 0 ? superLikeCount : complimentCount}
              type={superLikeCount > 0 ? 'Supervibe' : 'Compliment'}
              uri={
                localMatchData?.otherUserProfile?.userMedia[0]?.photoUrl ?? ''
              }
              onDismiss={onDismissIcreaseChanceModal}
              onPressIncreaseChanceSend={onPressIncreaseChanceSend}
              onPressSchmoozeAnyway={onPressIncreaseChanceSchmooze}
            />
          </Suspense>
        </Modal>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={undoYourSnooze}
        >
          <Suspense fallback={<View />}>
            <UndoYourSnoozeModal onClose={onDismissUndoInfo} />
          </Suspense>
        </Modal>
      </>
    );
  }
);

export const getDedupedPendingMatches = (
  profilesList?: ShortcutProfilesQueryData
) => {
  if (!profilesList?.pages?.length) return [];
  const seen = new Set<number>();
  return profilesList.pages
    .flatMap((p) => p.pendingMatchList ?? [])
    .filter(
      (m) =>
        !seen.has(m.otherUserProfile.userId) &&
        seen.add(m.otherUserProfile.userId)
    );
};

const getWeekNumber = (date: Date) => {
  const firstDay = new Date(date.getFullYear(), 0, 1);
  const pastDays = Math.floor((date.getTime() - firstDay.getTime()) / 86400000);
  return Math.ceil((pastDays + firstDay.getDay() + 1) / 7);
};
