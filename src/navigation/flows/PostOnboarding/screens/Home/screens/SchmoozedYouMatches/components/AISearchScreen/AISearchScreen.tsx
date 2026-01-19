import {
  ArrowIcon,
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  EyeIcon,
  LoadingModal,
  OutlinedText,
  PrimaryButton,
  ScreenFrame,
  SearchHistoryIcon,
  SearchIcon,
  Show,
  StyledText,
  TickIcon,
  UndoIcon,
} from '@components';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  textVariants,
} from '@foundation';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useGlobalAISearch,
  useGlobalAISearchHistory,
  usePendingNlsSearchFeedbackMutation,
  useRequestNotifyMeMutation,
  useRevealPendingMatchMutation,
  useRevealPendingMatchesPaginated,
  useSchmoozedYouAISearch,
  useSchmoozedYouMatchesV2,
  useSubmitAiSearchFeedbackMutation,
  useToPokeProfiles,
  useUndoProfileQuery,
  useViewProfileMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useFocusEffect } from '@react-navigation/native';
import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  ImageBackground,
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  BottomSheetMetaType,
  Profile,
  SyMiniViewProfile,
} from '@api/v3/matches/types';
import FastImage from '@d11/react-native-fast-image';
import useGlobalAiSearchEvents from '@hooks/useGlobalAiSearchEvents';
import { UndoYourSnoozeModal } from '@navigation/flows/PostOnboarding/screens/MatchRec/components';
import { PIAccuracyFeedbackSheet } from '@navigation/flows/PostOnboarding/screens/MemePersonalityInsights/components';
import { getAge } from '@utils';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { default as LottieView } from 'lottie-react-native';
import { EventRegister } from 'react-native-event-listeners';
import { TextInput } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { KeyboardAdjustableFrame } from '../../../../../ChatMessages/components';
import { useCalculateSyGrid } from '../../hooks';
import { InvalidSearchBottomSheet } from '../GlobalSearchBottomSheet';
import MatchItem from '../MatchItem';
import NoSearchResultsBottomSheet from '../NoSearchResultsBottomSheet/NoSearchResultsBottomSheet';
const GLOBAL_SEARCH_SEARCH_LOTTIE =
  'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/lotties/global-search-loading.json';

// Calculate responsive dimensions for 3-column grid
const SCREEN_WIDTH = Dimensions.get('window').width;
const ITEM_PADDING = 8;
const CONTAINER_HORIZONTAL_PADDING = dimensions[4] * 2; // dimensions[4] on each side
const NUM_COLUMNS = 3;
const TOTAL_ITEM_PADDING = ITEM_PADDING * 2 * NUM_COLUMNS;
const AVAILABLE_WIDTH =
  SCREEN_WIDTH - CONTAINER_HORIZONTAL_PADDING - TOTAL_ITEM_PADDING;
