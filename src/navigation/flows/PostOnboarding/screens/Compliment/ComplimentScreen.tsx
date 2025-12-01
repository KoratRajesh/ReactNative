import { StackActions } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppState,
  AppStateStatus,
  Keyboard,
  Modal,
  Platform,
  View,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import { BottomSheet, BottomSheetRef, ScreenFrame } from '@components';
import { colors } from '@foundation';
import {
  ComplimentItemData,
  LocalComplimentData,
  ShortcutProfilesQueryData,
  useFetchAvailableItems,
  useFetchInitData,
  useFetchSingleFlowProducts,
  useInitDataMutation,
  useLocalComplimentData,
  useMatchFeedbackNudge,
  usePendingMatches,
  usePurchaseDropOffMutation,
  useReactToMatchMutation,
  useUserDetailsQuery,
  useWidgetEventsMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import ComplimentSection from './components/Compliment';

import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';

import { PaymentInvoiceModal } from '../../components';
import ComplimentHeader from '../../components/profile/PendingMatchCard/components/ComplimentHeader';
import { RenderedCompliment } from './components';

import { SectionType } from '@api/v1';
import { Compliment, PurchasableGroupTypes } from '@types';
import { Props } from './types';

import { EVENT_NAME } from '@api/utils';
import { ReactToMatchData } from '@api/v1/matches/types';
import { TwoXMemeMatchQueryData } from '@hooks/matchData/useTwoXMemePendingMatches';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { useQueryClient } from '@providers';
import remoteConfig from '@react-native-firebase/remote-config';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { QueryKeyGenerator } from '@utils';
import { getDedupedPendingMatches } from '../MatchRec/MatchRecScreen';
import { SchmoozedYouSheet } from '../MatchRec/components';
import styles from './styles';
import { PurchaseDropOffPayload } from '@api/v1/products/types';
const ComplimentScreen = ({ navigation, route }: Props) => {
  const scrollRef = useRef<ScrollView>(null);
  const { mutateAsync: mutateWidgetEvents } = useWidgetEventsMutation({});
  const complementSentRef = useRef(false);
  const {
    index,
    section: selectedSection,
    memes,
    startTime,
    profileID,
    userProfile,
    fromAICompliment,
  } = route.params;
  const { data: availableItems } = useFetchAvailableItems();
  const successSheetRef = useRef<BottomSheetRef>(null);
  const { top } = useSafeAreaInsets();
  const [compliments, setCompliments] = useState<Compliment[]>();
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const queryClient = useQueryClient();
  // const { data: offerLimits } = useFetchOfferLimits();
  const { setMatchFeedbackNudge } = useMatchFeedbackNudge();
  const userType = remoteConfig().getString('ai_compliment_variant') || 'A';

  const complimentScreenStartTime = useRef<number>(Date.now());
  const { data: isOffersFlowEnabled } = useFetchInitData({
    select: (data) => data.isOffersFlowEnabled,
  });

  const { data: products } = useFetchSingleFlowProducts({
    flowName: ProductFlow.ExhaustionFlowCompliment,
  });
  //TODO:==> update this
  // const { data: dropoffProducts } = useFetchSingleFlowProducts({
  //   flowName: ProductFlow.PurchaseDropOffFlow,
  // });
  // const checkForSubscriptionOfferEligibility = useCallback(() => {
  //   const flowDetails =
  //     dropoffProducts?.data?.flowDetails?.[ProductFlow.PurchaseDropOffFlow] ??
  //     [];
  //   return flowDetails.some(
  //     (item) => item?.productDetails?.some((plan) => plan?.isOffer) ?? false
  //   );
  // }, [dropoffProducts?.data?.flowDetails]);

  // const isIosSubscriptionOffersEnabled = useMemo(() => {
  //   if (Platform.OS === 'android') return true;
  //   return products?.data.isIosSubscriptionOffersEnabled ?? false;
  // }, [products?.data.isIosSubscriptionOffersEnabled]);

  const hasOffers = useMemo(() => {
    const flowDetails =
      products?.data?.flowDetails?.[ProductFlow.ExhaustionFlowCompliment] ?? [];
    return flowDetails.length > 0;
  }, [products?.data?.flowDetails]);

  const [totalBackgroundTime, setTotalBackgroundTime] = useState(0);
  const { data: matchList } = usePendingMatches({
    select: (data) => data.pendingMatchList,
    notifyOnChangeProps: ['data'],
  });

  const localMatch = useMemo(() => {
    if (userProfile) {
      return userProfile;
    } else if (profileID) {
      const twoXMemePendingMatchs =
        queryClient.getQueryData<TwoXMemeMatchQueryData>(
          QueryKeyGenerator.TwoXMemePendingMatches()
        );
      const list = twoXMemePendingMatchs?.pendingMatchList ?? [];
      const selectedProfile = list.find((user) => {
        return user?.otherUserProfile?.userId === profileID;
      });
      return selectedProfile;
    } else if (matchList && matchList.length > 0) {
      return matchList[0];
    }
    return null;
  }, [matchList, userProfile, profileID, queryClient]);

  const isOpenPurchaseScreen = useRef(false);
  const { mutateAsync: markPurchaseDropoff } = usePurchaseDropOffMutation({});
  const callPurchaseDropOffAPI = useCallback(() => {
    const time_spent_ms = Math.floor(
      Math.max(
        Date.now() - complimentScreenStartTime.current - totalBackgroundTime,
        0
      ) / 1000
    );
    // const nudgePrompted = route.params.nudgePrompted ?? false;
    const other_user_id = localMatch?.otherUserProfile.userId;
    const dropOffPayload: PurchaseDropOffPayload = {
      drop_off_type: 4,
      flow_name: null,
      product_details: {
        base_plan_identifier: null,
        is_offer: null,
        offer_identifier: null,
        price: null,
        product_group_type: null,
        product_sku_id: null,
        product_type: null,
        validity_type: null,
      },
      screen_name: null,
      source_name: 'Profilerec Compliments', // nudgePrompted ? 'Popular profile' : 'Profilerec Compliments',
      time_spent_ms,
    };
    if (other_user_id) dropOffPayload.other_user_id = other_user_id;
    markPurchaseDropoff({ payload: dropOffPayload });
  }, [
    localMatch?.otherUserProfile.userId,
    markPurchaseDropoff,
    // route.params.nudgePrompted,
    totalBackgroundTime,
  ]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (!isOpenPurchaseScreen.current) {
        callPurchaseDropOffAPI();
      }
      if (e.data.action.type === 'GO_BACK') {
        route.params?.onClose?.();
      }
      if (complementSentRef.current === false) {
        mutateWidgetEvents({ eventName: EVENT_NAME.COMPLIMENT_TYPED_DROPOFF });
      }
    });
    return unsubscribe;
  }, [callPurchaseDropOffAPI, mutateWidgetEvents, navigation, route.params]);

  const appState = useRef(AppState.currentState);
  const backgroundStartTime = useRef<number | null>(null);
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (
        appState.current.match(/active|inactive/) &&
        nextAppState === 'background'
      ) {
        backgroundStartTime.current = Date.now();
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
  }, [totalBackgroundTime]);

  const { mutate } = useReactToMatchMutation({
    onSuccess: (data) => {
      const complimentsLeft = data.itemsAvailable.compliment;
      updateFreeComplimentState();
      setTimeout(() => {
        Toast.show({
          topOffset: top * 2,
          type: 'infoToast',
          props: {
            text1: `${complimentsLeft} Compliments left`,
          },
        });
        if (isOffersFlowEnabled && complimentsLeft === 0 && hasOffers) {
          isOpenPurchaseScreen.current = true;
          navigation.navigate('Monetization', {
            screen: 'ExhaustionOffers',
            params: {
              groupType: 'COMPLIMENT',
              flow: 'EXHAUSTION',
              source: 'Compliment Exhaustion',
              otherUserId: localMatch?.otherUserProfile.userId,
            },
          });
        }
      }, 1500);
    },
  });

  const { mutate: initMutate } = useInitDataMutation();
  const { data: userDetails } = useUserDetailsQuery({});
  const { data: config } = useFetchInitData();
  const updateFreeComplimentState = () => {
    if (config?.userAppConfig?.isFreeComplimentAvailable) {
      initMutate({
        isFreeComplimentAvailable: false,
        freeComplimentExpiryTime: 0,
      });
    }
  };

  const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const { data: localComplimentData } = useLocalComplimentData();
  const normalizedWordSimilarity = (str1: string, str2: string): number => {
    const normalize = (str: string) =>
      str
        .toLowerCase()
        .replace(/[^\w\s]/g, '')
        .trim();

    const normalized1 = normalize(str1);
    const normalized2 = normalize(str2);

    if (normalized1 === normalized2) return 1.0;

    const words1 = normalized1.split(/\s+/).filter((word) => word.length > 0);
    const words2 = normalized2.split(/\s+/).filter((word) => word.length > 0);

    if (words1.length === 0 && words2.length === 0) return 1.0;
    if (words1.length === 0 || words2.length === 0) return 0.0;

    // Calculate word-level Jaccard similarity
    const set1 = new Set(words1);
    const set2 = new Set(words2);
    const intersection = new Set([...set1].filter((word) => set2.has(word)));
    const union = new Set([...set1, ...set2]);

    return Math.round((intersection.size / union.size) * 100) / 100;
  };

  const eligible_for_ai_compliment = useMemo(
    () =>
      localMatch?.otherUserProfile.gender === 'Female' &&
      userDetails?.gender === 'Male' &&
      (config?.isAiComplimentEnabled ?? false),
    [
      config?.isAiComplimentEnabled,
      localMatch?.otherUserProfile.gender,
      userDetails?.gender,
    ]
  );

  const povList = useMemo(() => {
    const povArray = localMatch?.matchCompatibility?.pov ?? [];
    return povArray.filter((item) => item.cardType === 'schmooze_predicts');
  }, [localMatch?.matchCompatibility?.pov]);

  const setInitialData = useCallback(() => {
    const sectionsMap = new Map<SectionType, ComplimentItemData>();
    const localData = queryClient.getQueryData<LocalComplimentData>(
      QueryKeyGenerator.LocalComplimentData()
    );
    if (!localMatch || !localData) return sectionsMap;
    const getCompliment = (section: SectionType) => {
      const complimentDraft =
        localData.complimentableSections.get(section)?.complimentDraft ?? '';
      return complimentDraft;
    };
    const selectedSection = route.params.section;
    if (localMatch.otherUserProfile.userMedia.length > 0) {
      sectionsMap.set('PHOTO_DUMP', {
        complimentDraft: getCompliment('PHOTO_DUMP'),
        id: 'PHOTO_DUMP',
        isSelected: selectedSection === 'PHOTO_DUMP',
        title: 'Photos',
      });
    }

    if (povList.length > 0) {
      sectionsMap.set('POV_MEMES', {
        complimentDraft: getCompliment('POV_MEMES'),
        id: 'POV_MEMES',
        isSelected: selectedSection === 'POV_MEMES',
        title: 'Compatible memes',
      });
    }

    if (localMatch.otherUserProfile.bioPromptResponses.length > 0) {
      sectionsMap.set('PROMPTS', {
        complimentDraft: getCompliment('PROMPTS'),
        id: 'PROMPTS',
        isSelected: selectedSection === 'PROMPTS',
        title: 'Prompts',
      });
    }
    if (localMatch.otherUserProfile.userMemeInsights.length > 0) {
      sectionsMap.set('USER_MEME_INSIGHTS', {
        complimentDraft: getCompliment('USER_MEME_INSIGHTS'),
        id: 'USER_MEME_INSIGHTS',
        isSelected: selectedSection === 'USER_MEME_INSIGHTS',
        title: 'My personality',
      });
    }

    if (
      localMatch.otherUserProfile.ugcUserData.profileUgcMemes.items.length > 0
    ) {
      sectionsMap.set('UGC_MEMES', {
        complimentDraft: getCompliment('UGC_MEMES'),
        id: 'UGC_MEMES',
        isSelected: selectedSection === 'UGC_MEMES',
        title: 'My Memes',
      });
    }

    if (localMatch.otherUserProfile.watchlist.length > 0) {
      sectionsMap.set('WATCHLIST', {
        complimentDraft: getCompliment('WATCHLIST'),
        id: 'WATCHLIST',
        isSelected: selectedSection === 'WATCHLIST',
        title: 'Bingelist',
      });
    }

    if (localMatch.otherUserProfile.artists.length > 0) {
      sectionsMap.set('ARTISTS', {
        complimentDraft: getCompliment('ARTISTS'),
        id: 'ARTISTS',
        isSelected: selectedSection === 'ARTISTS',
        title: 'Playlist',
      });
    }

    queryClient.setQueryData<LocalComplimentData>(
      QueryKeyGenerator.LocalComplimentData(),
      (prev: LocalComplimentData) => {
        return {
          ...prev,
          complimentableSections: sectionsMap,
          currentCompliment: sectionsMap.get(
            route.params.section
          ) as ComplimentItemData,
          meta: {
            ...prev.meta,
            firstName: localMatch.otherUserProfile.firstName,
          },
        };
      }
    );
  }, [localMatch, povList.length, queryClient, route.params.section]);

  const [invoiceTitle, setInvoiceTitle] = useState('');
  const commonMixPanelProperties = useMemo(() => {
    const profileData = localMatch?.otherUserProfile;
    if (!profileData) return {};
    return {
      popular_profile_nudge_shown: route.params.nudgePrompted ?? false,
      availableItems: availableItems?.itemsAvailable?.compliment ?? 0,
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
      from_shortcut: userProfile !== undefined,
      has_compliment_balance:
        (availableItems?.itemsAvailable?.compliment ?? 0) > 0,
      has_supervibe_balance:
        (availableItems?.itemsAvailable?.superlike ?? 0) > 0,
    };
  }, [
    availableItems?.itemsAvailable?.compliment,
    availableItems?.itemsAvailable?.superlike,
    localMatch?.otherUserProfile,
    route.params.nudgePrompted,
    userDetails?.gender,
    userDetails?.userId,
    userProfile,
  ]);

  const logComplementEvents = useCallback(
    (
      eventType: EventEnum,
      eventName: string,
      properties?: Record<string, unknown>
    ) => {
      const time_spent =
        startTime > 0
          ? Math.floor(
              Math.max(Date.now() - startTime - totalBackgroundTime, 0) / 1000
            )
          : 0;
      AnalyticsManager.logEvent({
        eventType,
        eventName,
        properties: {
          ...commonMixPanelProperties,
          ...(properties ?? {}),
          time_spent,
          compliment_balance: availableItems?.itemsAvailable?.compliment ?? 0,
          has_compliment_balance:
            (availableItems?.itemsAvailable?.compliment ?? 0) > 0,
          screen_ab_exp_variant: userType,
          screen_ab_exp_name: 'ai_compliment_variant',
          screen_ab_platform: 'Firebase',
          eligible_for_ai_compliment,
        },
      });
    },
    [
      availableItems?.itemsAvailable?.compliment,
      commonMixPanelProperties,
      eligible_for_ai_compliment,
      startTime,
      totalBackgroundTime,
      userType,
    ]
  );

  const onPaymentSuccess = useCallback(
    (
      type: PurchasableGroupTypes | '',
      label: string,
      didBuyAnything?: boolean
    ) => {
      if (didBuyAnything) {
        setType(type);
        setInvoiceTitle(label);
        setIsInvoiceModalVisible(true);
      } else {
        // userDropOff(type);
        // const isEligible = checkForSubscriptionOfferEligibility();
        // const canShowComplimentDropOffer =
        //   !isMatchRecNudgeShown &&
        //   isNudgeEligible(
        //     'DROP_OFF_OFFER_COMPLIMENT',
        //     localMatch?.otherUserProfile.userId ?? -1
        //   );
        // if (
        //   canShowComplimentDropOffer &&
        //   (offerLimits?.availableTriggerLimits?.premiumOffers ?? 0) > 0 &&
        //   !offerLimits?.idsRef.has(localMatch?.otherUserProfile.userId ?? -1) &&
        //   !availableItems?.hasPremium &&
        //   isIosSubscriptionOffersEnabled &&
        //   isEligible
        // ) {
        //   setMatchRecNudgeShown(true);
        //   markNudgeShown(
        //     'DROP_OFF_OFFER_COMPLIMENT',
        //     localMatch?.otherUserProfile.userId ?? -1
        //   );
        //   setTimeout(() => {
        //     Keyboard.dismiss();
        //   }, 500);
        //   setTimeout(() => {
        //     // navigation.navigate('PremiumDiscount', {
        //     //   groupType: 'COMPLIMENT',
        //     //   fromScreen: OfferVisibleOn.MATCH_REC,
        //     //   matchId: localMatch?.otherUserProfile.userId ?? -1,
        //     //   onSuccess: onOfferPaymentSuccess,
        //     //   source: 'Subscription Offer Bottom Sheet (Compliment drop off)',
        //     // });
        //   }, 1000);
        //   queryClient.setQueryData<LocalComplimentData>(
        //     QueryKeyGenerator.LocalComplimentData(),
        //     (prev: LocalComplimentData) => {
        //       return {
        //         ...prev,
        //         meta: {
        //           ...prev.meta,
        //           showComplimentNudge: true,
        //           complimentSection: route.params.section,
        //         },
        //       };
        //     }
        //   );
        // }
      }
    },
    []
  );

  const onPressSwipeMemes = () => {
    primitiveStorage.delete(MetaInfoStorageKeys.MatchRecData);
    primitiveStorage.delete(MetaInfoStorageKeys.MatchRecTimestamp);
    navigation.dispatch(StackActions.popToTop());
  };

  const reactToMatch = useCallback(
    (compliment: Compliment) => {
      const nudgePrompted = route.params.nudgePrompted ?? false;
      const localData = queryClient.getQueryData<LocalComplimentData>(
        QueryKeyGenerator.LocalComplimentData()
      );
      const aiMessage = localData?.currentCompliment.aiCompliment ?? '';
      const option_index = localData?.currentCompliment.option_index;
      const item_index = localData?.currentCompliment.item_index;
      const is_edited =
        aiMessage.length > 0 && aiMessage !== compliment.message;
      logComplementEvents(EventEnum.RizzCenter, 'Send button clicked', {
        complimented_field: compliment.section,
        is_edited: is_edited,
        ai_compliment: aiMessage,
        option_index,
        item_index,
      });
      if (availableItems && availableItems.itemsAvailable.compliment < 1) {
        logComplementEvents(
          EventEnum.RizzCenter,
          'Rizz Purchase Screen Appeared V2',
          {
            screen_ab_exp_variant: userType,
            screen_ab_exp_name: 'ai_compliment_variant',
            screen_ab_platform: 'Firebase',
            eligible_for_ai_compliment: eligible_for_ai_compliment,
          }
        );
        isOpenPurchaseScreen.current = true;
        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'COMPLIMENT',
            isSwipeable: false,
            onSuccess: onPaymentSuccess,
            source: nudgePrompted
              ? 'Popular profile'
              : 'Profilerec Compliments',
            forAiCompliment:
              localMatch?.otherUserProfile?.gender === 'Female' &&
              userDetails?.gender === 'Male',
            otherUserId: localMatch?.otherUserProfile.userId,
          },
        });
      } else {
        if (compliment.message.length > 0) {
          const compliments: Compliment[] = [];
          if (aiMessage.length > 0) {
            compliment.aiMessage = aiMessage;
            const similarity = normalizedWordSimilarity(
              compliment.message,
              aiMessage
            );
            compliment.aiMessageSimilarityScore = similarity;
          }
          if (
            compliment.section === 'WATCHLIST' &&
            compliment.meta?.watchlist
          ) {
            const { name, ...rest } = compliment.meta.watchlist;
            console.log(name);
            compliment.meta.watchlist = rest;
          }
          compliments.push(compliment);
          Keyboard.dismiss();
          successSheetRef.current?.present();
          let count =
            primitiveStorage.getNumber(MetaInfoStorageKeys.MatchRecCount) ?? 0;
          primitiveStorage.set(MetaInfoStorageKeys.MatchRecCount, count + 1);
          count =
            primitiveStorage.getNumber(MetaInfoStorageKeys.MatchRecCount) ?? 0;
          if (userProfile === undefined && count > 2) {
            setTimeout(() => {
              primitiveStorage.delete(MetaInfoStorageKeys.MatchRecData);
              primitiveStorage.delete(MetaInfoStorageKeys.MatchRecTimestamp);
              navigation.dispatch(StackActions.popToTop());
            }, 2500);
          }
          setCompliments(compliments);
        }
      }
    },
    [
      availableItems,
      eligible_for_ai_compliment,
      localMatch?.otherUserProfile?.gender,
      localMatch?.otherUserProfile.userId,
      logComplementEvents,
      navigation,
      onPaymentSuccess,
      queryClient,
      route.params.nudgePrompted,
      userDetails?.gender,
      userProfile,
      userType,
    ]
  );

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onTap0Count = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (availableItems && availableItems.itemsAvailable.compliment < 1) {
      logComplementEvents(EventEnum.MatchRecCard, 'compliments tab', {
        section: 'Balance',
        screen_ab_exp_variant: userType,
        screen_ab_exp_name: 'ai_compliment_variant',
        screen_ab_platform: 'Firebase',
        eligible_for_ai_compliment: eligible_for_ai_compliment,
      });
      isOpenPurchaseScreen.current = true;
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'COMPLIMENT',
          isSwipeable: false,
          onSuccess: onPaymentSuccess,
          source: 'Profilerec Compliments',
          forAiCompliment:
            localMatch?.otherUserProfile?.gender === 'Female' &&
            userDetails?.gender === 'Male',
          otherUserId: localMatch?.otherUserProfile.userId,
        },
      });
    }
  };

  //Shortcut Continuous Flow
  const [shortcutProfileIndex, setShortcutProfileIndex] = useState<
    number | null
  >(null);
  const callNextProfileAction = useRef(false);
  const findShortcutProfileIndex = useCallback(() => {
    if (shortcutProfileIndex !== null) return;
    const profilesList = queryClient.getQueryData<ShortcutProfilesQueryData>(
      QueryKeyGenerator.ShortcutPendingMatches()
    );
    const filterList = getDedupedPendingMatches(profilesList);
    if (filterList.length === 0) return;
    const liveIndex = filterList.findIndex(
      (p) => p.otherUserProfile.userId === userProfile?.otherUserProfile?.userId
    );
    setShortcutProfileIndex(liveIndex >= 0 ? liveIndex : null);
  }, [
    queryClient,
    shortcutProfileIndex,
    userProfile?.otherUserProfile?.userId,
  ]);

  useEffect(() => {
    if (userProfile === undefined) return;
    findShortcutProfileIndex();
  }, [findShortcutProfileIndex, userProfile]);

  const navigateBack = useCallback(() => {
    navigation.dispatch(StackActions.pop());
  }, [navigation]);

  const navigateToShortcutNextProfile = useCallback(() => {
    if (callNextProfileAction.current) return;
    callNextProfileAction.current = true;
    const profilesList = queryClient.getQueryData<ShortcutProfilesQueryData>(
      QueryKeyGenerator.ShortcutPendingMatches()
    );
    const filterList = getDedupedPendingMatches(profilesList);
    if (filterList.length === 0) {
      return navigateBack();
    }
    const liveIndex = filterList.findIndex(
      (p) => p.otherUserProfile.userId === userProfile?.otherUserProfile?.userId
    );
    let nextIndex: number = 0;
    if (liveIndex >= 0) {
      nextIndex = liveIndex + 1;
    } else if (shortcutProfileIndex) {
      nextIndex = shortcutProfileIndex;
    }
    if (nextIndex >= filterList.length) {
      nextIndex = 0;
    }
    if (nextIndex >= filterList.length) {
      return navigateBack();
    }
    const nextMatch = filterList[nextIndex];
    const isSameProfile =
      nextMatch?.otherUserProfile?.userId ===
      userProfile?.otherUserProfile?.userId;
    if (!nextMatch || isSameProfile) {
      return navigateBack();
    }
    const isSchmooze = nextMatch.matchDetails.otherUserStatus ?? false;
    navigateBack();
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
    navigateBack,
    navigation,
    queryClient,
    shortcutProfileIndex,
    userProfile?.otherUserProfile?.userId,
  ]);

  const onDismissSuccessModal = () => {
    const nudgePrompted = route.params.nudgePrompted ?? false;
    const complimentedFromPopularNudge = route.params.flow === 'popular-nudge';
    const compData = queryClient.getQueryData<LocalComplimentData>(
      QueryKeyGenerator.LocalComplimentData()
    );
    logComplementEvents(EventEnum.RizzCenter, 'Complement sent', {
      complimented_field:
        compData?.currentCompliment?.complimentData?.section ??
        compData?.currentCompliment?.id ??
        'NA',
      // is_edited: AiComplimentMatchInfo.isEdited,
    });
    const rawTimeSpent = startTime > 0 ? Date.now() - startTime : 0;
    const timeSpent = Math.max(rawTimeSpent - totalBackgroundTime, 0);
    const complimentPayload: ReactToMatchData = {
      status: 'compliment',
      matchReaction: 'compliment',
      complimentBuyDropOffNudgeMeta: {
        nudgeShown: compData?.meta?.nudgeShown ?? false,
      },

      screenType: userProfile !== undefined ? 'SHORTCUT' : 'PENDING_MATCH',
      screenTimeMs: timeSpent,
      popularProfileNudgeMeta: {
        nudgedFor: complimentedFromPopularNudge ? 'COMPLIMENT' : 'NA',
        userAction: nudgePrompted
          ? complimentedFromPopularNudge
            ? 'REACTED'
            : 'SKIPPED'
          : 'NA',
        nudgePrompted,
      },
      userActions: {
        compliments,
      },
    };
    setMatchFeedbackNudge({
      name: localMatch?.otherUserProfile.firstName ?? '',
      photoUrl: localMatch?.otherUserProfile.userMedia[0].photoUrl ?? '',
      userId: localMatch?.otherUserProfile.userId ?? -1,
      itsSchmooze: true,
    });
    complementSentRef.current = true;
    mutate({
      matchId: localMatch?.otherUserProfile.userId ?? 0,
      payload: complimentPayload,
      isVerified: localMatch?.otherUserProfile.isProfileVerified ?? false,
    });
  };

  const onPressCompliment = useCallback(
    (message: string) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      if (
        !localComplimentData ||
        !localComplimentData.currentCompliment.complimentData
      ) {
        return;
      }
      reactToMatch({
        ...localComplimentData.currentCompliment.complimentData,
        message: message.replaceAll('\n', ' '),
      });
    },
    [localComplimentData, reactToMatch]
  );

  useEffect(() => {
    setInitialData();
  }, [setInitialData]);

  const [keyboardHeight, setKeyboardHeight] = useState(0);
  useEffect(() => {
    const listenerShow = Keyboard.addListener('keyboardDidShow', (event) =>
      setKeyboardHeight(event.endCoordinates.height)
    );
    const listenerHide = Keyboard.addListener('keyboardDidHide', () =>
      setKeyboardHeight(0)
    );
    return () => {
      listenerShow.remove();
      listenerHide.remove();
    };
  }, []);

  if (!localMatch) {
    return;
  }

  return (
    <ScreenFrame
      colors={[colors.common.white, colors.common.white]}
      shouldCloseKeyboard={false}
    >
      <View style={styles.wrapper}>
        <ComplimentHeader
          navigateToPrevScreen={navigateToPrevScreen}
          eligibleForAiCompliment={
            localMatch?.otherUserProfile?.gender === 'Female' &&
            userDetails?.gender === 'Male'
          }
          onTap0Count={onTap0Count}
        />
        <KeyboardAdjustableFrame
          style={{
            marginBottom: keyboardHeight > 0 ? 8 : 24,
          }}
        >
          <ScrollView
            ref={scrollRef}
            automaticallyAdjustContentInsets
            bounces={false}
            keyboardShouldPersistTaps={'always'}
            contentContainerStyle={{
              flexGrow: 1,
              flex: 1,
            }}
          >
            <RenderedCompliment
              profileID={profileID}
              userProfile={userProfile}
              initialParams={{
                index,
                section: selectedSection,
                memes,
              }}
            />
          </ScrollView>
          <View
            style={{
              paddingBottom:
                Platform.OS === 'ios' ? (keyboardHeight > 300 ? 16 : 0) : 0,
              paddingTop: 8,
            }}
          >
            <ComplimentSection
              fromAICompliment={fromAICompliment}
              matchUserId={localMatch.otherUserProfile.userId}
              showAICompliment={eligible_for_ai_compliment}
              onPressSend={onPressCompliment}
            />
          </View>
        </KeyboardAdjustableFrame>
      </View>
      <BottomSheet
        ref={successSheetRef}
        enablePanDownToClose={false}
        handleIndicatorStyle={{ opacity: 0 }}
        snapPoints={['100%']}
        backgroundStyle={{
          backgroundColor: colors.background.tidalGreen,
        }}
        onDismiss={onDismissSuccessModal}
      >
        <SchmoozedYouSheet
          action="compliment"
          forShortcut={userProfile !== undefined}
          name={localMatch ? localMatch.otherUserProfile.firstName : ''}
          showClose={userProfile !== undefined}
          userId={localMatch.otherUserProfile.userId}
          navigateToShortcutNextProfile={
            userProfile ? navigateToShortcutNextProfile : undefined
          }
          navigateToSwipeMemes={
            (primitiveStorage.getNumber(MetaInfoStorageKeys.MatchRecCount) ??
              0) <= 2
              ? onPressSwipeMemes
              : undefined
          }
          photoUrl={
            localMatch ? localMatch.otherUserProfile.userMedia[0].photoUrl : ''
          }
        />
      </BottomSheet>
      <Modal transparent animationType="fade" visible={isInvoiceModalVisible}>
        <PaymentInvoiceModal
          title={invoiceTitle}
          type={type}
          onClose={() => setIsInvoiceModalVisible(false)}
        />
      </Modal>
    </ScreenFrame>
  );
};

export default ComplimentScreen;
