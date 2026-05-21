import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';

import {
  MatchProfile,
  OracleCuratedForYouCategorie,
  Profile,
} from '@api/v3/matches/types';
import {
  ArrowDivider,
  ArrowIcon,
  BottomSheet,
  BottomSheetRef,
  CenterModal,
  CenterModalRef,
  GreenTickIcon,
  LoadingModal,
  OutlinedText,
  ScreenFrame,
  SettingsIcon,
  Show,
  StyledGradientText,
  StyledText,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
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
  useMatchMakerPreferencesQuery,
  useUpdateMatchMakerPreferencesMutation,
} from '@hooks/ai-voice';
import { AnalyticsManager, EventEnum } from '@managers';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ImageBackground,
  Modal,
  Pressable,
  StyleSheet,
  View,
  ViewToken,
} from 'react-native';
import Animated, { withTiming } from 'react-native-reanimated';
import { ResizeMode, Video } from 'react-native-video';
import {
  useOptionalTabBarVisibility,
  useTabBarScrollHandler,
} from '../../providers/TabBarVisibilityProvider';
import {
  CuratingProfilesView,
  MeetEmptyState,
  MeetFooterVoiceCard,
  MeetSettingOptionView,
  MeetShimmerList,
  ProfileSection,
  ResetConfirmationView,
} from './components';
import { ClickedCuratedNotifyMe, Props } from './types';

