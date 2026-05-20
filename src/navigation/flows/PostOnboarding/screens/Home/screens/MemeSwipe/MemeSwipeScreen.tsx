import * as Haptics from 'expo-haptics';

import {
  AnalyticsManager,
  EventEnum,
  MemeSwipeCountManager,
  NotificationManager,
} from '@managers';
import { AppState, Modal, View } from 'react-native';
import { BottomSheet, BottomSheetRef, ScreenFrame } from '@components';
import {
  ContentContainer,
  Header,
  MatchAiProfileNudge,
  MemeCreatorInfoBottomSheet,
  MemeReasonBottomSheet,
  MemeShareSheet,
  MemeSourceInfoBottomSheet,
  MoreOptionsBottomSheet,
  PeopleFinderNudge,
  ReportPostBottomSheet,
} from './components';
import {
  InterventionQueryData,
  LocalIntervention,
  // useAiProfileFeatureStatus,
  useFetchInitData,
  useFetchMemesQuery,
  useInitDataMutation,
  useInterventionDataQuery,
  useInterventionQueue,
  useMatchEquationQuery,
  useMatchFeedbackNudge,
  usePendingMatches,
  // useShortcutTabVisible,
  // useShortcutTooltipNudge,
  useShouldShowMatchFeedback,
  useSwipeContentMutation,
  useSwipeableContent,
  useUserDetailsMutation,
  useUserDetailsQuery,
  useViewProfileMutation,
} from '@hooks';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { QueryKeyGenerator, getCanFetchMoreMatches } from '@utils';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useIsFocused, useNavigation } from '@react-navigation/native';

import BookmarkPopupView from './components/BookmarkPopupView';
import Constants from 'expo-constants';
import FastImage from '@d11/react-native-fast-image';
import { MatchRecFeedbackSheet } from '../../../MatchFeedback/components';
import { MemeShareSheetProvider } from './providers';
import type { MemeSwipeableItem } from '@types';
import MoreSectionSheet from '../../../UserProfile/screens/UserProfileEdit/components/MoreSectionSheet';
import { NavigationProp } from './types';
import { NewInsightSnackbar } from '../../../MemePersonalityInsights/components';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
// import RushedSwipesDetected from '../../../BehaviorScore/components/RushedSwipesDetected';
// import { ShortcutIntroduction } from '@navigation/flows/PostOnboarding/components';
import ShortcutNudgeModal from '../Shortcut/components/ShortcutNudgeModal';
// import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';
import Toast from 'react-native-toast-message';
import { TwoxProfilesActivatedModal } from '../../../MatchRec/components';
// import { UniDirectionalSwipeDetected } from '../../../BehaviorScore/components';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import { dimensions } from '@foundation';
import styles from './styles';
import { usePremiumOfferinterventionHandler } from './hooks';
import { useQueryClient } from '@providers';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';

const MIN_MEMES_COUNT: number =
  Constants.expoConfig?.extra?.renderedSwipeableMemesCount;
// TODO: remove this context provider later