const ITEM_WIDTH = AVAILABLE_WIDTH / NUM_COLUMNS;
const ITEM_HEIGHT = ITEM_WIDTH * 1.23;
const AISearchScreen = ({ navigation, route }) => {
  const { data: availableItems } = useFetchAvailableItems();
  const {
    mutateAsync: revealPendingMatchMutation,
    isLoading: revealPendingMatchLoading,
  } = useRevealPendingMatchMutation({});
  const { mutate: feedbackMutation } = useSubmitAiSearchFeedbackMutation({});
  const { mutate: pendingNlsSearchFeedbackMutation } =
    usePendingNlsSearchFeedbackMutation({});
  const source = route.params?.source;
  const {
    data: revealPendingMatchesData,
    refetch: refetchRevealPendingMatchesData,
  } = useRevealPendingMatchesPaginated({
    enabled: source === 'GLOBAL',
  });
  const revealedProfilesCount = useMemo(
    () => revealPendingMatchesData?.pages?.[0]?.pendingMatchesCountTotal ?? 0,
    [revealPendingMatchesData?.pages]
  );
  const piAccuracyFeedbackSheetRef = useRef<BottomSheetRef>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [initialSearchView, setInitialSearchView] = useState(true);
  const { getCommonProperties, logEvent } = useGlobalAiSearchEvents(source);
  const sourceForEvent = route.params?.sourceForEvent;
  const { sections: syGrid } = useCalculateSyGrid();
  const u2_pokes_count = useMemo(() => {
    return syGrid?.find((item) => item.title == 'Poked you')?.data?.length ?? 0;
  }, [syGrid]);
  const { data: pokeProfilesData } = useToPokeProfiles();
  const pokeProfiles = useMemo(
    () => pokeProfilesData?.suggestions,
    [pokeProfilesData]
  );
  const { data: searchHistoryData, refetch: refetchSearchHistory } =
    useGlobalAISearchHistory({
      enabled: source === 'GLOBAL',
      limit: 10,
    });
  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    if (source === 'GLOBAL') {
      const flattenedHistory =
        searchHistoryData?.pages.flatMap((page) => page.searchHistory) || [];
      return flattenedHistory.map((item) => item.query);
    }
    return (
      JSON.parse(
        primitiveStorage.getString(MetaInfoStorageKeys.AISearchHistory) || '[]'
      ) || []
    );
  });

  const { bottom } = useSafeAreaInsets();
  const renderItem = ({
    item,
    index,
  }: {
    item: SyMiniViewProfile;
    index: number;
  }) => {
    return (
      <Pressable
        onPress={() => {
          const action =
            item.matchUserActions.compliments.length > 0
              ? 'Complimented'
              : item.matchUserActions.isSuperliked
              ? 'Supervibed'
              : item.matchUserActions.pokeNote
              ? 'Poked'
              : 'Liked';

          AnalyticsManager.logEvent({
            eventType: EventEnum.AISearchResult,
            eventName: 'Profile Clicked',
            properties: {
              index_of_match: index,
              screen: 'SchmoozedYou',
              other_user_id: item.otherUserProfile.userId,
              action,

              profile_verified: item.otherUserProfile.isProfileVerified,
              premium_interaction: item.matchUserActions.isSuperliked
                ? 'superliked'
                : item.matchUserActions.compliments.length > 0
                ? 'complimented'
                : item.matchUserActions.pokeNote
                ? 'poked'
                : undefined,
              // prompt_count: item.otherUserProfile.bioPromptResponses.length,
              // photo_count: item.otherUserProfile.userMedia.length,
              // profile_completition:
              //   item.otherUserProfile.profileCompletionPercentage,

              is_poke_profile: item.matchUserActions.pokeNote ? 'yes' : 'no',
              action_on_match: action,
              history_cta_visible: isSearchHistoryAvailable,
              ...getCommonProperties(),
              ai_search_type: source,
              source: sourceForEvent,
            },
          });

          navigation.navigate('ReactToMatch', {
            item,
            from: 'aiSearch',
            indexOfMatch: index,
          });
        }}
      >
        <MatchItem
          flattenedIndex={0}
          isRecentMatch={false}
          item={item}
          rowIndex={index % 2}
          shouldAnimate={false}
          shouldApplyMargin={false}
        />
      </Pressable>
    );
  };

  const { data } = useSchmoozedYouMatchesV2();

  const noSearchResultsBottomSheetRef = useRef<BottomSheetRef>(null);
  const invalidSearchBottomSheetRef = useRef<BottomSheetRef>(null);
  // Hook for Schmoozed You AI Search
  const { data: searchData, isFetching } = useSchmoozedYouAISearch({
    query: searchTerm,
    enabled:
      searchTerm.length >= 3 &&
      !initialSearchView &&
      source === 'SCHMOOZED_YOU',
    onError: () => {
      const aiSearchResults = searchData?.sy_matches ?? [];
      if (aiSearchResults?.length === 0) {
        setTimeout(() => {
          noSearchResultsBottomSheetRef.current?.present();
          AnalyticsManager.logEvent({
            eventType: EventEnum.NoSearchResultsBottomSheet,
            eventName: 'Appeared',
            properties: {
              history_cta_visible: isSearchHistoryAvailable,
              syProfiles: syGrid.reduce(
                (acc, curr) => acc + (curr?.data?.length || 0),
                0
              ),
              pokeProfiles: pokeProfiles?.length,
              search_query: searchTerm,
              no_of_results: aiSearchResults?.length ?? 0,
              ...getCommonProperties(),
              ai_search_type: source,
              source: sourceForEvent,
            },
          });
        }, 1000);
      }
    },
    onSuccess: (data) => {
      if (data?.sy_matches?.length === 0 || !data?.sy_matches) {
        noSearchResultsBottomSheetRef.current?.present();
        AnalyticsManager.logEvent({
          eventType: EventEnum.NoSearchResultsBottomSheet,
          eventName: 'Appeared',
          properties: {
            ...getCommonProperties(),
            ai_search_type: source,
            source: sourceForEvent,
            history_cta_visible: isSearchHistoryAvailable,
            syProfiles: syGrid.reduce(
              (acc, curr) => acc + (curr?.data?.length || 0),
              0
            ),
            pokeProfiles: pokeProfiles?.length,
            search_query: searchTerm,
            no_of_results: data?.sy_matches?.length ?? 0,
          },
        });
        return;
      }
      AnalyticsManager.logEvent({
        eventType: EventEnum.AISearchResult,
        eventName: 'Appeared',
        properties: {
          no_of_results: data?.sy_matches?.length ?? 0,
          search_query: searchTerm,
          u2_pokes: u2_pokes_count,
          pokeProfiles: pokeProfiles?.length,
          history_cta_visible: isSearchHistoryAvailable,
          ...getCommonProperties(),
          ai_search_type: source,
          source: sourceForEvent,
          syProfiles: syGrid.reduce(
            (acc, curr) => acc + (curr?.data?.length || 0),
            0
          ),
        },
      });
    },
  });
  useEffect(() => {
    const listner = EventRegister.addEventListener(
      'SHOW_AI_SEARCH_TOAST',
      () => {
        const hasShownToast = primitiveStorage.getBoolean(
          MetaInfoStorageKeys.UnReactedRevealToastShown
        );
        if (!hasShownToast) {
          Toast.show({
            type: 'unReactedRevealToast',
            visibilityTime: 4000,
            props: {
              onPress: () => {
                navigation.navigate('RevealPendingMatches');
              },
            },
          });
          primitiveStorage.set(
            MetaInfoStorageKeys.UnReactedRevealToastShown,
            true
          );
        }
      }
    );
    return () => {
      if (listner) {
        EventRegister.removeEventListener(listner);
      }
    };
  }, [navigation]);
  // Hook for Global AI Search
  const {
    data: globalSearchData,
    isFetching: isGlobalSearchFetching,
    refetch: refetchGlobalSearch,
    allProfilesReacted,
  } = useGlobalAISearch({
    query: searchTerm,
    enabled:
      searchTerm.length >= 3 &&
      !initialSearchView &&
      source !== 'SCHMOOZED_YOU',
    onError: () => {},
    onSuccess: (data) => {
      if (data.bottomSheetMeta) {
        if (
          data.bottomSheetMeta.type === BottomSheetMetaType.NO_RESULTS_FOUND &&
          !data.bottomSheetMeta.title
        ) {
          data.bottomSheetMeta.title = searchTerm;
        }
        logEvent(EventEnum.NoSearchResultsBottomSheet, 'Appeared', {
          history_cta_visible: isSearchHistoryAvailable,
          syProfiles: syGrid.reduce(
            (acc, curr) => acc + (curr?.data?.length || 0),
            0
          ),
          pokeProfiles: pokeProfiles?.length,
          search_query: searchTerm,
          no_of_results: aiSearchResults?.length ?? 0,
          ...getCommonProperties(),
          ai_search_type: source,
          source: sourceForEvent,
          category: data.bottomSheetMeta.category,
        });
        invalidSearchBottomSheetRef.current?.present();
        return;
      }
      logEvent(EventEnum.AISearchResult, 'Appeared', {
        no_of_results: data?.profiles?.length ?? 0,
        search_query: searchTerm,
        u2_pokes: u2_pokes_count,
        pokeProfiles: pokeProfiles?.length,
        history_cta_visible: isSearchHistoryAvailable,
        ...getCommonProperties(),
        ai_search_type: source,
        source: sourceForEvent,
        syProfiles: syGrid.reduce(
          (acc, curr) => acc + (curr?.data?.length || 0),
          0
        ),
      });
      refetchSearchHistory();
    },
  });

  // Determine which results and loading state to use based on source
  const aiSearchResults =
    source === 'SCHMOOZED_YOU' ? searchData?.sy_matches : undefined;
  const globalSearchResults =
    source !== 'SCHMOOZED_YOU' ? globalSearchData?.profiles : undefined;
  const searchId = searchData?.search_id;
  const queryId = globalSearchData?.queryId;
  const currentSearchId = source === 'SCHMOOZED_YOU' ? searchId : queryId;
  const isSearchFetching =
    source === 'SCHMOOZED_YOU' ? isFetching : isGlobalSearchFetching;
  const feedbackSentRef = useRef<string[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const itemRefsMap = useRef<Map<number, View>>(new Map());
  const [clickedItemLayout, setClickedItemLayout] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const translateXAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const handleSearch = (text: string) => {
    setSearchTerm(text);
  };

  const SendEventForInvalidBottomSheetEvents = useCallback(() => {
    logEvent(EventEnum.NoSearchResultsBottomSheet, 'Clicked', {
      history_cta_visible: isSearchHistoryAvailable,
      syProfiles: syGrid.reduce(
        (acc, curr) => acc + (curr?.data?.length || 0),
        0
      ),
      pokeProfiles: pokeProfiles?.length,
      search_query: searchTerm,
      no_of_results: aiSearchResults?.length ?? 0,
      ...getCommonProperties(),
      ai_search_type: source,
      source: sourceForEvent,
      category: globalSearchData?.bottomSheetMeta?.category,
    });
  }, [
    aiSearchResults?.length,
    getCommonProperties,
    globalSearchData?.bottomSheetMeta?.category,
    isSearchHistoryAvailable,
    logEvent,
    pokeProfiles?.length,
    searchTerm,
    source,
    sourceForEvent,
    syGrid,
  ]);
  const handleSubmit = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.AISearchScreen,
      eventName: 'Search CTA',
      properties: {
        ...getCommonProperties(),
        query: searchTerm,
        ai_search_type: source,
        source: sourceForEvent,
        unreacted_revealed_profiles:
          revealPendingMatchesData?.pages?.[0]?.pendingMatchesCountTotal,
        history_cta_visible: isSearchHistoryAvailable,
        u2_pokes: u2_pokes_count,
        pokeProfiles: pokeProfiles?.length,
        syProfiles: syGrid.reduce(
          (acc, curr) => acc + (curr?.data?.length || 0),
          0
        ),
      },
    });
    primitiveStorage.set(MetaInfoStorageKeys.AISearchTerm, searchTerm);
    setInitialSearchView(false);
    if (source === 'SCHMOOZED_YOU') {
      saveSearchHistory(searchTerm);
    }
  };
  const saveSearchHistory = useCallback(
    (searchTerm: string) => {
      if (source === 'GLOBAL') {
        return;
      }
      const updatedHistory = [
        searchTerm,
        ...searchHistory.filter((term: string) => term !== searchTerm),
      ].slice(0, 10);
      primitiveStorage.set(
        MetaInfoStorageKeys.AISearchHistory,
        JSON.stringify(updatedHistory)
      );
      setSearchHistory(updatedHistory);
    },
    [searchHistory, source]
  );
  const isSearchHistoryAvailable = useMemo(() => {
    if (source == 'SCHMOOZED_YOU') {
      return searchHistory.length > 0;
    }
    const flattenedHistory =
      searchHistoryData?.pages.flatMap((page) => page.searchHistory) || [];
    return flattenedHistory.length > 0;
  }, [searchHistory.length, searchHistoryData?.pages, source]);
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (source === 'GLOBAL') {
        return;
      }
      const history =
        JSON.parse(
          primitiveStorage.getString(MetaInfoStorageKeys.AISearchHistory) ||
            '[]'
        ) || [];
      setSearchHistory(history);
    });

    return unsubscribe;
  }, [navigation, source]);

  // Refetch search history whenever screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (source === 'GLOBAL') {
        refetchRevealPendingMatchesData();
      }
    }, [refetchRevealPendingMatchesData, source])
  );

  const renderFooter = useCallback(() => {
    if (feedbackSentRef.current.includes(currentSearchId || '')) {
      return <View style={{ height: dimensions[10] }} />;
    }
    return (
      <StyledText
        variant="h4"
        style={{
          textAlign: 'center',
          color: colors.primary.yaleBlue,
          marginTop: dimensions[5],
          marginBottom: dimensions[10],
        }}
        onPress={() => {
          piAccuracyFeedbackSheetRef.current?.present();
          AnalyticsManager.logEvent({
            eventType: EventEnum.AISearchScreen,
            eventName: 'Feedback CTA',
            properties: {
              search_query: searchTerm,
              history_cta_visible: isSearchHistoryAvailable,
              no_of_results:
                source === 'GLOBAL'
                  ? globalSearchData?.profiles.length
                  : aiSearchResults?.length ?? 0,
              ...getCommonProperties(),
              ai_search_type: source,
              source: sourceForEvent,
            },
          });
        }}
      >
        Have feedback?
      </StyledText>
    );
  }, [
    aiSearchResults?.length,
    currentSearchId,
    getCommonProperties,
    globalSearchData?.profiles.length,
    isSearchHistoryAvailable,
    searchTerm,
    source,
    sourceForEvent,
  ]);
  const submitCustomFeedback = useCallback(
    (feedback: string) => {
      setTimeout(() => {
        piAccuracyFeedbackSheetRef.current?.dismiss();
      }, 1000);
      feedbackSentRef.current.push(currentSearchId || '');
      if (source === 'SCHMOOZED_YOU') {
        feedbackMutation({
          payload: {
            search_id: searchId || '',
            feedback_text: feedback,
          },
        });
      } else {
        pendingNlsSearchFeedbackMutation({
          payload: {
            query_id: queryId || '',
            feedback_text: feedback,
          },
        });
      }
      Toast.show({
        type: 'successToast',
        text1: `Feedback submitted!`,
        text2: 'Thanks for helping us improve',
      });

      AnalyticsManager.logEvent({
        eventType: EventEnum.AISearchScreen,
        eventName: 'Feedback Submitted',
        properties: {
          history_cta_visible: isSearchHistoryAvailable,
          search_query: searchTerm,
          no_of_results:
            source === 'GLOBAL'
              ? globalSearchData?.profiles.length
              : aiSearchResults?.length ?? 0,
          ...getCommonProperties(),
          ai_search_type: source,
          source: sourceForEvent,
        },
      });
    },
    [
      aiSearchResults?.length,
      currentSearchId,
      feedbackMutation,
      getCommonProperties,
      globalSearchData?.profiles.length,
      isSearchHistoryAvailable,
      pendingNlsSearchFeedbackMutation,
      queryId,
      searchId,
      searchTerm,
      source,
      sourceForEvent,
    ]
  );
  const [matchExplored, setMatchExplored] = useState(false);
  useEffect(() => {
    const unsubscribe = EventRegister.addEventListener('match_explored', () => {
      setMatchExplored(true);
    });
    return () => {
      if (unsubscribe) EventRegister.removeEventListener(unsubscribe as string);
    };
  }, []);
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.AISearchScreen,
      eventName: 'Appeared',
      properties: {
        ...getCommonProperties(),
        unreacted_revealed_profiles:
          revealPendingMatchesData?.pages?.[0]?.pendingMatchesCountTotal,
        type: source,
        ai_search_type: source,
        source: sourceForEvent,
        search_history_count: searchHistory.length,
        u2_pokes: u2_pokes_count,
        pokeProfiles: pokeProfiles?.length,
        syProfiles: syGrid.reduce(
          (acc, curr) => acc + (curr?.data?.length || 0),
          0
        ),
      },
    });
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Animation effect for profile selection
  useEffect(() => {
    if (selectedProfile && clickedItemLayout) {
      // Calculate initial and final positions
      const screenCenterX = SCREEN_WIDTH / 2;
      const screenCenterY = Dimensions.get('window').height / 2;

      const initialX = clickedItemLayout.x + clickedItemLayout.width / 2;
      const initialY = clickedItemLayout.y + clickedItemLayout.height / 2;

      const finalWidth = 273;

      // Set initial values
      scaleAnim.setValue(clickedItemLayout.width / finalWidth);
      translateXAnim.setValue(initialX - screenCenterX);
      translateYAnim.setValue(initialY - screenCenterY);
      opacityAnim.setValue(0);

      // Animate to final position
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 65,
          friction: 8,
        }),
        Animated.spring(translateXAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 65,
          friction: 8,
        }),
        Animated.spring(translateYAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 65,
          friction: 8,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else if (!selectedProfile) {
      // Animate out
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [
    selectedProfile,
    clickedItemLayout,
    scaleAnim,
    translateXAnim,
    translateYAnim,
    opacityAnim,
  ]);
  const searchAgain = useCallback(() => {
    setSearchTerm('');
    setInitialSearchView(true);
    setMatchExplored(false);
  }, []);
  const pagePlaceholder = useMemo(() => {
    if (source === 'SCHMOOZED_YOU') {
      return `Search all ${
        data?.filterConfig.filters.find((filter) => filter.key === 'all')
          ?.count ?? 0
      } matches`;
    }
    return '';
  }, [data?.filterConfig.filters, source]);

  const { mutate: viewProfile } = useViewProfileMutation({});
  const miniViewsSent = useRef(new Set<number>());
  const renderGlobalSearchItem = useCallback(
    ({ item, index }: { item: Profile; index: number }) => {
      return (
        <View
          ref={(ref) => {
            if (ref) {
              itemRefsMap.current.set(item.userId, ref);
            }
          }}
        >
          <Pressable
            style={{
              padding: 8,
            }}
            onPress={() => {
              logEvent(EventEnum.AISearchResult, 'Profile Clicked', {
                type: source,
                no_of_results: globalSearchData?.profiles?.length || 0,
                source: sourceForEvent,
                index_of_match: index,
                screen: 'AI Search',
                search_query: searchTerm,
                other_user_id: item.userId,
              });
              logEvent(
                EventEnum.AISearchResult,
                'Profile Mini-Reveal - Appeared',
                {
                  ai_search_type: source,
                  source: sourceForEvent,
                  index_of_match: index,
                  screen: 'AI Search',
                  search_query: searchTerm,
                  other_user_id: item.userId,
                }
              );
              // Measure absolute position on screen
              const viewRef = itemRefsMap.current.get(item.userId);
              viewRef?.measureInWindow((x, y) => {
                // Adjust for padding
                const actualX = x + 8;
                const actualY = y + 8;
                const actualWidth = ITEM_WIDTH;
                const actualHeight = ITEM_HEIGHT;

                setClickedItemLayout({
                  x: actualX,
                  y: actualY,
                  width: actualWidth,
                  height: actualHeight,
                });
                setSelectedProfile(item);
                setIsImageLoaded(false);
                if (miniViewsSent.current.has(item.userId)) return;
                viewProfile({
                  payload: {
                    other_user_ids: [item.userId],
                    flow_name: 'U1_AIS_REVEAL_MINI_VIEW',
                    u1_ai_search_id: globalSearchData?.queryId,
                  },
                });
                miniViewsSent.current.add(item.userId);
              });
            }}
          >
            <View style={{ position: 'relative' }}>
              <FastImage
                resizeMode="cover"
                source={{ uri: item.profilePhotoUrlMiniView }}
                style={{
                  width: ITEM_WIDTH,
                  height: ITEM_HEIGHT,
                  borderRadius: 12,
                  backgroundColor: colors.divider.dividerBlueDiv,
                }}
              />
              {item.revealed ? (
                <View
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    borderRadius: 12,
                    justifyContent: 'center',
                    alignItems: 'center',
                    overflow: 'hidden',
                  }}
                >
                  <LinearGradient
                    locations={[0, 0.1117, 0.2098, 0.2834, 1]}
                    colors={[
                      'rgba(0, 0, 0, 0)',
                      'rgba(0, 0, 0, 0)',
                      'rgba(0, 0, 0, 0)',
                      'rgba(0, 0, 0, 0)',
                      'rgba(0, 0, 0, 0)',
                    ]}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                    }}
                  />
                  <LinearGradient
                    colors={['rgba(0, 0, 0, 0.6)', 'rgba(0, 0, 0, 0.6)']}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                    }}
                  />
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: dimensions[1],
                      paddingRight: dimensions[2],
                      backgroundColor: colors.greenShades.gShadesGreen_10,
                      borderRadius: borderRadii.sm,
                      position: 'absolute',
                      top: dimensions[1.5],
                      left: dimensions[1.5],
                    }}
                  >
                    <TickIcon
                      color={colors.primary.yaleBlue}
                      size={dimensions[3]}
                      strokeWidth={1.6}
                    />
                    <View style={{ width: dimensions[1] }} />
                    <StyledText
                      variant="c1-m"
                      style={{
                        color: colors.primary.yaleBlue,
                        zIndex: 1,
                      }}
                    >
                      Revealed
                    </StyledText>
                  </View>
                </View>
              ) : null}
            </View>
            <View
              style={{
                maxWidth: ITEM_WIDTH,
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <StyledText
                numberOfLines={1}
                variant="c1-m"
                style={{
                  marginTop: dimensions[1],
                  flexShrink: 1,
                }}
              >
                {item.firstName}, {getAge(new Date(item.dob))}
              </StyledText>
              {!!item.isProfileVerified && (
                <FastImage
                  source={require('@images/profile-verification-screen/verified-icon.webp')}
                  style={{
                    width: dimensions[2.5],
                    marginTop: dimensions[0.5],
                    aspectRatio: 1,
                    marginLeft: dimensions[1],
                  }}
                />
              )}
            </View>
          </Pressable>
        </View>
      );
    },
    [
      globalSearchData?.profiles?.length,
      globalSearchData?.queryId,
      logEvent,
      searchTerm,
      source,
      sourceForEvent,
      viewProfile,
    ]
  );
  const undoInfo = useUndoProfileQuery({});
  const onDismissUndoInfo = useCallback(() => {
    setIsUndoInfoModalVisible(false);
  }, []);
  const [isUndoInfoModalVisible, setIsUndoInfoModalVisible] = useState(false);
  const undoProfile = undoInfo?.aiSearch;
  const totalUndosLeft = availableItems?.itemsAvailable.undoSnooze ?? 0;
  const undoVariant = undoInfo?.userVariant;
  const onPressUndoSnooze = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Undo Button Clicked',
      properties: {
        undo_balance: totalUndosLeft,
        undo_ab_exp_variant: undoVariant,
        undo_button_state: undoProfile ? 'enabled' : 'disabled',
        ...getCommonProperties(),
        type: source,
        source: sourceForEvent,
      },
    });
    if (undoProfile) {
      if (undoVariant === 'B' && totalUndosLeft < 1) {
        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'UNDO_SNOOZE',
            isSwipeable: false,
            source: 'Schmoozed You Screen',
          },
        });
        return;
      }
      const action =
        undoProfile.matchUserActions.compliments.length > 0
          ? 'Complimented'
          : undoProfile.matchUserActions.isSuperliked
          ? 'Supervibed'
          : undoProfile.matchUserActions.pokeNote
          ? 'Poked'
          : 'Liked';
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchesTab,
        eventName: 'Match card',
        properties: {
          screen: 'SchmoozedYou',
          other_user_id: undoProfile.otherUserProfile.userId,
          action,
          profile_verified: undoProfile.otherUserProfile.isProfileVerified,
          premium_interaction: undoProfile.matchUserActions.isSuperliked
            ? 'superliked'
            : undoProfile.matchUserActions.compliments.length > 0
            ? 'complimented'
            : undoProfile.matchUserActions.pokeNote
            ? 'poked'
            : undefined,
          is_poke_profile: undoProfile.matchUserActions.pokeNote ? 'yes' : 'no',
          action_on_match: action,
          undo_balance: totalUndosLeft,
          undo_ab_exp_variant: undoVariant,
          undo_button_state: undoProfile ? 'enabled' : 'disabled',
          ...getCommonProperties(),
          ai_search_type: source,
          source: sourceForEvent,
        },
      });
      navigation.navigate('MatchSuggestion', {
        type: 'pending',
        parent: 'meme-swipe',
        undoFrom: 'global-ai-search',
        undoProfile: undoProfile,
        animation: 'slide_from_left',
      });
    } else {
      setIsUndoInfoModalVisible(true);
    }
  }, [
    getCommonProperties,
    navigation,
    source,
    sourceForEvent,
    totalUndosLeft,
    undoProfile,
    undoVariant,
  ]);
  useEffect(() => {
    if (!selectedProfile) {
      setIsImageLoaded(false);
    }
  }, [selectedProfile]);
  const renderProfilesExaustedView = useCallback(() => {
    return (
      <View
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          gap: dimensions[3],
          height: '100%',
          padding: dimensions[5],
        }}
      >
        <FastImage
          source={require('@images/schmoozed-you-matches-screen/search-profiles-exausted.webp')}
          style={{ width: 90, aspectRatio: 1 }}
        />
        <StyledText
          variant="b1-m"
          style={{
            textAlign: 'center',
            color: colors.typography.blueDisabled_2,
          }}
        >
          All profiles are explored. Try a different search
        </StyledText>
        <TouchableOpacity
          style={{
            borderWidth: 1,
            paddingHorizontal: dimensions[4],
            paddingVertical: dimensions[2],
            borderColor: colors.primary.yaleBlue,
            borderRadius: borderRadii.lg,
          }}
          onPress={refetchGlobalSearch}
        >
          <StyledText style={{ color: colors.primary.yaleBlue }} variant="b1-m">
            Search again
          </StyledText>
        </TouchableOpacity>
      </View>
    );
  }, [refetchGlobalSearch]);
  const { mutateAsync: requestNotifyMe } = useRequestNotifyMeMutation();
  const onNotifyMeClicked = useCallback(async () => {
    await requestNotifyMe({ queryId: globalSearchData?.queryId || '' });
    logEvent(EventEnum.NoSearchResultsBottomSheet, 'Clicked', {
      no_of_results: aiSearchResults?.length ?? 0,
      search_query: searchTerm,
      u2_pokes: u2_pokes_count,
      pokeProfiles: pokeProfiles?.length,
      history_cta_visible: isSearchHistoryAvailable,
      ...getCommonProperties(),
      ai_search_type: source,
      source: sourceForEvent,
      category: globalSearchData?.bottomSheetMeta?.category,
      syProfiles: syGrid.reduce(
        (acc, curr) => acc + (curr?.data?.length || 0),
        0
      ),
    });
  }, [
    aiSearchResults?.length,
    getCommonProperties,
    globalSearchData?.bottomSheetMeta?.category,
    globalSearchData?.queryId,
    isSearchHistoryAvailable,
    logEvent,
    pokeProfiles?.length,
    requestNotifyMe,
    searchTerm,
    source,
    sourceForEvent,
    syGrid,
    u2_pokes_count,
  ]);
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  return (
    <ScreenFrame>
      {!!revealPendingMatchLoading && <LoadingModal />}
      <ImageBackground
        resizeMode="contain"
        style={{ flex: 1 }}
        source={
          isSearchFetching || !initialSearchView
            ? undefined
            : require('@images/schmoozed-you-matches-screen/ai-search-bg.webp')
        }
      >
        <KeyboardAdjustableFrame
          style={{
            marginBottom: 24,
          }}
        >
          <View
            style={{
              flex: 1,
              paddingVertical: dimensions[4],
              paddingHorizontal: dimensions[4],
              gap: 12,
              ...wrapperStyle,
            }}
          >
            <View style={styles.headerWrapper}>
              <Pressable
                onPress={() => {
                  if (initialSearchView) {
                    navigation.goBack();
                    return;
                  }
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.AISearchScreen,
                    eventName: 'close',
                    properties: {
                      ...getCommonProperties(),
                      source: sourceForEvent,
                      ai_search_type: source,
                    },
                  });
                  setSearchTerm('');
                  setInitialSearchView(true);
                  setMatchExplored(false);
                }}
              >
                <CrossIcon color={colors.primary.yaleBlue} size={20} />
              </Pressable>

              <View style={styles.headingWrapper}>
                <OutlinedText shadowVariant="sm" variant="h2-pro">
                  {initialSearchView
                    ? source === 'SCHMOOZED_YOU'
                      ? 'AI Search'
                      : 'People finder'
                    : 'Results'}
                </OutlinedText>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: dimensions[4],
                  flexShrink: 0,
                }}
              >
                {!!undoProfile && source == 'GLOBAL' && (
                  <Pressable
                    style={styles.undoIcon}
                    onPress={onPressUndoSnooze}
                  >
                    <UndoIcon
                      size={20}
                      strokeWidth={1.6}
                      color={
                        undoProfile
                          ? colors.primary.yaleBlue
                          : colors.typography.blueDisabled
                      }
                    />
                  </Pressable>
                )}

                {isSearchHistoryAvailable &&
                initialSearchView &&
                !isSearchFetching ? (
                  <Pressable
                    hitSlop={16}
                    onPress={() => {
                      AnalyticsManager.logEvent({
                        eventType: EventEnum.AISearchScreen,
                        eventName: 'History CTA',
                        properties: {
                          ...getCommonProperties(),
                          ai_search_type: source,
                          source: sourceForEvent,
                        },
                      });
                      navigation.navigate('AISchmoozedYouSearchHistory', {
                        source,
                        onSearchWithHistory: (history: string) => {
                          setSearchTerm(history);
                          setTimeout(() => {
                            EventRegister.emit('open_keyboard');
                          }, 500);
                          AnalyticsManager.logEvent({
                            eventType: EventEnum.AISearchHistory,
                            eventName: 'search CTA',
                            properties: {
                              ...getCommonProperties(),
                              ai_search_type: source,
                              source: sourceForEvent,
                              query: history,
                              no_of_queries: searchHistory?.length ?? 0,
                            },
                          });
                        },
                        onDeleteHistory: (history: string) => {
                          AnalyticsManager.logEvent({
                            eventType: EventEnum.AISearchHistory,
                            eventName: 'Delete CTA',
                            properties: {
                              ...getCommonProperties(),
                              ai_search_type: source,
                              source: sourceForEvent,
                              no_of_queries: searchHistory?.length ?? 0,
                              query: history,
                            },
                          });
                        },
                      });
                    }}
                  >
                    <SearchHistoryIcon />
                  </Pressable>
                ) : null}
              </View>
            </View>
            {matchExplored ? (
              <MatchesExplored searchAgain={searchAgain} />
            ) : null}
            {!matchExplored && (
              <Show
                when={isSearchFetching}
                fallback={
                  <Show
                    fallback={
                      <View
                        style={{
                          flex: 1,
                        }}
                      >
                        {!!revealedProfilesCount && source === 'GLOBAL' && (
                          <TouchableOpacity
                            style={{
                              backgroundColor:
                                colors.greenShades.gShadesGreen_10,
                              borderWidth: 1,
                              borderColor: colors.greenShades.greenDull1,
                              borderRadius: borderRadii.sm,
                              paddingVertical: dimensions[3],
                              paddingHorizontal: dimensions[3],
                              flexDirection: 'row',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                            }}
                            onPress={() => {
                              navigation.navigate('RevealPendingMatches');
                              logEvent(
                                EventEnum.AISearchScreen,
                                'Unreacted Revealed Profiles CTA'
                              );
                            }}
                          >
                            <View
                              style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: dimensions[2],
                              }}
                            >
                              {revealPendingMatchesData?.pages?.[0]?.pendingMatches
                                ?.slice(0, 2)
                                .map((match, index) => (
                                  <FastImage
                                    key={match.otherUserProfile.userId}
                                    source={{
                                      uri: match.otherUserProfile.userMedia[0]
                                        ?.photoUrl,
                                    }}
                                    style={{
                                      width: 28,
                                      height: 28,
                                      borderRadius: 28 / 2,
                                      borderWidth: 1.2,
                                      borderColor:
                                        colors.greenShades.gShadesGreen_10,
                                      marginLeft:
                                        index === 1 ? -dimensions[4] : 0,
                                    }}
                                  />
                                ))}
                              <StyledText>
                                {`Revealed profiles (${revealedProfilesCount})`}
                              </StyledText>
                            </View>
                            <ArrowIcon color={colors.primary.yaleBlue} />
                          </TouchableOpacity>
                        )}
                        <StyledText
                          variant="b-ultra"
                          style={{
                            color: colors.typography.blueDisabled_2,
                            textAlign: 'center',
                            marginTop: dimensions[10],
                          }}
                        >
                          {pagePlaceholder}
                        </StyledText>
                      </View>
                    }
                    when={
                      !initialSearchView &&
                      (source === 'SCHMOOZED_YOU'
                        ? (aiSearchResults?.length ?? 0) > 0
                        : (globalSearchResults?.length ?? 0) > 0 ||
                          allProfilesReacted)
                    }
                  >
                    <View
                      style={{
                        marginBottom: bottom,
                      }}
                    >
                      {source === 'SCHMOOZED_YOU' ? (
                        <FlatList
                          ListFooterComponent={renderFooter()}
                          data={aiSearchResults}
                          numColumns={2}
                          renderItem={renderItem}
                          showsVerticalScrollIndicator={false}
                          ListHeaderComponent={
                            <StyledText
                              style={{
                                marginLeft: dimensions[3],
                                marginBottom: dimensions[2],
                              }}
                            >
                              Search result for{' '}
                              <StyledText
                                variant="b1-m"
                                style={{
                                  color: colors.primary.yaleBlue,
                                }}
                              >
                                &quot;{searchTerm}&quot;
                              </StyledText>
                            </StyledText>
                          }
                          keyExtractor={(item) =>
                            item.otherUserProfile.userId.toString()
                          }
                        />
                      ) : allProfilesReacted ? (
                        renderProfilesExaustedView()
                      ) : (
                        <FlatList
                          ListFooterComponent={renderFooter()}
                          data={globalSearchResults}
                          keyExtractor={(item) => item.userId.toString()}
                          numColumns={3}
                          renderItem={renderGlobalSearchItem}
                          showsVerticalScrollIndicator={false}
                          ListHeaderComponent={
                            <StyledText
                              style={{
                                marginLeft: dimensions[3],
                                marginBottom: dimensions[2],
                              }}
                            >
                              Search result for{' '}
                              <StyledText
                                variant="b1-m"
                                style={{
                                  color: colors.primary.yaleBlue,
                                }}
                              >
                                &quot;{searchTerm}&quot;
                              </StyledText>
                            </StyledText>
                          }
                        />
                      )}
                    </View>
                  </Show>
                }
              >
                <LottieView
                  autoPlay
                  loop
                  source={
                    source === 'SCHMOOZED_YOU'
                      ? require('@lottie/common/ai-search-anim.json')
                      : { uri: GLOBAL_SEARCH_SEARCH_LOTTIE }
                  }
                  style={{
                    position: 'absolute',
                    top: dimensions[10],
                    left: 0,
                    right: 0,
                    bottom: 0,
                  }}
                />
              </Show>
            )}
          </View>
          {!matchExplored && (
            <Show when={initialSearchView}>
              <SearchBar
                searchTerm={searchTerm}
                source={source}
                onChangeText={handleSearch}
                onSubmit={handleSubmit}
              />
            </Show>
          )}
        </KeyboardAdjustableFrame>
      </ImageBackground>
      <BottomSheet
        ref={invalidSearchBottomSheetRef}
        onDismiss={() => {
          setSearchTerm('');
          setInitialSearchView(true);
        }}
      >
        <InvalidSearchBottomSheet
          bottomSheetMeta={globalSearchData?.bottomSheetMeta}
          SendEventForInvalidBottomSheetEvents={
            SendEventForInvalidBottomSheetEvents
          }
          onClose={() => invalidSearchBottomSheetRef.current?.dismiss()}
          onNotifyMeClicked={onNotifyMeClicked}
        />
      </BottomSheet>
      {!matchExplored && (
        <BottomSheet
          ref={noSearchResultsBottomSheetRef}
          onDismiss={() => {
            setSearchTerm('');
            setInitialSearchView(true);
          }}
        >
          <NoSearchResultsBottomSheet searchTerm={searchTerm} />
        </BottomSheet>
      )}
      <BottomSheet ref={piAccuracyFeedbackSheetRef}>
        <PIAccuracyFeedbackSheet
          baseButtonLabel="Send feedback"
          isLoading={false}
          placeholder="Help us improve"
          showSubtitle={false}
          title="Share your feedback"
          titleVariant={'h4'}
          onSubmit={submitCustomFeedback}
        />
      </BottomSheet>
      {!!selectedProfile && (
        <Animated.View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
          }}
        >
          <Pressable
            style={{
              width: '100%',
              height: '100%',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={() => {
              setSelectedProfile(null);
            }}
          >
            <BlurView
              experimentalBlurMethod="dimezisBlurView"
              intensity={50}
              tint="light"
              style={{
                position: 'absolute',
                zIndex: -1,
                left: 0,
                right: 0,
                top: 0,
                bottom: 0,
              }}
            />
            <Animated.View
              style={{
                backgroundColor: colors.typography.vampireBlack,
                // padding: dimensions[2],
                borderRadius: borderRadii.xl,
                opacity: opacityAnim,
                transform: [
                  // { translateX: translateXAnim },
                  // { translateY: translateYAnim },
                  { scale: scaleAnim },
                ],
                shadowColor: colors.common.black,
                shadowOffset: {
                  width: 0,
                  height: 0,
                },
                shadowOpacity: 0.15,
                shadowRadius: 10,
                elevation: 5,
              }}
            >
              <Pressable
                onPress={async () => {
                  logEvent(
                    EventEnum.AISearchResult,
                    'Profile Mini-Reveal - Clicked',
                    {
                      history_cta_visible: isSearchHistoryAvailable,
                      type: source,
                      source: sourceForEvent,
                      other_user_id: selectedProfile.userId,
                    }
                  );
                  const ifItemsAvailable = async () => {
                    setSelectedProfile(null);
                    const data = await revealPendingMatchMutation({
                      userId: selectedProfile.userId,
                      u1AiSearchId: globalSearchData?.queryId || '',
                    });
                    navigation.navigate('MatchSuggestion', {
                      type: 'pending',
                      parent: 'meme-swipe',
                      animation: 'slide_from_bottom',
                      globalSearchSelectedProfile: data.pendingMatch,
                      screenType: 'U1_AI_SEARCH_REVEAL',
                      undoFrom: 'global-ai-search',
                    });
                  };
                  if (
                    !availableItems?.itemsAvailable.u1AiSearchReveal ||
                    availableItems?.itemsAvailable.u1AiSearchReveal < 0
                  ) {
                    navigation.navigate('Monetization', {
                      screen: 'Pricing',
                      params: {
                        groupType: 'U1_AI_SEARCH_REVEAL',
                        isSwipeable: false,
                        source: 'Global Ai Search',
                        // onSuccess: (ignore1, ignore2, didPurchasedAnything) => {
                        //   if (didPurchasedAnything) {
                        //     ifItemsAvailable();
                        //   }
                        // },
                      },
                    });
                    return;
                  }
                  ifItemsAvailable();
                }}
              >
                <View style={{ overflow: 'hidden' }}>
                  <ImageBackground
                    resizeMode="cover"
                    source={{ uri: selectedProfile.profilePhotoUrl }}
                    imageStyle={{
                      borderRadius: 20,
                    }}
                    style={{
                      width: 273,
                      height: 300,
                      borderRadius: 20,
                      paddingTop: 8,
                      paddingRight: 12,
                      paddingBottom: 12,
                      paddingLeft: 12,
                    }}
                    onLoad={() => setIsImageLoaded(true)}
                  >
                    {!isImageLoaded && (
                      <LinearGradient
                        colors={['#03253A', '#093B5D']}
                        end={{ x: 0, y: 0 }}
                        start={{ x: 0, y: 1 }}
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          top: 0,
                          bottom: 0,
                          borderRadius: 20,
                        }}
                      />
                    )}
                    <LinearGradient
                      end={{ x: 0.5, y: 0 }}
                      locations={[0, 0.1117, 0.2098, 0.2834, 1]}
                      start={{ x: 0.5, y: 1 }}
                      colors={[
                        'rgba(0,0,0,0.8)',
                        'rgba(0,0,0,0.72)',
                        'rgba(0,0,0,0.4)',
                        'rgba(0,0,0,0)',
                        'rgba(0,0,0,0)',
                      ]}
                      style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        top: '50%',
                        bottom: 0,
                        borderRadius: 20,
                      }}
                    />
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        position: 'absolute',
                        bottom: dimensions[3],
                        left: dimensions[3],
                      }}
                    >
                      {!!selectedProfile?.firstName && (
                        <StyledText
                          style={{ color: colors.typography.typoWhite }}
                          variant="h4"
                        >
                          {selectedProfile.firstName}
                        </StyledText>
                      )}
                      {!!selectedProfile.dob && (
                        <StyledText
                          style={{ color: colors.typography.typoWhite }}
                          variant="h4"
                        >
                          {', '}
                          {getAge(new Date(selectedProfile.dob))}
                        </StyledText>
                      )}
                      {!!selectedProfile.isProfileVerified && (
                        <FastImage
                          source={require('@images/profile-verification-screen/verified-icon.webp')}
                          style={{ aspectRatio: 1, marginLeft: 4, width: 12 }}
                        />
                      )}
                    </View>
                  </ImageBackground>
                </View>
                <View
                  style={{
                    backgroundColor: colors.background.tidalGreen,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingTop: dimensions[8],
                    paddingBottom: dimensions[2],
                    borderBottomLeftRadius: borderRadii.md,
                    borderBottomRightRadius: borderRadii.md,
                    marginTop: -dimensions[6],
                    zIndex: -1,
                    overflow: 'hidden',
                  }}
                >
                  {/* Dark overlay - same as PrimaryButton */}
                  <View
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: colors.common.black,
                      opacity: 0.12,
                    }}
                  />
                  {/* Bright overlay - offset from bottom */}
                  <View
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      bottom: 4,
                      right: 0,
                      backgroundColor: colors.background.tidalGreen,
                      borderBottomLeftRadius: borderRadii.md,
                      borderBottomRightRadius: borderRadii.md,
                    }}
                  />
                  <EyeIcon color={colors.primary.yaleBlue} />
                  <StyledText
                    variant="b1-m"
                    style={{
                      color: colors.primary.yaleBlue,
                      marginLeft: dimensions[1],
                    }}
                  >
                    Reveal profile
                  </StyledText>
                </View>
              </Pressable>
            </Animated.View>
          </Pressable>
        </Animated.View>
      )}
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isUndoInfoModalVisible}
      >
        <Suspense fallback={<View />}>
          <UndoYourSnoozeModal onClose={onDismissUndoInfo} />
        </Suspense>
      </Modal>
    </ScreenFrame>
  );
};