import FastImage from '@d11/react-native-fast-image';
import { NotificationManager } from '@managers';
import { LanguageSelectorModal } from '@navigation/flows/Common/ScreenWrappers/VoiceInputWrapper/components';
import { useFocusEffect } from '@react-navigation/native';
import { primitiveStorage } from '@storage';
import { MetaInfoStorageKeys } from '@storage/keys';
import { convertKeysToCamel, openNotificationSettings } from '@utils';
import { Audio } from 'expo-av';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Toast from 'react-native-toast-message';
import { PIAccuracyFeedbackSheet } from '../../../MemePersonalityInsights/components';
import NoMatchesState from './components/NoMatchesState';
import styles from './styles';

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);
const EMPTY_PENDING_MATCHES: MatchProfile[] = [];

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
  const matchmakerInsight = useMemo(() => {
    return curatedForYou?.matchmakerInsight;
  }, [curatedForYou?.matchmakerInsight]);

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
  const state = 'NO_DATA' ?? 'ALL_REACTED';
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

  // const is_reset_done = curatedForYou?.anyIdealMatchData ?? false;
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
          insight_section_present:
            matchmakerInsight !== undefined ? 'yes' : 'no',
          reset_count,
          ...voiceAnalytics,
          ...(properties ?? {}),
        },
      });
    },
    [
      reset_count,
      matchmakerInsight,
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

  const onPressProfile = useCallback(
    async (profile: Profile) => {
      //todo amir make changes here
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

  const renderSection = useCallback(
    ({ item }: { item: OracleCuratedForYouCategorie }) => (
      <ProfileSection
        profiles={item.profiles}
        title={item.categoryHeader}
        totalCount={item.count}
        onPressProfile={onPressProfile}
        onProfileVisible={trackProfile}
      />
    ),
    [onPressProfile, trackProfile]
  );

  const onPressRevealedProfiles = useCallback(() => {
    skipOpenedEventRef.current = true;
    logMeetScreenEvent(
      EventEnum.MatchMakerScreen,
      'Unreacted Revealed Profiles CTA'
    );
    navigation.navigate('RevealOraclePendingMatches');
  }, [logMeetScreenEvent, navigation]);

  const onPressVoiceInsight = useCallback(() => {
    logMeetScreenEvent(EventEnum.MatchMakerResult, 'Insights CTA');
    navigation.navigate('MemePersonalityInsights', {
      screen: 'PersonalityInsightsHome',
      params: {
        targetInsightId: matchmakerInsight?.id,
        fromMatchmaker: true,
        source: 'Match Maker Result',
      },
    });
  }, [logMeetScreenEvent, navigation, matchmakerInsight?.id]);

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
        <Show when={!showReactedtoallprofiles}>
          <View style={{ marginTop: dimensions[4] }}>
            <View style={styles.curatedTitleWrapper}>
              <View style={{ opacity: 0.5 }}>
                <ArrowDivider width={60} />
              </View>
              <FastImage
                resizeMode="contain"
                source={require('@images/common/green-leaf.webp')}
                style={styles.leftLeaf}
              />
              <View
                style={{
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: [{ translateX: dimensions[2.5] }],
                }}
              >
                <StyledGradientText
                  colors={['#E1F5A2', '#8DCFA3']}
                  style={styles.curatedTitleText}
                  variant="h3"
                >
                  Curated profiles
                </StyledGradientText>
              </View>
              <FastImage
                resizeMode="contain"
                source={require('@images/common/green-leaf.webp')}
                style={styles.rightLeaf}
              />
              <View style={{ opacity: 0.5 }}>
                <ArrowDivider width={60} />
              </View>
            </View>
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
            }}
          >
            <StyledText
              style={{ color: colors.typography.tDisabled }}
              variant="b2-i"
            >
              From Riya
            </StyledText>
          </View>
        </Show>
      </View>
    ),
    [
      showReactedtoallprofiles,
      onPressRevealedProfiles,
      revealPendingMatches?.pages,
      revealedProfilesCount,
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
      primitiveStorage.set(MetaInfoStorageKeys.MatchMakerLastUsedCta, 'chat');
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
      primitiveStorage.set(MetaInfoStorageKeys.MatchMakerLastUsedCta, 'call');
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

  const footerComponent = useMemo(
    () => (
      <View style={styles.footerWrapper}>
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
            <GreenTickIcon size={dimensions[11]} />
            {/* todo amir make the time dynamic here */}
            <StyledText style={styles.reactedtoallprofiles} variant="b-ultra">
              You are all caught up now. See more profiles in 23 hrs.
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
      anyAboutMeData,
      anyIdealMatchData,
      captureAboutMe,
      captureIdealMatch,
      feedbackComponent,
      matchmakerTextVariant,
      onPressFooterCall,
      onPressFooterChat,
      onSelectFooterQuestion,
      showReactedtoallprofiles,
    ]
  );

  const keyExtractor = useCallback(
    (item: OracleCuratedForYouCategorie) => item.categoryName.toString(),
    []
  );
  const listData = useMemo(() => {
    return curatedForYou?.categories ?? [];
  }, [curatedForYou?.categories]);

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

  const { mutateAsync: requestOracleNotifyMe } = useOracleNotifyMeMutation();
  const authToken = useAuth((auth) => auth.token);
  const [isNotifyClicked, setIsNotifyClicked] = useState(
    ClickedCuratedNotifyMe.clicked
  );

  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const { data: matchMakerPreferences } = useMatchMakerPreferencesQuery();
  const [selectedLanguage, setSelectedLanguage] = useState(
    matchMakerPreferences?.language ?? 'English'
  );
  const { mutate: updatePreferences, isPending: isSettingLanguage } =
    useUpdateMatchMakerPreferencesMutation({
      onSuccess: () => setLanguageModalVisible(false),
    });
  const onLanguageSave = () =>
    updatePreferences({ language: selectedLanguage });

  const onPressChangeLanguage = useCallback(() => {
    settingOptionModalRef.current?.dismiss();
    setTimeout(() => {
      setLanguageModalVisible(true);
    }, 700);
  }, []);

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
    navigation.navigate('MatchMakerSettings');
  }, [navigation]);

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
  const renderItem = useCallback(
    ({ item }: { item: Profile; index: number }) => {
      return (
        <Pressable
          style={{
            borderWidth: 1,
            borderColor: colors.primary.blueShadesBlue_1,
            borderRadius: borderRadii.xl + 4,
            overflow: 'hidden',
          }}
          onPress={onPressProfile.bind(null, item)}
        >
          <ImageBackground
            source={require('@images/common/match-maker-background.webp')}
          >
            <ImageBackground
              imageStyle={{ borderRadius: borderRadii.xl }}
              source={{ uri: item.profilePhotoUrl }}
              style={{ width: 280, aspectRatio: 1, overflow: 'hidden' }}
            >
              <LinearGradient
                end={{ x: 0, y: 0 }}
                locations={[0, 0.1507, 0.2185, 0.252, 1]}
                start={{ x: 0, y: 1 }}
                colors={[
                  'rgba(0,0,0,0.9)',
                  'rgba(0,0,0,0.4)',
                  'rgba(0,0,0,0.1)',
                  'rgba(0,0,0,0)',
                  'rgba(0,0,0,0)',
                ]}
                style={[
                  StyleSheet.absoluteFillObject,
                  { borderRadius: borderRadii.md },
                ]}
              />
              <StyledText
                variant="h-pro"
                style={{
                  color: colors.common.white,
                  position: 'absolute',
                  bottom: dimensions[3],
                  left: dimensions[3],
                }}
              >
                {item.firstName}
              </StyledText>
            </ImageBackground>
            <View style={{ padding: dimensions[4] }}>
              <StyledText
                numberOfLines={2}
                variant="b2-i"
                style={{
                  color: colors.greenShades.gShadesGreen_10,
                  maxWidth: 250,
                }}
              >
                {item.pov ||
                  'You both light up over food spots worth the drive.'}
              </StyledText>
            </View>
          </ImageBackground>
        </Pressable>
      );
    },
    [onPressProfile]
  );
  const renderNextProfiles = useCallback(() => {
    // todo amir complete this function after getting api
    return null;
  }, []);
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        {hasCuratedProfiles ? (
          <LinearGradient
            colors={['#071F31', '#06131E']}
            style={StyleSheet.absoluteFillObject}
          />
        ) : (
          <Video
            disableFocus
            muted
            repeat
            ignoreSilentSwitch="ignore"
            paused={false}
            resizeMode={ResizeMode.COVER}
            source={require('@assets/videos/match-maker-background.mp4')}
            style={StyleSheet.absoluteFillObject}
          />
        )}
        <View
          style={{ backgroundColor: colors.common.darkBackground_90, flex: 1 }}
        >
          <View style={[styles.header, wrapperStyle]}>
            <FastImage
              source={require('@images/common/mm-nav-glow.webp')}
              style={styles.bgImage}
            />
            <View style={styles.headerWrapper}>
              <OutlinedText variant="h2-pro">Personal matchmaker</OutlinedText>
              <Pressable style={styles.settingsIcon} onPress={onPressSettings}>
                <SettingsIcon color={colors.common.white} size={16} />
              </Pressable>
            </View>
          </View>
          <View style={styles.listWrapper}>
            {isLoading ? (
              <MeetShimmerList />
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
                              scrollEventThrottle={16}
                              style={styles.flexOne}
                              contentContainerStyle={
                                styles.scrollContentPadding
                              }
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
                          <CuratingProfilesView />
                          {footerComponent}
                        </AnimatedScrollView>
                      </Show>
                    </Show>
                  </View>
                }
              >
                <ScrollView>
                  {headerComponent}
                  <Animated.FlatList
                    // ListFooterComponent={footerComponent}
                    // ListHeaderComponent={headerComponent}
                    horizontal
                    ListFooterComponent={renderNextProfiles}
                    renderItem={renderItem}
                    // showsVerticalScrollIndicator={false}
                    // viewabilityConfig={viewabilityConfig}
                    // onScroll={scrollHandler}
                    // contentContainerStyle={styles.listContent}
                    // data={listData}
                    data={testProfiles}
                    contentContainerStyle={{
                      gap: dimensions[5],
                      paddingHorizontal: dimensions[4],
                      alignSelf: 'flex-start',
                      marginTop: dimensions[4],
                    }}
                    scrollEventThrottle={16}
                    // onViewableItemsChanged={onViewableItemsChanged}
                    showsHorizontalScrollIndicator={false}
                  />
                  {footerComponent}
                  <View style={{ height: 100 }} />
                </ScrollView>
                {/* <Animated.FlatList
                  ListFooterComponent={footerComponent}
                  ListHeaderComponent={headerComponent}
                  contentContainerStyle={styles.listContent}
                  // data={listData}
                  data={testProfiles}
                  keyExtractor={keyExtractor}
                  // renderItem={renderSection}
                  renderItem={renderItem}
                  scrollEventThrottle={16}
                  showsVerticalScrollIndicator={false}
                  viewabilityConfig={viewabilityConfig}
                  onScroll={scrollHandler}
                  onViewableItemsChanged={onViewableItemsChanged}
                /> */}
              </Show>
            )}
          </View>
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
          onPressChangeLanguage={onPressChangeLanguage}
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
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={languageModalVisible}
      >
        <LanguageSelectorModal
          isSettingLanguage={isSettingLanguage}
          languages={['English', 'Hindi', 'Others']}
          selectedLanguage={selectedLanguage}
          onLanguageChange={setSelectedLanguage}
          onLanguageSave={onLanguageSave}
          onClose={() => {
            setLanguageModalVisible(false);
          }}
        />
      </Modal>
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