const MemeSwipeScreen = () => {
  const { top, bottom } = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const wrapperStyle = useMemo(
    () => ({ paddingTop: Math.max(top, dimensions[12]) }),
    [top]
  );

  const { data: appconfig } = useFetchInitData();
  const config = appconfig?.userAppConfig;
  const hasSignedUpViaEmail = appconfig?.hasSignedUpViaEmail ?? false;

  const { processNextIntervention, addIntervention } = useInterventionQueue();

  const residualTime = useRef(0);
  const trackingTime = useRef(new Date());

  const isFocused = useIsFocused();
  const navigation = useNavigation<NavigationProp>();

  useEffect(() => {
    if (isFocused) {
      trackingTime.current = new Date();
    } else {
      residualTime.current +=
        new Date().getTime() - trackingTime.current.getTime();
    }
  }, [isFocused]);
  const appState = useRef(AppState.currentState);

  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });

  /**
   * Handle interventions
   * 1. Notification prompt
   *     If user has granted permission, show email security prompt intervention only if user has not signed up via email.
   *     If user has not granted permission, show notification prompt intervention.
   * 2. Edit profile prompt
   */
  const showenEmailSecurityIntervention = useRef(false);
  const handleInterventions = useCallback(async () => {
    console.log('handleInterventions');
    if (!config) return;
    const showInterventions = primitiveStorage.getBoolean(
      MetaInfoStorageKeys.ShowMatchRecInterventions
    );
    console.log('showInterventions', showInterventions);
    if (!showInterventions) return;
    primitiveStorage.set(MetaInfoStorageKeys.ShowMatchRecInterventions, false);
    console.log('config', config.matchRecCount);
    if (config.matchRecCount === 1) {
      const status = await NotificationManager.getPermissionStatus();
      const isPermissionGranted = status === 'GRANTED';
      if (isPermissionGranted) {
        console.log('isPermissionGranted', isPermissionGranted);
        if (!config.editProfileInterventionShownAt && percentComplete < 80) {
          console.log('showing edit profile intervention');

          addIntervention({
            type: 'SHOW_EDIT_PROFILE_INTERVENTION',
            is_local: true,
          } as LocalIntervention);

          return;
        } else {
          if (
            !hasSignedUpViaEmail &&
            !showenEmailSecurityIntervention.current
          ) {
            showenEmailSecurityIntervention.current = true;
            addIntervention({
              type: 'SHOW_EMAIL_SECURITY_INTERVENTION',
              is_local: true,
            } as LocalIntervention);
            return;
          }
        }
      } else {
        if (!config.notificationPromptShownAt) {
          addIntervention({
            type: 'SHOW_NOTIFICATION_INTERVENTION',
            is_local: true,
          } as LocalIntervention);
          return;
        }
      }
    } else if (config.matchRecCount === 2) {
      if (!config.editProfileInterventionShownAt && percentComplete < 80) {
        addIntervention({
          type: 'SHOW_EDIT_PROFILE_INTERVENTION',
          is_local: true,
        } as LocalIntervention);
        return;
      } else {
        if (!hasSignedUpViaEmail && !showenEmailSecurityIntervention.current) {
          showenEmailSecurityIntervention.current = true;
          addIntervention({
            type: 'SHOW_EMAIL_SECURITY_INTERVENTION',
            is_local: true,
          } as LocalIntervention);

          return;
        }
      }
    }
  }, [addIntervention, config, hasSignedUpViaEmail, percentComplete]);

  useEffect(() => {
    if (!config) return;
    handleInterventions();
  }, [handleInterventions, config]);

  //Behavior Score Logic Start
  const { data: interventionData } = useInterventionDataQuery();
  // const [isUniDirectionalSwipeDetected, setIsUniDirectionalSwipeDetected] =
  //   useState(false);
  // const [isRushedSwipesDetected, setIsRushedSwipesDetected] = useState(false);
  // const [unidirectionalInfo, setUnidirectionalInfo] = useState<{
  //   title: string;
  //   info: string;
  //   highlightedWords: string[];
  // }>({ title: '', info: '', highlightedWords: [] });
  // const [oldScore, setOldScore] = useState(0);
  // const openHowToUseSchmooze = useCallback(() => {
  //   setIsUniDirectionalSwipeDetected(false);
  //   navigation.navigate('BehaviorScore', { screen: 'HowToUseSchmooze' });
  // }, [navigation]);
  // const openBehaviorScore = useCallback(() => {
  //   navigation.navigate('BehaviorScore', { screen: 'BehaviorScoreHome' });
  // }, [navigation]);

  const [showNudgeShortcut, setShowNudgeShortcut] = useState(false);
  const [shortcutNudgeTimerSecond, setShortcutNudgeTimerSecond] = useState(0);
  /*const onCloseRushSwipeModal = useCallback(() => {
    setIsRushedSwipesDetected(false);
    setTimeout(() => {
      if (interventionData?.showRushedSwipesDetected?.showShortcutNudge) {
        setShortcutNudgeTimerSecond(0);
        setShowNudgeShortcut(true);
        queryClient.setQueryData(
          QueryKeyGenerator.Intervention(),
          (data: InterventionQueryData) => {
            return {
              ...data,
              showRushedSwipesDetected: {
                ...data.showRushedSwipesDetected,
                showShortcutNudge: false,
              },
            };
          }
        );
      }
    }, 500);
  }, [
    interventionData?.showRushedSwipesDetected?.showShortcutNudge,
    queryClient,
  ]);*/
  const openShortcutScreen = useCallback(() => {
    setShowNudgeShortcut(false);
    AnalyticsManager.logEvent({
      eventType: EventEnum.Shortcut,
      eventName: 'Nudge CTA',
    });
    navigation.navigate('Home', {
      screen: 'Shortcut',
      params: {},
    });
  }, [navigation]);

  const { openOfferScreen: openSinglesDayOfferScreen } =
    usePremiumOfferinterventionHandler({
      flow: 'singlesDay',
      flowName: ProductFlow.SinglesDayOffer,
      interventionKey: 'showSinglesDayOffer',
    });

  const { openOfferScreen: openWeekendOffersScreen } =
    usePremiumOfferinterventionHandler({
      flow: 'weekend',
      flowName: ProductFlow.WeekendOffer,
      interventionKey: 'showWeekendOffer',
    });

  const { openOfferScreen: openWelcomeOffersScreen } =
    usePremiumOfferinterventionHandler({
      flow: 'welcome',
      flowName: ProductFlow.WelcomeOffer,
      interventionKey: 'showWelcomeOffer',
    });

  const { openOfferScreen: openRenewalOffersScreen } =
    usePremiumOfferinterventionHandler({
      flow: 'renewal',
      flowName: ProductFlow.RenewalOffer,
      interventionKey: 'showRenewalOffer',
    });

  useEffect(() => {
    if (interventionData?.showSinglesDayOffer) {
      openSinglesDayOfferScreen({ isTimerOnTop: false });
    } else if (interventionData?.showWeekendOffer) {
      openWeekendOffersScreen({ isTimerOnTop: false });
    } else if (interventionData?.showWelcomeOffer?.showIntervention) {
      openWelcomeOffersScreen({
        isTimerOnTop: interventionData?.showWelcomeOffer?.isForReminder,
      });
    } else if (interventionData?.showRenewalOffer) {
      openRenewalOffersScreen({
        isTimerOnTop: false,
      });
    } else if (interventionData?.showTwoXMemeModalActive) {
      setShowTwoXMemeModal(true);
      queryClient.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showTwoXMemeModalActive: false,
          };
        }
      );
    } else if (interventionData?.showNudgeShortcutIntervention) {
      setShortcutNudgeTimerSecond(5);
      setShowNudgeShortcut(true);
      queryClient.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showNudgeShortcutIntervention: false,
          };
        }
      );
    } else if (interventionData?.showMatchMakerD2Intro) {
      setShowMatchMakerD2Nudge(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      queryClient.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showMatchMakerD2Intro: false,
          };
        }
      );
    } else if (interventionData?.showPeopleFinderD2Intro) {
      setShowPeopleFinderD2Nudge(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      queryClient.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showPeopleFinderD2Intro: false,
          };
        }
      );
    }
    // else if (interventionData?.showRushedSwipesDetected?.showIntervention) {
    //   setOldScore(interventionData?.showRushedSwipesDetected.oldScore);
    //   setIsRushedSwipesDetected(true);
    //   queryClient.setQueryData(
    //     QueryKeyGenerator.Intervention(),
    //     (data: InterventionQueryData) => {
    //       return {
    //         ...data,
    //         showRushedSwipesDetected: {
    //           ...data.showRushedSwipesDetected,
    //           showIntervention: false,
    //         },
    //       };
    //     }
    //   );
    // } else if (
    //   interventionData?.showUnidirectionalSwipeDetected?.showIntervention
    // ) {
    //   setUnidirectionalInfo({
    //     title: interventionData?.showUnidirectionalSwipeDetected.title,
    //     info: interventionData?.showUnidirectionalSwipeDetected.info,
    //     highlightedWords:
    //       interventionData?.showUnidirectionalSwipeDetected.highlightedWords,
    //   });
    //   setOldScore(interventionData?.showUnidirectionalSwipeDetected.oldScore);
    //   setIsUniDirectionalSwipeDetected(true);
    //   queryClient.setQueryData(
    //     QueryKeyGenerator.Intervention(),
    //     (data: InterventionQueryData) => {
    //       return {
    //         ...data,
    //         showUnidirectionalSwipeDetected: {
    //           showIntervention: false,
    //         },
    //       };
    //     }
    //   );
    // }
  }, [
    interventionData?.showMatchMakerD2Intro,
    interventionData?.showPeopleFinderD2Intro,
    interventionData?.showUnidirectionalSwipeDetected,
    interventionData?.showRushedSwipesDetected,
    queryClient,
    navigation,
    interventionData?.showWeekendOffer,
    interventionData?.showTwoXMemeModalActive,
    interventionData?.showNudgeShortcutIntervention,
    openWeekendOffersScreen,
    interventionData?.showWelcomeOffer,
    openWelcomeOffersScreen,
    interventionData?.showRenewalOffer,
    openRenewalOffersScreen,
    interventionData?.showSinglesDayOffer,
    openSinglesDayOfferScreen,
  ]);
  //Finish Behavior Score Logic

  const handleAppState = useCallback((status) => {
    if (appState.current.match(/inactive|background/) && status === 'active') {
      appState.current = status;
      trackingTime.current = new Date();
      // if (new Date().getTime() - backgroundTime.getTime() > 1000 * 60 * 2) {
      //   queryClient.setQueryData(QueryKeyGenerator.SwipeableMemes(), null);
      //   queryClient.invalidateQueries({
      //     queryKey: QueryKeyGenerator.SwipeableMemes(),
      //   });
      // }
    } else if (
      appState.current === 'active' &&
      (status === 'background' || status === 'inactive')
    ) {
      // backgroundTime = new Date();
      appState.current = status;
      residualTime.current +=
        new Date().getTime() - trackingTime.current.getTime();
    }
  }, []);

  useEffect(() => {
    AnalyticsManager.registerScreen('Feed Screen');

    const subscription = AppState.addEventListener('change', handleAppState);

    return () => {
      subscription.remove();
    };
  }, [handleAppState]);

  const [currentMeme, setCurrentMeme] = useState<MemeSwipeableItem | null>();

  const memeOptionsSheetRef = useRef<BottomSheetRef>(null);
  const memeCreatorInfoSheetRef = useRef<BottomSheetRef>(null);
  const memeSourceInfoSheetRef = useRef<BottomSheetRef>(null);

  const memeReasonSheetRef = useRef<BottomSheetRef>(null);

  const { data, isFetching, refetch } = useSwipeableContent();
  const { refetch: refetchPendingMatches } = usePendingMatches({});
  const dataList = useMemo(() => {
    if (!data) return [];
    return data.list;
  }, [data]);

  const { data: matchEquationData } = useMatchEquationQuery();

  const { mutate } = useSwipeContentMutation({
    onMutate: () => {
      reportOptionsSheetRef.current?.dismiss();
      memeOptionsSheetRef.current?.dismiss();
      Toast.show({
        type: 'warningToast',
        text1: 'The meme has been reported',
      });
      if (dataList.length <= MIN_MEMES_COUNT && !isFetching) {
        refetch();
      }
      const isEquationSatisfied = getCanFetchMoreMatches(
        MemeSwipeCountManager.swipeCount + 1,
        matchEquationData?.equation ?? [10, 10]
      );

      if (isEquationSatisfied) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.MemeFeed,
          eventName: 'Match Condition Hit',
        });
        refetchPendingMatches();
      }

      MemeSwipeCountManager.increment();
    },
  });

  const reportOptionsSheetRef = useRef<BottomSheetRef>(null);

  const logFeaturedCreatorEvent = useCallback((screen: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FeaturedCreatorBS,
      eventName: 'Appeared',
      properties: { screen },
    });
  }, []);
  const onPressCreatorInfo = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeBottomSheet,
      eventName: 'Know more about Featured Creator',
    });
    logFeaturedCreatorEvent('Meme Bottom Sheet');
    memeCreatorInfoSheetRef.current?.present();
  }, [logFeaturedCreatorEvent]);
  const onTapHandleName = useCallback(
    (item: MemeSwipeableItem) => {
      if (item.isPromo) {
        return;
      }
      setCurrentMeme(item);
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeSource,
        eventName: 'Meme card',
        properties: {
          source_type: item.platformName ?? '',
          handle_name: item.handleName,
        },
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (item.creatorDetails) {
        logFeaturedCreatorEvent('Meme source');
        memeCreatorInfoSheetRef.current?.present();
      } else {
        memeSourceInfoSheetRef.current?.present();
      }
    },
    [logFeaturedCreatorEvent]
  );

  const onLongPressMeme = useCallback((item: MemeSwipeableItem) => {
    if (item.isPromo) {
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentMeme(item);
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeBottomSheet,
      eventName: 'Appeared',
      properties: {
        memeId: item.id,
      },
    });
    memeOptionsSheetRef.current?.present();
  }, []);

  const onPressReport = useCallback(() => {
    memeOptionsSheetRef.current?.dismiss();
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeBottomSheet,
      eventName: 'Report meme button press',
      properties: {
        memeId: currentMeme?.id ?? -1,
      },
    });
    setTimeout(() => {
      queryClient.setQueryData(QueryKeyGenerator.MemeVideoPlay(), () => {
        return {
          playVideo: false,
        };
      });
      reportOptionsSheetRef.current?.present();
    }, 600);
  }, [currentMeme?.id, queryClient]);

  const openMemeInsights = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('MemePersonalityInsights', {
      screen: 'PersonalityInsightsHome',
      params: {
        source: 'Snackbar',
      },
    });
  }, [navigation]);

  //Match Feedback logic start
  const whatDidYouLikeSheetRef = useRef<BottomSheetRef>(null);
  const shownUserIdsRef = useRef<Set<number>>(new Set());
  const { matchFeedbackNudgeData, updateRemainingCount, setShownModalUserId } =
    useMatchFeedbackNudge();
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const { mutate: viewProfileMutate } = useViewProfileMutation({
    onSettled: () => updateRemainingCount(),
  });
  const { refetch: checkMatch } = useShouldShowMatchFeedback({
    otherUserId: selectedUserId,
  });
  const [showTwoXMemeModal, setShowTwoXMemeModal] = useState(false);

  const [showMatchMakerD2Nudge, setShowMatchMakerD2Nudge] = useState(false);
  const [showPeopleFinderD2Nudge, setShowPeopleFinderD2Nudge] = useState(false);
  const onCloseD2Nudge = useCallback(() => {
    setShowMatchMakerD2Nudge(false);
    setShowPeopleFinderD2Nudge(false);
    processNextIntervention();
  }, [processNextIntervention]);

  const onPressMatchMakerNudge = useCallback(
    (action: 'chat' | 'call', type: 'about_me' | 'ideal_match') => {
      onCloseD2Nudge();
      //logMeetScreenEvent('Clicked', { selected_cta: 'Chat' / 'Talk directly'  });
      setTimeout(() => {
        navigation.navigate(
          action === 'chat' ? 'MatchMakerProfileChat' : 'ProfileVoiceInput',
          {
            type,
            source: 'Meme Screen Nudge',
            matchMakerSource: 'sy_empty_state',
            onSuccess: () => {
              setTimeout(() => {
                navigation.navigate('Meet', {
                  source: 'sy_empty_state',
                });
              }, 300);
            },
          }
        );
      }, 100);
    },
    [navigation, onCloseD2Nudge]
  );

  const onPressNudgeSearch = useCallback(
    (query?: string) => {
      //logMeetScreenEvent('Clicked', { query });
      onCloseD2Nudge();
      navigation.navigate('AiSearch', {
        source: 'GLOBAL',
        sourceForEvent: 'Meme Swipe',
        query,
      });
    },
    [navigation, onCloseD2Nudge]
  );

  const onPressHelpUsKnowType = useCallback(async () => {
    whatDidYouLikeSheetRef.current?.dismiss();
    const currentId = matchFeedbackNudgeData?.profile?.userId ?? selectedUserId;
    if (currentId) {
      setTimeout(() => {
        navigation.navigate('MatchFeedback', {
          from: 'PR',
          userId: currentId,
        });
      }, 100);
    }
  }, [matchFeedbackNudgeData?.profile?.userId, selectedUserId, navigation]);

  const checkShouldShowModal = useCallback(async () => {
    const response = await checkMatch();
    if (response.data && selectedUserId) {
      shownUserIdsRef.current.add(selectedUserId);
      whatDidYouLikeSheetRef.current?.present();
      setShownModalUserId();
      viewProfileMutate({
        payload: {
          flow_name: 'MATCH_FEEDBACK_VIEW',
          other_user_ids: [selectedUserId],
        },
      });
    } else {
      setSelectedUserId(null);
    }
  }, [checkMatch, selectedUserId, setShownModalUserId, viewProfileMutate]);

  useEffect(() => {
    if (selectedUserId && !shownUserIdsRef.current.has(selectedUserId)) {
      checkShouldShowModal();
    }
  }, [checkShouldShowModal, selectedUserId]);

  useEffect(() => {
    const currentId = matchFeedbackNudgeData?.profile?.userId;
    const shownModalUserId = matchFeedbackNudgeData?.shownModalUserId;
    if (
      currentId &&
      !shownUserIdsRef.current.has(currentId) &&
      (shownModalUserId === undefined || currentId !== shownModalUserId)
    ) {
      setSelectedUserId(currentId);
    }
  }, [matchFeedbackNudgeData]);
  // Feedback logic end

  //Insight Tab Introduction
  const { mutate: initData } = useInitDataMutation();
  // const insightIntroKey = QueryKeyGenerator.FirstInsightGenerated();
  // const [showInsightIntroduction, setShowInsightIntroduction] = useState(false);
  // const triggered = useRef(false);
  // useEffect(() => {
  //   const showInsightTabIntro = config?.shownInsightTabIntro ?? true;
  //   const showFirstInsightIntro =
  //     queryClient.getQueryData<boolean>(insightIntroKey) ?? false;
  //   if (!triggered.current && !showInsightTabIntro && showFirstInsightIntro) {
  //     triggered.current = true;
  //     setShowInsightIntroduction(true);
  //     initData({ shownInsightTabIntro: true });
  //   }
  // }, [config?.shownInsightTabIntro, initData, insightIntroKey, queryClient]);

  // const onPressInsightIcon = useCallback(() => {
  //   setShowInsightIntroduction(false);
  //   Toast.hide();
  //   navigation.navigate('MemePersonalityInsights', {
  //     screen: 'PersonalityInsightsHome',
  //     params: {
  //       section: 'All',
  //     },
  //   });
  // }, [navigation]);

  // const navigateToInsight = useCallback(() => {
  //   navigation.navigate('Home', {
  //     screen: 'Insights',
  //   });
  // }, [navigation]);

  // const onPressInsightTab = useCallback(() => {
  //   setShowInsightIntroduction(false);
  //   Toast.hide();
  //   navigateToInsight();
  // }, [navigateToInsight]);

  /*const addBehaviorScoreCard = useCallback(() => {
    const bsData = appconfig?.userAppConfig?.behaviorScore;
    if (!bsData) return;

    const { introShown = false, cardShownCount = 0, cardShownDate } = bsData;
    if (introShown || cardShownCount >= 2) return;

    const todayDate = new Date().toISOString().split('T')[0];
    const recOpenDate = primitiveStorage.getString(
      MetaInfoStorageKeys.ProfileRecOpenDate
    );
    if (recOpenDate !== todayDate || cardShownDate === todayDate) return;
    const bucket = 'profile_rating_intro_card';
    const bsCard: MemeSwipeableItem = {
      id: -111,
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
    queryClient.setQueryData(
      QueryKeyGenerator.SwipeableMemes(),
      (oldData: SwipeableContentQueryData) => {
        if (!oldData?.list) return oldData;
        if (oldData.list.some((item) => item.bucket === bucket)) {
          return oldData;
        }
        const filteredList = oldData.list.filter(
          (item) => item.bucket !== bucket
        );

        return {
          ...oldData,
          list: [...filteredList.slice(0, 1), bsCard, ...filteredList.slice(1)],
        };
      }
    );
    AnalyticsManager.logEvent({
      eventType: EventEnum.IntroProfileRating,
      eventName: 'Meme appeared',
    });
    initData({
      behaviorScore: {
        introShown: introShown,
        cardShownDate: todayDate,
        cardShownCount: cardShownCount + 1,
      },
    });
  }, [appconfig?.userAppConfig?.behaviorScore, queryClient, initData]);

  useEffect(() => {
    addBehaviorScoreCard();
  }, [addBehaviorScoreCard]);*/

  /*const { aiProfileAssistantAvailable, isAiProfileLifetime } =
    useAiProfileFeatureStatus();
  const addAiForProfileIntroCard = useCallback(() => {
    if (
      aiProfileAssistantAvailable &&
      appconfig &&
      !(appconfig?.userAppConfig?.aiForProfileIntroCardShown ?? false) &&
      !isAiProfileLifetime
    ) {
      const bucket = 'ai_for_profile_card';
      const aiProfileCard: MemeSwipeableItem = {
        id: -112,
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
      queryClient.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData: SwipeableContentQueryData) => {
          if (!oldData?.list) return oldData;
          if (oldData.list.some((item) => item.bucket === bucket)) {
            return oldData;
          }
          const filteredList = oldData.list.filter(
            (item) => item.bucket !== bucket
          );
          const insertAt = 4; // 5th position
          const safeIndex = Math.min(insertAt, filteredList.length);
          return {
            ...oldData,
            list: [
              ...filteredList.slice(0, safeIndex),
              aiProfileCard,
              ...filteredList.slice(safeIndex),
            ],
          };
        }
      );
    }
  }, [
    aiProfileAssistantAvailable,
    queryClient,
    appconfig,
    isAiProfileLifetime,
  ]);

  useEffect(() => {
    addAiForProfileIntroCard();
  }, [addAiForProfileIntroCard]);*/

  //Shortcut Tab Introduction
  /*
  const shortcutTabVisible = useShortcutTabVisible();
  const { memeSwipeCountAfterShortcut } = useShortcutTooltipNudge();

  const [showShortcutIntroduction, setShowShortcutIntroduction] =
    useState(false);
  const triggeredShortcutIntro = useRef(false);

  const onPressShortcutTab = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeFeed,
      eventName: 'SC Tooltip clicked',
    });
    setShowShortcutIntroduction(false);
    navigation.navigate('Home', {
      screen: 'Shortcut',
      params: {},
    });
  }, [navigation]);

  useEffect(() => {
    if (
      !triggeredShortcutIntro.current &&
      shortcutTabVisible &&
      appconfig?.userAppConfig?.shownShortcutTooltip === false &&
      memeSwipeCountAfterShortcut >= 2
    ) {
      triggeredShortcutIntro.current = true;
      setShowShortcutIntroduction(true);
      initData({ shownShortcutTooltip: true });
    }
  }, [
    appconfig?.userAppConfig?.shownShortcutTooltip,
    initData,
    memeSwipeCountAfterShortcut,
    shortcutTabVisible,
  ]);
  */

  const closeOptionsBottomSheet = useCallback(() => {
    memeOptionsSheetRef.current?.dismiss();
  }, []);

  const isDiscontinuedShown = config?.ugcDiscontinuedCardShown ?? false;
  const isUgcTncAccepted = config?.ugcTncAccepted ?? false;
  const { data: profileMemes } = useFetchMemesQuery({
    publishSection: 1,
    enabled: !!config && !isDiscontinuedShown && isUgcTncAccepted,
  });
  const { data: memeverseData } = useFetchMemesQuery({
    publishSection: 2,
    enabled: !!config && !isDiscontinuedShown && isUgcTncAccepted,
  });
  const totalMemeverseMemes = useMemo(() => {
    if (!memeverseData) return 0;
    return memeverseData.pages[0].totalCount;
  }, [memeverseData]);
  const totalProfileMemes = useMemo(() => {
    if (!profileMemes) return 0;
    return profileMemes.pages[0].totalCount;
  }, [profileMemes]);
  const ugcCard = useMemo<MemeSwipeableItem>(
    () => ({
      id: -115,
      hasAudio: false,
      meta: '',
      score: 0,
      type: 'image',
      tags: [],
      bucket: 'ugc_discontinuation',
      thumbnailUrl: '',
      blurhash: '',
      contentUrl: '',
      isLastItem: false,
      shareThumbnailUrl: '',
      shareUrl: '',
      isPromo: false,
    }),
    []
  );

  const insertUgcDiscontinuationCard = useCallback(() => {
    const bucket = 'ugc_discontinuation';
    queryClient.setQueryData(
      QueryKeyGenerator.SwipeableMemes(),
      (oldData: SwipeableContentQueryData) => {
        if (!oldData || oldData.list.some((item) => item.bucket === bucket)) {
          return oldData;
        }
        const filteredList = oldData.list.filter(
          (item) => item.bucket !== bucket
        );
        return {
          ...oldData,
          list: [
            ...filteredList.slice(0, 1),
            ugcCard,
            ...filteredList.slice(1),
          ],
        };
      }
    );
  }, [queryClient, ugcCard]);

  useEffect(() => {
    if (!config) return;
    const discontinuedShown = config.ugcDiscontinuedCardShown ?? false;
    if (discontinuedShown) return;
    if (config.ugcTncAccepted === false) {
      initData({ ugcDiscontinuedCardShown: true });
      return;
    }
    if (!profileMemes || !memeverseData) return;
    const totalMemes = totalProfileMemes + totalMemeverseMemes;
    if (totalMemes === 0) {
      initData({ ugcDiscontinuedCardShown: true });
      return;
    }
    insertUgcDiscontinuationCard();
  }, [
    config,
    initData,
    insertUgcDiscontinuationCard,
    memeverseData,
    profileMemes,
    totalMemeverseMemes,
    totalProfileMemes,
  ]);

  // const { data: userInfo } = useUserDetailsQuery();
  // const showInsightIntroToolTip =
  //   shortcutTabVisible &&
  //   showInsightIntroduction &&
  //   userInfo?.gender !== 'Male';
  // const showInsightIntroView = !shortcutTabVisible && showInsightIntroduction;
  const [showBookmarkAdded, setShowBookmarkAdded] = useState(false);

  // Religious Belief Logic
  const religiousBeliefSheetRef = useRef<BottomSheetRef>(null);
  const { data: religiousBelief } = useUserDetailsQuery({
    select: (data) => data.religiousBelief,
  });
  const { data: profileCreatedAt } = useUserDetailsQuery({
    select: (data) => data.profileCreatedAt,
  });

  const shouldShowReligiousBelief = useMemo(() => {
    if (!appconfig) return false;
    // Don't show if already shown before
    if (appconfig?.userAppConfig?.shownReligiousBelief ?? false) return false;
    // Check if profile was created before Dec 5, 2025 UTC
    if (!profileCreatedAt) return false;
    const createdTimestamp = Date.parse(profileCreatedAt);
    if (isNaN(createdTimestamp)) return false;
    const isCreatedBeforeDec5 = createdTimestamp < Date.UTC(2025, 11, 5);
    if (!isCreatedBeforeDec5) return false;

    // Show modal if: religiousBelief is not set (empty or null or old option)
    const religiousBeliefChoices = appconfig?.religiousBeliefChoices ?? [];
    const isNotSet = !religiousBelief || religiousBelief.length === 0;
    const isAlreadyNew = religiousBeliefChoices.includes(religiousBelief ?? '');
    return isNotSet || !isAlreadyNew;
  }, [appconfig, profileCreatedAt, religiousBelief]);

  useEffect(() => {
    if (shouldShowReligiousBelief) {
      religiousBeliefSheetRef.current?.present();
      initData({ shownReligiousBelief: true });
    }
  }, [shouldShowReligiousBelief, initData]);

  const { mutateAsync, isLoading: isReligiousBeliefLoading } =
    useUserDetailsMutation({
      onSuccess: () => {
        religiousBeliefSheetRef.current?.dismiss();
      },
      onError: () => {
        Toast.show({
          text1: 'Failed to save religious beliefs. Please try again later.',
          type: 'warningToast',
        });
      },
    });
  const onSaveBelief = useCallback(
    (label: string) => {
      mutateAsync({ religiousBelief: label });
    },
    [mutateAsync]
  );

  const hideBookmark = useCallback(() => setShowBookmarkAdded(false), []);
  const showBookmark = useCallback(() => setShowBookmarkAdded(true), []);
  const onPressShare = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    memeOptionsSheetRef.current?.dismiss();
  }, []);
  const onPressMemeReason = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    memeOptionsSheetRef.current?.dismiss();
    memeReasonSheetRef.current?.present();
  }, []);
  const onReportSheetDismiss = useCallback(() => {
    queryClient.setQueryData(
      QueryKeyGenerator.MemeVideoPlay(),
      (prev: VideoPlayQueryData) => {
        return {
          ...prev,
          playVideo: true,
        };
      }
    );
  }, [queryClient]);
  const closeReportSheet = useCallback(
    () => reportOptionsSheetRef.current?.dismiss(),
    []
  );
  const onReportMeme = useCallback(
    (reason: string) => {
      setTimeout(() => {
        setTimeout(() => {
          memeOptionsSheetRef.current?.dismiss();
        }, 500);
        reportOptionsSheetRef.current?.dismiss();
      }, 500);
      const time =
        residualTime.current +
        (new Date().getTime() - trackingTime.current.getTime());
      const timeInSec = time / 1000;
      residualTime.current = 0;
      trackingTime.current = new Date();
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeBottomSheet,
        eventName: 'Report meme reason?',
        properties: {
          memeId: currentMeme?.id ?? -1,
          reason_of_report: reason,
        },
      });
      if (!currentMeme) return;
      mutate({
        action: 'report',
        bucket: currentMeme?.bucket,
        isPromoItem: currentMeme?.isPromo,
        memeId: currentMeme?.id,
        meta: currentMeme?.meta,
        screenTime: timeInSec,
        tags: currentMeme?.tags,
        reportReason: reason,
      });
    },
    [currentMeme, mutate]
  );
  // const closeInsightIntroduction = useCallback(
  //   () => setShowInsightIntroduction(false),
  //   []
  // );
  // const closeShortcutIntroduction = useCallback(
  //   () => setShowShortcutIntroduction(false),
  //   []
  // );
  /*const closeUniDirectional = useCallback(
    () => setIsUniDirectionalSwipeDetected(false),
    []
  );
  const onPressUniDirectionalProgress = useCallback(() => {
    setIsUniDirectionalSwipeDetected(false);
    openBehaviorScore();
  }, [openBehaviorScore]);
  const onPressRushedProgress = useCallback(() => {
    setIsRushedSwipesDetected(false);
    openBehaviorScore();
  }, [openBehaviorScore]);*/
  const closeNudgeShortcut = useCallback(() => setShowNudgeShortcut(false), []);
  const onDismissTwoXModal = useCallback(() => {
    setShowTwoXMemeModal(false);
    processNextIntervention();
  }, [processNextIntervention]);

  return (
    <MemeShareSheetProvider SheetComponent={MemeShareSheet}>
      <ScreenFrame>
        <View style={[styles.wrapper, wrapperStyle]}>
          <Header />
          <View
            style={[
              styles.contentWrapper,
              { paddingBottom: 44 + Math.max(bottom, 24) },
            ]}
          >
            <ContentContainer
              closeOptionsBottomSheet={closeOptionsBottomSheet}
              residualTime={residualTime}
              trackingTime={trackingTime}
              onLongPress={onLongPressMeme}
              onTapHandleName={onTapHandleName}
            />
          </View>
        </View>
        <BookmarkPopupView
          isVisible={showBookmarkAdded}
          onHide={hideBookmark}
        />
      </ScreenFrame>
      <BottomSheet ref={memeOptionsSheetRef}>
        <MemeShareSheetProvider SheetComponent={MemeShareSheet}>
          <MoreOptionsBottomSheet
            item={currentMeme}
            onAddBookmark={showBookmark}
            onPresShare={onPressShare}
            onPressCreatorInfo={onPressCreatorInfo}
            onPressMemeReason={onPressMemeReason}
            onPressReport={onPressReport}
          />
        </MemeShareSheetProvider>
      </BottomSheet>
      <BottomSheet ref={memeCreatorInfoSheetRef}>
        <MemeCreatorInfoBottomSheet
          bio={currentMeme?.creatorDetails?.bio ?? ''}
          linkedPlatformId={currentMeme?.creatorDetails?.linkedPlatformId ?? 0}
          profilePhoto={currentMeme?.creatorDetails?.profilePhoto ?? ''}
          rightSwipes={currentMeme?.creatorDetails?.rightSwipes ?? '0'}
          totalMemes={currentMeme?.creatorDetails?.totalMemes ?? '0'}
          handleName={
            currentMeme?.creatorDetails?.handleName ??
            currentMeme?.handleName ??
            ''
          }
          linkedPlatformRedirectUrl={
            currentMeme?.creatorDetails?.linkedPlatformRedirectUrl ?? ''
          }
        />
      </BottomSheet>
      <BottomSheet ref={memeSourceInfoSheetRef}>
        <MemeSourceInfoBottomSheet
          handleName={currentMeme?.handleName ?? ''}
          platformIcon={currentMeme?.platformUrl ?? ''}
          platformInfo={currentMeme?.platformInfo ?? ''}
        />
      </BottomSheet>
      <BottomSheet ref={reportOptionsSheetRef} onDismiss={onReportSheetDismiss}>
        <ReportPostBottomSheet
          closeSheet={closeReportSheet}
          memeTags={currentMeme?.tags}
          onReport={onReportMeme}
        />
      </BottomSheet>
      <BottomSheet ref={memeReasonSheetRef}>
        <MemeReasonBottomSheet />
      </BottomSheet>
      <NewInsightSnackbar openFullScreen={openMemeInsights} />
      <BottomSheet ref={whatDidYouLikeSheetRef}>
        <MatchRecFeedbackSheet
          from="PR"
          photoUrl={matchFeedbackNudgeData?.profile?.photoUrl ?? ''}
          userName={matchFeedbackNudgeData?.profile?.name ?? ''}
          onPressHelpUsKnowType={onPressHelpUsKnowType}
        />
      </BottomSheet>
      {/* <InsightTooltip /> */}
      {/* <Show when={showInsightIntroToolTip}>
        <InsightIntroTooltip
          onClose={closeInsightIntroduction}
          onPressInsightTab={onPressInsightIcon}
        />
      </Show> */}
      {/* <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showInsightIntroView}
      >
        <InsightIntroduction
          onClose={closeInsightIntroduction}
          onPressInsightTab={onPressInsightTab}
        />
      </Modal> */}
      {/* <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showShortcutIntroduction ? isFocused : false}
      >
        <ShortcutIntroduction
          onClose={closeShortcutIntroduction}
          onPressShortcutTab={onPressShortcutTab}
        />
      </Modal> */}
      {/* <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isUniDirectionalSwipeDetected ? isFocused : false}
      >
        <UniDirectionalSwipeDetected
          highlightedWords={unidirectionalInfo.highlightedWords}
          info={unidirectionalInfo.info}
          oldScore={oldScore}
          title={unidirectionalInfo.title}
          onClose={closeUniDirectional}
          onPressHowToUse={openHowToUseSchmooze}
          onPressProgress={onPressUniDirectionalProgress}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isRushedSwipesDetected ? isFocused : false}
      >
        <RushedSwipesDetected
          oldScore={oldScore}
          onClose={onCloseRushSwipeModal}
          onPressProgress={onPressRushedProgress}
        />
      </Modal> */}
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showNudgeShortcut ? isFocused : false}
      >
        <ShortcutNudgeModal
          timerSeconds={shortcutNudgeTimerSecond}
          onClickTakeShortcut={openShortcutScreen}
          onClose={closeNudgeShortcut}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showTwoXMemeModal}
      >
        <TwoxProfilesActivatedModal onDismiss={onDismissTwoXModal} />
      </Modal>
      <BottomSheet ref={religiousBeliefSheetRef} name="religionSheet">
        <MoreSectionSheet
          field="Religion"
          initialData={religiousBelief}
          isLoading={isReligiousBeliefLoading}
          source="meme_screen"
          subtitle="We’ve updated the list of Religious beliefs, add yours"
          title="My Religious Belief"
          icon={
            <FastImage
              resizeMode="contain"
              source={require('@assets/images/user-profile/religious-beliefs.webp')}
              style={styles.religiousBeliefs}
            />
          }
          onPress={onSaveBelief}
        />
      </BottomSheet>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showMatchMakerD2Nudge}
      >
        <MatchAiProfileNudge
          onClose={onCloseD2Nudge}
          onPress={onPressMatchMakerNudge}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showPeopleFinderD2Nudge}
      >
        <PeopleFinderNudge
          onClose={onCloseD2Nudge}
          onPressSearch={onPressNudgeSearch}
        />
      </Modal>
    </MemeShareSheetProvider>
  );
};

export default memo(MemeSwipeScreen);
