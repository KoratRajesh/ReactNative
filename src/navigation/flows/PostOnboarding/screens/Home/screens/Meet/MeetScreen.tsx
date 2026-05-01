import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
import Animated, { withTiming } from 'react-native-reanimated';
import {
  ArrowIcon,
  BottomSheet,
  BottomSheetRef,
  CenterModal,
  CenterModalRef,
  GradientText,
  LoadingModal,
  OutlinedText,
  ScreenFrame,
  SettingsIcon,
  Show,
  StyledText,
} from '@components';
import {
  ClickedCuratedNotifyMe,
  MatchMakerFeedbackReason,
  Props,
} from './types';
import {
  MeetEmptyState,
  MeetFooterVoiceCard,
  MeetSettingOptionView,
  MatchMakerLoadingView,
  ProfileSection,
  ProfileCarouselSection,
  ResetConfirmationView,
  ViewAllCategoryProfiles,
  MatchMakerShareContent,
  MatchMakerFeedbackReasonSheet,
} from './components';
import {
  MatchProfile,
  OracleCuratedForYouCategorie,
  Profile,
} from '@api/v3/matches/types';
import { FlatList, Modal, Pressable, View, ViewToken } from 'react-native';
import { colors, dimensions } from '@foundation';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useAuth,
  useFetchAvailableItems,
  useFetchInitData,
  useOracleCuratedForYouQuery,
  useOracleFeedbackMutation,
  useOracleNotifyMeMutation,
  useOracleResetInputMutation,
  useOracleRevealPendingMatchMutation,
  useOracleRevealPendingMatchesPaginated,
  useUserDetailsQuery,
  useViewProfileMutation,
} from '@hooks';
import {
  useOptionalTabBarVisibility,
  useTabBarScrollHandler,
} from '../../providers/TabBarVisibilityProvider';
import { Audio } from 'expo-av';
import FastImage from '@d11/react-native-fast-image';
import { MetaInfoStorageKeys } from '@storage/keys';
import NoMatchesState from './components/NoMatchesState';
import { NotificationManager } from '@managers';
import {
  AddInsightInProfileModal,
  PIAccuracyFeedbackSheet,
} from '../../../MemePersonalityInsights/components';
import { ScrollView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import { openNotificationSettings } from '@utils';
import { primitiveStorage } from '@storage';
import styles from './styles';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MemeInsight } from '@api/v2/meme-insights/types';

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);
const EMPTY_PENDING_MATCHES: MatchProfile[] = [];
const titleColor = ['#7DAECE', '#EDF6FF'];
const MeetScreen = ({ navigation, route }: Props) => {
  const source = route.params?.source || 'nav_bar';
  const { top } = useSafeAreaInsets();

  const scrollHandler = useTabBarScrollHandler();

  const visibilityContext = useOptionalTabBarVisibility();
  useFocusEffect(
    useCallback(() => {
      return () => {
        if (visibilityContext) {
          visibilityContext.translateY.value = withTiming(0, { duration: 300 });
        }
      };
    }, [visibilityContext])
  );

  const wrapperStyle = useMemo(
    () => ({ paddingTop: Math.max(top, dimensions[12]) }),
    [top]
  );
  const {
    data: curatedForYou,
    isLoading,
    refetch,
  } = useOracleCuratedForYouQuery({});

  /////TODO: UNCOMMENT BELOW CODE
  // const matchmakerInsight = useMemo(() => {
  //   return curatedForYou?.matchmakerInsight;
  // }, [curatedForYou?.matchmakerInsight]);

  /////TODO:REMOVE ABOVE CODE
  const insightGradient = useMemo(
    () => [
      ['#313F36', '#000000'],
      ['#2D2617', '#000000'],
      ['#2F232E', '#000000'],
      ['#272B40', '#000000'],
      ['#153033', '#000000'],
      ['#273A47', '#000000'],
      ['#1E2343', '#000000'],
      ['#233535', '#000000'],
    ],
    []
  );
  const insightsList = useMemo(
    () => [
      {
        graphic:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/G27.png',
        gradient: ['#2D2617', '#676D53'],
        pattern:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/P3.png',
        id: 29129966,
        insightText:
          "You've mastered the art of 'accidentally' running into your crush at their favorite coffee shop. Your friends are both impressed and concerned by your dedication to 'casual encounters'. 1 share = 1 'coincidental' meetup",
        highlightWords: ['Friends', 'casual encounters'],
        profilePosition: null,
        status: null,
        shareUrl: null,
        createdAt: 1776257814,
        isMothersDayInsight: false,
        promptId: 2,
        source: 'matchmaker',
        matchmakerCategory: null,
        matchmakerInterviewType: null,
      },
      {
        graphic:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/G25.png',
        gradient: ['#5D6173', '#2F3B41'],
        pattern:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/P7.png',
        id: 28966290,
        insightText:
          "You're the guy who's always up-to-date with Tech News, but can't remember to charge your phone. Your idea of a perfect date? Discussing the latest gadgets over coffee. 1 share = 1 fully charged power bank.",
        highlightWords: ['Tech News', 'gadgets', 'power bank'],
        profilePosition: 3,
        status: 'RELATABLE',
        shareUrl:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/schmooze-insights/293e1edd-c290-4070-a9da-2dab5e3b848f.png',
        createdAt: 1776066287,
        isMothersDayInsight: false,
        promptId: 2,
        source: 'matchmaker',
        matchmakerCategory: null,
        matchmakerInterviewType: null,
      },
      {
        graphic:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/G14.png',
        gradient: ['#1D2241', '#394E41'],
        pattern:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/P2.png',
        id: 26756617,
        insightText:
          "You're secretly relieved filters exist because they hide that one weird eyebrow. Your bathroom mirror has seen more poses than a yoga class. 1 share = 1 confidence boost without the beauty blender.",
        highlightWords: ['filters', 'poses'],
        profilePosition: null,
        status: null,
        shareUrl: null,
        createdAt: 1773304133,
        isMothersDayInsight: false,
        promptId: 2,
        source: 'matchmaker',
        matchmakerCategory: null,
        matchmakerInterviewType: null,
      },
      {
        graphic:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/G13.png',
        gradient: ['#132436', '#1B4042'],
        pattern:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/P1.png',
        id: 26754936,
        insightText:
          "You're the guy who's always up-to-date with the latest web series. Your idea of a perfect weekend involves binge-watching entire seasons. You probably have more streaming subscriptions than social media accounts. 1 share = 1 episode without buffering.",
        highlightWords: ['web series', 'binge-watching'],
        profilePosition: null,
        status: null,
        shareUrl:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/schmooze-insights/19339e2d-7271-4f05-8aa8-ed37bd992f20.png',
        createdAt: 1773302046,
        isMothersDayInsight: false,
        promptId: 2,
        source: 'matchmaker',
        matchmakerCategory: null,
        matchmakerInterviewType: null,
      },
      {
        graphic:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/G18.png',
        gradient: ['#557C93', '#08203E'],
        pattern:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/P12.png',
        id: 24381143,
        insightText:
          "You're obsessed with actors and their lives, constantly refreshing celebrity gossip pages. Your friends wonder if you're secretly auditioning for a soap opera. 1 share = 1 autograph from your favorite star.",
        highlightWords: ['actors', 'auditioning'],
        profilePosition: null,
        status: null,
        shareUrl:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/schmooze-insights/4aac4f37-edbe-474b-8cdd-2858c256e08c.png',
        createdAt: 1770108814,
        isMothersDayInsight: false,
        promptId: 2,
        source: 'matchmaker',
        matchmakerCategory: null,
        matchmakerInterviewType: null,
      },
      {
        graphic:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/G33.png',
        gradient: ['#272B40', '#2F1429'],
        pattern:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/P3.png',
        id: 22539626,
        insightText:
          "You're that guy who still brags about college days, treating life like an extended freshman year. Your idea of 'adulting' is upgrading from instant noodles to frozen pizza. 1 share = 1 diploma for Peter Pan syndrome.",
        highlightWords: ['college days', 'adulting', 'Students'],
        profilePosition: null,
        status: null,
        shareUrl:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/schmooze-insights/a446e90f-7993-4173-846f-5964ce3ce81a.png',
        createdAt: 1767695368,
        isMothersDayInsight: false,
        promptId: 2,
        source: 'matchmaker',
        matchmakerCategory: null,
        matchmakerInterviewType: null,
      },
      {
        graphic:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/G10.png',
        gradient: ['#1D2241', '#394E41'],
        pattern:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/P10.png',
        id: 20210409,
        insightText:
          "You're the MCU enthusiast who quotes Thanos at work meetings. Your idea of a perfect date involves debating multiverse theories. Your Tinder bio probably says 'I am Iron Man.' 1 share = 1 snap to bring back half the universe.",
        highlightWords: ['MCU', 'Thanos'],
        profilePosition: null,
        status: null,
        shareUrl:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/schmooze-insights/0fdd6dbe-df49-4169-9cda-550bfa89ad0a.png',
        createdAt: 1764598044,
        isMothersDayInsight: false,
        promptId: 2,
        source: 'matchmaker',
        matchmakerCategory: null,
        matchmakerInterviewType: null,
      },
      {
        graphic:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/G2.png',
        gradient: ['#1D2241', '#394E41'],
        pattern:
          'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/P2.png',
        id: 19489177,
        insightText:
          "You're the guy who buys firecrackers worth a month's salary but can't afford a decent Diwali outfit. Your neighbors love you for the free fireworks show, though. 1 share = 1 silent prayer for your wallet.",
        highlightWords: ['firecrackers', 'neighbors'],
        profilePosition: null,
        status: null,
        shareUrl: null,
        createdAt: 1763644040,
        isMothersDayInsight: false,
        promptId: 2,
        source: 'matchmaker',
        matchmakerCategory: null,
        matchmakerInterviewType: null,
      },
    ],
    []
  );
  /////TODO:REMOVE ABOVE CODE

  const [showCuratingProfiles, setShowCuratingProfiles] = useState(
    primitiveStorage.getBoolean(MetaInfoStorageKeys.ShowCuratingProfiles) ??
      false
  );

  useFocusEffect(
    useCallback(() => {
      // Sync state on focus to handle changes that happened while in background
      setShowCuratingProfiles(
        primitiveStorage.getBoolean(MetaInfoStorageKeys.ShowCuratingProfiles) ??
          false
      );
      const listener = primitiveStorage.addOnValueChangedListener((key) => {
        if (key === MetaInfoStorageKeys.ShowCuratingProfiles) {
          setShowCuratingProfiles(
            primitiveStorage.getBoolean(
              MetaInfoStorageKeys.ShowCuratingProfiles
            ) ?? false
          );
        }
      });

      return () => {
        listener.remove();
      };
    }, [])
  );

  const captureAboutMe = curatedForYou?.captureAboutMe ?? false;
  const captureIdealMatch = curatedForYou?.captureIdealMatch ?? false;
  const anyAboutMeData = curatedForYou?.anyAboutMeData ?? false;
  const anyIdealMatchData = curatedForYou?.anyIdealMatchData ?? false;
  const reset_count = curatedForYou?.resetCount ?? 0;
  const state = curatedForYou?.state ?? 'ALL_REACTED';
  //TODO: set condition for set true
  const showReactedtoallprofiles = state === 'ALL_REACTED';
  const { data: isMatchMakerMonetizationEnabled } = useFetchInitData({
    select: (data) => data.isMatchMakerMonetizationEnabled,
  });
  const { data: availableItems } = useFetchAvailableItems({});
  const { mutateAsync: revealMatchMutation, isLoading: revealMatchLoading } =
    useOracleRevealPendingMatchMutation({});
  const { mutateAsync: resetInputMutation, isLoading: resetInputLoading } =
    useOracleResetInputMutation({
      onSuccess: () => refetch(),
    });
  const { data: revealPendingMatches } = useOracleRevealPendingMatchesPaginated(
    {}
  );
  const revealedProfilesCount = useMemo(
    () => revealPendingMatches?.pages?.[0]?.pendingMatchesCountTotal ?? 0,
    [revealPendingMatches?.pages]
  );

  const { mutate: viewProfile } = useViewProfileMutation({});
  const visibleProfilesRef = useRef<Set<number>>(new Set());
  const trackingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const skipOpenedEventRef = useRef(false);
  const isFocusedLoggedRef = useRef(false);
  const isRevealingRef = useRef(false);
  const settingOptionModalRef = useRef<CenterModalRef>(null);
  const confirmationModalRef = useRef<CenterModalRef>(null);
  const isResetEnable = anyAboutMeData || anyIdealMatchData;

  useEffect(() => {
    const unsubscribe = navigation.addListener('blur', () => {
      isFocusedLoggedRef.current = false;
      navigation.setParams({ source: undefined });
    });
    return unsubscribe;
  }, [navigation]);

  const flushTracking = useCallback(() => {
    if (visibleProfilesRef.current.size === 0) return;

    const idsString =
      primitiveStorage.getString(MetaInfoStorageKeys.OracleCuratedViewIds) ??
      '[]';
    const idsArray = JSON.parse(idsString) as number[];
    const newIdsToTrack: number[] = [];

    visibleProfilesRef.current.forEach((id) => {
      if (!idsArray.includes(id)) {
        idsArray.push(id);
        newIdsToTrack.push(id);
      }
    });

    if (newIdsToTrack.length > 0) {
      viewProfile({
        payload: {
          other_user_ids: newIdsToTrack,
          flow_name: 'U1_ORACLE_CURATED_MINI_VIEW',
          curation_id: curatedForYou?.curationId,
        },
      });
      primitiveStorage.set(
        MetaInfoStorageKeys.OracleCuratedViewIds,
        JSON.stringify(idsArray)
      );
    }
    visibleProfilesRef.current.clear();
  }, [viewProfile, curatedForYou?.curationId]);

  const trackProfile = useCallback(
    (profileId: number) => {
      visibleProfilesRef.current.add(profileId);
      if (trackingTimeoutRef.current) {
        clearTimeout(trackingTimeoutRef.current);
      }
      trackingTimeoutRef.current = setTimeout(flushTracking, 150);
    },
    [flushTracking]
  );

  const totalReveals = useMemo(() => {
    return availableItems?.itemsAvailable?.u1AiSearchReveal || 0;
  }, [availableItems]);

  const totalProfilesCount = useMemo(() => {
    return (curatedForYou?.categories ?? []).reduce(
      (acc, cat) => acc + (cat.count || cat.profiles?.length || 0),
      0
    );
  }, [curatedForYou?.categories]);

  const matchMakerBuckets = useMemo(() => {
    return (curatedForYou?.categories ?? []).map((cat) => cat.categoryName);
  }, [curatedForYou?.categories]);

  const bucketWiseCount = useMemo(() => {
    return (curatedForYou?.categories ?? []).map(
      (cat) => `${cat.categoryName}_${cat.count || cat.profiles?.length || 0}`
    );
  }, [curatedForYou?.categories]);

  const noOfInterviewTypes = useMemo(() => {
    return (captureIdealMatch ? 1 : 0) + (captureAboutMe ? 1 : 0);
  }, [captureIdealMatch, captureAboutMe]);

  const hasCuratedProfiles = useMemo(() => {
    return (curatedForYou?.categories ?? []).length > 0;
  }, [curatedForYou?.categories]);

  const voiceAnalytics = useMemo(() => {
    if (!(captureAboutMe || captureIdealMatch)) return {};
    const isResume =
      (anyAboutMeData && captureAboutMe) ||
      (anyIdealMatchData && captureIdealMatch);
    return {
      interview_type: captureAboutMe ? 'Tell me about you' : 'Describe Match',
      cta: isResume ? 'Resume talking' : 'Talk to Riya',
    };
  }, [anyAboutMeData, anyIdealMatchData, captureAboutMe, captureIdealMatch]);

  const matchMakerState = useMemo(() => {
    if (anyAboutMeData && captureAboutMe) {
      return 'about_me_started_not_finished';
    }
    if (anyIdealMatchData && captureIdealMatch) {
      return 'ideal_match_started_not_finished';
    }
    if (!anyIdealMatchData && captureIdealMatch) {
      return 'about_me_finished_ideal_match_not_started';
    }
    if (!captureAboutMe && !captureIdealMatch) {
      return 'both_done';
    }
    return 'both_not_started';
  }, [anyAboutMeData, anyIdealMatchData, captureAboutMe, captureIdealMatch]);

  const { data: config } = useFetchInitData();
  const { data: userData } = useUserDetailsQuery();

  const matchmakerTextVariant = config?.matchmakerTextVariant ?? 'A';
  const logMeetScreenEvent = useCallback(
    async (
      eventType: EventEnum,
      eventName: string,
      properties?: Record<string, unknown>
    ) => {
      const { status: value } = await Audio.getPermissionsAsync();
      AnalyticsManager.logEvent({
        eventType,
        eventName,
        properties: {
          flow: 'match_maker',
          is_ai_search_bought: totalReveals > 0,
          ai_search_balance: totalReveals,
          no_of_profiles: totalProfilesCount,
          match_maker_buckets: matchMakerBuckets,
          bucket_wise_count: bucketWiseCount,
          microphone_access_status: value,
          no_of_interview_types: noOfInterviewTypes,
          curation_id: curatedForYou?.curationId,
          unreacted_revealed_profiles:
            revealPendingMatches?.pages?.[0]?.pendingMatchesCountTotal,
          match_maker_state: matchMakerState,
          matchmaker_onboarding_variant:
            matchmakerTextVariant === 'B' ? 'call_and_chat' : 'only_call',
          cta_variant: matchmakerTextVariant,
          match_maker_source: source,
          onboarding_mode: userData?.flowName,
          // insight_section_present:
          //   matchmakerInsight !== undefined ? 'yes' : 'no',
          reset_count,
          ...voiceAnalytics,
          ...(properties ?? {}),
        },
      });
    },
    [
      reset_count,
      // matchmakerInsight,
      userData?.flowName,
      matchmakerTextVariant,
      source,
      voiceAnalytics,
      matchMakerState,
      curatedForYou?.curationId,
      matchMakerBuckets,
      bucketWiseCount,
      revealPendingMatches?.pages,
      totalProfilesCount,
      totalReveals,
      noOfInterviewTypes,
    ]
  );

  useFocusEffect(
    useCallback(() => {
      if (skipOpenedEventRef.current) {
        skipOpenedEventRef.current = false;
        return;
      }
      if (isFocusedLoggedRef.current || isLoading || !curatedForYou) return;
      logMeetScreenEvent(EventEnum.MatchMakerScreen, 'Appeared');
      logMeetScreenEvent(EventEnum.MatchMakerProfiles, 'Appeared');
      isFocusedLoggedRef.current = true;
    }, [isLoading, curatedForYou, logMeetScreenEvent])
  );

  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 1,
  }).current;

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      viewableItems.forEach(
        ({ item }: { item: OracleCuratedForYouCategorie }) => {
          if (item && item.profiles) {
            item.profiles.slice(0, 3).forEach((p) => trackProfile(p.userId));
          }
        }
      );
    },
    [trackProfile]
  );

  const [revealedProfiles, setRevealedProfiles] = useState<MatchProfile[]>([]);

  useEffect(() => {
    if (curatedForYou?.categories?.length) {
      const timer = setTimeout(() => {
        curatedForYou.categories.slice(0, 3).forEach((cat) => {
          cat.profiles.slice(0, 3).forEach((p) => trackProfile(p.userId));
        });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [curatedForYou, trackProfile]);

  useEffect(() => {
    return () => {
      if (trackingTimeoutRef.current) clearTimeout(trackingTimeoutRef.current);
    };
  }, []);

  const onPressShare = useCallback((insight: MemeInsight) => {
    setSelectedInsightShare(insight);
    setTimeout(() => {
      shareSheetRef.current?.present();
    }, 100);
  }, []);

  const onPressInsight = useCallback(
    (insight: MemeInsight) => {
      // logMeetScreenEvent(EventEnum.MatchMakerResult, 'Insights CTA');
      navigation.navigate('MemePersonalityInsights', {
        screen: 'PersonalityInsightsHome',
        params: {
          targetInsightId: insight.id,
          fromMatchmaker: true,
          source: 'Match Maker Result',
        },
      });
    },
    [navigation]
  );
  const onPressLike = useCallback(
    (insight: MemeInsight) => {
      console.log(insight);
      onPressShare(insight);
    },
    [onPressShare]
  );
  const onPressUnlike = useCallback((insight: MemeInsight) => {
    console.log(insight);
    insightFeedbackSheetRef.current?.present();
  }, []);

  const onPressProfile = useCallback(
    async (profile: Profile) => {
      const cat = (curatedForYou?.categories ?? []).find((cat) =>
        cat.profiles.some((p) => p.userId === profile.userId)
      );
      const analyticsProps = cat
        ? {
            tag: 'Matchmaker',
            selected_bucket: cat?.categoryName,
            custom_header: cat?.categoryHeader,
            profiles_in_selected_bucket:
              cat?.count || cat?.profiles?.length || 0,
            curation_id: curatedForYou?.curationId,
            // filter: <Matchmaker></Matchmaker>
            flow: 'match_maker',
            matchmaker_onboarding_variant:
              matchmakerTextVariant === 'B' ? 'call_and_chat' : 'only_call',
            cta_variant: matchmakerTextVariant,
            reset_count,
            ...voiceAnalytics,
          }
        : {};
      if (isRevealingRef.current) return;
      isRevealingRef.current = true;
      try {
        logMeetScreenEvent(EventEnum.MatchMakerResult, 'Profile Clicked', {
          other_user_id: profile.userId,
          ...analyticsProps,
        });
        if (profile.revealed) {
          skipOpenedEventRef.current = true;
          navigation.navigate('MatchSuggestion', {
            type: 'pending',
            parent: 'meme-swipe',
            animation: 'slide_from_bottom',
            globalSearchSelectedProfile: revealedProfiles.find(
              (p) => p.otherUserProfile.userId === profile.userId
            ),
            screenType: 'U1_ORACLE_CURATED_PENDING',
            props: analyticsProps,
            curationId: curatedForYou?.curationId,
          });
          return;
        }

        if (
          isMatchMakerMonetizationEnabled &&
          (!availableItems?.itemsAvailable?.u1AiSearchReveal ||
            availableItems?.itemsAvailable.u1AiSearchReveal <= 0)
        ) {
          skipOpenedEventRef.current = true;
          logMeetScreenEvent(
            EventEnum.MatchMakerResult,
            'Profile Mini-Reveal - Appeared',
            {
              other_user_id: profile.userId,
              ...analyticsProps,
            }
          );
          navigation.navigate('NewAiProfileRevealView', {
            profile: profile,
            flow: 'match_maker',
            props: analyticsProps,
            onBackPress: async () => {
              if (isRevealingRef.current) return;
              isRevealingRef.current = true;
              try {
                const data = await revealMatchMutation({
                  userId: profile.userId,
                  curationId: curatedForYou?.curationId,
                });
                setRevealedProfiles([...revealedProfiles, data.pendingMatch]);
                navigation.navigate('MatchSuggestion', {
                  type: 'pending',
                  parent: 'meme-swipe',
                  animation: 'slide_from_bottom',
                  globalSearchSelectedProfile: data.pendingMatch,
                  screenType: 'U1_ORACLE_CURATED_REVEAL',
                  undoFrom: 'global-ai-search',
                  props: analyticsProps,
                  curationId: curatedForYou?.curationId,
                });
              } finally {
                isRevealingRef.current = false;
              }
            },
          });
        } else {
          await new Promise((resolve) => setTimeout(resolve, 100));
          const data = await revealMatchMutation({
            userId: profile.userId,
            curationId: curatedForYou?.curationId,
          });
          setRevealedProfiles([...revealedProfiles, data.pendingMatch]);
          skipOpenedEventRef.current = true;
          navigation.navigate('MatchSuggestion', {
            type: 'pending',
            parent: 'meme-swipe',
            animation: 'slide_from_bottom',
            globalSearchSelectedProfile: data.pendingMatch,
            screenType: 'U1_ORACLE_CURATED_REVEAL',
            props: analyticsProps,
            curationId: curatedForYou?.curationId,
          });
        }
      } finally {
        isRevealingRef.current = false;
      }
    },
    [
      reset_count,
      matchmakerTextVariant,
      voiceAnalytics,
      logMeetScreenEvent,
      availableItems?.itemsAvailable.u1AiSearchReveal,
      navigation,
      revealMatchMutation,
      revealedProfiles,
      curatedForYou?.categories,
      curatedForYou?.curationId,
      isMatchMakerMonetizationEnabled,
    ]
  );
  const onPressRevealedProfiles = useCallback(() => {
    skipOpenedEventRef.current = true;
    logMeetScreenEvent(
      EventEnum.MatchMakerScreen,
      'Unreacted Revealed Profiles CTA'
    );
    navigation.navigate('RevealOraclePendingMatches');
  }, [logMeetScreenEvent, navigation]);

  const revealedProfilesSheetRef = useRef<BottomSheetRef>(null);
  const [selectedCategory, setSelectedCategory] =
    useState<OracleCuratedForYouCategorie | null>(null);
  const [selectedCategoryIndex, setSelectedCategoryIndex] = useState<number>(0);
  const onPressSeeAll = useCallback(
    (category: OracleCuratedForYouCategorie, index: number) => {
      setSelectedCategory(category);
      setSelectedCategoryIndex(index);
      revealedProfilesSheetRef.current?.present();
    },
    []
  );

  const shareSheetRef = useRef<BottomSheetRef>(null);
  const [selectedInsightShare, setSelectedInsightShare] =
    useState<MemeInsight | null>(null);
  const [showAddInsightModal, setShowAddInsightModal] = useState(false);

  const onPressAddInsight = useCallback(() => {
    shareSheetRef.current?.dismiss();
    setShowAddInsightModal(true);
  }, []);

  const onConfirmAddInsight = useCallback(async () => {
    setShowAddInsightModal(false);
    if (!selectedInsightShare) return;
    //TODO: setup this API call
    // logEvent(EventEnum.MemeInsightCard, 'Add to profile', {
    //   promptId: selectedInsightShare.promptId,
    // });
    // const updatedInsights = [...myInsights, selectedInsightShare];
    // await addRemoveInsight({ myInsights: updatedInsights });
    Toast.show({
      type: 'successToast',
      text1: `Successfully added to your profile. Want to check it out?`,
    });
  }, [selectedInsightShare]);

  const renderSection = useCallback(
    ({
      item,
      index,
    }: {
      item: OracleCuratedForYouCategorie;
      index: number;
    }) => (
      <ProfileSection
        bgGradient={insightGradient[index]}
        index={index}
        insight={insightsList[index]} //item.matchmakerInsight
        profiles={item.profiles}
        title={item.categoryHeader}
        totalCount={item.count}
        onPressInsight={onPressInsight}
        onPressLike={onPressLike}
        onPressProfile={onPressProfile}
        onPressSeeAll={() => onPressSeeAll(item, index)}
        onPressShare={onPressShare}
        onPressUnlike={onPressUnlike}
        onProfileVisible={trackProfile}
      />
    ),
    [
      onPressShare,
      insightGradient,
      insightsList,
      onPressInsight,
      onPressLike,
      onPressProfile,
      onPressUnlike,
      trackProfile,
      onPressSeeAll,
    ]
  );

  const renderCarouselSection = useCallback(
    ({
      item,
      index,
    }: {
      item: OracleCuratedForYouCategorie;
      index: number;
    }) => {
      const originalIndex = curatedForYou?.categories.indexOf(item) ?? index;
      return (
        <ProfileCarouselSection
          bgGradient={insightGradient[originalIndex]}
          insight={insightsList[originalIndex]}
          onPressInsight={onPressInsight}
          onPressLike={onPressLike}
          onPressShare={onPressShare}
          onPressUnlike={onPressUnlike}
        />
      );
    },
    [
      curatedForYou?.categories,
      insightGradient,
      insightsList,
      onPressInsight,
      onPressLike,
      onPressShare,
      onPressUnlike,
    ]
  );

  // const onPressVoiceInsight = useCallback(() => {
  //   logMeetScreenEvent(EventEnum.MatchMakerResult, 'Insights CTA');
  //   navigation.navigate('MemePersonalityInsights', {
  //     screen: 'PersonalityInsightsHome',
  //     params: {
  //       // targetInsightId: matchmakerInsight?.id,
  //       fromMatchmaker: true,
  //       source: 'Match Maker Result',
  //     },
  //   });
  // }, [logMeetScreenEvent, navigation]);

  const headerComponent = useMemo(
    () => (
      <View style={styles.headerContainer}>
        <Show when={revealedProfilesCount > 0}>
          <RevealedProfilesButton
            count={revealedProfilesCount}
            pendingMatches={
              revealPendingMatches?.pages?.[0]?.pendingMatches ??
              EMPTY_PENDING_MATCHES
            }
            onPress={onPressRevealedProfiles}
          />
        </Show>
        {/* <Show when={matchmakerInsight !== undefined}>
          <VoiceInsightView
            insight={matchmakerInsight}
            isLoading={isLoading}
            onPress={onPressVoiceInsight}
          />
        </Show> */}
        {/* <Show when={!showReactedtoallprofiles}>
          <StyledText style={styles.curatedTitleText} variant="h2">
            Curated profiles
          </StyledText>
        </Show> */}
      </View>
    ),
    [
      // showReactedtoallprofiles,
      onPressRevealedProfiles,
      revealPendingMatches?.pages,
      revealedProfilesCount,
      // onPressVoiceInsight,
      // matchmakerInsight,
      // isLoading,
    ]
  );

  const onSelectFooterQuestion = useCallback(
    (type: 'ideal_match' | 'about_me') => {
      logMeetScreenEvent(EventEnum.MatchMakerResult, 'Select Question', {
        interview_type:
          type === 'about_me' ? 'Tell me about you' : 'Describe Match',
      });
    },
    [logMeetScreenEvent]
  );

  const onPressFooterChat = useCallback(
    (type: 'ideal_match' | 'about_me') => {
      logMeetScreenEvent(EventEnum.MatchMakerResult, 'CTA Clicked', {
        selected_cta: 'Chat',
        interview_type:
          type === 'about_me' ? 'Tell me about you' : 'Describe Match',
      });
      skipOpenedEventRef.current = true;
      setTimeout(() => {
        navigation.navigate('MatchMakerProfileChat', {
          type,
          source: 'Match Maker',
          matchMakerSource: source,
        });
      }, 100);
    },
    [logMeetScreenEvent, navigation, source]
  );

  const onPressFooterCall = useCallback(
    (type: 'ideal_match' | 'about_me') => {
      logMeetScreenEvent(EventEnum.MatchMakerResult, 'CTA Clicked', {
        selected_cta: 'Talk directly',
        interview_type:
          type === 'about_me' ? 'Tell me about you' : 'Describe Match',
      });
      skipOpenedEventRef.current = true;
      setTimeout(() => {
        navigation.navigate('ProfileVoiceInput', {
          type,
          source: 'Match Maker Result',
          matchMakerSource: source,
        });
      }, 100);
    },
    [logMeetScreenEvent, navigation, source]
  );

  const onPressHeaderChat = useCallback(
    (type: 'ideal_match' | 'about_me') => {
      logMeetScreenEvent(EventEnum.MatchMakerScreen, 'CTA Clicked', {
        selected_cta: 'Chat',
        interview_type:
          type === 'about_me' ? 'Tell me about you' : 'Describe Match',
      });
      skipOpenedEventRef.current = true;
      setTimeout(() => {
        navigation.navigate('MatchMakerProfileChat', {
          type,
          source: 'Match Maker',
          matchMakerSource: source,
        });
      }, 100);
    },
    [logMeetScreenEvent, navigation, source]
  );

  const onPressHeaderCall = useCallback(
    (type: 'ideal_match' | 'about_me') => {
      logMeetScreenEvent(EventEnum.MatchMakerScreen, 'CTA Clicked', {
        selected_cta: 'Talk directly',
        interview_type:
          type === 'about_me' ? 'Tell me about you' : 'Describe Match',
      });
      skipOpenedEventRef.current = true;
      setTimeout(() => {
        navigation.navigate('ProfileVoiceInput', {
          type,
          source: 'Match Maker',
          matchMakerSource: source,
        });
      }, 100);
    },
    [logMeetScreenEvent, navigation, source]
  );
  const [showInsightDetailedFeedback, setShowInsightDetailedFeedback] =
    useState(false);

  const onPressHaveFeedback = useCallback(() => {
    feedbackOpenSourceRef.current = 'Match Maker Result';
    logMeetScreenEvent(EventEnum.MatchMakerResult, 'Feedback CTA', {
      source: feedbackOpenSourceRef.current,
    });
    feedbackSheetRef.current?.present();
  }, [logMeetScreenEvent]);

  const onSelectQuestion = useCallback(
    (type: 'ideal_match' | 'about_me') => {
      logMeetScreenEvent(EventEnum.MatchMakerScreen, 'Select Question', {
        interview_type:
          type === 'about_me' ? 'Tell me about you' : 'Describe Match',
      });
    },
    [logMeetScreenEvent]
  );

  const feedbackComponent = useMemo(
    () =>
      hasCuratedProfiles ? (
        <Pressable style={styles.haveFeedback} onPress={onPressHaveFeedback}>
          <StyledText style={styles.haveFeedbackText} variant="h4">
            Have feedback?
          </StyledText>
        </Pressable>
      ) : null,
    [hasCuratedProfiles, onPressHaveFeedback]
  );

  const keyExtractor = useCallback(
    (item: OracleCuratedForYouCategorie) => item.categoryName.toString(),
    []
  );

  const { withProfiles, withoutProfiles } = useMemo(() => {
    const categories = curatedForYou?.categories ?? [];
    return {
      withProfiles: categories.filter(
        (category) => (category.profiles?.length ?? 0) > 0
      ),
      withoutProfiles: categories.filter(
        (category) => (category.profiles?.length ?? 0) > 0
      ),
    };
  }, [curatedForYou?.categories]);

  const footerComponent = useMemo(
    () => (
      <View style={styles.footerWrapper}>
        <Show when={withoutProfiles.length > 0}>
          <FlatList
            horizontal
            contentContainerStyle={styles.carouselContent}
            data={withoutProfiles}
            keyExtractor={keyExtractor}
            renderItem={renderCarouselSection}
            showsHorizontalScrollIndicator={false}
          />
        </Show>
        <Show
          when={showReactedtoallprofiles}
          fallback={
            //TODO: hide when curating profiles loader
            <StyledText style={styles.footerText} variant="b2">
              ⌛ Curated profiles will refresh every day
            </StyledText>
          }
        >
          <View style={styles.reactedAllprofilesWrap}>
            <FastImage
              source={require('@images/common/GreenTick.webp')}
              style={styles.greenTick}
            />
            <StyledText style={styles.reactedtoallprofiles} variant="b-ultra">
              You are all caught up now. Refresh tomorrow for more
            </StyledText>
          </View>
        </Show>
        <MeetFooterVoiceCard
          isAnyAboutMeData={anyAboutMeData}
          isAnyIdealMatchData={anyIdealMatchData}
          isCaptureAboutMe={captureAboutMe}
          isCaptureIdealMatch={captureIdealMatch}
          matchmakerTextVariant={matchmakerTextVariant}
          onPressCall={onPressFooterCall}
          onPressChat={onPressFooterChat}
          onSelectChip={onSelectFooterQuestion}
        />
        {feedbackComponent}
      </View>
    ),
    [
      matchmakerTextVariant,
      onSelectFooterQuestion,
      captureAboutMe,
      captureIdealMatch,
      anyAboutMeData,
      anyIdealMatchData,
      feedbackComponent,
      onPressFooterCall,
      onPressFooterChat,
      showReactedtoallprofiles,
      withoutProfiles,
      keyExtractor,
      renderCarouselSection,
    ]
  );

  const listData = withProfiles;

  const { mutate: updateOracleFeedbackMutation, isLoading: isFeedbackLoading } =
    useOracleFeedbackMutation({
      onSuccess: () => {
        Toast.show({
          type: 'successToast',
          text1: 'Feedback submitted!',
          text2: 'Thanks for helping us improve',
        });
      },
    });
  const feedbackSheetRef = useRef<BottomSheetRef>(null);
  const insightFeedbackSheetRef = useRef<BottomSheetRef>(null);
  const onSubmitFeedback = useCallback(
    (feedback: string) => {
      if (isFeedbackLoading) return;
      logMeetScreenEvent(EventEnum.MatchMakerResult, 'Feedback Submitted', {
        feedback,
        source: feedbackOpenSourceRef.current,
      });
      feedbackSheetRef.current?.dismiss();
      updateOracleFeedbackMutation({
        payload: {
          feedback_text: feedback.trim(),
        },
      });
    },
    [isFeedbackLoading, logMeetScreenEvent, updateOracleFeedbackMutation]
  );

  const onSubmitInsightFeedback = useCallback((feedback: string) => {
    console.log('====>>>', feedback);
    insightFeedbackSheetRef.current?.dismiss();
    // TODO: call api to submit insight feedback and onSuccess show toast
    // TODO: remove when set api call
    Toast.show({
      type: 'successToast',
      text1: 'Feedback submitted!',
      text2: 'Thanks for helping us improve',
    });
  }, []);

  const onHideInsightDetailedFeedback = useCallback(() => {
    setShowInsightDetailedFeedback(false);
  }, []);

  const onSelectReason = useCallback(
    (reason: MatchMakerFeedbackReason) => {
      if (reason === 'Others') {
        setShowInsightDetailedFeedback(true);
      } else {
        onSubmitInsightFeedback(reason);
      }
    },
    [onSubmitInsightFeedback]
  );

  const { mutateAsync: requestOracleNotifyMe } = useOracleNotifyMeMutation();
  const authToken = useAuth((auth) => auth.token);
  const [isNotifyClicked, setIsNotifyClicked] = useState(
    ClickedCuratedNotifyMe.clicked
  );

  useEffect(() => {
    if (curatedForYou?.shouldEnableNotify === true) {
      setIsNotifyClicked(false);
      ClickedCuratedNotifyMe.clicked = false;
    }
  }, [curatedForYou?.shouldEnableNotify]);

  const handleGrant = useCallback(async () => {
    try {
      await requestOracleNotifyMe();
      ClickedCuratedNotifyMe.clicked = true;
      setIsNotifyClicked(true);
    } catch (error) {
      // Logger.error({ error: error as Error });
    }
  }, [requestOracleNotifyMe]);

  const onPressNotifyMe = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    logMeetScreenEvent(EventEnum.AISearchScreen, 'Notify CTA clicked');

    try {
      const currentStatus = await NotificationManager.getPermissionStatus();
      if (currentStatus === 'GRANTED') {
        return handleGrant();
      }
      if (authToken && currentStatus === 'NOT_PROMPTED') {
        const status = await NotificationManager.requestPermission();
        await NotificationManager.updatePreferencesOnServer({
          isNotificationEnabled: status === 'GRANTED',
          authToken,
        });
        if (status === 'GRANTED') {
          return handleGrant();
        }
        return;
      }
      openNotificationSettings();
    } catch (error) {
      // Logger.error({ error: error as Error });
    }
  }, [authToken, handleGrant, logMeetScreenEvent]);

  const onPressSettings = useCallback(() => {
    settingOptionModalRef.current?.present();
  }, []);

  const onPressReset = useCallback(() => {
    logMeetScreenEvent(EventEnum.MatchMakerScreen, 'Reset CTA');
    settingOptionModalRef.current?.dismiss();
    confirmationModalRef.current?.present();
  }, [logMeetScreenEvent]);

  const feedbackOpenSourceRef = useRef<'Settings CTA' | 'Match Maker Result'>(
    'Match Maker Result'
  );
  const onPressFeedback = useCallback(() => {
    feedbackOpenSourceRef.current = 'Settings CTA';
    logMeetScreenEvent(EventEnum.MatchMakerResult, 'Feedback CTA', {
      source: feedbackOpenSourceRef.current,
    });
    settingOptionModalRef.current?.dismiss();
    feedbackSheetRef.current?.present();
  }, [logMeetScreenEvent]);

  const onPressCancelReset = useCallback(() => {
    confirmationModalRef.current?.dismiss();
    logMeetScreenEvent(EventEnum.MatchMakerScreen, 'Reset Confirmation Popup', {
      action: 'cancel',
    });
  }, [logMeetScreenEvent]);

  const onPressConfirmReset = useCallback(() => {
    confirmationModalRef.current?.dismiss();
    resetInputMutation();
    logMeetScreenEvent(EventEnum.MatchMakerScreen, 'Reset Confirmation Popup', {
      action: 'confirm',
    });
  }, [logMeetScreenEvent, resetInputMutation]);

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={[styles.header, wrapperStyle]}>
          <FastImage
            source={require('@images/common/mm-nav-glow.webp')}
            style={styles.bgImage}
          />
          <View>
            <View style={styles.headerWrapper}>
              <OutlinedText variant="h2-pro">Matchmaker</OutlinedText>
              <Pressable style={styles.settingsIcon} onPress={onPressSettings}>
                <SettingsIcon color={colors.common.white} size={16} />
              </Pressable>
            </View>
            {isLoading || hasCuratedProfiles ? (
              <View style={styles.titleInfo}>
                <GradientText
                  isHorizontal
                  gradientColors={titleColor}
                  variant={'h4'}
                >
                  Riya learned a few things about you
                </GradientText>
              </View>
            ) : null}
          </View>
        </View>
        <View style={styles.listWrapper}>
          {isLoading ? (
            <MatchMakerLoadingView />
          ) : (
            <Show
              when={hasCuratedProfiles}
              fallback={
                <View style={styles.emptyStateWrapper}>
                  <Show when={revealedProfilesCount > 0}>
                    <RevealedProfilesButton
                      count={revealedProfilesCount}
                      pendingMatches={
                        revealPendingMatches?.pages?.[0]?.pendingMatches ??
                        EMPTY_PENDING_MATCHES
                      }
                      onPress={onPressRevealedProfiles}
                    />
                  </Show>
                  <Show
                    when={state != 'NO_MATCHES'}
                    fallback={
                      <ScrollView
                        contentContainerStyle={styles.scrollContentPadding}
                        style={styles.noMatchScrollStyle}
                      >
                        <NoMatchesState
                          isNotifyClicked={isNotifyClicked}
                          onPressNotifyMe={onPressNotifyMe}
                        />
                        <MeetFooterVoiceCard
                          isAnyAboutMeData={anyAboutMeData}
                          isAnyIdealMatchData={anyIdealMatchData}
                          isCaptureAboutMe={captureAboutMe}
                          isCaptureIdealMatch={captureIdealMatch}
                          matchmakerTextVariant={matchmakerTextVariant}
                          onPressCall={onPressFooterCall}
                          onPressChat={onPressFooterChat}
                          onSelectChip={onSelectFooterQuestion}
                        />
                      </ScrollView>
                    }
                  >
                    <Show
                      when={showCuratingProfiles}
                      fallback={
                        <Show
                          when={state !== 'NO_DATA'}
                          fallback={
                            <MeetEmptyState
                              isAnyAboutMeData={anyAboutMeData}
                              isAnyIdealMatchData={anyIdealMatchData}
                              isShowAboutMe={captureAboutMe}
                              isShowIdealMatch={captureIdealMatch}
                              matchmakerTextVariant={matchmakerTextVariant}
                              onPressCall={onPressHeaderCall}
                              onPressChat={onPressHeaderChat}
                              onSelectChip={onSelectQuestion}
                            />
                          }
                        >
                          <AnimatedScrollView
                            contentContainerStyle={styles.scrollContentPadding}
                            scrollEventThrottle={16}
                            style={styles.flexOne}
                            onScroll={scrollHandler}
                          >
                            {footerComponent}
                          </AnimatedScrollView>
                        </Show>
                      }
                    >
                      <AnimatedScrollView
                        contentContainerStyle={styles.scrollContentPadding}
                        scrollEventThrottle={16}
                        style={styles.flexOne}
                        onScroll={scrollHandler}
                      >
                        {/* <CuratingProfilesView /> */}
                        <MatchMakerLoadingView />
                        {footerComponent}
                      </AnimatedScrollView>
                    </Show>
                  </Show>
                </View>
              }
            >
              <Animated.FlatList
                ListFooterComponent={footerComponent}
                ListHeaderComponent={headerComponent}
                contentContainerStyle={styles.listContent}
                data={listData}
                keyExtractor={keyExtractor}
                renderItem={renderSection}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
                viewabilityConfig={viewabilityConfig}
                onScroll={scrollHandler}
                onViewableItemsChanged={onViewableItemsChanged}
              />
            </Show>
          )}
        </View>
      </View>
      <BottomSheet ref={feedbackSheetRef}>
        <PIAccuracyFeedbackSheet
          baseButtonLabel="Send feedback"
          isLoading={isFeedbackLoading}
          placeholder="Help us improve"
          showSubtitle={false}
          title="Share your feedback"
          titleVariant={'h4'}
          onSubmit={onSubmitFeedback}
        />
      </BottomSheet>
      <BottomSheet
        ref={insightFeedbackSheetRef}
        onDismiss={onHideInsightDetailedFeedback}
      >
        <Show
          when={showInsightDetailedFeedback}
          fallback={
            <MatchMakerFeedbackReasonSheet
              isLoading={isFeedbackLoading}
              onSelectReason={onSelectReason}
            />
          }
        >
          <PIAccuracyFeedbackSheet
            baseButtonLabel="Send feedback"
            isLoading={isFeedbackLoading}
            placeholder="Help us improve"
            showSubtitle={false}
            title="Share your feedback"
            titleVariant={'h4'}
            onBackPress={onHideInsightDetailedFeedback}
            onSubmit={onSubmitInsightFeedback}
          />
        </Show>
      </BottomSheet>
      <BottomSheet
        ref={revealedProfilesSheetRef}
        backgroundStyle={{ backgroundColor: colors.primary.blueShadesBlue_0 }}
        // handleIndicatorStyle={{
        //   backgroundColor: colors.divider.dividerWhiteDiv,
        //   width: 44,
        //   height: 6,
        // }}
        snapPoints={['84%']}
      >
        <ViewAllCategoryProfiles
          insight={insightsList[selectedCategoryIndex]}
          profiles={selectedCategory?.profiles ?? []}
          onPressInsight={onPressInsight}
          onPressLike={onPressLike}
          onPressProfile={onPressProfile}
          onPressShare={onPressShare}
          onPressUnlike={onPressUnlike}
        />
      </BottomSheet>
      <BottomSheet
        ref={shareSheetRef}
        backgroundStyle={{ backgroundColor: colors.primary.blueShadesBlue_0 }}
      >
        <MatchMakerShareContent
          insight={selectedInsightShare}
          onPressAddToProfile={onPressAddInsight}
        />
      </BottomSheet>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showAddInsightModal}
      >
        <AddInsightInProfileModal
          autoAdd
          from={'All'}
          gradient={selectedInsightShare?.gradient ?? ['#050505', '#050505']}
          graphic={selectedInsightShare?.graphic ?? ''}
          insightText={selectedInsightShare?.insightText ?? ''}
          onClose={() => setShowAddInsightModal(false)}
          onTapAdd={onConfirmAddInsight}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={!!revealMatchLoading || !!resetInputLoading}
      >
        <LoadingModal />
      </Modal>
      <CenterModal
        ref={settingOptionModalRef}
        mainContainerStyle={styles.settingModalMainContainer}
        wrapperStyle={styles.settingModal}
      >
        <MeetSettingOptionView
          isResetEnable={isResetEnable}
          onPressFeedback={onPressFeedback}
          onPressReset={onPressReset}
        />
      </CenterModal>
      <CenterModal
        ref={confirmationModalRef}
        mainContainerStyle={styles.settingModalMainContainer}
        wrapperStyle={styles.settingModal}
      >
        <ResetConfirmationView
          onPressCancel={onPressCancelReset}
          onPressConfirm={onPressConfirmReset}
        />
      </CenterModal>
    </ScreenFrame>
  );
};

const RevealedProfilesButton = memo(
  ({
    onPress,
    count,
    pendingMatches,
  }: {
    onPress: () => void;
    count: number;
    pendingMatches: MatchProfile[];
  }) => {
    return (
      <Pressable style={styles.revealedProfilesButton} onPress={onPress}>
        <View style={styles.revealedProfilesLeftContent}>
          {pendingMatches?.slice(0, 2).map((match, index) => (
            <FastImage
              key={match.otherUserProfile.userId}
              source={{
                uri: match.otherUserProfile.userMedia[0]?.photoUrl,
              }}
              style={[
                styles.revealedProfileAvatar,
                index === 1 && styles.revealedProfileAvatarOverlap,
              ]}
            />
          ))}
          <StyledText style={styles.revealedProfilesText} variant="b2-m">
            {`Revealed profiles (${count})`}
          </StyledText>
        </View>
        <ArrowIcon color={colors.background.blueDisabled} size={14} />
      </Pressable>
    );
  }
);

export default memo(MeetScreen);