const test_profiles = [
  {
    user_id: 4273945,
    gender: 'Female',
    first_name: 'Lakshita',
    profile_photo_thumbnail_url:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_c1a74849-215f-43aa-a396-8b172c26e230.jpg',
    profile_photo_url:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_c1a74849-215f-43aa-a396-8b172c26e230.jpg',
    profile_photo_url_mini_view:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_c1a74849-215f-43aa-a396-8b172c26e230.jpg',
    is_profile_verified: true,
    dob: '2003-05-01',
    pronouns: ['She/Her'],
    location_text: '3 kms away',
  },
  {
    user_id: 4304354,
    gender: 'Female',
    first_name: 'Pavi',
    profile_photo_thumbnail_url:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_a2e364c8-b32f-4a4d-8935-5269baafa9cf.jpg',
    profile_photo_url:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_a2e364c8-b32f-4a4d-8935-5269baafa9cf.jpg',
    profile_photo_url_mini_view:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_a2e364c8-b32f-4a4d-8935-5269baafa9cf.jpg',
    is_profile_verified: false,
    dob: '2002-11-29',
    pronouns: ['She/Her'],
    location_text: '12 kms away',
  },
  {
    user_id: 4269244,
    gender: 'Female',
    first_name: 'Khayal',
    profile_photo_thumbnail_url:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_5ca7b904-2398-48e1-b94e-87b14c8a43b5.jpg',
    profile_photo_url:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_5ca7b904-2398-48e1-b94e-87b14c8a43b5.jpg',
    profile_photo_url_mini_view:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_5ca7b904-2398-48e1-b94e-87b14c8a43b5.jpg',
    is_profile_verified: true,
    dob: '1998-06-20',
    pronouns: ['She/Her'],
    location_text: '13 kms away',
  },
  {
    user_id: 4180846,
    gender: 'Female',
    first_name: 'Sailee',
    profile_photo_thumbnail_url:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_fd559f85-ef87-4145-be38-150863c6c2bc.jpg',
    profile_photo_url:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_fd559f85-ef87-4145-be38-150863c6c2bc.jpg',
    profile_photo_url_mini_view:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_fd559f85-ef87-4145-be38-150863c6c2bc.jpg',
    is_profile_verified: false,
    dob: '2002-09-09',
    pronouns: ['She/Her'],
    location_text: '5 kms away',
  },
];

const testProfiles = convertKeysToCamel(test_profiles) as Profile[];
