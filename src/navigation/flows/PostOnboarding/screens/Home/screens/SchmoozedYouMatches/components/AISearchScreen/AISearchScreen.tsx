import { AnalyticsManager, EventEnum } from '@managers';
import {
  Animated,
  Dimensions,
  FlatList,
  ImageBackground,
  Keyboard,
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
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
  BottomSheetMetaType,
  Profile,
  SyMiniViewProfile,
} from '@api/v3/matches/types';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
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
  useUserDetailsQuery,
  useViewProfileMutation,
} from '@hooks';

import { BlurView } from 'expo-blur';
import { EventRegister } from 'react-native-event-listeners';
import FastImage from '@d11/react-native-fast-image';
import { InvalidSearchBottomSheet } from '../GlobalSearchBottomSheet';
import { KeyboardAdjustableFrame } from '../../../../../ChatMessages/components';
import { LinearGradient } from 'expo-linear-gradient';
import { default as LottieView } from 'lottie-react-native';
import MatchItem from '../MatchItem';
import NoSearchResultsBottomSheet from '../NoSearchResultsBottomSheet/NoSearchResultsBottomSheet';
import { PIAccuracyFeedbackSheet } from '@navigation/flows/PostOnboarding/screens/MemePersonalityInsights/components';
import { TextInput } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import { UndoYourSnoozeModal } from '@navigation/flows/PostOnboarding/screens/MatchRec/components';
import { getAge } from '@utils';
import { useCalculateSyGrid } from '../../hooks';
import { useFocusEffect } from '@react-navigation/native';
import useGlobalAiSearchEvents from '@hooks/useGlobalAiSearchEvents';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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

  const isSearchHistoryAvailable = useMemo(() => {
    if (source == 'SCHMOOZED_YOU') {
      return searchHistory.length > 0;
    }
    const flattenedHistory =
      searchHistoryData?.pages.flatMap((page) => page.searchHistory) || [];
    return flattenedHistory.length > 0;
  }, [searchHistory.length, searchHistoryData?.pages, source]);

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
    Keyboard.dismiss();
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
      return <View style={styles.footerSpacer} />;
    }
    return (
      <StyledText
        style={styles.feedbackText}
        variant="h4"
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
            disabled={item.revealed}
            style={styles.globalSearchItemPressable}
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
            <View style={styles.itemRelativeContainer}>
              <FastImage
                resizeMode="cover"
                source={{ uri: item.profilePhotoUrlMiniView }}
                style={styles.itemImage}
              />
              {item.revealed ? (
                <View style={styles.revealedOverlayContainer}>
                  <LinearGradient
                    locations={[0, 0.1117, 0.2098, 0.2834, 1]}
                    style={styles.revealedGradient1}
                    colors={[
                      'rgba(0, 0, 0, 0)',
                      'rgba(0, 0, 0, 0)',
                      'rgba(0, 0, 0, 0)',
                      'rgba(0, 0, 0, 0)',
                      'rgba(0, 0, 0, 0)',
                    ]}
                  />
                  <LinearGradient
                    colors={['rgba(0, 0, 0, 0.6)', 'rgba(0, 0, 0, 0.6)']}
                    style={styles.revealedGradient2}
                  />
                  <View style={styles.revealedBadge}>
                    <TickIcon
                      color={colors.primary.yaleBlue}
                      size={dimensions[3]}
                      strokeWidth={1.6}
                    />
                    <View style={styles.revealedBadgeSpacer} />
                    <StyledText style={styles.revealedBadgeText} variant="c1-m">
                      Revealed
                    </StyledText>
                  </View>
                </View>
              ) : null}
            </View>
            <View style={styles.itemNameContainer}>
              <StyledText
                numberOfLines={1}
                style={styles.itemNameText}
                variant="c1-m"
              >
                {item.firstName}, {getAge(new Date(item.dob))}
              </StyledText>
              {!!item.isProfileVerified && (
                <FastImage
                  source={require('@images/profile-verification-screen/verified-icon.webp')}
                  style={styles.verifiedIcon}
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
  const { data: user } = useUserDetailsQuery();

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
      const noOfInterests =
        undoProfile?.otherUserProfile?.userInterests?.length ?? 0;
      const myZodiac = user?.sunsign ?? '';
      const u2Zodiac = undoProfile?.otherUserProfile?.sunsign ?? '';
      const areZodiacsSame =
        myZodiac && u2Zodiac
          ? myZodiac.toLowerCase() === u2Zodiac.toLowerCase()
            ? 'yes'
            : 'no'
          : 'NA';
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
          interest_section_present: noOfInterests > 0 ? 'yes' : 'no',
          no_of_interests: noOfInterests,
          user_zodiac: myZodiac || 'not visible',
          other_user_zodiac: u2Zodiac || 'not visible',
          are_zodiacs_same: areZodiacsSame,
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
    user?.sunsign,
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
      <View style={styles.profilesExhaustedContainer}>
        <FastImage
          source={require('@images/schmoozed-you-matches-screen/search-profiles-exausted.webp')}
          style={styles.profilesExhaustedImage}
        />
        <StyledText style={styles.profilesExhaustedText} variant="b1-m">
          All profiles are explored. Try a different search
        </StyledText>
        <TouchableOpacity
          style={styles.profilesExhaustedButton}
          onPress={refetchGlobalSearch}
        >
          <StyledText style={styles.profilesExhaustedButtonText} variant="b1-m">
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
        style={styles.imageBackgroundContainer}
        source={
          isSearchFetching || !initialSearchView
            ? undefined
            : require('@images/schmoozed-you-matches-screen/ai-search-bg.webp')
        }
      >
        <KeyboardAdjustableFrame
          key={initialSearchView ? 'initial' : 'search_results'}
          extraPadding={!initialSearchView ? 0 : undefined}
          style={styles.keyboardAdjustableFrame}
        >
          <View style={[styles.mainContentContainer, wrapperStyle]}>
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
                  EventRegister.emit('open_keyboard');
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
              <View style={styles.headerActionsContainer}>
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
                      <View style={styles.searchResultsContainer}>
                        {!!revealedProfilesCount && source === 'GLOBAL' && (
                          <TouchableOpacity
                            style={styles.revealedProfilesButton}
                            onPress={() => {
                              navigation.navigate('RevealPendingMatches');
                              logEvent(
                                EventEnum.AISearchScreen,
                                'Unreacted Revealed Profiles CTA'
                              );
                            }}
                          >
                            <View style={styles.revealedProfilesLeftContent}>
                              {revealPendingMatchesData?.pages?.[0]?.pendingMatches
                                ?.slice(0, 2)
                                .map((match, index) => (
                                  <FastImage
                                    key={match.otherUserProfile.userId}
                                    source={{
                                      uri: match.otherUserProfile.userMedia[0]
                                        ?.photoUrl,
                                    }}
                                    style={[
                                      styles.revealedProfileAvatar,
                                      index === 1 &&
                                        styles.revealedProfileAvatarOverlap,
                                    ]}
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
                          style={styles.placeholderText}
                          variant="b-ultra"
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
                            <StyledText style={styles.searchResultHeader}>
                              Search result for{' '}
                              <StyledText
                                style={styles.searchTermHighlight}
                                variant="b1-m"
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
                            <StyledText style={styles.searchResultHeader}>
                              Search result for{' '}
                              <StyledText
                                style={styles.searchTermHighlight}
                                variant="b1-m"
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
                  style={styles.lottieLoadingContainer}
                  source={
                    source === 'SCHMOOZED_YOU'
                      ? require('@lottie/common/ai-search-anim.json')
                      : { uri: GLOBAL_SEARCH_SEARCH_LOTTIE }
                  }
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
        <Animated.View style={styles.modalOverlayContainer}>
          <Pressable
            style={styles.modalPressableContainer}
            onPress={() => {
              setSelectedProfile(null);
            }}
          >
            <BlurView
              experimentalBlurMethod="dimezisBlurView"
              intensity={50}
              style={styles.blurViewStyle}
              tint="light"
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
                <View style={styles.profileImageOverflow}>
                  <ImageBackground
                    imageStyle={styles.profileImageBorderRadius}
                    resizeMode="cover"
                    source={{ uri: selectedProfile.profilePhotoUrl }}
                    style={styles.profileImageBackground}
                    onLoad={() => setIsImageLoaded(true)}
                  >
                    {!isImageLoaded && (
                      <LinearGradient
                        colors={['#03253A', '#093B5D']}
                        end={{ x: 0, y: 0 }}
                        start={{ x: 0, y: 1 }}
                        style={styles.profileImagePlaceholder}
                      />
                    )}
                    <LinearGradient
                      end={{ x: 0.5, y: 0 }}
                      locations={[0, 0.1117, 0.2098, 0.2834, 1]}
                      start={{ x: 0.5, y: 1 }}
                      style={styles.profileGradientOverlay}
                      colors={[
                        'rgba(0,0,0,0.8)',
                        'rgba(0,0,0,0.72)',
                        'rgba(0,0,0,0.4)',
                        'rgba(0,0,0,0)',
                        'rgba(0,0,0,0)',
                      ]}
                    />
                    <View style={styles.profileNameContainer}>
                      {!!selectedProfile?.firstName && (
                        <StyledText style={styles.profileNameText} variant="h4">
                          {selectedProfile.firstName}
                        </StyledText>
                      )}
                      {!!selectedProfile.dob && (
                        <StyledText style={styles.profileNameText} variant="h4">
                          {', '}
                          {getAge(new Date(selectedProfile.dob))}
                        </StyledText>
                      )}
                      {!!selectedProfile.isProfileVerified && (
                        <FastImage
                          source={require('@images/profile-verification-screen/verified-icon.webp')}
                          style={styles.profileVerifiedIconSmall}
                        />
                      )}
                    </View>
                  </ImageBackground>
                </View>
                <View style={styles.revealButtonContainer}>
                  {/* Dark overlay - same as PrimaryButton */}
                  <View style={styles.revealButtonDarkOverlay} />
                  {/* Bright overlay - offset from bottom */}
                  <View style={styles.revealButtonBrightOverlay} />
                  <EyeIcon color={colors.primary.yaleBlue} />
                  <StyledText style={styles.revealButtonText} variant="b1-m">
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
  blurViewStyle: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: -1,
  },
  buttonWrapper: {
    alignSelf: 'flex-end',
  },
  feedbackText: {
    color: colors.primary.yaleBlue,
    marginBottom: dimensions[10],
    marginTop: dimensions[5],
    textAlign: 'center',
  },
  footerSpacer: {
    height: dimensions[10],
  },
  globalSearchItemPressable: {
    padding: 8,
  },
  headerActionsContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 0,
    gap: dimensions[4],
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
  imageBackgroundContainer: {
    flex: 1,
  },
  input: {
    ...textVariants.b1,
    maxHeight: 150,
    textAlignVertical: 'top',
  },
  itemImage: {
    backgroundColor: colors.divider.dividerBlueDiv,
    borderRadius: 12,
    height: ITEM_HEIGHT,
    width: ITEM_WIDTH,
  },
  itemNameContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    maxWidth: ITEM_WIDTH,
  },
  itemNameText: {
    flexShrink: 1,
    marginTop: dimensions[1],
  },
  itemRelativeContainer: {
    position: 'relative',
  },
  keyboardAdjustableFrame: {
    marginBottom: 24,
  },
  lottieLoadingContainer: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: dimensions[10],
  },
  mainContentContainer: {
    flex: 1,
    gap: 12,
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[4],
  },
  matchesExploredButton: {
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.md,
    borderWidth: 1,
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  matchesExploredButtonText: {
    color: colors.primary.yaleBlue,
  },
  matchesExploredContainer: {
    alignItems: 'center',
    backgroundColor: colors.background.arcticBlue,
    flex: 1,
    justifyContent: 'center',
  },
  matchesExploredImage: {
    aspectRatio: 1,
    width: 90,
  },
  matchesExploredInner: {
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '75%',
  },
  matchesExploredSpacer: {
    height: dimensions[4],
  },
  matchesExploredText: {
    textAlign: 'center',
  },
  modalOverlayContainer: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  modalPressableContainer: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  placeholderText: {
    color: colors.typography.blueDisabled_2,
    marginTop: dimensions[10],
    textAlign: 'center',
  },
  profileGradientOverlay: {
    borderRadius: 20,
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: '50%',
  },
  profileImageBackground: {
    borderRadius: 20,
    height: 300,
    paddingBottom: 12,
    paddingLeft: 12,
    paddingRight: 12,
    paddingTop: 8,
    width: 273,
  },
  profileImageBorderRadius: {
    borderRadius: 20,
  },
  profileImageOverflow: {
    overflow: 'hidden',
  },
  profileImagePlaceholder: {
    borderRadius: 20,
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  profileNameContainer: {
    alignItems: 'center',
    bottom: dimensions[3],
    flexDirection: 'row',
    left: dimensions[3],
    position: 'absolute',
  },
  profileNameText: {
    color: colors.typography.typoWhite,
  },
  profileVerifiedIconSmall: {
    aspectRatio: 1,
    marginLeft: 4,
    width: 12,
  },
  profilesExhaustedButton: {
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.lg,
    borderWidth: 1,
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[2],
  },
  profilesExhaustedButtonText: {
    color: colors.primary.yaleBlue,
  },
  profilesExhaustedContainer: {
    alignItems: 'center',
    gap: dimensions[3],
    height: '100%',
    justifyContent: 'center',
    padding: dimensions[5],
  },
  profilesExhaustedImage: {
    aspectRatio: 1,
    width: 90,
  },
  profilesExhaustedText: {
    color: colors.typography.blueDisabled_2,
    textAlign: 'center',
  },
  revealButtonBrightOverlay: {
    backgroundColor: colors.background.tidalGreen,
    borderBottomLeftRadius: borderRadii.md,
    borderBottomRightRadius: borderRadii.md,
    bottom: 4,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  revealButtonContainer: {
    alignItems: 'center',
    backgroundColor: colors.background.tidalGreen,
    borderBottomLeftRadius: borderRadii.md,
    borderBottomRightRadius: borderRadii.md,
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: -dimensions[6],
    overflow: 'hidden',
    paddingBottom: dimensions[2],
    paddingTop: dimensions[8],
    zIndex: -1,
  },
  revealButtonDarkOverlay: {
    backgroundColor: colors.common.black,
    bottom: 0,
    left: 0,
    opacity: 0.12,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  revealButtonText: {
    color: colors.primary.yaleBlue,
    marginLeft: dimensions[1],
  },
  revealedBadge: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    justifyContent: 'center',
    left: dimensions[1.5],
    padding: dimensions[1],
    paddingRight: dimensions[2],
    position: 'absolute',
    top: dimensions[1.5],
  },
  revealedBadgeSpacer: {
    width: dimensions[1],
  },
  revealedBadgeText: {
    color: colors.primary.yaleBlue,
    zIndex: 1,
  },
  revealedGradient1: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  revealedGradient2: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  revealedOverlayContainer: {
    alignItems: 'center',
    borderRadius: 12,
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    overflow: 'hidden',
    position: 'absolute',
    right: 0,
    top: 0,
  },
  revealedProfileAvatar: {
    borderColor: colors.greenShades.gShadesGreen_10,
    borderRadius: 14,
    borderWidth: 1.2,
    height: 28,
    width: 28,
  },
  revealedProfileAvatarOverlap: {
    marginLeft: -dimensions[4],
  },
  revealedProfilesButton: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderColor: colors.greenShades.greenDull1,
    borderRadius: borderRadii.sm,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[3],
  },
  revealedProfilesLeftContent: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  searchBarLottie: {
    aspectRatio: 25 / 8,
    width: Dimensions.get('window').width,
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
  searchResultHeader: {
    marginBottom: dimensions[2],
    marginLeft: dimensions[3],
  },
  searchResultsContainer: {
    flex: 1,
  },
  searchTermHighlight: {
    color: colors.primary.yaleBlue,
  },
  undoIcon: {
    bottom: 2,
    justifyContent: 'center',
  },
  verifiedIcon: {
    aspectRatio: 1,
    marginLeft: dimensions[1],
    marginTop: dimensions[0.5],
    width: dimensions[2.5],
  },
});

export default AISearchScreen;
const MatchesExplored = React.memo(
  ({ searchAgain }: { searchAgain: () => void }) => {
    return (
      <View style={styles.matchesExploredContainer}>
        <View style={styles.matchesExploredInner}>
          <FastImage
            source={require('@images/explore-search.webp')}
            style={styles.matchesExploredImage}
          />
          <View style={styles.matchesExploredSpacer} />
          <StyledText style={styles.matchesExploredText} variant="b-ultra">
            All matches explored. Try a different search
          </StyledText>
          <View style={styles.matchesExploredSpacer} />
          <Pressable style={styles.matchesExploredButton} onPress={searchAgain}>
            <StyledText style={styles.matchesExploredButtonText} variant="b1-m">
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
        style={styles.searchBarLottie}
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
          onSubmitEditing={() => {
            inputRef.current?.blur();
            onSubmit();
          }}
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