const styles = StyleSheet.create({
  buttonWrapper: {
    alignSelf: 'flex-end',
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
    marginBottom: dimensions[2],
    width: '100%',
  },
  headingWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  input: {
    ...textVariants.b1,
    maxHeight: 150,
    textAlignVertical: 'top',
  },
  searchBarWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.sm,
    borderWidth: borderWidths.thick,
    gap: dimensions[2],
    marginBottom: dimensions[2],
    marginHorizontal: dimensions[2],
    paddingBottom: dimensions[2],
    paddingHorizontal: dimensions[2],
    paddingTop: dimensions[2],
  },
  undoIcon: {
    bottom: 2,
    justifyContent: 'center',
  },
});

export default AISearchScreen;
const MatchesExplored = React.memo(
  ({ searchAgain }: { searchAgain: () => void }) => {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background.arcticBlue,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            maxWidth: '75%',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <FastImage
            source={require('@images/explore-search.webp')}
            style={{ width: 90, aspectRatio: 1 }}
          />
          <View style={{ height: dimensions[4] }} />
          <StyledText style={{ textAlign: 'center' }} variant="b-ultra">
            All matches explored. Try a different search
          </StyledText>
          <View style={{ height: dimensions[4] }} />
          <Pressable
            style={{
              paddingVertical: dimensions[1],
              paddingHorizontal: dimensions[2],
              borderWidth: 1,
              borderColor: colors.primary.yaleBlue,
              borderRadius: borderRadii.md,
            }}
            onPress={searchAgain}
          >
            <StyledText
              style={{ color: colors.primary.yaleBlue }}
              variant="b1-m"
            >
              Search again
            </StyledText>
          </Pressable>
        </View>
      </View>
    );
  }
);
const SearchBar = React.memo<{
  searchTerm: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  source: 'SCHMOOZED_YOU' | 'GLOBAL';
}>(({ searchTerm, onChangeText, onSubmit, source }) => {
  const { data: config } = useFetchInitData();
  const placeholders = config?.u1AiSearchPlaceholderSuggestions;
  const placeHolderRef = useRef(
    placeholders?.[Math.floor(Math.random() * placeholders.length)]
  );
  const placeholder = placeHolderRef.current;
  const inputRef = useRef<TextInput>(null);
  const [inputHeight, setInputHeight] = useState(56);
  useEffect(() => {
    EventRegister.addEventListener('open_keyboard', () => {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 1000);
    });
    return () => {
      EventRegister.removeEventListener('open_keyboard');
    };
  }, []);
  const handleContentSizeChange = useCallback(
    (event: { nativeEvent: { contentSize: { height: number } } }) => {
      const height = event.nativeEvent.contentSize.height;
      if (height !== inputHeight) {
        setInputHeight(Math.max(56, Math.min(height, 150)));
      }
    },
    [inputHeight]
  );
  return (
    <View>
      <LottieView
        autoPlay
        loop
        resizeMode="cover"
        source={require('@lottie/common/search-hint.json')}
        style={{
          width: Dimensions.get('window').width,
          aspectRatio: 25 / 8,
        }}
      />

      <View style={styles.searchBarWrapper}>
        <TextInput
          ref={inputRef}
          autoFocus
          multiline
          autoCapitalize="none"
          autoCorrect={false}
          numberOfLines={8}
          placeholderTextColor={colors.typography.tDisabled}
          returnKeyType="search"
          textAlignVertical="top"
          value={searchTerm}
          placeholder={
            source === 'SCHMOOZED_YOU'
              ? 'Find a guy with specs'
              : placeholder || ''
          }
          style={[
            styles.input,
            {
              minHeight: inputHeight,
            },
          ]}
          onChangeText={onChangeText}
          onContentSizeChange={handleContentSizeChange}
          onSubmitEditing={onSubmit}
        />
        <View style={styles.buttonWrapper}>
          <PrimaryButton
            isDisabled={searchTerm.length < 3}
            label="Search"
            size="md"
            icon={
              <SearchIcon
                size={dimensions[3]}
                color={
                  searchTerm.length < 3
                    ? colors.typography.blueDisabled
                    : colors.background.white
                }
              />
            }
            onPress={() => {
              inputRef.current?.blur();
              onSubmit();
            }}
          />
        </View>
      </View>
    </View>
  );
});
